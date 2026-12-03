
# Git Workflow

> [SHARED] documentation.

## 1. Branches

| Branch | Purpose | Direct push |
|---|---|---|
| `main` | stable deliverable | forbidden |
| `develop` | integration (all PRs target this branch) | forbidden |
| `feature/M1-user-pet` | M1 workspace | owner |
| `feature/M2-appointments` | M2 workspace | owner |
| `feature/M3-medical-records` | M3 workspace | owner |
| `feature/M4-medicine` | M4 workspace | owner |
| `feature/M5-billing` | M5 workspace | owner |

```text
main     ●────────────────●───────────────►
               ╱          ╱
develop  ●───●───●───●───●─────────────────►
           ╲ ╱     ╲ ╱
feature/M1 ●       feature/M2 …
```

## 2. Daily flow

```bash
git checkout develop
git pull origin develop
git checkout feature/M3-medical-records
git merge develop
# edit only M3-Medical-Records/
git add M3-Medical-Records
git commit -m "feat(M3): add visit creation flow"
git push
# open a Pull Request -> develop
```

## 3. Pull request rules

- Target `develop`, never `main` directly.
- Title: `<type>(Mx): short description`.
- Use `.github/PULL_REQUEST_TEMPLATE/pull_request_template.md`.
- One approving review by another member.
- CI must pass once the workflow is enabled.
- No `.env`, secrets, `node_modules`, build output.
- Update `SHARED/Documentation/Project-Structure.md` when files change.
- Announce API/FK changes to dependent members.

## 4. Repository bootstrap (already prepared locally)

```bash
git init
git add .
git commit -m "chore: initial member-oriented repository scaffolding"
git branch -M main
git remote add origin https://github.com/<owner>/Veterinary-Clinic.git
git push -u origin main
git checkout -b develop
git push -u origin develop
git branch feature/M1-user-pet
git branch feature/M2-appointments
git branch feature/M3-medical-records
git branch feature/M4-medicine
git branch feature/M5-billing
git push origin --all
```

## 5. Branch protection (manual, GitHub)

For `main` and `develop` — Settings → Branches → Add branch protection rule:

- [x] Require a pull request before merging (1 approval)
- [x] Dismiss stale approvals on new commits
- [x] Require status checks to pass (after CI is enabled)
- [x] Require branches to be up to date before merging
- [x] Do not allow bypassing the settings
- [ ] Allow force pushes — **off**
- [ ] Allow deletions — **off**

## 6. Commit convention

```text
feat(M2): appointment availability endpoint
fix(M1): refresh token rotation
docs(shared): update repository structure
chore(shared): enable CI
```

## 7. Conflict prevention

- One owner per folder makes conflicts rare.
- Never reformat or move another member's files.
- Pull `develop` before opening a PR.
- Shared files: small PRs only.
