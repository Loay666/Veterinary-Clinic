# Setup Guide

> [SHARED] documentation.
> The M4 slice is **runnable**. M1, M2, M3 and M5 have no code yet.

## 1. Prerequisites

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

## 3. Environment

```bash
cp .env.example .env
# fill DB_*, JWT_* locally (JWT_* is only needed once M1 lands)
```

`PORT` defaults to `5000`, `CORS_ORIGIN` to `http://localhost:5173`, `DB_NAME` to `veterinary_clinic`.

## 4. Database

1. Create the database `veterinary_clinic`.
2. Apply migrations in the global order: 001 M1 → 002 M4 → 003 M2 → 004 M3 → 005 M5.
   Today only `002_create_medicines.sql` contains SQL.
3. Run `SHARED/Database/Seeds/000_reset.sql` before seeds for repeatable local runs.
4. Run each member's seed in the same order (`002_medicines.sql` exists today).

The integration owner maintains `SHARED/Database/schema.sql` and `seed.sql`.

## 5. Backend + frontend (one server)

The Express app serves both the API and the static HTML pages, so there is only one process:

```bash
# from the repository root
npm install
npm run dev            # nodemon, or: npm start
```

- API: `http://localhost:5000/api/v1`
- UI:  `http://localhost:5000/` → redirects to `/modules/M4/Pages/MedicineList.html`
- Health: `GET /api/v1/health`

## 6. Checks that do not need a database

```bash
npm test    # 18 validation/guard/stock-math tests with the built-in node:test runner
```

## 7. Verification checklist

- [x] Health endpoint returns the success envelope.
- [x] Validation errors return `400` with an `errors` array.
- [x] Unknown routes return the `404` envelope.
- [x] M4 unit tests pass.
- [x] Static pages are served by Express.
- [ ] Login works with a seeded dev account (blocked on M1).
- [x] Medicine CRUD against a real server (MariaDB 11.4, MySQL-compatible).
- [ ] All migrations run in order on a clean database (only `002` exists).
