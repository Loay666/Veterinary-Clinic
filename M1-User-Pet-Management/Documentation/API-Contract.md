# M1 API Contract — User & Pet Management

> Contract documentation only. Endpoints are **not implemented** yet.

Base path: `/api/v1` — mounted by `SHARED/Backend/Routes/index.js`.

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Owner self-registration |
| POST | `/api/v1/auth/login` | Public | Access + refresh tokens |
| POST | `/api/v1/auth/refresh` | Public (refresh token) | Rotate refresh token |
| POST | `/api/v1/auth/logout` | Authenticated | Revoke refresh token |
| GET | `/api/v1/auth/me` | Authenticated | Current user + role |
| GET | `/api/v1/users` | admin | Paginated users |
| POST | `/api/v1/users` | admin | Create staff / vet / admin |
| GET | `/api/v1/users/:id` | admin | User details |
| PATCH | `/api/v1/users/:id` | admin | Update user |
| DELETE | `/api/v1/users/:id` | admin | Deactivate user |
| GET | `/api/v1/roles` | admin | List roles |
| GET | `/api/v1/owners` | admin, staff, vet | Search owners |
| POST | `/api/v1/owners` | admin, staff | Create owner |
| GET | `/api/v1/owners/:id` | admin, staff, vet, owner (self) | Owner + pets |
| PATCH | `/api/v1/owners/:id` | admin, staff | Update owner |
| DELETE | `/api/v1/owners/:id` | admin | Delete owner (no pets) |
| GET | `/api/v1/pets` | Authenticated (owner = own pets) | List pets |
| POST | `/api/v1/pets` | owner, staff, admin | Create pet |
| GET | `/api/v1/pets/:id` | Authenticated (scoped) | Pet details |
| PATCH | `/api/v1/pets/:id` | owner, staff, admin (scoped) | Update pet |
| DELETE | `/api/v1/pets/:id` | staff, admin | Delete pet |
| POST | `/api/v1/pets/:id/photo` | owner, staff, admin (scoped) | Image upload |

## Conventions

- Success: `{ "success": true, "message": "...", "data": ... }`
- Paginated: `data = { items: [], pagination: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`
- Authentication: `Authorization: Bearer <access token>`
- IDs are integers; timestamps are ISO-8601 strings.
- Validation is enforced by the shared `validate` middleware; controllers never parse raw input.

## Owned by

M1 — changes to these paths must be announced to every module listed in
`SHARED/Documentation/Member-Dependencies.md` before merging.
