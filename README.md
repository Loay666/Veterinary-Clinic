# Veterinary Clinic Management System

> **Repository status: M4 implemented; M1/M2/M3/M5 still scaffolding.**
> **M4 — Medicine Management** is a runnable slice built with plain **HTML + CSS + JavaScript**
> (no React, no JSX, no bundler), a **Node.js + Express** API and **MySQL**.
> The other modules remain member-oriented folders with empty placeholder files and documentation.
> Shared auth is not wired yet (it belongs to M1).

University graduation project — a full-stack **Veterinary Clinic Management System**.
Stack: **HTML5, CSS3, JavaScript (ES modules)** · **Node.js, Express** · **MySQL** · Git/GitHub.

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
├── package.json                 root scripts (npm workspace: backend)
│
├── SHARED/                      [SHARED]  cross-module infrastructure
│   ├── Frontend/                layout.js, fetch client, shared CSS, auth placeholders
│   ├── Backend/                 Express app, route registry, middleware, utils, DB pool
│   ├── Database/                assembled schema + seed + reset
│   ├── Documentation/           architecture, workflow, structure, dependencies
│   └── Assets/                  shared brand assets
│
├── M1-User-Pet-Management/      [M1]  auth, users, pets
├── M2-Appointment-Scheduling/   [M2]  appointments, booking, status, conflict prevention
├── M3-Medical-Records/          [M3]  visits, diagnoses, treatments, medical records
├── M4-Medicine-Inventory/       [M4]  IMPLEMENTED — medicines, stock, search
├── M5-Billing-Payment/          [M5]  invoices, invoice items, payments
│
├── Database-Integration/        [SHARED]  cross-module DB rules + ERD
└── .github/                     [SHARED]  templates + CI
```

Every member folder has the **same shape**:

```text
M#-Module/
├── Frontend/
│   ├── Pages/          *.html   (one file per screen)
│   ├── Scripts/        *.js     (page controllers)
│   ├── Components/     *.js     (reusable DOM components)
│   ├── Styles/         *.css
│   └── Assets/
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
| **M4** | `M4-Medicine-Inventory/` | Medicine Management | `feature/M4-medicine` | — (implemented) |
| **M5** | `M5-Billing-Payment/` | Billing Management | `feature/M5-billing` | M1, M2, M3 (M4 optional) |

Full ownership map: [SHARED/Documentation/Team-Responsibilities.md](SHARED/Documentation/Team-Responsibilities.md)
Dependency graph: [SHARED/Documentation/Member-Dependencies.md](SHARED/Documentation/Member-Dependencies.md)

---

## Module scope

### [M4] Medicine Management — implemented
- **Frontend:** Medicine List (search + pagination), Add Medicine, Edit Medicine, Medicine Details,
  Stock Management — plain HTML/CSS/JS pages.
- **Backend:** medicine CRUD, search, stock quantity update.
- **Database:** `medicines` (`002_create_medicines.sql` + seed).

### [M1] User & Pet Management — placeholder
- Login, Register, User Profile, Pet List, Add/Edit Pet, Pet Details.
- Authentication, user CRUD, pet CRUD. Database: `users`, `pets`.

### [M2] Appointment Management — placeholder
- Appointment List, Book Appointment, Appointment Details, Cancel Appointment.
- Appointment CRUD, booking, status, basic conflict prevention. Database: `appointments`.

### [M3] Medical Records — placeholder
- Medical Records, Visit List, Add Visit, Diagnosis, Treatment.
- Visit CRUD, diagnosis and treatment management. Database: `visits`, `medical_records`.

### [M5] Billing Management — placeholder
- Invoice List, Create Invoice, Invoice Details, Payment History.
- Invoice CRUD, total calculation, payment status. Database: `invoices`, `invoice_items`, `payments`.

---

## Run the M4 slice

Prerequisite: **Node.js 20+** and **MySQL 8.x**.

```bash
# 1. install backend dependencies (root workspace)
npm install

# 2. local env
cp .env.example .env
# set DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD

# 3. database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS veterinary_clinic"
mysql -u root -p veterinary_clinic < M4-Medicine-Inventory/Database/Migrations/002_create_medicines.sql
mysql -u root -p veterinary_clinic < M4-Medicine-Inventory/Database/Seeds/002_medicines.sql

# 4. API + static frontend on one server
npm run dev
```

Open **http://localhost:5000** → it redirects to
`/modules/M4/Pages/MedicineList.html`.

Checks that do not need a database:

```bash
npm test    # 14 validation/guard tests
```

M4 endpoints:

| Method | Endpoint |
|---|---|
| GET | `/api/v1/medicines?search=&page=1&limit=10` |
| POST | `/api/v1/medicines` |
| GET | `/api/v1/medicines/:id` |
| PATCH | `/api/v1/medicines/:id` |
| DELETE | `/api/v1/medicines/:id` |
| PATCH | `/api/v1/medicines/:id/stock` with `{ "quantity": 25 }` |

---

## What is inside a member folder

| Section | Contents |
|---|---|
| `Frontend/Pages/` | every screen as a plain `.html` file |
| `Frontend/Scripts/` | page controller `.js` modules (ES modules) |
| `Frontend/Components/` | reusable DOM component `.js` files |
| `Frontend/Styles/` | module-scoped `.css` files |
| `Frontend/Assets/` | module images/icons |
| `Backend/Routes/` | Express routers for the module paths |
| `Backend/Controllers/` | HTTP layer |
| `Backend/Services/` | business logic + SQL |
| `Backend/Middleware/` | module-specific guards |
| `Backend/Validation/` | request validation |
| `Database/Migrations/` | the member's numbered migration |
| `Database/Seeds/` | the member's seed file |
| `Documentation/` | module design notes + API contract |
| `Tests/` | member test files |
| `README.md` | module overview, folder map, integration requirements |

**Shared code is never copied into a member folder.** Layout, fetch client, shared CSS, Express shell,
middleware, DB pool and schema assembler live under `SHARED/`.

---

## SHARED ownership

| Area | Path | Contents |
|---|---|---|
| Layout | `SHARED/Frontend/Layout/layout.js` | shared header/footer renderer |
| HTTP client | `SHARED/Frontend/Api/client.js` | fetch wrapper + envelope handling |
| Shared styles | `SHARED/Frontend/Styles/` | variables, global, layout |
| Auth placeholders | `SHARED/Frontend/Auth/` | token storage + guards (M1) |
| UI placeholders | `SHARED/Frontend/UI/` | reusable DOM helpers |
| Backend shell | `SHARED/Backend/App/`, `Routes/index.js` | Express app + route registry |
| Middleware & utils | `SHARED/Backend/Middleware/`, `Utils/` | validation, errors, response, JWT |
| DB connection | `SHARED/Backend/Config/database.js` | single mysql2 pool |
| Schema assembler | `SHARED/Database/` | `schema.sql`, `seed.sql`, reset seed |
| Integration docs | `SHARED/Documentation/`, `Database-Integration/` | architecture, workflow, ERD |

Changes to `SHARED/` require a small PR reviewed by another member.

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
| [SHARED/Documentation/Setup-Guide.md](SHARED/Documentation/Setup-Guide.md) | setup steps |
| [SHARED/Documentation/API-Conventions.md](SHARED/Documentation/API-Conventions.md) | envelope, status codes, pagination, roles |
| [Database-Integration/ERD/ERD.md](Database-Integration/ERD/ERD.md) | entity relationship diagram |

Each module also ships `Documentation/API-Contract.md`.

---

## Not implemented yet

- **M1, M2, M3, M5** — pages, scripts, backend, migrations and tests are empty placeholders.
- **Shared auth** (JWT login, `authenticate` / `authorize`) — depends on M1.
- **M4 MySQL CRUD execution** — code is implemented, but no MySQL server was available in the build
  environment. API boot, validation, health endpoint and the static UI wiring were verified.
- **Socket.IO and uploads** — placeholders.

---

## ملخص بالعربية

المستودع منظّم **حسب الأعضاء**: لكل عضو مجلد مستقل يحتوي واجهته ومخدمه وقاعدة بياناته واختباراته
وتوثيقه، ومجلد `SHARED` للبنية المشتركة، ومجلد `Database-Integration` لقواعد التكامل والـERD.

**كل واجهات المشروع الآن HTML + CSS + JavaScript فقط** (بدون React أو JSX أو أدوات بناء).
**وحدة M4 — إدارة الأدوية هي الوحيدة المنفّذة بالكامل**: صفحات HTML، مكوّنات JS، خدمة Express،
ترحيل وبذور MySQL، و14 اختبارًا ناجحًا. بقية الوحدات M1/M2/M3/M5 هياكل فارغة.

التشغيل: `npm install` ثم إعداد `.env` وقاعدة البيانات ثم `npm run dev` وفتح
`http://localhost:5000`. لم يتم تنفيذ عمليات CRUD على MySQL لعدم توفر خادم MySQL في بيئة البناء.
