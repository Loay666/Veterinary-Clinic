# M3 API Contract — Medical Records

> Contract documentation only. Endpoints are **not implemented** yet.

Base path: `/api/v1` — mounted by `SHARED/Backend/Routes/index.js`.

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/v1/medical-records` | admin, staff, vet | List medical records |
| GET | `/api/v1/medical-records/pets/:petId` | Authenticated (scoped) | Pet medical record |
| GET | `/api/v1/visits` | admin, staff, vet | List visits |
| POST | `/api/v1/visits` | vet | Add visit |
| GET | `/api/v1/visits/:id` | Authenticated (scoped) | Visit details |
| PATCH | `/api/v1/visits/:id` | vet | Update visit |
| PATCH | `/api/v1/visits/:id/medical-record` | vet | Save diagnosis and treatment |

## Conventions

- Success: `{ "success": true, "message": "...", "data": ... }`
- Paginated: `data = { items: [], pagination: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`
- Authentication: `Authorization: Bearer <access token>`
- Validation is enforced by the shared `validate` middleware; controllers never parse raw input.

## Owned by

M3 — changes to these paths must be announced to dependent members before merging.
