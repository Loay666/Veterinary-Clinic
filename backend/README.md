# Backend (Node.js + Express) — scaffolding

> [SHARED] folder. Modules are owned per member.

**Status:** structure and empty placeholders only. No Express code, no `package.json`,
no installed dependencies, no database connection, no SQL.

## Ownership

| Path | Owner | Purpose |
|---|---|---|
| `src/app.js`, `src/server.js`, `src/routes/index.js` | SHARED | Express app, HTTP/Socket entry, route mounting |
| `src/config/` | SHARED | environment, database pool, Socket.IO setup (planned) |
| `src/shared/middleware/` | SHARED | auth, RBAC, validation, errors, upload |
| `src/shared/utils/` | SHARED | response envelope, ApiError, logger, pagination |
| `src/modules/auth/` | M1 | authentication, bcrypt, JWT, refresh tokens |
| `src/modules/users/` | M1 | users + roles |
| `src/modules/owners/` | M1 | owners |
| `src/modules/pets/` | M1 | pets + image upload |
| `src/modules/appointments/` | M2 | appointments, schedules, availability, notifications, reminders |
| `src/modules/medical-records/` | M3 | visits, diagnoses, treatments, prescriptions, history |
| `src/modules/medicine/` | M4 | medicines, stock, expiry, availability |
| `src/modules/billing/` | M5 | invoices, items, payments, receipts, analytics |
| `tests/` | SHARED | per-member test placeholders |

## Planned layering

```text
routes -> validation -> controller -> service -> database
```

Shared infrastructure is implemented **once**; modules never create their own auth, database
connection or response format. See [`../docs/Team-Responsibilities.md`](../docs/Team-Responsibilities.md).

## Implementation notes (later phase)

- `package.json`, dependencies and configs are added by the team.
- `src/shared/middleware/` and `src/shared/utils/` are the only place for cross-module infrastructure.
- Every module folder keeps a `README.md` describing its scope and owner.
