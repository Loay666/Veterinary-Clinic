# [M5] Billing & Payment

> **Member-owned module folder — scaffolding only.**
> Every source file here is an **empty placeholder (0 bytes)**. No implementation code exists.

| Field | Value |
|---|---|
| Member | M5 |
| Module | Billing & Payment |
| Branch | `feature/M5-billing` |
| Folder | `M5-Billing-Payment/` |
| Integration base | `/api/v1` (registered by `SHARED/Backend/Routes/index.js`) |

## Folder map

```text
M5-Billing-Payment/
├── Backend/
│   ├── Controllers/
│   │   ├── billing.controller.js
│   │   ├── invoices.controller.js
│   │   └── payments.controller.js
│   ├── Middleware/
│   │   └── invoiceAccess.js
│   ├── Routes/
│   │   ├── billing.routes.js
│   │   ├── invoices.routes.js
│   │   └── payments.routes.js
│   ├── Services/
│   │   ├── billing.service.js
│   │   ├── invoices.service.js
│   │   └── payments.service.js
│   └── Validation/
│       ├── invoices.validation.js
│       └── payments.validation.js
├── Database/
│   ├── Migrations/
│   │   └── 005_create_billing.sql
│   ├── Seeds/
│   │   └── 005_billing.sql
│   └── README.md
├── Documentation/
│   ├── API-Contract.md
│   └── README.md
├── Frontend/
│   ├── Assets/
│   │   └── .gitkeep
│   ├── Components/
│   │   ├── InvoiceForm.jsx
│   │   ├── InvoiceTable.jsx
│   │   ├── PaymentForm.jsx
│   │   └── ReceiptCard.jsx
│   ├── Pages/
│   │   ├── BillingDashboard.jsx
│   │   ├── CreateInvoice.jsx
│   │   ├── InvoiceDetails.jsx
│   │   ├── InvoiceList.jsx
│   │   ├── PaymentHistory.jsx
│   │   ├── PaymentManagement.jsx
│   │   └── Receipt.jsx
│   └── Styles/
│       └── billing.css
├── Tests/
│   ├── invoices.test.js
│   ├── payments.test.js
│   └── README.md
└── README.md
```

## Frontend

All pages/components are empty placeholders. Screens owned by this member:

- `Frontend/Pages/BillingDashboard.jsx`
- `Frontend/Pages/InvoiceList.jsx`
- `Frontend/Pages/CreateInvoice.jsx`
- `Frontend/Pages/InvoiceDetails.jsx`
- `Frontend/Pages/PaymentManagement.jsx`
- `Frontend/Pages/PaymentHistory.jsx`
- `Frontend/Pages/Receipt.jsx`

Module components:

- `Frontend/Components/InvoiceForm.jsx`
- `Frontend/Components/InvoiceTable.jsx`
- `Frontend/Components/PaymentForm.jsx`
- `Frontend/Components/ReceiptCard.jsx`

Styles and assets are module-scoped (`Frontend/Styles/`, `Frontend/Assets/`).
Global styles, the UI kit, layout and auth plumbing are **imported from `SHARED/Frontend/`** and must not be copied here.

## Backend

**Routes**

| File | Purpose |
|---|---|
| `invoices.routes.js` | routes (empty placeholder) |
| `payments.routes.js` | routes (empty placeholder) |
| `billing.routes.js` | routes (empty placeholder) |

**Controllers**

| File | Purpose |
|---|---|
| `invoices.controller.js` | controllers (empty placeholder) |
| `payments.controller.js` | controllers (empty placeholder) |
| `billing.controller.js` | controllers (empty placeholder) |

**Services**

| File | Purpose |
|---|---|
| `invoices.service.js` | services (empty placeholder) |
| `payments.service.js` | services (empty placeholder) |
| `billing.service.js` | services (empty placeholder) |

**Middleware**

| File | Purpose |
|---|---|
| `invoiceAccess.js` | middleware (empty placeholder) |

**Validation**

| File | Purpose |
|---|---|
| `invoices.validation.js` | validation (empty placeholder) |
| `payments.validation.js` | validation (empty placeholder) |

Every module route is mounted by the shared router owner in `SHARED/Backend/Routes/index.js`.
Controllers stay HTTP-only, services hold business rules and SQL, validation schemas live under `Validation/`.

## Database

| File | Purpose |
|---|---|
| `Database/Migrations/005_create_billing.sql` | schema changes owned by M5 |
| `Database/Seeds/005_billing.sql` | demo/seed data owned by M5 |
| `Database/README.md` | table list, constraints and integration order |

The shared assembler lives in `SHARED/Database/`; integration rules and the global ERD live in
`Database-Integration/`. Never edit another member's migration.

## Tests

- `Tests/invoices.test.js`
- `Tests/payments.test.js`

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

**Depends on:** M1 (owners, pets), M2 (appointments), M3 (visits as billable references).

**Provides:** Invoices, invoice items, totals, payments, payment status, receipts and analytics.

Cross-module references are documented in `Database-Integration/Documentation/Integration-Guide.md` and
`SHARED/Documentation/Member-Dependencies.md`. Foreign keys across modules are allowed but must be declared
in this module's migration header and announced in the PR.

## Planned API surface

| Method | Endpoint | Roles | Notes |
|---|---|---|---|
| GET | /api/v1/invoices | admin, staff | List + filters |
| POST | /api/v1/invoices | admin, staff | Create invoice + items |
| GET | /api/v1/invoices/:id | Authenticated (scoped) | Invoice + items + payments |
| PATCH | /api/v1/invoices/:id | admin, staff | Status / discount / tax |
| POST | /api/v1/invoices/:id/items | admin, staff | Add item |
| DELETE | /api/v1/invoices/:id/items/:itemId | admin, staff | Remove item |
| GET | /api/v1/invoices/:id/receipt | Authenticated (scoped) | Printable receipt |
| GET | /api/v1/payments | admin, staff | List payments |
| POST | /api/v1/payments | admin, staff | Record payment |
| GET | /api/v1/payments/:id | admin, staff, owner (self) | Payment details |
| GET | /api/v1/billing/analytics | admin | Revenue summary |

All responses follow the shared envelope: `{ success, message, data }` (paginated payloads use
`{ items, pagination }`). Validation errors return `400` with a `errors` array.

## Working rules

1. Write only inside `M5-Billing-Payment/`.
2. Import shared code from `SHARED/`; never duplicate it.
3. Register new routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Keep the planned endpoint paths stable; announce changes to dependent members.
5. Update this README when the folder structure changes.
