# [M3] Medical Records

> **Member-owned module folder — scaffolding only.**
> Every source file here is an **empty placeholder (0 bytes)**. No implementation code exists.

| Field | Value |
|---|---|
| Member | M3 |
| Module | Medical Records |
| Branch | `feature/M3-medical-records` |
| Folder | `M3-Medical-Records/` |
| Integration base | `/api/v1` (registered by `SHARED/Backend/Routes/index.js`) |

## Folder map

```text
M3-Medical-Records/
├── Backend/
│   ├── Controllers/
│   │   ├── medicalRecords.controller.js
│   │   └── visits.controller.js
│   ├── Middleware/
│   │   └── recordAccess.js
│   ├── Routes/
│   │   ├── medicalRecords.routes.js
│   │   └── visits.routes.js
│   ├── Services/
│   │   ├── medicalRecords.service.js
│   │   └── visits.service.js
│   └── Validation/
│       └── visits.validation.js
├── Database/
│   ├── Migrations/
│   │   └── 004_create_visits_medical_records.sql
│   ├── Seeds/
│   │   └── 004_visits_medical_records.sql
│   └── README.md
├── Documentation/
│   ├── API-Contract.md
│   └── README.md
├── Frontend/
│   ├── Assets/
│   │   └── .gitkeep
│   ├── Components/
│   │   ├── DiagnosisForm.jsx
│   │   ├── TreatmentForm.jsx
│   │   ├── VisitForm.jsx
│   │   └── VisitTable.jsx
│   ├── Pages/
│   │   ├── AddVisit.jsx
│   │   ├── Diagnosis.jsx
│   │   ├── MedicalRecords.jsx
│   │   ├── Treatment.jsx
│   │   └── VisitList.jsx
│   └── Styles/
│       └── medical-records.css
├── Tests/
│   ├── medicalRecords.test.js
│   ├── README.md
│   └── visits.test.js
└── README.md
```

## Frontend

Screens owned by this member (empty placeholders):

- `Frontend/Pages/MedicalRecords.jsx`
- `Frontend/Pages/VisitList.jsx`
- `Frontend/Pages/AddVisit.jsx`
- `Frontend/Pages/Diagnosis.jsx`
- `Frontend/Pages/Treatment.jsx`

Module components:

- `Frontend/Components/VisitForm.jsx`
- `Frontend/Components/VisitTable.jsx`
- `Frontend/Components/DiagnosisForm.jsx`
- `Frontend/Components/TreatmentForm.jsx`

Styles and assets are module-scoped. Global styles, the UI kit, layout and auth plumbing are
**imported from `SHARED/Frontend/`** and must not be copied here.

## Backend

**Routes**

| File | Purpose |
|---|---|
| `visits.routes.js` | routes (empty placeholder) |
| `medicalRecords.routes.js` | routes (empty placeholder) |

**Controllers**

| File | Purpose |
|---|---|
| `visits.controller.js` | controllers (empty placeholder) |
| `medicalRecords.controller.js` | controllers (empty placeholder) |

**Services**

| File | Purpose |
|---|---|
| `visits.service.js` | services (empty placeholder) |
| `medicalRecords.service.js` | services (empty placeholder) |

**Middleware**

| File | Purpose |
|---|---|
| `recordAccess.js` | middleware (empty placeholder) |

**Validation**

| File | Purpose |
|---|---|
| `visits.validation.js` | validation (empty placeholder) |

Every module route is mounted by the shared router owner in `SHARED/Backend/Routes/index.js`.
Controllers stay HTTP-only, services hold business rules and SQL, validation schemas live under `Validation/`.

## Database

| File | Purpose |
|---|---|
| `Database/Migrations/004_create_visits_medical_records.sql` | schema for visits, medical_records |
| `Database/Seeds/004_visits_medical_records.sql` | demo rows for visits, medical_records |
| `Database/README.md` | table list, constraints and integration order |

Tables owned by M3: **visits, medical_records**.

The shared assembler lives in `SHARED/Database/`; integration rules and the global ERD live in
`Database-Integration/`. Never edit another member's migration.

## Tests

- `Tests/visits.test.js`
- `Tests/medicalRecords.test.js`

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

**Depends on:** M1 (pets) and M2 (appointments).

**Provides:** Visits, diagnoses, treatments and the medical record of each pet.

Cross-module references are documented in `Database-Integration/Documentation/Integration-Guide.md` and
`SHARED/Documentation/Member-Dependencies.md`. Foreign keys across modules are allowed but must be declared
in this module's migration header and announced in the PR.

## Planned API surface

| Method | Endpoint | Roles | Notes |
|---|---|---|---|
| GET | /api/v1/medical-records | admin, staff, vet | List medical records |
| GET | /api/v1/medical-records/pets/:petId | Authenticated (scoped) | Pet medical record |
| GET | /api/v1/visits | admin, staff, vet | List visits |
| POST | /api/v1/visits | vet | Add visit |
| GET | /api/v1/visits/:id | Authenticated (scoped) | Visit details |
| PATCH | /api/v1/visits/:id | vet | Update visit |
| PATCH | /api/v1/visits/:id/medical-record | vet | Save diagnosis and treatment |

All responses follow the shared envelope: `{ success, message, data }` (paginated payloads use
`{ items, pagination }`). Validation errors return `400` with a `errors` array.

## Working rules

1. Write only inside `M3-Medical-Records/`.
2. Import shared code from `SHARED/`; never duplicate it.
3. Register new routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Keep the planned endpoint paths stable; announce changes to dependent members.
5. Update this README when the folder structure changes.
