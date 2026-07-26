# Phases API (frontend contract)

Focused frontend contract for the list endpoint only: `GET /api/v1/phases`.

## Base URL

```text
/api/v1/phases
```

## Authentication

Requires a JWT bearer token in `Authorization` header.

## Allowed Roles

- `ADMIN`, `PERSONNEL`, `VIEWER`, `LEADER`

## Resource Shape

PhaseResponseDto (each item):

```json
{
  "id": 1,
  "name": "Phase A",
  "year": "2026",
  "status": "ACTIVE",
  "expectedCount": 120,
  "endedAt": null,
  "createdAt": "2026-06-06T10:20:30.000Z"
}
```

## Endpoint: GET `/api/v1/phases`

- **Description**: Returns a paginated list of phases.
- **Query params**:
  - `page` (number, optional, default `1`)
  - `limit` (number, optional, default `25`)
  - `search` (string, optional) — case-insensitive contains match against `name`.
- **Response**: Paginated object with `data` and `meta`.

### Paginated response example

```json
{
  "data": [
    {
      "id": 1,
      "name": "Phase A",
      "year": "2026",
      "status": "ACTIVE",
      "expectedCount": 120,
      "endedAt": null,
      "createdAt": "2026-06-06T10:20:30.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 25,
    "total": 1,
    "totalPages": 1
  }
}
```

## Error cases

- `401 Unauthorized` when the JWT is missing or invalid.
- `400 Bad Request` when `page`/`limit` are invalid types.

## Frontend integration notes

- Use this endpoint for the phases list page and server-side pagination.
- Send `search` for server-side filtering (it will return a paginated result filtered by name).
- Suggested TypeScript types:

```ts
type Phase = {
  id: number;
  name: string;
  year: string;
  status: "ACTIVE" | "ENDED";
  expectedCount: number;
  endedAt?: string | null;
  createdAt: string;
};

type PaginatedPhases = {
  data: Phase[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};
```

Runtime check:

```ts
const isPaginated = (resp: unknown): resp is PaginatedPhases =>
  typeof resp === "object" && resp !== null && "data" in (resp as any) && "meta" in (resp as any);
```

Link this file from the main API docs so frontend agents can find it quickly.
