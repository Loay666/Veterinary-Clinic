# M2 API Contract — Appointment Management

> Contract documentation only. Endpoints are **not implemented** yet.

Base path: `/api/v1` — mounted by `SHARED/Backend/Routes/index.js`.

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/v1/appointments` | admin, staff, vet | List appointments |
| POST | `/api/v1/appointments` | owner, staff, admin | Book (conflict-checked) |
| GET | `/api/v1/appointments/:id` | Authenticated (scoped) | Appointment details |
| PATCH | `/api/v1/appointments/:id` | admin, staff, vet | Change status |
| DELETE | `/api/v1/appointments/:id` | owner, staff, admin | Cancel appointment |

## Conventions

- Success: `{ "success": true, "message": "...", "data": ... }`
- Paginated: `data = { items: [], pagination: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`
- Authentication: `Authorization: Bearer <access token>`
- Validation is enforced by the shared `validate` middleware; controllers never parse raw input.

## Owned by

M2 — changes to these paths must be announced to dependent members before merging.
