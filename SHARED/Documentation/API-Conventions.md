
# API Conventions

> [SHARED] documentation.

## 1. Base URL

`/api/v1` — mounted once in `SHARED/Backend/Routes/index.js`.

## 2. Response envelope

Success:

```json
{ "success": true, "message": "OK", "data": { } }
```

Paginated data:

```json
{ "success": true, "message": "OK",
  "data": { "items": [], "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 } } }
```

Error:

```json
{ "success": false, "message": "Validation failed",
  "errors": [{ "field": "email", "message": "…" }] }
```

## 3. Status codes

| Code | Use |
|---|---|
| 200 | read/update success |
| 201 | resource created |
| 204 | deleted / no content |
| 400 | validation error |
| 401 | missing/invalid token |
| 403 | role not allowed |
| 404 | not found |
| 409 | conflict (double booking, duplicate email, stock) |
| 500 | unexpected error |

## 4. Auth and roles

- Header: `Authorization: Bearer <access token>`.
- Roles: `admin`, `staff`, `vet`, `owner`.
- Access tokens are short-lived; refresh tokens are opaque and rotated.
- Route guards use the shared `authorize(...roles)` middleware.

## 5. Pagination and filtering

- Query: `?page=1&limit=10` (limit capped at 100).
- Module filters are documented in each `Documentation/API-Contract.md`.
- Never return unbounded lists.

## 6. Dates and money

- Timestamps: ISO-8601.
- Money: decimal strings/numbers with 2 decimals; totals are computed server-side only.

## 7. Naming

- Resources are plural nouns: `/appointments`, `/medicines`, `/invoices`.
- Sub-resources nest once: `/visits/:id/diagnoses`.
- Actions as sub-paths when not CRUD: `/:id/reschedule`, `/:id/stock`.
