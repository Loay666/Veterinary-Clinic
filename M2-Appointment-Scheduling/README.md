# [M2] Appointment Management

> **Member-owned module folder — scaffolding only (HTML/CSS/JS).**
> Every source file here is an **empty placeholder (0 bytes)**. No implementation code exists.

| Field | Value |
|---|---|
| Member | M2 |
| Module | Appointment Management |
| Branch | `feature/M2-appointments` |
| Folder | `M2-Appointment-Scheduling/` |
| Integration base | `/api/v1` (registered by `SHARED/Backend/Routes/index.js`) |

## Folder map

```text
M2-Appointment-Scheduling/
├── Backend/
│   ├── Controllers/
│   │   └── appointments.controller.js
│   ├── Middleware/
│   │   └── appointmentAccess.js
│   ├── Routes/
│   │   └── appointments.routes.js
│   ├── Services/
│   │   ├── appointments.service.js
│   │   └── conflict.service.js
│   └── Validation/
│       └── appointments.validation.js
├── Database/
│   ├── Migrations/
│   │   └── 003_create_appointments.sql
│   ├── Seeds/
│   │   └── 003_appointments.sql
│   └── README.md
├── Documentation/
│   ├── API-Contract.md
│   └── README.md
├── Frontend/
│   ├── Assets/
│   │   └── .gitkeep
│   ├── Components/
│   │   ├── AppointmentCard.js
│   │   └── AppointmentForm.js
│   ├── Pages/
│   │   ├── AppointmentDetails.html
│   │   ├── AppointmentList.html
│   │   ├── BookAppointment.html
│   │   └── CancelAppointment.html
│   ├── Scripts/
│   │   ├── AppointmentDetails.js
│   │   ├── AppointmentList.js
│   │   ├── BookAppointment.js
│   │   └── CancelAppointment.js
│   └── Styles/
│       └── appointments.css
├── Tests/
│   ├── appointments.test.js
│   ├── conflict.test.js
│   └── README.md
└── README.md
```

## Frontend (HTML + CSS + JS only)

Screens owned by this member (empty `.html` placeholders):

- `Frontend/Pages/AppointmentList.html`
- `Frontend/Pages/BookAppointment.html`
- `Frontend/Pages/AppointmentDetails.html`
- `Frontend/Pages/CancelAppointment.html`

Page controllers (empty `.js` placeholders, one per screen):

- `Frontend/Scripts/AppointmentList.js`
- `Frontend/Scripts/BookAppointment.js`
- `Frontend/Scripts/AppointmentDetails.js`
- `Frontend/Scripts/CancelAppointment.js`

Reusable DOM components (empty `.js` placeholders):

- `Frontend/Components/AppointmentCard.js`
- `Frontend/Components/AppointmentForm.js`

Stylesheets:

- `Frontend/Styles/appointments.css`

No React, no JSX, no bundler. Pages are plain HTML files that load shared CSS and ES modules.
Shared layout, fetch client and styles are **imported from `SHARED/Frontend/`** and must not be
copied here.

## Backend

| Folder | Files |
|---|---|
| `Backend/Routes/` | appointments.routes.js |
| `Backend/Controllers/` | appointments.controller.js |
| `Backend/Services/` | appointments.service.js, conflict.service.js |
| `Backend/Middleware/` | appointmentAccess.js |
| `Backend/Validation/` | appointments.validation.js |

Every module route is mounted by the shared router owner in `SHARED/Backend/Routes/index.js`.
Controllers stay HTTP-only, services hold business rules and SQL, validation schemas live under `Validation/`.

## Database

| File | Purpose |
|---|---|
| `Database/Migrations/003_create_appointments.sql` | schema for appointments |
| `Database/Seeds/003_appointments.sql` | demo rows for appointments |
| `Database/README.md` | table list, constraints and integration order |

Tables owned by M2: **appointments**.

The shared assembler lives in `SHARED/Database/`; integration rules and the global ERD live in
`Database-Integration/`. Never edit another member's migration.

## Tests

- `Tests/appointments.test.js`
- `Tests/conflict.test.js`

Planned tooling: Jest + Supertest (backend), a plain browser or jsdom for the HTML pages.
Tests are written and executed by this member only. Do not report a test as passing unless it was actually run.

## Shared dependencies — import, never edit

| Shared area | Path | Why this module needs it |
|---|---|---|
| Layout | `SHARED/Frontend/Layout/layout.js` | shared header/footer |
| HTTP client | `SHARED/Frontend/Api/client.js` | fetch wrapper + envelope handling |
| Shared styles | `SHARED/Frontend/Styles/` | variables + global + layout tokens |
| Auth helpers | `SHARED/Frontend/Auth/` | token storage and guards (placeholder until M1) |
| UI helpers | `SHARED/Frontend/UI/` | reusable DOM helpers (placeholders) |
| Backend shell | `SHARED/Backend/App/`, `SHARED/Backend/Routes/index.js` | Express app + route mounting |
| Middleware | `SHARED/Backend/Middleware/` | `authenticate`, `authorize`, `validate`, errors |
| Utilities | `SHARED/Backend/Utils/` | response envelope, ApiError, pagination, JWT, logger |
| DB connection | `SHARED/Backend/Config/database.js` | single mysql2 pool |
| Schema assembler | `SHARED/Database/` | assembled schema + seed |

Changes to a shared file require a small PR reviewed by another member — never a direct edit.

## Integration contract

**Depends on:** M1 — users (clients and veterinarians) and pets.

**Provides:** Appointments, booking, status changes and basic conflict prevention.

Cross-module references are documented in `Database-Integration/Documentation/Integration-Guide.md` and
`SHARED/Documentation/Member-Dependencies.md`. Foreign keys across modules are allowed but must be declared
in this module's migration header and announced in the PR.

## Planned API surface

| Method | Endpoint | Roles | Notes |
|---|---|---|---|
| GET | /api/v1/appointments | admin, staff, vet | List appointments |
| POST | /api/v1/appointments | owner, staff, admin | Book (conflict-checked) |
| GET | /api/v1/appointments/:id | Authenticated (scoped) | Appointment details |
| PATCH | /api/v1/appointments/:id | admin, staff, vet | Change status |
| DELETE | /api/v1/appointments/:id | owner, staff, admin | Cancel appointment |

All responses follow the shared envelope: `{ success, message, data }` (paginated payloads use
`{ items, pagination }`). Validation errors return `400` with a `errors` array.

## Working rules

1. Write only inside `M2-Appointment-Scheduling/`.
2. Plain HTML/CSS/JS only — import shared code from `SHARED/`, never duplicate it.
3. Register new routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Keep the planned endpoint paths stable; announce changes to dependent members.
5. Update this README when the folder structure changes.
