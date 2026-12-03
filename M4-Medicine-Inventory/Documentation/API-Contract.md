# M4 API Contract — Medicine & Inventory

> Contract documentation only. Endpoints are **not implemented** yet.

Base path: `/api/v1` — mounted by `SHARED/Backend/Routes/index.js`.

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/v1/medicines` | Authenticated | Search + filters |
| POST | `/api/v1/medicines` | admin, staff | Create medicine |
| GET | `/api/v1/medicines/expiring` | admin, staff, vet | Expiry window |
| GET | `/api/v1/medicines/low-stock` | admin, staff, vet | Below threshold |
| GET | `/api/v1/medicines/:id` | Authenticated | Details |
| PATCH | `/api/v1/medicines/:id` | admin, staff | Update |
| DELETE | `/api/v1/medicines/:id` | admin | Deactivate |
| POST | `/api/v1/medicines/:id/stock` | admin, staff | Atomic adjustment |

## Conventions

- Success: `{ "success": true, "message": "...", "data": ... }`
- Paginated: `data = { items: [], pagination: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`
- Authentication: `Authorization: Bearer <access token>`
- IDs are integers; timestamps are ISO-8601 strings.
- Validation is enforced by the shared `validate` middleware; controllers never parse raw input.

## Owned by

M4 — changes to these paths must be announced to every module listed in
`SHARED/Documentation/Member-Dependencies.md` before merging.
