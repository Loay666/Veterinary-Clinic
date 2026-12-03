# [M2] Appointment & Scheduling

> **Member-owned module folder — scaffolding only.**
> Every source file here is an **empty placeholder (0 bytes)**. No implementation code exists.

| Field | Value |
|---|---|
| Member | M2 |
| Module | Appointment & Scheduling |
| Branch | `feature/M2-appointments` |
| Folder | `M2-Appointment-Scheduling/` |
| Integration base | `/api/v1` (registered by `SHARED/Backend/Routes/index.js`) |

## Folder map

```text
M2-Appointment-Scheduling/
├── Backend/
│   ├── Controllers/
│   │   ├── appointments.controller.js
│   │   └── schedules.controller.js
│   ├── Middleware/
│   │   └── appointmentAccess.js
│   ├── Routes/
│   │   ├── appointments.routes.js
│   │   ├── schedules.routes.js
│   │   └── timeOff.routes.js
│   ├── Services/
│   │   ├── appointments.service.js
│   │   ├── appointments.socket.js
│   │   ├── availability.service.js
│   │   ├── reminders.service.js
│   │   └── schedules.service.js
│   └── Validation/
│       ├── appointments.validation.js
│       └── schedules.validation.js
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
│   │   ├── AppointmentForm.jsx
│   │   ├── CalendarGrid.jsx
│   │   └── SlotPicker.jsx
│   ├── Pages/
│   │   ├── AppointmentCalendar.jsx
│   │   ├── AppointmentDashboard.jsx
│   │   ├── AppointmentDetails.jsx
│   │   ├── AppointmentManagement.jsx
│   │   ├── AvailableSlots.jsx
│   │   ├── BookAppointment.jsx
│   │   ├── MyAppointments.jsx
│   │   ├── RescheduleAppointment.jsx
│   │   ├── StaffScheduling.jsx
│   │   └── VetSchedule.jsx
│   └── Styles/
│       ├── appointments.css
│       └── calendar.css
├── Tests/
│   ├── appointments.test.js
│   ├── availability.test.js
│   └── README.md
└── README.md
```

## Frontend

All pages/components are empty placeholders. Screens owned by this member:

- `Frontend/Pages/AppointmentDashboard.jsx`
- `Frontend/Pages/AppointmentCalendar.jsx`
- `Frontend/Pages/BookAppointment.jsx`
- `Frontend/Pages/AvailableSlots.jsx`
- `Frontend/Pages/AppointmentDetails.jsx`
- `Frontend/Pages/MyAppointments.jsx`
- `Frontend/Pages/RescheduleAppointment.jsx`
- `Frontend/Pages/VetSchedule.jsx`
- `Frontend/Pages/AppointmentManagement.jsx`
- `Frontend/Pages/StaffScheduling.jsx`

Module components:

- `Frontend/Components/AppointmentCard.jsx`
- `Frontend/Components/AppointmentForm.jsx`
- `Frontend/Components/CalendarGrid.jsx`
- `Frontend/Components/SlotPicker.jsx`

Styles and assets are module-scoped (`Frontend/Styles/`, `Frontend/Assets/`).
Global styles, the UI kit, layout and auth plumbing are **imported from `SHARED/Frontend/`** and must not be copied here.

## Backend

**Routes**

| File | Purpose |
|---|---|
| `appointments.routes.js` | routes (empty placeholder) |
| `schedules.routes.js` | routes (empty placeholder) |
| `timeOff.routes.js` | routes (empty placeholder) |

**Controllers**

| File | Purpose |
|---|---|
| `appointments.controller.js` | controllers (empty placeholder) |
| `schedules.controller.js` | controllers (empty placeholder) |

**Services**

| File | Purpose |
|---|---|
| `appointments.service.js` | services (empty placeholder) |
| `availability.service.js` | services (empty placeholder) |
| `schedules.service.js` | services (empty placeholder) |
| `reminders.service.js` | services (empty placeholder) |
| `appointments.socket.js` | services (empty placeholder) |

**Middleware**

| File | Purpose |
|---|---|
| `appointmentAccess.js` | middleware (empty placeholder) |

**Validation**

| File | Purpose |
|---|---|
| `appointments.validation.js` | validation (empty placeholder) |
| `schedules.validation.js` | validation (empty placeholder) |

Every module route is mounted by the shared router owner in `SHARED/Backend/Routes/index.js`.
Controllers stay HTTP-only, services hold business rules and SQL, validation schemas live under `Validation/`.

## Database

| File | Purpose |
|---|---|
| `Database/Migrations/003_create_appointments.sql` | schema changes owned by M2 |
| `Database/Seeds/003_appointments.sql` | demo/seed data owned by M2 |
| `Database/README.md` | table list, constraints and integration order |

The shared assembler lives in `SHARED/Database/`; integration rules and the global ERD live in
`Database-Integration/`. Never edit another member's migration.

## Tests

- `Tests/appointments.test.js`
- `Tests/availability.test.js`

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
| Middleware | `SHARED/Backend/Middleware/` | `authenticate`, `authorize`, `validate`, upload, errors |
| Utilities | `SHARED/Backend/Utils/` | response envelope, ApiError, pagination, JWT, logger |
| DB connection | `SHARED/Backend/Config/database.js` | single mysql2 pool |
| Schema assembler | `SHARED/Database/` | assembled schema + seed |

Changes to a shared file require a small PR reviewed by another member — never a direct edit.

## Integration contract

**Depends on:** M1 — pets, owners and veterinarian users. SHARED auth middleware for identity and roles.

**Provides:** Appointments, vet schedules, availability slots, conflict prevention, Socket.IO events and reminders.

Cross-module references are documented in `Database-Integration/Documentation/Integration-Guide.md` and
`SHARED/Documentation/Member-Dependencies.md`. Foreign keys across modules are allowed but must be declared
in this module's migration header and announced in the PR.

## Planned API surface

| Method | Endpoint | Roles | Notes |
|---|---|---|---|
| GET | /api/v1/appointments | admin, staff, vet | List + filters |
| POST | /api/v1/appointments | owner, staff, admin | Book (conflict-checked) |
| GET | /api/v1/appointments/my | Authenticated | Owner / vet scoped list |
| GET | /api/v1/appointments/availability | Authenticated | Slots for vet + date |
| GET | /api/v1/appointments/:id | Authenticated (scoped) | Details + status history |
| PATCH | /api/v1/appointments/:id | admin, staff, vet | Status transition |
| DELETE | /api/v1/appointments/:id | owner, staff, admin | Cancel |
| POST | /api/v1/appointments/:id/reschedule | owner, staff, admin | Reschedule |
| GET | /api/v1/vet-schedules | Authenticated | Weekly schedules |
| POST | /api/v1/vet-schedules | admin, vet | Create schedule |
| PATCH | /api/v1/vet-schedules/:id | admin, vet | Update schedule |
| DELETE | /api/v1/vet-schedules/:id | admin, vet | Delete schedule |
| GET | /api/v1/vet-time-offs | Authenticated | List time off |
| POST | /api/v1/vet-time-offs | admin, vet | Add time off |
| DELETE | /api/v1/vet-time-offs/:id | admin, vet | Remove time off |

All responses follow the shared envelope: `{ success, message, data }` (paginated payloads use
`{ items, pagination }`). Validation errors return `400` with a `errors` array.

## Working rules

1. Write only inside `M2-Appointment-Scheduling/`.
2. Import shared code from `SHARED/`; never duplicate it.
3. Register new routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Keep the planned endpoint paths stable; announce changes to dependent members.
5. Update this README when the folder structure changes.
