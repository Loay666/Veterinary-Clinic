# Contributing

> **M4 — Medicine Inventory is implemented.** The other member folders contain a README only.

## 1. One member, one folder

| Member | Folder | Branch | Status |
|---|---|---|---|
| M1 | `M1-User-Pet-Management/` | `feature/M1-user-pet` | not implemented |
| M2 | `M2-Appointment-Scheduling/` | `feature/M2-appointments` | not implemented |
| M3 | `M3-Medical-Records/` | `feature/M3-medical-records` | not implemented |
| M4 | `M4-Medicine-Inventory/` | `feature/M4-medicine` | **implemented** |
| M5 | `M5-Billing-Payment/` | `feature/M5-billing` | not implemented |
| SHARED | `SHARED/`, `Database-Integration/`, `.github/`, root files | reviewed PRs | shared |

Rules:

- Write only inside your own module folder.
- Never edit another member's folder; open an issue instead.
- Shared changes: small PR, one reviewer, clearly justified.

## 2. Branches

| Branch | Purpose |
|---|---|
| `main` | stable deliverable |
| `develop` | integration (all PRs target here) |
| `feature/M1-user-pet` … `feature/M5-billing` | one branch per member |

```bash
git checkout develop
git pull origin develop
git checkout feature/M2-appointments
git merge develop
```

Full workflow: [SHARED/Documentation/Git-Workflow.md](SHARED/Documentation/Git-Workflow.md)

## 3. Pull requests

- Target `develop`, never `main` directly.
- Use the PR template in `.github/PULL_REQUEST_TEMPLATE/`.
- State the module, list touched paths, link the issue.
- No secrets, no `.env`, no `node_modules`, no build output.

## 4. Adding code

1. Keep the same simple style as M4: plain HTML/CSS/JS and a small Express server in your folder.
2. Add a migration/seed with the next free number (see `Database-Integration/`).
3. Add an owner tag in the first line comment, e.g. `// [M3] ...`.
4. Update your module `README.md`.
5. Update `SHARED/Documentation/Project-Structure.md` when files are added or moved.

## 5. Commits

Conventional Commits with the module scope:

```text
feat(M2): appointment booking endpoint
fix(M1): refresh token rotation
docs(shared): update project structure
```
