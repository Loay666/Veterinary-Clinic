# M3 API Contract — Medical Records

> Contract documentation only. Endpoints are **not implemented** yet.

Base path: `/api/v1` — mounted by `SHARED/Backend/Routes/index.js`.

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/v1/medical-records/dashboard` | admin, staff, vet | Counters |
| GET | `/api/v1/medical-records/pets/:petId/history` | Authenticated (scoped) | Aggregated history |
| GET | `/api/v1/visits` | admin, staff, vet | List visits |
| POST | `/api/v1/visits` | vet | Create visit |
| GET | `/api/v1/visits/:id` | Authenticated (scoped) | Visit + diagnoses + treatments |
| PATCH | `/api/v1/visits/:id` | vet | Update notes |
| POST | `/api/v1/visits/:id/diagnoses` | vet | Add diagnosis |
| POST | `/api/v1/visits/:id/treatments` | vet | Add treatment |
| POST | `/api/v1/visits/:id/documents` | vet, staff | Document upload |
| GET | `/api/v1/prescriptions` | admin, staff, vet | List prescriptions |
| POST | `/api/v1/prescriptions` | vet | Create (checks M4 stock) |
| GET | `/api/v1/prescriptions/:id` | Authenticated (scoped) | Details + medicine |
| PATCH | `/api/v1/prescriptions/:id` | vet | Update |

## Conventions

- Success: `{ "success": true, "message": "...", "data": ... }`
- Paginated: `data = { items: [], pagination: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`
- Authentication: `Authorization: Bearer <access token>`
- IDs are integers; timestamps are ISO-8601 strings.
- Validation is enforced by the shared `validate` middleware; controllers never parse raw input.

## Owned by

M3 — changes to these paths must be announced to every module listed in
`SHARED/Documentation/Member-Dependencies.md` before merging.
