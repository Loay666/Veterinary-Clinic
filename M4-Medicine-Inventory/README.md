# [M4] Medicine & Inventory

> **Member-owned module folder — scaffolding only.**
> Every source file here is an **empty placeholder (0 bytes)**. No implementation code exists.

| Field | Value |
|---|---|
| Member | M4 |
| Module | Medicine & Inventory |
| Branch | `feature/M4-medicine` |
| Folder | `M4-Medicine-Inventory/` |
| Integration base | `/api/v1` (registered by `SHARED/Backend/Routes/index.js`) |

## Folder map

```text
M4-Medicine-Inventory/
├── Backend/
│   ├── Controllers/
│   │   └── medicines.controller.js
│   ├── Middleware/
│   │   └── stockGuard.js
│   ├── Routes/
│   │   └── medicines.routes.js
│   ├── Services/
│   │   ├── medicines.service.js
│   │   └── stock.service.js
│   └── Validation/
│       └── medicines.validation.js
├── Database/
│   ├── Migrations/
│   │   └── 002_create_medicines.sql
│   ├── Seeds/
│   │   └── 002_medicines.sql
│   └── README.md
├── Documentation/
│   ├── API-Contract.md
│   └── README.md
├── Frontend/
│   ├── Assets/
│   │   └── .gitkeep
│   ├── Components/
│   │   ├── MedicineForm.jsx
│   │   ├── MedicineTable.jsx
│   │   └── StockBadge.jsx
│   ├── Pages/
│   │   ├── AddEditMedicine.jsx
│   │   ├── ExpiryTracking.jsx
│   │   ├── MedicineDashboard.jsx
│   │   ├── MedicineDetails.jsx
│   │   ├── MedicineList.jsx
│   │   └── StockManagement.jsx
│   └── Styles/
│       └── medicine.css
├── Tests/
│   ├── medicines.test.js
│   ├── README.md
│   └── stock.test.js
└── README.md
```

## Frontend

All pages/components are empty placeholders. Screens owned by this member:

- `Frontend/Pages/MedicineDashboard.jsx`
- `Frontend/Pages/MedicineList.jsx`
- `Frontend/Pages/AddEditMedicine.jsx`
- `Frontend/Pages/MedicineDetails.jsx`
- `Frontend/Pages/StockManagement.jsx`
- `Frontend/Pages/ExpiryTracking.jsx`

Module components:

- `Frontend/Components/MedicineForm.jsx`
- `Frontend/Components/MedicineTable.jsx`
- `Frontend/Components/StockBadge.jsx`

Styles and assets are module-scoped (`Frontend/Styles/`, `Frontend/Assets/`).
Global styles, the UI kit, layout and auth plumbing are **imported from `SHARED/Frontend/`** and must not be copied here.

## Backend

**Routes**

| File | Purpose |
|---|---|
| `medicines.routes.js` | routes (empty placeholder) |

**Controllers**

| File | Purpose |
|---|---|
| `medicines.controller.js` | controllers (empty placeholder) |

**Services**

| File | Purpose |
|---|---|
| `medicines.service.js` | services (empty placeholder) |
| `stock.service.js` | services (empty placeholder) |

**Middleware**

| File | Purpose |
|---|---|
| `stockGuard.js` | middleware (empty placeholder) |

**Validation**

| File | Purpose |
|---|---|
| `medicines.validation.js` | validation (empty placeholder) |

Every module route is mounted by the shared router owner in `SHARED/Backend/Routes/index.js`.
Controllers stay HTTP-only, services hold business rules and SQL, validation schemas live under `Validation/`.

## Database

| File | Purpose |
|---|---|
| `Database/Migrations/002_create_medicines.sql` | schema changes owned by M4 |
| `Database/Seeds/002_medicines.sql` | demo/seed data owned by M4 |
| `Database/README.md` | table list, constraints and integration order |

The shared assembler lives in `SHARED/Database/`; integration rules and the global ERD live in
`Database-Integration/`. Never edit another member's migration.

## Tests

- `Tests/medicines.test.js`
- `Tests/stock.test.js`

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

**Depends on:** None directly. Referenced by M3 prescriptions (medicine_id + stock availability).

**Provides:** Medicines, categories, stock quantities, expiry tracking and availability checks.

Cross-module references are documented in `Database-Integration/Documentation/Integration-Guide.md` and
`SHARED/Documentation/Member-Dependencies.md`. Foreign keys across modules are allowed but must be declared
in this module's migration header and announced in the PR.

## Planned API surface

| Method | Endpoint | Roles | Notes |
|---|---|---|---|
| GET | /api/v1/medicines | Authenticated | Search + filters |
| POST | /api/v1/medicines | admin, staff | Create medicine |
| GET | /api/v1/medicines/expiring | admin, staff, vet | Expiry window |
| GET | /api/v1/medicines/low-stock | admin, staff, vet | Below threshold |
| GET | /api/v1/medicines/:id | Authenticated | Details |
| PATCH | /api/v1/medicines/:id | admin, staff | Update |
| DELETE | /api/v1/medicines/:id | admin | Deactivate |
| POST | /api/v1/medicines/:id/stock | admin, staff | Atomic adjustment |

All responses follow the shared envelope: `{ success, message, data }` (paginated payloads use
`{ items, pagination }`). Validation errors return `400` with a `errors` array.

## Working rules

1. Write only inside `M4-Medicine-Inventory/`.
2. Import shared code from `SHARED/`; never duplicate it.
3. Register new routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Keep the planned endpoint paths stable; announce changes to dependent members.
5. Update this README when the folder structure changes.
