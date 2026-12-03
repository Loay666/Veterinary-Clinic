# Contributing

This repository is in the **scaffolding phase**: structure, placeholders and documentation only.
No application code may be added until the team agrees to start implementation.

## 1. Ownership first

- Every path has one owner: `[M1]`…`[M5]` or `[SHARED]` — see [docs/Project-Structure.md](docs/Project-Structure.md).
- Only the owner edits a tagged file.
- `[SHARED]` files are joint infrastructure (repository docs, templates, root config, shared frontend/backend directories). Change them only with a small, well-described PR approved by another member.
- Need a change in someone else's area? Open an issue first; do not edit their files.

## 2. Branches

| Branch | Purpose | Direct push |
|---|---|---|
| `main` | stable branch | forbidden |
| `develop` | integration branch | forbidden |
| `feature/M1-user-pet` | M1 work | owner |
| `feature/M2-appointments` | M2 work | owner |
| `feature/M3-medical-records` | M3 work | owner |
| `feature/M4-medicine` | M4 work | owner |
| `feature/M5-billing` | M5 work | owner |

```bash
git checkout develop
git pull origin develop
git checkout feature/M2-appointments
git merge develop
```

Full workflow: [docs/Git-Workflow.md](docs/Git-Workflow.md)

## 3. Pull requests

- Target `develop` (never `main` directly).
- Use the PR template; state the module and list touched files.
- At least one review by another member.
- No secrets, no `.env`, no `node_modules`, no build output.
- Update the ownership docs in the same PR if you add or move files.

## 4. Adding files during implementation

1. Place the file in the correct module directory.
2. Add the owner tag in the first comment line, e.g. `// [M3] ...`.
3. Add the path to `docs/Project-Structure.md` under the right module.
4. Do not duplicate shared responsibilities (auth middleware, DB connection, UI kit) inside a module.

## 5. Commits

Conventional Commits, with the module in scope:

```text
feat(M2): appointment booking endpoint
fix(M1): refresh token rotation
docs: update project structure
chore(shared): add CI workflow
```

## 6. Definition of done (implementation phase)

- [ ] Files follow the ownership map.
- [ ] Shared code is reused, not duplicated.
- [ ] Tests added and actually executed.
- [ ] Documentation updated.
- [ ] No secrets committed.
