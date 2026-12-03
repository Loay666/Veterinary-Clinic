
# Setup Guide

> [SHARED] documentation.
> **This guide is not executable yet** — the repository has no `package.json`, dependencies or SQL.
> It documents the agreed steps for the implementation phase.

## 1. Prerequisites (planned)

| Tool | Version target |
|---|---|
| Node.js | 20 LTS or newer |
| npm | bundled with Node |
| MySQL | 8.x |
| Git | 2.x |
| Postman | current |
| VS Code | current |

## 2. Repository layout to respect

- Work only inside your `M#-…/` folder (or `SHARED/` via reviewed PR).
- Copy `.env.example` to `.env` locally; never commit `.env`.

## 3. Environment (implementation phase)

```bash
cp .env.example .env
# fill DB_*, JWT_*, VITE_* locally
```

## 4. Database (implementation phase)

1. Create the database `veterinary_clinic`.
2. Apply migrations in the global order: 001 M1 → 002 M4 → 003 M2 → 004 M3 → 005 M5.
3. Run `SHARED/Database/Seeds/000_reset.sql` before seeds for repeatable local runs.
4. Run each member's seed in the same order.

The integration owner maintains `SHARED/Database/schema.sql` and `seed.sql`.

## 5. Backend (implementation phase)

```bash
cd SHARED/Backend
npm install
npm run dev        # or: node App/server.js
```

Health endpoint: `GET /api/v1/health`.

## 6. Frontend (implementation phase)

```bash
cd SHARED/Frontend
npm install
npm run dev
```

Module pages are composed by the shared router into the shared layout.

## 7. Verification checklist

- [ ] Health endpoint returns the success envelope.
- [ ] Login works with a seeded dev account.
- [ ] Each module's listed endpoints respond with the shared envelope.
- [ ] Migrations run in order on a clean database.
- [ ] Tests for the touched module pass.

> These steps are documented only; nothing was installed or executed in the current phase.
