# Team Responsibilities

> [SHARED] documentation. Update by PR when ownership changes.

## 1. Ownership matrix

| Member | Module | Folder | Frontend | Backend | Database | Branch |
|---|---|---|---|---|---|---|
| **M1** | User & Pet Management | `M1-User-Pet-Management/` | Login, Register, Profile, Pet List, Add/Edit Pet, Pet Details | authentication, user CRUD, pet CRUD | users, pets | `feature/M1-user-pet` |
| **M2** | Appointment Management | `M2-Appointment-Scheduling/` | Appointment List, Book, Details, Cancel | appointment CRUD, booking, status, conflict prevention | appointments | `feature/M2-appointments` |
| **M3** | Medical Records | `M3-Medical-Records/` | Medical Records, Visit List, Add Visit, Diagnosis, Treatment | visit CRUD, diagnosis & treatment management | visits, medical_records | `feature/M3-medical-records` |
| **M4** | Medicine Management | `M4-Medicine-Inventory/` | Medicine List, Add/Edit, Details, Stock Management | medicine CRUD, stock quantity update, search | medicines | `feature/M4-medicine` |
| **M5** | Billing Management | `M5-Billing-Payment/` | Invoice List, Create Invoice, Details, Payment History | invoice CRUD, total calculation, payment status | invoices, invoice_items, payments | `feature/M5-billing` |

Replace *Member N* with real names at kickoff. Each member owns the **full vertical slice**.

## 2. Per-member folder content

Every module folder contains:

```text
Frontend/{Pages,Components,Styles,Assets}
Backend/{Routes,Controllers,Services,Middleware,Validation}
Database/{Migrations,Seeds}
Documentation/{README.md,API-Contract.md}
Tests/
README.md
```

The module `README.md` lists every file, planned endpoints, dependencies and shared imports.

## 3. Shared ownership [SHARED]

| Area | Paths |
|---|---|
| Root docs/scaffolding | `README.md`, `CONTRIBUTING.md`, `LICENSE`, `.gitignore`, `.env.example` |
| GitHub config | `.github/ISSUE_TEMPLATE/*`, `.github/PULL_REQUEST_TEMPLATE/*`, `.github/workflows/ci.yml` |
| Frontend shell | `SHARED/Frontend/App/*`, `Config/*`, `Auth/*`, `Layout/*`, `UI/*`, `Api/*`, `Context/*`, `Hooks/*`, `Socket/*`, `Styles/*`, `Utils/*`, `Assets/*` |
| Backend shell | `SHARED/Backend/App/*`, `Routes/index.js`, `Config/*`, `Middleware/*`, `Utils/*`, `Uploads/*` |
| Database assembly | `SHARED/Database/schema.sql`, `seed.sql`, `Seeds/000_reset.sql` |
| Integration | `Database-Integration/**` |
| Docs | `SHARED/Documentation/**` |

Initial author during kickoff: **M1** (repository owner). Afterwards any member may submit a small
reviewed shared PR.

## 4. Coordination rules

1. **One folder per member.** No file of member X lives in member Y's folder.
2. **No duplication of shared code.** Need a helper used by two modules? It belongs to `SHARED`.
3. **Contract before code.** Announce endpoint or payload changes to dependent members.
4. **Database boundaries.** Only the owner edits their migration/seed; cross-module FKs are declared
   in the migration header and recorded in `Database-Integration/`.
5. **Weekly integration.** Merge `develop` into your feature branch, then run the full stack locally.
6. **Shared PRs.** Small, justified, reviewed by another member.
