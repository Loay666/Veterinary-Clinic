# M5 API Contract — Billing & Payment

> Contract documentation only. Endpoints are **not implemented** yet.

Base path: `/api/v1` — mounted by `SHARED/Backend/Routes/index.js`.

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/v1/invoices` | admin, staff | List + filters |
| POST | `/api/v1/invoices` | admin, staff | Create invoice + items |
| GET | `/api/v1/invoices/:id` | Authenticated (scoped) | Invoice + items + payments |
| PATCH | `/api/v1/invoices/:id` | admin, staff | Status / discount / tax |
| POST | `/api/v1/invoices/:id/items` | admin, staff | Add item |
| DELETE | `/api/v1/invoices/:id/items/:itemId` | admin, staff | Remove item |
| GET | `/api/v1/invoices/:id/receipt` | Authenticated (scoped) | Printable receipt |
| GET | `/api/v1/payments` | admin, staff | List payments |
| POST | `/api/v1/payments` | admin, staff | Record payment |
| GET | `/api/v1/payments/:id` | admin, staff, owner (self) | Payment details |
| GET | `/api/v1/billing/analytics` | admin | Revenue summary |

## Conventions

- Success: `{ "success": true, "message": "...", "data": ... }`
- Paginated: `data = { items: [], pagination: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`
- Authentication: `Authorization: Bearer <access token>`
- IDs are integers; timestamps are ISO-8601 strings.
- Validation is enforced by the shared `validate` middleware; controllers never parse raw input.

## Owned by

M5 — changes to these paths must be announced to every module listed in
`SHARED/Documentation/Member-Dependencies.md` before merging.
