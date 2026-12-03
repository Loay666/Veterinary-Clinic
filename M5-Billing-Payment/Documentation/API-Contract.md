# M5 API Contract — Billing Management

> Contract documentation only. Endpoints are **not implemented** yet.

Base path: `/api/v1` — mounted by `SHARED/Backend/Routes/index.js`.

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/v1/invoices` | admin, staff | List invoices |
| POST | `/api/v1/invoices` | admin, staff | Create invoice + items |
| GET | `/api/v1/invoices/:id` | Authenticated (scoped) | Invoice details |
| PATCH | `/api/v1/invoices/:id` | admin, staff | Update invoice |
| GET | `/api/v1/payments` | admin, staff | Payment history |
| POST | `/api/v1/payments` | admin, staff | Record payment |

## Conventions

- Success: `{ "success": true, "message": "...", "data": ... }`
- Paginated: `data = { items: [], pagination: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`
- Authentication: `Authorization: Bearer <access token>`
- Validation is enforced by the shared `validate` middleware; controllers never parse raw input.

## Owned by

M5 — changes to these paths must be announced to dependent members before merging.
