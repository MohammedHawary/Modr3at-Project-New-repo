# Phase Backup Streaming

## Problem

Phase backups can become large because one phase contains many soldiers, and every soldier can include fitness tests, shooting tests, medical visits, punishments, dismissals, literacy progress, supplies, blood donations, and serum administrations.

The first download implementation streamed JSON to the HTTP response, but it still called `findPhaseWithAllRelations()` before streaming. That query loads the whole backup into Node.js memory before the first byte reaches the client.

```ts
const backup = await this.phasesService.exportPhase(id);
await pipeline(new JsonStreamStringify(backup), res);
```

`JsonStreamStringify` helps response streaming, but it cannot fix an already-loaded `backup` object. The database read must also be batched.

## Comparison

| Approach                         | Database read                                          | Node.js memory                          | Pros                                                              | Cons                                                                                                                                    |
| -------------------------------- | ------------------------------------------------------ | --------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Full Prisma include              | One `phase.findUnique({ include: { soldiers: ... } })` | Grows with full backup size             | Simple and easy to test                                           | Can exhaust heap on large phases                                                                                                        |
| Batched Prisma cursor pagination | Repeated `soldier.findMany({ take, cursor, orderBy })` | Bounded to one batch plus relation data | Uses existing Prisma client, no new package, preserves JSON shape | Not a true PostgreSQL server cursor; each batch is a separate query                                                                     |
| `prisma-cursorstream` extension  | Prisma cursor pagination wrapped as a stream           | Bounded to batches                      | Cleaner stream API                                                | Third-party dependency; still not a real PostgreSQL cursor; compatibility must be checked with Prisma 7 and the custom generated client |
| PostgreSQL server cursor         | One long-running cursor fetching rows incrementally    | Most stable for huge exports            | Best fit for millions of rows                                     | Raw SQL or extra `pg` tooling; timeout and connection handling become more important                                                    |

## Why We Did Not Use `prisma-cursorstream`

The package that currently exists is `prisma-cursorstream`, not `prisma-cursor-stream`. It is a Prisma Client extension that adds a `cursorStream()` helper.

Example shape from that package:

```ts
import cursorStream from "prisma-cursorstream";

const db = new PrismaClient().$extends(cursorStream);

const stream = db.soldier.cursorStream(
  {
    where: { phaseId },
    orderBy: { id: "asc" },
  },
  { batchSize: 500 },
);
```

This is convenient, but it is still Prisma cursor pagination internally. It does not create a PostgreSQL server cursor. Since this project already uses Prisma 7, `@prisma/adapter-pg`, and a custom generated client at `src/generated/prisma`, the safer implementation is the small local generator we control.

Current local equivalent:

```ts
async *streamPhaseSoldiersWithRelations(phaseId: number, batchSize = 500) {
  let cursorId: number | undefined;

  while (true) {
    const soldiers = await this.prisma.soldier.findMany({
      where: { phaseId },
      include: PHASE_SOLDIER_INCLUDE,
      orderBy: { id: "asc" },
      take: batchSize,
      ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
    });

    if (soldiers.length === 0) return;

    for (const soldier of soldiers) {
      yield soldier;
    }

    cursorId = soldiers[soldiers.length - 1].id;
  }
}
```

This gives the main memory benefit without adding package risk.

## Implemented Backend Flow

`GET /phases/:id/download` now uses `PhasesService.exportPhaseStream()`.

The flow is:

1. Load phase metadata first with `getPhaseOrThrow(id)`.
2. Create an async generator for soldiers.
3. Convert each streamed soldier into the backup DTO shape.
4. Expose the soldiers as a Node readable object stream.
5. Let `JsonStreamStringify` serialize that stream as the `soldiers` JSON array.
6. Pipe the JSON stream to Express with download headers.

Service shape:

```ts
async exportPhaseStream(id: number): Promise<PhaseBackupStreamDto> {
  const phase = await this.getPhaseOrThrow(id);

  return {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    phase: this.toBackupPhase(phase),
    soldiers: Readable.from(this.streamBackupSoldiers(id), { objectMode: true }),
  };
}
```

Controller shape:

```ts
@Get(":id/download")
async download(@Param("id") id: number, @Res() res: Response): Promise<void> {
  const backup = await this.phasesService.exportPhaseStream(id);
  const filename = `phase-${id}-backup.json`;

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("X-Content-Type-Options", "nosniff");

  await pipeline(new JsonStreamStringify(backup), res);
}
```

The old `exportPhase()` still exists for tests and small in-memory use cases. The download endpoint should use `exportPhaseStream()`.

## Request to Response Diagram

### With Generator

```text
Client
  |
  | GET /api/v1/phases/:id/download
  v
PhasesController.download()
  |
  | calls
  v
PhasesService.exportPhaseStream(id)
  |
  | loads only phase metadata first
  v
getPhaseOrThrow(id)
  |
  | returns phase header info
  v
Readable.from(this.streamBackupSoldiers(id))
  |
  | pulls next item only when the response needs it
  v
PhasesService.streamBackupSoldiers(id)        <-- async generator
  |
  | for await...
  v
PhasesRepository.streamPhaseSoldiersWithRelations(id)   <-- async generator
  |
  | Prisma findMany(batch 1)
  | yield soldier 1
  | yield soldier 2
  | ...
  | Prisma findMany(batch 2)
  | yield more soldiers
  v
PhasesService.toBackupSoldier(soldier)
  |
  | yields mapped DTO one by one
  v
JsonStreamStringify
  |
  | serializes:
  | {
  |   version,
  |   exportedAt,
  |   phase,
  |   soldiers: [ ...streamed items... ]
  | }
  v
pipeline(..., res)
  |
  | chunked download response
  v
HTTP Response
```

### Without Generator

```text
Client
  |
  | GET /api/v1/phases/:id/download
  v
PhasesController.download()
  |
  v
PhasesService.exportPhase(id)
  |
  | calls one large Prisma query
  v
PhasesRepository.findPhaseWithAllRelations(id)
  |
  | loads full phase + all soldiers + all relations
  v
Huge in-memory JS object
  |
  | map the full soldiers array
  v
Another large in-memory DTO object
  |
  | stringify the full object
  v
Response sent
```

### Side by Side

```text
WITH GENERATOR
DB batch -> yield item -> map item -> write chunk -> next item

WITHOUT GENERATOR
DB load all -> map all -> stringify all -> write response
```

This is the practical difference:

- with generator: memory stays tied to the current batch
- without generator: memory grows with the full backup size
- with generator: the client starts receiving data earlier
- without generator: the client waits until everything is loaded and serialized

## Iterator vs Generator vs Stream

These terms are related, but they solve different parts of the problem.

- `Iterator`: a synchronous protocol that returns one value at a time through `next()`.
- `Generator`: the easiest way to create an iterator in JavaScript with `function*` and `yield`.
- `AsyncGenerator`: the async version of a generator, created with `async function*`. It can `await` before yielding the next value.
- `Readable`: Node's stream abstraction. It handles backpressure and lets consumers read data gradually instead of all at once.

Small synchronous iterator example:

```ts
function* numbers() {
  yield 1;
  yield 2;
  yield 3;
}
```

Our backup export is different because Prisma batch fetches are asynchronous:

```ts
private async *streamBackupSoldiers(id: number): AsyncGenerator<PhaseExportSoldierDto> {
  for await (const soldier of this.phasesRepository.streamPhaseSoldiersWithRelations(id)) {
    yield this.toBackupSoldier(soldier);
  }
}
```

Then we hand that async iterable to Node:

```ts
Readable.from(this.streamBackupSoldiers(id), { objectMode: true });
```

Why this works well:

- the repository fetches one batch at a time
- the service maps one soldier at a time
- the stream only pulls more data when the response pipeline is ready for it

### Why Not Use `Iterator` Here?

MDN's `Iterator` helpers are synchronous. They are useful when the source data is already available and can be consumed with `next()` immediately.

This backup flow cannot use a plain `Iterator` as the main abstraction because:

- Prisma batch reads require `await`
- our source is naturally an async iterable, not a synchronous iterator
- `Readable.from(asyncIterable)` already supports async generators directly
- wrapping this in a custom `Iterator` class would add code without improving clarity or memory behavior

So the simplest correct choice is:

- repository: `AsyncGenerator`
- service mapping: `AsyncGenerator`
- HTTP response bridge: `Readable.from(...)`

## Endpoint Contract

`GET /phases/:id/download` returns a file attachment:

- `Content-Type: application/json; charset=utf-8`
- `Content-Disposition: attachment; filename="phase-<id>-backup.json"`
- `Cache-Control: no-store`
- `Pragma: no-cache`
- `X-Content-Type-Options: nosniff`

`Content-Disposition: attachment` is what forces download behavior. `application/json` is a better actual content type than `application/octet-stream` because the payload really is JSON, and it works more naturally with HTTP compression middleware and proxies.

Since the app enables global `compression()`, this route can now be gzip-compressed in transit when the client supports it, while still downloading as a `.json` attachment.

The route does not manually call `flushHeaders()` before piping. That is intentional. Global compression middleware may need to decide and set `Content-Encoding` when the stream starts, and flushing headers too early can interfere with that.

Swagger is documented as a file download endpoint, but Swagger's "Try it out" may still show a download button or buffer the response inside its UI because Swagger is not the same as normal browser navigation. Real frontend code should treat this endpoint as a file download, not as an API JSON response.

## Frontend Download Handling

Do not call `response.json()` for this endpoint. That loads the whole backup into browser memory and defeats the purpose of streaming on the server.

Preferred browser behavior is direct navigation to the download URL when auth is cookie-based:

```ts
function downloadPhaseBackup(phaseId: number) {
  window.location.href = `/api/v1/phases/${phaseId}/download`;
}
```

If the frontend uses a Bearer token in headers, use `fetch()` as a blob and immediately create a download link. This still buffers the file in the browser, but it avoids parsing the JSON and works with token auth.

```ts
async function downloadPhaseBackup(phaseId: number, token: string) {
  const response = await fetch(`/api/v1/phases/${phaseId}/download`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to download phase backup");
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = getFilename(response) ?? `phase-${phaseId}-backup.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function getFilename(response: Response): string | null {
  const disposition = response.headers.get("content-disposition");
  const match = disposition?.match(/filename="?([^"]+)"?/i);
  return match?.[1] ?? null;
}
```

For very large files and token auth, consider using the File System Access API where supported so the browser can write chunks without building one large Blob.

```ts
async function downloadPhaseBackupToFile(phaseId: number, token: string) {
  const response = await fetch(`/api/v1/phases/${phaseId}/download`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok || !response.body) {
    throw new Error("Failed to download phase backup");
  }

  const handle = await window.showSaveFilePicker({
    suggestedName: `phase-${phaseId}-backup.json`,
    types: [
      {
        description: "JSON backup",
        accept: { "application/json": [".json"] },
      },
    ],
  });

  const writable = await handle.createWritable();
  await response.body.pipeTo(writable);
}
```

Frontend rules:

- Use this endpoint as a file download only.
- Do not display the backup body in the UI.
- Do not log the response body.
- Do not store the backup in application state.
- Show progress only when `Content-Length` is available; streamed responses often do not know total size.
- Handle `401`, `403`, and `404` as normal API errors before starting a download.

## Remaining Risk

This implementation removes the largest memory spike from loading all soldiers at once. A single batch can still be heavy if one soldier has extremely large child collections.

If that becomes a production problem, the next step is to stream each relation table separately and change the backup format from deeply nested soldiers to normalized sections, for example:

```json
{
  "version": "2.0",
  "phase": {},
  "soldiers": [],
  "fitnessTests": [],
  "shootingTests": [],
  "medicalVisits": []
}
```

That format is easier to stream with true PostgreSQL cursors, but it would require a new importer and a backup version bump.

## Future Upgrade Path

Use a true PostgreSQL cursor when exports must handle millions of soldiers or extremely large child tables.

That version should:

- Use a dedicated read-only `pg` connection for the export.
- Fetch rows in fixed-size chunks from a PostgreSQL cursor.
- Keep an explicit, stable `ORDER BY`.
- Raise or disable statement and idle transaction timeouts for authorized export jobs.
- Add cancellation handling when the client disconnects.
- Consider NDJSON or a normalized multi-section backup format if nested JSON becomes the bottleneck.
