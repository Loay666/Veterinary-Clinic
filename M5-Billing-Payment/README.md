# [M5] Billing Management

> **Member-owned module folder — scaffolding only (HTML/CSS/JS).**
> Every source file here is an **empty placeholder (0 bytes)**. No implementation code exists.

| Field | Value |
|---|---|
| Member | M5 |
| Module | Billing Management |
| Branch | `feature/M5-billing` |
| Folder | `M5-Billing-Payment/` |
| Integration base | `/api/v1` (registered by `SHARED/Backend/Routes/index.js`) |

## Folder map

```text
M5-Billing-Payment/
├── Backend/
│   ├── Controllers/
│   │   ├── invoices.controller.js
│   │   └── payments.controller.js
│   ├── Middleware/
│   │   └── invoiceAccess.js
│   ├── Routes/
│   │   ├── invoices.routes.js
│   │   └── payments.routes.js
│   ├── Services/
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
│   │   ├── InvoiceForm.js
│   │   ├── InvoiceTable.js
│   │   └── PaymentTable.js
│   ├── Pages/
│   │   ├── CreateInvoice.html
│   │   ├── InvoiceDetails.html
│   │   ├── InvoiceList.html
│   │   └── PaymentHistory.html
│   ├── Scripts/
│   │   ├── CreateInvoice.js
│   │   ├── InvoiceDetails.js
│   │   ├── InvoiceList.js
│   │   └── PaymentHistory.js
│   └── Styles/
│       └── billing.css
├── Tests/
│   ├── invoices.test.js
│   ├── payments.test.js
│   └── README.md
└── README.md
```

## Frontend (HTML + CSS + JS only)

Screens owned by this member (empty `.html` placeholders):

- `Frontend/Pages/InvoiceList.html`
- `Frontend/Pages/CreateInvoice.html`
- `Frontend/Pages/InvoiceDetails.html`
- `Frontend/Pages/PaymentHistory.html`

Page controllers (empty `.js` placeholders, one per screen):

- `Frontend/Scripts/InvoiceList.js`
- `Frontend/Scripts/CreateInvoice.js`
- `Frontend/Scripts/InvoiceDetails.js`
- `Frontend/Scripts/PaymentHistory.js`

Reusable DOM components (empty `.js` placeholders):

- `Frontend/Components/InvoiceForm.js`
- `Frontend/Components/InvoiceTable.js`
- `Frontend/Components/PaymentTable.js`

Stylesheets:

- `Frontend/Styles/billing.css`

No React, no JSX, no bundler. Pages are plain HTML files that load shared CSS and ES modules.
Shared layout, fetch client and styles are **imported from `SHARED/Frontend/`** and must not be
copied here.

## Backend

| Folder | Files |
|---|---|
| `Backend/Routes/` | invoices.routes.js, payments.routes.js |
| `Backend/Controllers/` | invoices.controller.js, payments.controller.js |
| `Backend/Services/` | invoices.service.js, payments.service.js |
| `Backend/Middleware/` | invoiceAccess.js |
| `Backend/Validation/` | invoices.validation.js, payments.validation.js |

Every module route is mounted by the shared router owner in `SHARED/Backend/Routes/index.js`.
Controllers stay HTTP-only, services hold business rules and SQL, validation schemas live under `Validation/`.

## Database

| File | Purpose |
|---|---|
| `Database/Migrations/005_create_billing.sql` | schema for invoices, invoice_items, payments |
| `Database/Seeds/005_billing.sql` | demo rows for invoices, invoice_items, payments |
| `Database/README.md` | table list, constraints and integration order |

Tables owned by M5: **invoices, invoice_items, payments**.

The shared assembler lives in `SHARED/Database/`; integration rules and the global ERD live in
`Database-Integration/`. Never edit another member's migration.

## Tests

- `Tests/invoices.test.js`
- `Tests/payments.test.js`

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

**Depends on:** M1 (users/pets), M2 (appointments) and M3 (visits).

**Provides:** Invoices, invoice items, server-side totals, payments and payment status.

Cross-module references are documented in `Database-Integration/Documentation/Integration-Guide.md` and
`SHARED/Documentation/Member-Dependencies.md`. Foreign keys across modules are allowed but must be declared
in this module's migration header and announced in the PR.

## Planned API surface

| Method | Endpoint | Roles | Notes |
|---|---|---|---|
| GET | /api/v1/invoices | admin, staff | List invoices |
| POST | /api/v1/invoices | admin, staff | Create invoice + items |
| GET | /api/v1/invoices/:id | Authenticated (scoped) | Invoice details |
| PATCH | /api/v1/invoices/:id | admin, staff | Update invoice |
| GET | /api/v1/payments | admin, staff | Payment history |
| POST | /api/v1/payments | admin, staff | Record payment |

All responses follow the shared envelope: `{ success, message, data }` (paginated payloads use
`{ items, pagination }`). Validation errors return `400` with a `errors` array.

## Working rules

1. Write only inside `M5-Billing-Payment/`.
2. Plain HTML/CSS/JS only — import shared code from `SHARED/`, never duplicate it.
3. Register new routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Keep the planned endpoint paths stable; announce changes to dependent members.
5. Update this README when the folder structure changes.
