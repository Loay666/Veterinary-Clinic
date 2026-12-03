# Veterinary Clinic Management System

> **Repository status: scaffolding & organization only.**
> This repository currently contains **documentation, directory structure and empty placeholders**.
> It contains **no application code, no dependencies, no build configuration and no database schema**.
> Five developers will implement the system in parallel from these boundaries.

University graduation project: a full-stack **Veterinary Clinic Management System**.
Technology stack is **planned and documented**, not implemented in this repository yet.

---

## Ownership legend

Every folder and placeholder file belongs to exactly one owner:

| Tag | Owner | Module |
|---|---|---|
| `[M1]` | Member 1 | User & Pet Management |
| `[M2]` | Member 2 | Appointment & Scheduling |
| `[M3]` | Member 3 | Medical Records |
| `[M4]` | Member 4 | Medicine & Inventory |
| `[M5]` | Member 5 | Billing & Payment |
| `[SHARED]` | All members | Repository-wide infrastructure and documentation — changes need review by another member |

The complete, file-by-file ownership map is in **[docs/Project-Structure.md](docs/Project-Structure.md)**.
Placeholder files are intentionally **empty**; the ownership is recorded in the documentation, so no member needs to guess.

---

## Planned technology stack (documented only)

| Layer | Planned technology |
|---|---|
| Frontend | React, Vite, JavaScript (JSX), React Router, Axios |
| Backend | Node.js, Express.js, JavaScript, REST APIs, JWT, bcrypt, Socket.IO |
| Database | MySQL, mysql2 |
| Tooling | Git, GitHub, npm, Postman, ESLint, Prettier, Jest/Vitest |

> Nothing above is installed or configured in this repository yet. The team adds `package.json`,
> configs, dependencies and source code in a later implementation phase.

---

## Repository map (summary)

```text
Veterinary-Clinic/
├── frontend/     React + Vite structure — pages/components placeholders per member
├── backend/      Express structure — routes/controllers/services placeholders per member
├── database/     migrations + seeds placeholders per member
├── docs/         project structure, team responsibilities, git workflow
├── .github/      issue templates, PR template, CI placeholder
├── README.md
├── CONTRIBUTING.md
├── LICENSE
├── .gitignore
└── .env.example
```

Full tree with tags: [docs/Project-Structure.md](docs/Project-Structure.md)

---

## Modules

### [M1] User & Pet Management
Frontend: shared layout, login, register, profile, settings, owner dashboard, pet list, add/edit pet, pet details, user management, role management.
Backend: authentication, password hashing, JWT/session management, refresh tokens, RBAC, user/owner/pet management APIs, image upload.
Database: User, Owner, Pet, Roles.

### [M2] Appointment & Scheduling
Frontend: appointment dashboard, calendar, booking, available slots, details, my appointments, rescheduling, vet schedule, appointment management, staff scheduling.
Backend: appointment CRUD & booking, availability checking, conflict prevention, scheduling logic, reschedule/cancel, filtering & pagination, WebSocket notifications, background reminders.
Database: Appointment, Vet Schedule, Availability, Appointment Status.

### [M3] Medical Records
Frontend: medical records dashboard, pet medical history, visits, diagnosis, treatment, prescriptions.
Backend: visits, medical records, prescriptions, diagnosis & treatment management, medical history queries, document upload.
Database: Visit, Diagnosis, Treatment, Prescription.

### [M4] Medicine & Inventory
Frontend: medicine dashboard, list, add/edit, details, stock management, expiry tracking.
Backend: medicine CRUD, stock management, search & filtering, pagination, expiry tracking, availability.
Database: Medicine, Categories, Stock Quantity, Expiry Date.

### [M5] Billing & Payment
Frontend: billing dashboard, invoice list, create invoice, invoice details, payment management, payment history, receipt.
Backend: invoice APIs & CRUD, subtotal/total calculation, payment processing & status, receipt generation, billing analytics.
Database: Invoice, InvoiceItem, Payment.

---

## Team & ownership matrix

| Member | Module | Frontend | Backend | Database | Branch |
|---|---|---|---|---|---|
| M1 | User & Pet Management | Assigned | Assigned | Assigned | `feature/M1-user-pet` |
| M2 | Appointment & Scheduling | Assigned | Assigned | Assigned | `feature/M2-appointments` |
| M3 | Medical Records | Assigned | Assigned | Assigned | `feature/M3-medical-records` |
| M4 | Medicine & Inventory | Assigned | Assigned | Assigned | `feature/M4-medicine` |
| M5 | Billing & Payment | Assigned | Assigned | Assigned | `feature/M5-billing` |

Details: [docs/Team-Responsibilities.md](docs/Team-Responsibilities.md)

---

## What is included / not included

**Included**

- Complete directory structure for frontend, backend, database, docs, tests, assets.
- Empty placeholder files with clear names for every page, module, test and SQL step.
- Ownership documentation for every path.
- Repository files: README, CONTRIBUTING, LICENSE (MIT), `.gitignore`, `.env.example`, issue/PR templates, CI placeholder.
- Git branches for the agreed workflow.

**Not included (by design)**

- Application code, React components, Express routes/controllers/services.
- SQL schema, migrations or seed data.
- `package.json`, installed dependencies, build output.
- Any running frontend or backend.

---

## Implementation kickoff checklist (for the team)

When the implementation phase is approved:

1. Read `docs/Project-Structure.md` and `docs/Team-Responsibilities.md`.
2. M1 initialises `frontend/package.json` (Vite + React) and `backend/package.json` (Express) — shared setup, reviewed by the team.
3. Copy `.env.example` files to `.env` locally; never commit `.env`.
4. Each member fills **only** their tagged files.
5. Add tests inside the placeholder test files, then enable the CI workflow.
6. Open PRs into `develop`; never commit directly to `main`.

## Documentation

| Document | Contents |
|---|---|
| [docs/Project-Structure.md](docs/Project-Structure.md) | complete tree + ownership tag for every folder/file |
| [docs/Team-Responsibilities.md](docs/Team-Responsibilities.md) | member matrix, per-module file map, shared ownership |
| [docs/Git-Workflow.md](docs/Git-Workflow.md) | branches, PR rules, protection settings |

---

## License

MIT — see [LICENSE](LICENSE).

---

## ملخص بالعربية

هذا المستودع مخصص **لهيكلة المشروع فقط**: مجلدات وملفات Placeholder فارغة مع توثيق كامل لملكية كل ملف. لا يحتوي على كود تطبيقي أو تبعيات أو قاعدة بيانات. كل عضو مسؤول عن موديوله كاملًا (واجهة + مخدم + قاعدة بيانات)، والشجرة الكاملة مع وسوم الملكية موجودة في `docs/Project-Structure.md`، وسير العمل في `docs/Git-Workflow.md`.
