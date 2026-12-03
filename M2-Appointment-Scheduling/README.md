# [M2] Appointment Management

> **Member-owned module folder — scaffolding only.**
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
│   │   ├── AppointmentCard.jsx
│   │   └── AppointmentForm.jsx
│   ├── Pages/
│   │   ├── AppointmentDetails.jsx
│   │   ├── AppointmentList.jsx
│   │   ├── BookAppointment.jsx
│   │   └── CancelAppointment.jsx
│   └── Styles/
│       └── appointments.css
├── Tests/
│   ├── appointments.test.js
│   ├── conflict.test.js
│   └── README.md
└── README.md
```

## Frontend

Screens owned by this member (empty placeholders):

- `Frontend/Pages/AppointmentList.jsx`
- `Frontend/Pages/BookAppointment.jsx`
- `Frontend/Pages/AppointmentDetails.jsx`
- `Frontend/Pages/CancelAppointment.jsx`

Module components:

- `Frontend/Components/AppointmentCard.jsx`
- `Frontend/Components/AppointmentForm.jsx`

Styles and assets are module-scoped. Global styles, the UI kit, layout and auth plumbing are
**imported from `SHARED/Frontend/`** and must not be copied here.

## Backend

**Routes**

| File | Purpose |
|---|---|
| `appointments.routes.js` | routes (empty placeholder) |

**Controllers**

| File | Purpose |
|---|---|
| `appointments.controller.js` | controllers (empty placeholder) |

**Services**

| File | Purpose |
|---|---|
| `appointments.service.js` | services (empty placeholder) |
| `conflict.service.js` | services (empty placeholder) |

**Middleware**

| File | Purpose |
|---|---|
| `appointmentAccess.js` | middleware (empty placeholder) |

**Validation**

| File | Purpose |
|---|---|
| `appointments.validation.js` | validation (empty placeholder) |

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

Planned tools: Jest + Supertest (backend). Tests are written and executed by this member only.
Do not report a test as passing unless it was actually run.

## Shared dependencies — import, never edit

| Shared area | Path | Why this module needs it |
|---|---|---|
| Auth plumbing | `SHARED/Frontend/Auth/` | token storage, `useAuth`, protected/role routes |
| UI kit | `SHARED/Frontend/UI/` | Button, Input, Table, Modal, Pagination… |
| Layout | `SHARED/Frontend/Layout/` | Navbar, Sidebar, MainLayout |
| HTTP client | `SHARED/Frontend/Api/client.js` | Axios instance + interceptors |
| Shared styles | `SHARED/Frontend/Styles/` | variables + global + layout tokens |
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
2. Import shared code from `SHARED/`; never duplicate it.
3. Register new routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Keep the planned endpoint paths stable; announce changes to dependent members.
5. Update this README when the folder structure changes.
