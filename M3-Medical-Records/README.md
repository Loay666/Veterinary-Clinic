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
│   │   ├── prescriptions.controller.js
│   │   └── visits.controller.js
│   ├── Middleware/
│   │   └── recordAccess.js
│   ├── Routes/
│   │   ├── medicalRecords.routes.js
│   │   ├── prescriptions.routes.js
│   │   └── visits.routes.js
│   ├── Services/
│   │   ├── medicalRecords.service.js
│   │   ├── prescriptions.service.js
│   │   └── visits.service.js
│   └── Validation/
│       ├── prescriptions.validation.js
│       └── visits.validation.js
├── Database/
│   ├── Migrations/
│   │   └── 004_create_medical_records.sql
│   ├── Seeds/
│   │   └── 004_medical_records.sql
│   └── README.md
├── Documentation/
│   ├── API-Contract.md
│   └── README.md
├── Frontend/
│   ├── Assets/
│   │   └── .gitkeep
│   ├── Components/
│   │   ├── PrescriptionForm.jsx
│   │   ├── VisitForm.jsx
│   │   └── VisitTable.jsx
│   ├── Pages/
│   │   ├── CreatePrescription.jsx
│   │   ├── CreateVisit.jsx
│   │   ├── Diagnosis.jsx
│   │   ├── MedicalRecordsDashboard.jsx
│   │   ├── PetMedicalHistory.jsx
│   │   ├── PrescriptionDetails.jsx
│   │   ├── PrescriptionList.jsx
│   │   ├── Treatment.jsx
│   │   ├── VisitDetails.jsx
│   │   └── VisitList.jsx
│   └── Styles/
│       └── medical-records.css
├── Tests/
│   ├── prescriptions.test.js
│   ├── README.md
│   └── visits.test.js
└── README.md
```

## Frontend

All pages/components are empty placeholders. Screens owned by this member:

- `Frontend/Pages/MedicalRecordsDashboard.jsx`
- `Frontend/Pages/PetMedicalHistory.jsx`
- `Frontend/Pages/VisitList.jsx`
- `Frontend/Pages/CreateVisit.jsx`
- `Frontend/Pages/VisitDetails.jsx`
- `Frontend/Pages/Diagnosis.jsx`
- `Frontend/Pages/Treatment.jsx`
- `Frontend/Pages/PrescriptionList.jsx`
- `Frontend/Pages/CreatePrescription.jsx`
- `Frontend/Pages/PrescriptionDetails.jsx`

Module components:

- `Frontend/Components/VisitForm.jsx`
- `Frontend/Components/VisitTable.jsx`
- `Frontend/Components/PrescriptionForm.jsx`

Styles and assets are module-scoped (`Frontend/Styles/`, `Frontend/Assets/`).
Global styles, the UI kit, layout and auth plumbing are **imported from `SHARED/Frontend/`** and must not be copied here.

## Backend

**Routes**

| File | Purpose |
|---|---|
| `visits.routes.js` | routes (empty placeholder) |
| `prescriptions.routes.js` | routes (empty placeholder) |
| `medicalRecords.routes.js` | routes (empty placeholder) |

**Controllers**

| File | Purpose |
|---|---|
| `visits.controller.js` | controllers (empty placeholder) |
| `prescriptions.controller.js` | controllers (empty placeholder) |
| `medicalRecords.controller.js` | controllers (empty placeholder) |

**Services**

| File | Purpose |
|---|---|
| `visits.service.js` | services (empty placeholder) |
| `prescriptions.service.js` | services (empty placeholder) |
| `medicalRecords.service.js` | services (empty placeholder) |

**Middleware**

| File | Purpose |
|---|---|
| `recordAccess.js` | middleware (empty placeholder) |

**Validation**

| File | Purpose |
|---|---|
| `visits.validation.js` | validation (empty placeholder) |
| `prescriptions.validation.js` | validation (empty placeholder) |

Every module route is mounted by the shared router owner in `SHARED/Backend/Routes/index.js`.
Controllers stay HTTP-only, services hold business rules and SQL, validation schemas live under `Validation/`.

## Database

| File | Purpose |
|---|---|
| `Database/Migrations/004_create_medical_records.sql` | schema changes owned by M3 |
| `Database/Seeds/004_medical_records.sql` | demo/seed data owned by M3 |
| `Database/README.md` | table list, constraints and integration order |

The shared assembler lives in `SHARED/Database/`; integration rules and the global ERD live in
`Database-Integration/`. Never edit another member's migration.

## Tests

- `Tests/visits.test.js`
- `Tests/prescriptions.test.js`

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

**Depends on:** M1 (pets), M2 (appointments), M4 (medicines for prescriptions).

**Provides:** Visits, diagnoses, treatments, prescriptions and per-pet medical history.

Cross-module references are documented in `Database-Integration/Documentation/Integration-Guide.md` and
`SHARED/Documentation/Member-Dependencies.md`. Foreign keys across modules are allowed but must be declared
in this module's migration header and announced in the PR.

## Planned API surface

| Method | Endpoint | Roles | Notes |
|---|---|---|---|
| GET | /api/v1/medical-records/dashboard | admin, staff, vet | Counters |
| GET | /api/v1/medical-records/pets/:petId/history | Authenticated (scoped) | Aggregated history |
| GET | /api/v1/visits | admin, staff, vet | List visits |
| POST | /api/v1/visits | vet | Create visit |
| GET | /api/v1/visits/:id | Authenticated (scoped) | Visit + diagnoses + treatments |
| PATCH | /api/v1/visits/:id | vet | Update notes |
| POST | /api/v1/visits/:id/diagnoses | vet | Add diagnosis |
| POST | /api/v1/visits/:id/treatments | vet | Add treatment |
| POST | /api/v1/visits/:id/documents | vet, staff | Document upload |
| GET | /api/v1/prescriptions | admin, staff, vet | List prescriptions |
| POST | /api/v1/prescriptions | vet | Create (checks M4 stock) |
| GET | /api/v1/prescriptions/:id | Authenticated (scoped) | Details + medicine |
| PATCH | /api/v1/prescriptions/:id | vet | Update |

All responses follow the shared envelope: `{ success, message, data }` (paginated payloads use
`{ items, pagination }`). Validation errors return `400` with a `errors` array.

## Working rules

1. Write only inside `M3-Medical-Records/`.
2. Import shared code from `SHARED/`; never duplicate it.
3. Register new routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Keep the planned endpoint paths stable; announce changes to dependent members.
5. Update this README when the folder structure changes.
