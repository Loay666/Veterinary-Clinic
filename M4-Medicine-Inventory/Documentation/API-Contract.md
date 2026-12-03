# M4 API Contract — Medicine Management

> Contract documentation only. Endpoints are **not implemented** yet.

Base path: `/api/v1` — mounted by `SHARED/Backend/Routes/index.js`.

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/v1/medicines?search=` | Authenticated | Search medicines |
| POST | `/api/v1/medicines` | admin, staff | Create medicine |
| GET | `/api/v1/medicines/:id` | Authenticated | Medicine details |
| PATCH | `/api/v1/medicines/:id` | admin, staff | Update medicine |
| DELETE | `/api/v1/medicines/:id` | admin | Delete medicine |
| PATCH | `/api/v1/medicines/:id/stock` | admin, staff | Update stock quantity |

## Conventions

- Success: `{ "success": true, "message": "...", "data": ... }`
- Paginated: `data = { items: [], pagination: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`
- Authentication: `Authorization: Bearer <access token>`
- Validation is enforced by the shared `validate` middleware; controllers never parse raw input.

## Owned by

M4 — changes to these paths must be announced to dependent members before merging.
