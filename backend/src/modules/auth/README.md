# Auth module — [M1]

Owner: Member 1 (User & Pet Management).

Planned files (currently empty placeholders):

- `auth.routes.js` — `/auth` endpoints (register, login, refresh, logout, me)
- `auth.controller.js` — HTTP layer
- `auth.service.js` — bcrypt hashing, JWT access/refresh tokens
- `auth.validation.js` — request schemas
- `README.md` — this file

Shared authentication/RBAC middleware is implemented once in `backend/src/shared/middleware/`
and used by every module.
