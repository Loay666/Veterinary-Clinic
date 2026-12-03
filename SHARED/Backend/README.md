# SHARED / Backend

> **Cross-module backend infrastructure. Owned jointly — changes require a reviewed PR.**

The Express shell, DB pool, response/error helpers, `validate` middleware and the M4 mount are
implemented. Uploads, Socket.IO, `authenticate` / `authorize`, JWT and password helpers are still
empty placeholders.

## Layout

| Folder | Contents |
|---|---|
| `App/` | `app.js` (middleware + error handling), `server.js` (HTTP + Socket.IO) |
| `Routes/` | `index.js` — mounts every member router under `/api/v1` |
| `Config/` | `env.js`, `database.js` (single mysql2 pool), `socket.js` |
| `Middleware/` | `authenticate`, `authorize`, `validate`, `upload`, `errorHandler`, `notFound` |
| `Utils/` | `apiResponse`, `ApiError`, `asyncHandler`, `jwt`, `logger`, `pagination`, `password` |
| `Uploads/` | runtime upload directory (git-ignored except `.gitkeep`) |

## Route mounting

`SHARED/Backend/Routes/index.js` is the **only** place where member routers are mounted:

```text
/api/v1/auth            -> M1-User-Pet-Management/Backend/Routes/auth.routes.js
/api/v1/users           -> M1-User-Pet-Management/Backend/Routes/users.routes.js
/api/v1/pets            -> M1-User-Pet-Management/Backend/Routes/pets.routes.js
/api/v1/appointments    -> M2-Appointment-Scheduling/Backend/Routes/appointments.routes.js
/api/v1/medical-records -> M3-Medical-Records/Backend/Routes/medicalRecords.routes.js
/api/v1/visits          -> M3-Medical-Records/Backend/Routes/visits.routes.js
/api/v1/medicines       -> M4-Medicine-Inventory/Backend/Routes/medicines.routes.js
/api/v1/invoices        -> M5-Billing-Payment/Backend/Routes/invoices.routes.js
/api/v1/payments        -> M5-Billing-Payment/Backend/Routes/payments.routes.js
```

Members never edit `Routes/index.js` directly; they open a shared PR adding one mount line when their
router is ready. This keeps the registry conflict-free.

## Rules

1. Controllers are HTTP-only; SQL lives in member services.
2. Every response uses the shared envelope helpers — never raw `res.json`.
3. Expected failures throw `ApiError`; `errorHandler` formats them.
4. Input validation uses the shared `validate` middleware (Joi).
5. One DB pool for the whole app; modules never create their own connection.
6. Shared middleware changes affect all modules — announce and review them.
