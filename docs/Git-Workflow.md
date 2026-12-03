# Git Workflow

> [SHARED] documentation.

## 1. Branch strategy

| Branch | Purpose | Direct push |
|---|---|---|
| `main` | stable / deliverable | forbidden |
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
git checkout feature/M1-user-pet
git merge develop            # stay current
# work only on files tagged [M1]
git add .
git commit -m "feat(M1): add pet registration form"
git push
# open a Pull Request -> develop
```

## 3. Pull request rules

- Target `develop`, never `main` directly.
- Title: `<type>(Mx): short description`.
- CI must pass (once the workflow is enabled in the implementation phase).
- At least one approving review by another member.
- No `.env`, secrets, `node_modules`, build output.
- Update `docs/Project-Structure.md` if files were added or moved.

## 4. Repository bootstrap (already prepared locally)

```bash
git init
git add .
git commit -m "chore: initial repository scaffolding"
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

## 5. Branch protection (GitHub)

> Requires **admin** permission on the repository. This is a manual GitHub setting.

For `main` — Settings → Branches → Add branch protection rule:

- [x] Require a pull request before merging (1 approval)
- [x] Dismiss stale approvals on new commits
- [x] Require status checks to pass (enable after CI workflow is activated)
- [x] Require branches to be up to date before merging
- [x] Do not allow bypassing the settings
- [ ] Allow force pushes — **off**
- [ ] Allow deletions — **off**

Apply the same rule to `develop` (optionally allow owners to merge their own PRs after review).

## 6. Commit convention

```text
feat(M2): appointment availability endpoint
fix(M1): refresh token rotation
docs: update repository tree
chore(shared): enable CI
```

## 7. Conflict prevention

- One owner per file — conflicts are rare by design.
- `[SHARED]` files: small PRs, reviewed by another member.
- Never reformat a file you do not own.
- Pull `develop` before opening a PR.
