# M2 API Contract — Appointment & Scheduling

> Contract documentation only. Endpoints are **not implemented** yet.

Base path: `/api/v1` — mounted by `SHARED/Backend/Routes/index.js`.

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/v1/appointments` | admin, staff, vet | List + filters |
| POST | `/api/v1/appointments` | owner, staff, admin | Book (conflict-checked) |
| GET | `/api/v1/appointments/my` | Authenticated | Owner / vet scoped list |
| GET | `/api/v1/appointments/availability` | Authenticated | Slots for vet + date |
| GET | `/api/v1/appointments/:id` | Authenticated (scoped) | Details + status history |
| PATCH | `/api/v1/appointments/:id` | admin, staff, vet | Status transition |
| DELETE | `/api/v1/appointments/:id` | owner, staff, admin | Cancel |
| POST | `/api/v1/appointments/:id/reschedule` | owner, staff, admin | Reschedule |
| GET | `/api/v1/vet-schedules` | Authenticated | Weekly schedules |
| POST | `/api/v1/vet-schedules` | admin, vet | Create schedule |
| PATCH | `/api/v1/vet-schedules/:id` | admin, vet | Update schedule |
| DELETE | `/api/v1/vet-schedules/:id` | admin, vet | Delete schedule |
| GET | `/api/v1/vet-time-offs` | Authenticated | List time off |
| POST | `/api/v1/vet-time-offs` | admin, vet | Add time off |
| DELETE | `/api/v1/vet-time-offs/:id` | admin, vet | Remove time off |

## Conventions

- Success: `{ "success": true, "message": "...", "data": ... }`
- Paginated: `data = { items: [], pagination: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`
- Authentication: `Authorization: Bearer <access token>`
- IDs are integers; timestamps are ISO-8601 strings.
- Validation is enforced by the shared `validate` middleware; controllers never parse raw input.

## Owned by

M2 — changes to these paths must be announced to every module listed in
`SHARED/Documentation/Member-Dependencies.md` before merging.
