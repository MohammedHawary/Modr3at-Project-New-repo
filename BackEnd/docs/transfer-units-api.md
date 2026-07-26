# Transfer Units API

Frontend-facing contract for the transfer-units list endpoint.

## Base URL

```text
/api/v1/personnel/transfer-units
```

## Authentication

All endpoints require a JWT bearer token.

```http
Authorization: Bearer <token>
```

## Allowed Roles

- `ADMIN`
- `PERSONNEL`
- `LEADER`

## Resource Shape

### TransferUnitResponseDto

```json
{
  "id": 1,
  "name": "External Unit",
  "createdAt": "2026-06-06T10:20:30.000Z"
}
```

## Endpoint

### GET `/api/v1/personnel/transfer-units`

This is the main endpoint the frontend should use.

Behavior:

- If `search` is omitted, the API returns a paginated result.
- If `search` is present and not empty, the API returns all matching transfer units without pagination.
- Search is case-insensitive and matches against `name` using `contains`.

Query params:

- `page` number, optional, default `1`
- `limit` number, optional, default `25`
- `search` string, optional

Paginated response example:

```json
{
  "data": [
    {
      "id": 1,
      "name": "External Unit",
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

Non-paginated response example when `search` is present:

```json
[
  {
    "id": 1,
    "name": "External Unit",
    "createdAt": "2026-06-06T10:20:30.000Z"
  },
  {
    "id": 2,
    "name": "Transfer Battalion",
    "createdAt": "2026-06-06T10:22:10.000Z"
  }
]
```

Recommended frontend usage:

- Use this endpoint for the list page.
- Send `search` while typing in a filter box.
- Treat the response as paginated only when no `search` is sent.

## Error Cases

### 404 Not Found

Returned when the transfer unit does not exist.

Example:

```json
{
  "statusCode": 404,
  "message": "Transfer unit with ID 99 not found",
  "error": "Not Found"
}
```

### 400 Bad Request

Returned when validation fails, for example:

- missing required `name`
- invalid `page` or `limit`
- invalid `names` array for bulk create

## Frontend Integration Notes

- For a table view, call `GET /personnel/transfer-units` without `search` and use the paginated response.
- For instant search, keep calling the same endpoint with `search`; when `search` is present, the backend returns the full filtered array.
- Do not assume the same response shape for all list requests. The list endpoint returns either a paginated object or an array depending on `search`.

## Suggested Frontend Mapping

```ts
type TransferUnit = {
  id: number;
  name: string;
  createdAt: string;
};

type PaginatedTransferUnits = {
  data: TransferUnit[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
```

Use a runtime check before rendering:

```ts
const isPaginated = (response: unknown): response is PaginatedTransferUnits =>
  typeof response === "object" && response !== null && "data" in response && "meta" in response;
```
