# Veterinary Clinic Management System

> **Repository status: scaffolding & organization only.**
> This repository contains **documentation, a member-oriented directory structure and empty placeholders**.
> It contains **no application code, no SQL, no dependencies, no build configuration and no database**.
> The five modules are implemented in a later phase by their owners.

University graduation project — a full-stack **Veterinary Clinic Management System**.
Planned stack: React + Vite (JavaScript/JSX), Node.js + Express, MySQL.

---

## Core principle: one folder per member

The repository is **member-oriented, not layer-oriented**. Each member owns one complete vertical
slice (frontend + backend + database + tests + docs) inside a single top-level folder.
Nothing from another member's module is stored inside it.

```text
Veterinary-Clinic/
├── README.md
├── CONTRIBUTING.md
├── LICENSE
├── .env.example
├── .gitignore
│
├── SHARED/                      [SHARED]  cross-module infrastructure (read-only for members)
│   ├── Frontend/                app shell, auth plumbing, UI kit, layout, styles, HTTP client
│   ├── Backend/                 Express app, route registry, middleware, utils, DB pool
│   ├── Database/                assembled schema + seed + reset
│   ├── Documentation/           architecture, workflow, structure, dependencies
│   └── Assets/                  shared brand assets
│
├── M1-User-Pet-Management/      [M1]  authentication, users, pets
├── M2-Appointment-Scheduling/   [M2]  appointments, booking, status, conflict prevention
├── M3-Medical-Records/          [M3]  visits, diagnoses, treatments, medical records
├── M4-Medicine-Inventory/       [M4]  medicines, stock, search
├── M5-Billing-Payment/          [M5]  invoices, invoice items, payments
│
├── Database-Integration/        [SHARED]  cross-module DB rules + ERD
└── .github/                     [SHARED]  templates + CI placeholder
```

Every member folder has the **same shape**:

```text
M#-Module/
├── Frontend/{Pages,Components,Styles,Assets}
├── Backend/{Routes,Controllers,Services,Middleware,Validation}
├── Database/{Migrations,Seeds}
├── Documentation/
├── Tests/
└── README.md
```

---

## Team matrix

| Tag | Member folder | Module | Branch | Depends on |
|---|---|---|---|---|
| **M1** | `M1-User-Pet-Management/` | User & Pet Management | `feature/M1-user-pet` | — (foundation) |
| **M2** | `M2-Appointment-Scheduling/` | Appointment Management | `feature/M2-appointments` | M1 |
| **M3** | `M3-Medical-Records/` | Medical Records | `feature/M3-medical-records` | M1, M2 |
| **M4** | `M4-Medicine-Inventory/` | Medicine Management | `feature/M4-medicine` | — |
| **M5** | `M5-Billing-Payment/` | Billing Management | `feature/M5-billing` | M1, M2, M3 (M4 optional) |

Full ownership map: [SHARED/Documentation/Team-Responsibilities.md](SHARED/Documentation/Team-Responsibilities.md)
Dependency graph: [SHARED/Documentation/Member-Dependencies.md](SHARED/Documentation/Member-Dependencies.md)

---

## Module scope

### [M1] User & Pet Management
- **Frontend:** Login, Register, User Profile, Pet List, Add / Edit Pet, Pet Details.
- **Backend:** authentication, user CRUD, pet CRUD.
- **Database:** `users`, `pets`.

### [M2] Appointment Management
- **Frontend:** Appointment List, Book Appointment, Appointment Details, Cancel Appointment.
- **Backend:** appointment CRUD, booking, appointment status, basic conflict prevention.
- **Database:** `appointments`.

### [M3] Medical Records
- **Frontend:** Medical Records, Visit List, Add Visit, Diagnosis, Treatment.
- **Backend:** visit CRUD, diagnosis and treatment management.
- **Database:** `visits`, `medical_records`.

### [M4] Medicine Management
- **Frontend:** Medicine List, Add / Edit Medicine, Medicine Details, Stock Management.
- **Backend:** medicine CRUD, stock quantity update, search.
- **Database:** `medicines`.

### [M5] Billing Management
- **Frontend:** Invoice List, Create Invoice, Invoice Details, Payment History.
- **Backend:** invoice CRUD, total calculation, payment status.
- **Database:** `invoices`, `invoice_items`, `payments`.

---

## What is inside a member folder

| Section | Contents |
|---|---|
| `Frontend/Pages/` | every screen assigned to the member (empty `.jsx` placeholder) |
| `Frontend/Components/` | module-specific components (empty placeholders) |
| `Frontend/Styles/` | module-scoped CSS files |
| `Frontend/Assets/` | module images/icons (placeholder `.gitkeep`) |
| `Backend/Routes/` | Express routers for the module paths |
| `Backend/Controllers/` | HTTP layer placeholders |
| `Backend/Services/` | business logic + SQL placeholders |
| `Backend/Middleware/` | module-specific guards (ownership/scope checks) |
| `Backend/Validation/` | request schemas |
| `Database/Migrations/` | the member's numbered migration |
| `Database/Seeds/` | the member's seed file |
| `Documentation/` | module design notes + API contract |
| `Tests/` | member test placeholders |
| `README.md` | module overview, folder map, integration requirements |

**Shared code is never copied into a member folder.** Auth plumbing, UI kit, layout, Express shell,
middleware, DB pool and schema assembler all live under `SHARED/`.

---

## SHARED ownership

| Area | Path | Contents |
|---|---|---|
| Frontend shell | `SHARED/Frontend/App/`, `Config/` | `App.jsx`, `main.jsx`, Vite entry |
| Auth plumbing | `SHARED/Frontend/Auth/` | context, `useAuth`, protected/role routes |
| UI kit & layout | `SHARED/Frontend/UI/`, `Layout/` | reusable components, navbar/sidebar |
| HTTP & realtime | `SHARED/Frontend/Api/`, `Socket/` | Axios client, Socket.IO connection |
| Shared styles | `SHARED/Frontend/Styles/` | design tokens, global layout |
| Backend shell | `SHARED/Backend/App/`, `Routes/index.js` | Express app + route registry |
| Middleware & utils | `SHARED/Backend/Middleware/`, `Utils/` | auth, RBAC, validation, errors, response, JWT |
| DB connection | `SHARED/Backend/Config/database.js` | single mysql2 pool |
| Schema assembler | `SHARED/Database/` | `schema.sql`, `seed.sql`, reset seed |
| Integration docs | `SHARED/Documentation/`, `Database-Integration/` | architecture, workflow, structure, ERD |

Changes to `SHARED/` require a small PR reviewed by another member. A member may **read/import**
shared files at any time but must not edit them directly.

---

## Database integration

- Migration order: **001 M1 → 002 M4 → 003 M2 → 004 M3 → 005 M5**.
- Each member owns exactly one migration and one seed file inside their folder.
- The assembled `SHARED/Database/schema.sql` is maintained by the integrator after merges.
- Cross-module foreign keys, the ERD and review rules live in `Database-Integration/`.

See [Database-Integration/Documentation/Integration-Guide.md](Database-Integration/Documentation/Integration-Guide.md).

---

## Documentation

| Document | Contents |
|---|---|
| [SHARED/Documentation/Project-Structure.md](SHARED/Documentation/Project-Structure.md) | full tree with an ownership tag on every path |
| [SHARED/Documentation/Team-Responsibilities.md](SHARED/Documentation/Team-Responsibilities.md) | member matrix, per-folder ownership, shared files |
| [SHARED/Documentation/Architecture.md](SHARED/Documentation/Architecture.md) | member-oriented architecture and request flow |
| [SHARED/Documentation/Member-Dependencies.md](SHARED/Documentation/Member-Dependencies.md) | who depends on whom, integration order |
| [SHARED/Documentation/Git-Workflow.md](SHARED/Documentation/Git-Workflow.md) | branches, PR rules, protection |
| [SHARED/Documentation/Setup-Guide.md](SHARED/Documentation/Setup-Guide.md) | planned setup steps (not runnable yet) |
| [SHARED/Documentation/API-Conventions.md](SHARED/Documentation/API-Conventions.md) | envelope, status codes, pagination, roles |
| [Database-Integration/ERD/ERD.md](Database-Integration/ERD/ERD.md) | entity relationship diagram |

Each module also ships `Documentation/API-Contract.md` with its planned endpoints.

---

## Explicitly not included (current phase)

- Application code, React components, Express handlers, services.
- SQL schema, migrations with content, seed data.
- `package.json`, installed dependencies, lockfiles, build output.
- Running frontend/backend and test execution.

Empty placeholders intentionally keep ownership visible without inventing implementation.

---

## ملخص بالعربية

المستودع منظّم **حسب الأعضاء** لا حسب الطبقات: لكل عضو مجلد مستقل يحتوي واجهته ومخدمه وقاعدة
بياناته واختباراته وتوثيقه، مع مجلد `SHARED` للبنية المشتركة (التوثيق، المصادقة، الواجهة العامة،
الاتصال بقاعدة البيانات)، ومجلد `Database-Integration` لقواعد التكامل والـERD. جميع ملفات الكود
والـSQL فارغة (Placeholders)، ولا توجد تبعيات أو تشغيل — هذه مرحلة هيكلة وتوثيق فقط.
