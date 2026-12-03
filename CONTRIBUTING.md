
# Contributing

This repository is in the **scaffolding phase**: member folders, placeholders and documentation only.
No application code may be added until the team starts the implementation phase.

## 1. One member, one folder

| Member | Folder | Branch |
|---|---|---|
| M1 | `M1-User-Pet-Management/` | `feature/M1-user-pet` |
| M2 | `M2-Appointment-Scheduling/` | `feature/M2-appointments` |
| M3 | `M3-Medical-Records/` | `feature/M3-medical-records` |
| M4 | `M4-Medicine-Inventory/` | `feature/M4-medicine` |
| M5 | `M5-Billing-Payment/` | `feature/M5-billing` |
| SHARED | `SHARED/`, `Database-Integration/`, `.github/`, root files | reviewed PRs |

Rules:

- Write only inside your own module folder.
- Never copy a shared file into a module folder.
- Never edit another member's folder; open an issue instead.
- Shared changes: small PR, one reviewer, clearly justified.

## 2. Branches

| Branch | Purpose | Direct push |
|---|---|---|
| `main` | stable deliverable | forbidden |
| `develop` | integration (all PRs target here) | forbidden |
| `feature/M1-user-pet` | M1 | owner |
| `feature/M2-appointments` | M2 | owner |
| `feature/M3-medical-records` | M3 | owner |
| `feature/M4-medicine` | M4 | owner |
| `feature/M5-billing` | M5 | owner |

```bash
git checkout develop
git pull origin develop
git checkout feature/M2-appointments
git merge develop
```

Full workflow: [SHARED/Documentation/Git-Workflow.md](SHARED/Documentation/Git-Workflow.md)

## 3. Pull requests

- Target `develop`, never `main` directly.
- Use the PR template inside `.github/PULL_REQUEST_TEMPLATE/`.
- State the module, list touched paths, link the issue.
- One approving review by another member.
- No secrets, no `.env`, no `node_modules`, no build output.
- Update `SHARED/Documentation/Project-Structure.md` if files are added or moved.
- Announce endpoint or foreign-key changes to dependent members.

## 4. Adding files during implementation

1. Put the file in the correct member subfolder (`Frontend/`, `Backend/`, `Database/`, `Tests/`).
2. Add the owner tag in the first line comment, e.g. `// [M3] ...`.
3. Register routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Add the path to `SHARED/Documentation/Project-Structure.md`.
5. Reuse `SHARED/` utilities instead of duplicating auth, DB or UI code.

## 5. Commits

Conventional Commits with the module scope:

```text
feat(M2): appointment booking endpoint
fix(M1): refresh token rotation
docs(shared): update project structure
chore(shared): enable CI
```

## 6. Definition of done (implementation phase)

- [ ] Files live in the owner's folder only.
- [ ] Shared infrastructure reused, not duplicated.
- [ ] Migration/seed follow the global order and declare cross-module FKs.
- [ ] Tests added and actually executed.
- [ ] Module README and API contract updated.
- [ ] No secrets committed.
