# M1 API Contract — User & Pet Management

> Contract documentation only. Endpoints are **not implemented** yet.

Base path: `/api/v1` — mounted by `SHARED/Backend/Routes/index.js`.

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register an account |
| POST | `/api/v1/auth/login` | Public | Access token |
| POST | `/api/v1/auth/refresh` | Public (refresh token) | Refresh the session |
| POST | `/api/v1/auth/logout` | Authenticated | End the session |
| GET | `/api/v1/auth/me` | Authenticated | Current user profile |
| GET | `/api/v1/users` | admin | List users |
| POST | `/api/v1/users` | admin | Create user |
| GET | `/api/v1/users/:id` | admin | User details |
| PATCH | `/api/v1/users/:id` | admin | Update user |
| DELETE | `/api/v1/users/:id` | admin | Delete user |
| GET | `/api/v1/pets` | Authenticated (owner = own pets) | List pets |
| POST | `/api/v1/pets` | owner, staff, admin | Create pet |
| GET | `/api/v1/pets/:id` | Authenticated (scoped) | Pet details |
| PATCH | `/api/v1/pets/:id` | owner, staff, admin (scoped) | Update pet |
| DELETE | `/api/v1/pets/:id` | staff, admin | Delete pet |

## Conventions

- Success: `{ "success": true, "message": "...", "data": ... }`
- Paginated: `data = { items: [], pagination: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`
- Authentication: `Authorization: Bearer <access token>`
- Validation is enforced by the shared `validate` middleware; controllers never parse raw input.

## Owned by

M1 — changes to these paths must be announced to dependent members before merging.
