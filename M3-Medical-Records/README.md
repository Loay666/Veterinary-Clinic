# [M3] Medical Records

> **Member-owned module folder — scaffolding only (HTML/CSS/JS).**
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
│   │   ├── DiagnosisForm.js
│   │   ├── TreatmentForm.js
│   │   ├── VisitForm.js
│   │   └── VisitTable.js
│   ├── Pages/
│   │   ├── AddVisit.html
│   │   ├── Diagnosis.html
│   │   ├── MedicalRecords.html
│   │   ├── Treatment.html
│   │   └── VisitList.html
│   ├── Scripts/
│   │   ├── AddVisit.js
│   │   ├── Diagnosis.js
│   │   ├── MedicalRecords.js
│   │   ├── Treatment.js
│   │   └── VisitList.js
│   └── Styles/
│       └── medical-records.css
├── Tests/
│   ├── medicalRecords.test.js
│   ├── README.md
│   └── visits.test.js
└── README.md
```

## Frontend (HTML + CSS + JS only)

Screens owned by this member (empty `.html` placeholders):

- `Frontend/Pages/MedicalRecords.html`
- `Frontend/Pages/VisitList.html`
- `Frontend/Pages/AddVisit.html`
- `Frontend/Pages/Diagnosis.html`
- `Frontend/Pages/Treatment.html`

Page controllers (empty `.js` placeholders, one per screen):

- `Frontend/Scripts/MedicalRecords.js`
- `Frontend/Scripts/VisitList.js`
- `Frontend/Scripts/AddVisit.js`
- `Frontend/Scripts/Diagnosis.js`
- `Frontend/Scripts/Treatment.js`

Reusable DOM components (empty `.js` placeholders):

- `Frontend/Components/VisitForm.js`
- `Frontend/Components/VisitTable.js`
- `Frontend/Components/DiagnosisForm.js`
- `Frontend/Components/TreatmentForm.js`

Stylesheets:

- `Frontend/Styles/medical-records.css`

No React, no JSX, no bundler. Pages are plain HTML files that load shared CSS and ES modules.
Shared layout, fetch client and styles are **imported from `SHARED/Frontend/`** and must not be
copied here.

## Backend

| Folder | Files |
|---|---|
| `Backend/Routes/` | visits.routes.js, medicalRecords.routes.js |
| `Backend/Controllers/` | visits.controller.js, medicalRecords.controller.js |
| `Backend/Services/` | visits.service.js, medicalRecords.service.js |
| `Backend/Middleware/` | recordAccess.js |
| `Backend/Validation/` | visits.validation.js |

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
2. Plain HTML/CSS/JS only — import shared code from `SHARED/`, never duplicate it.
3. Register new routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Keep the planned endpoint paths stable; announce changes to dependent members.
5. Update this README when the folder structure changes.
