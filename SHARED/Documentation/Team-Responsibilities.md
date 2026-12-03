# Team Responsibilities

> [SHARED] documentation. Update by PR when ownership changes.

## 1. Ownership matrix

| Member | Module | Folder | Status | Database |
|---|---|---|---|---|
| **M1** | User & Pet Management | `M1-User-Pet-Management/` | README only | users, pets (planned) |
| **M2** | Appointment Management | `M2-Appointment-Scheduling/` | README only | appointments (planned) |
| **M3** | Medical Records | `M3-Medical-Records/` | README only | visits, medical_records (planned) |
| **M4** | Medicine Management | `M4-Medicine-Inventory/` | **implemented** | medicine_categories, medicines, stock_movements |
| **M5** | Billing Management | `M5-Billing-Payment/` | README only | invoices, invoice_items, payments (planned) |

Each member owns the full vertical slice (frontend + backend + database + documentation) of their
module.

## 2. Folder contents

Only M4 has code. It is intentionally small:

```text
M4-Medicine-Inventory/
├── server.js       Express + MySQL + all API routes
├── Frontend/       index.html, style.css, app.js
├── Database/       migration + seed
├── Documentation/  API contract
└── README.md
```

The other modules contain a single `README.md` until their owner starts working on them.

## 3. Shared paths [SHARED]

| Area | Paths |
|---|---|
| Root docs | `README.md`, `CONTRIBUTING.md`, `LICENSE`, `.gitignore`, `.env.example` |
| GitHub config | `.github/ISSUE_TEMPLATE/*`, `.github/PULL_REQUEST_TEMPLATE/*`, `.github/workflows/ci.yml` |
| Shared code | `SHARED/Frontend/`, `SHARED/Backend/`, `SHARED/Database/` (README only for now) |
| Integration | `Database-Integration/**` |
| Docs | `SHARED/Documentation/**` |

## 4. Coordination rules

1. **One folder per member.** No file of member X lives in member Y's folder.
2. **Keep it simple.** Plain HTML/CSS/JS and a small Express server — no frameworks, no build step.
3. **Contract before code.** Announce endpoint or payload changes to dependent members.
4. **Database boundaries.** Only the owner edits their migration/seed.
5. **Shared PRs.** Small, justified, reviewed by another member.
