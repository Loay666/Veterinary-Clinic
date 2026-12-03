# Project Structure

> [SHARED] documentation — generated from the actual repository contents.

**Status:** only **M4** is implemented (one Express server, one HTML page, one CSS file, one
JavaScript file and the MySQL files). The other member folders contain a short README only.
There is no React, no JSX and no bundler anywhere.

Ownership is member-oriented: one top-level folder per member.

## Rules

- Every path has exactly one owner: `[M1]`–`[M5]` or `[SHARED]`.
- A member edits **only** their own folder.
- `SHARED/` files are joint infrastructure; changes require a small reviewed PR.
- `Database-Integration/`, `.github/` and root files are `[SHARED]`.
- No shared code is duplicated inside a member folder.
- New files must be added to this tree in the same PR that creates them.

## Full tree

```text
Veterinary-Clinic/
├── .github/                              [SHARED]
│   ├── ISSUE_TEMPLATE/                   [SHARED]
│   │   ├── bug_report.md                 [SHARED]
│   │   ├── feature_request.md            [SHARED]
│   │   └── module_task.md                [SHARED]
│   ├── PULL_REQUEST_TEMPLATE/            [SHARED]
│   │   └── pull_request_template.md      [SHARED]
│   └── workflows/                        [SHARED]
│       └── ci.yml                        [SHARED]
├── Database-Integration/                 [SHARED]
│   ├── Documentation/                    [SHARED]
│   │   ├── Integration-Guide.md          [SHARED]
│   │   └── Migration-Order.md            [SHARED]
│   ├── ERD/                              [SHARED]
│   │   └── ERD.md                        [SHARED]
│   └── README.md                         [SHARED]
├── M1-User-Pet-Management/               [M1]
│   └── README.md                         [M1]
├── M2-Appointment-Scheduling/            [M2]
│   └── README.md                         [M2]
├── M3-Medical-Records/                   [M3]
│   └── README.md                         [M3]
├── M4-Medicine-Inventory/                [M4]
│   ├── Database/                         [M4]
│   │   ├── Migrations/                   [M4]
│   │   │   └── 002_create_medicines.sql  [M4]
│   │   ├── Seeds/                        [M4]
│   │   │   └── 002_medicines.sql         [M4]
│   │   └── README.md                     [M4]
│   ├── Documentation/                    [M4]
│   │   ├── API-Contract.md               [M4]
│   │   └── README.md                     [M4]
│   ├── Frontend/                         [M4]
│   │   ├── Assets/                       [M4]
│   │   │   └── .gitkeep                  [M4]
│   │   ├── app.js                        [M4]
│   │   ├── index.html                    [M4]
│   │   └── style.css                     [M4]
│   ├── README.md                         [M4]
│   └── server.js                         [M4]
├── M5-Billing-Payment/                   [M5]
│   └── README.md                         [M5]
├── SHARED/                               [SHARED]
│   ├── Backend/                          [SHARED]
│   │   └── README.md                     [SHARED]
│   ├── Database/                         [SHARED]
│   │   └── README.md                     [SHARED]
│   ├── Documentation/                    [SHARED]
│   │   ├── API-Conventions.md            [SHARED]
│   │   ├── Architecture.md               [SHARED]
│   │   ├── Git-Workflow.md               [SHARED]
│   │   ├── Member-Dependencies.md        [SHARED]
│   │   ├── Project-Structure.md          [SHARED]
│   │   ├── README.md                     [SHARED]
│   │   ├── Setup-Guide.md                [SHARED]
│   │   └── Team-Responsibilities.md      [SHARED]
│   └── Frontend/                         [SHARED]
│       └── README.md                     [SHARED]
├── .env.example                          [SHARED]
├── .gitignore                            [SHARED]
├── CONTRIBUTING.md                       [SHARED]
├── LICENSE                               [SHARED]
├── package-lock.json                     [SHARED]
├── package.json                          [SHARED]
└── README.md                             [SHARED]
```

## Ownership statistics

| Owner | Directories | Files | Total |
|---|---|---|---|
| [SHARED] | 12 | 27 | 39 |
| [M1] | 1 | 1 | 2 |
| [M2] | 1 | 1 | 2 |
| [M3] | 1 | 1 | 2 |
| [M4] | 7 | 11 | 18 |
| [M5] | 1 | 1 | 2 |
| **Total** | **23** | **42** | **65** |

## M4 layout (implemented)

```text
M4-Medicine-Inventory/
├── server.js                    Express + MySQL, all API routes
├── Frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── Database/
│   ├── Migrations/002_create_medicines.sql
│   ├── Seeds/002_medicines.sql
│   └── README.md
├── Documentation/
│   └── {README.md, API-Contract.md}
└── README.md
```

## Other modules (README only)

```text
M1-User-Pet-Management/README.md     not implemented
M2-Appointment-Scheduling/README.md  not implemented
M3-Medical-Records/README.md         not implemented
M5-Billing-Payment/README.md         not implemented
```

## Shared paths

- `SHARED/Frontend/` — reserved for shared UI code (README only).
- `SHARED/Backend/` — reserved for shared auth/uploads (README only).
- `SHARED/Database/` — reserved for the assembled schema (README only).
- `SHARED/Documentation/` — architecture, ownership, workflow, dependencies, this tree.
- `Database-Integration/` — cross-module DB rules and ERD.
- `.github/` — templates and the CI syntax check.

Initial author of shared paths during kickoff: **M1**; afterwards any member may propose a reviewed change.
