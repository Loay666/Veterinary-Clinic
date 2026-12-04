# Veterinary Clinic

A small veterinary clinic web app: **one PostgreSQL database**, **one Express backend**, and **two
role-based interfaces** (doctor/admin and pet owner). Plain HTML, CSS and JavaScript — no
frameworks and no build step.

Live demo: <https://veterinary-clinic-gilt.vercel.app>

## What it does

| Feature | Folder | Doctor / admin | Pet owner |
|---|---|---|---|
| Login, create account | `features/auth-pets/` | ✅ | ✅ |
| Pets | `features/auth-pets/` | ✅ all pets | ✅ own pets |
| Appointments | `features/appointments/` | ✅ manage / change status | ✅ book / cancel |
| Medical records | `features/medical-records/` | ✅ visits, diagnoses, treatments | — |
| Medicines | `features/medicines/` | ✅ stock, prices, expiry | — |
| Billing | `features/billing/` | ✅ invoices, payments | — |

Everything is a **tab inside a dashboard**, not a separate page per action.

## Repository layout

```text
Veterinary-Clinic/
├── backend/
│   └── backend.js                 the only backend file (Express + PostgreSQL + sessions)
├── features/
│   ├── auth-pets/                 login/register + pets
│   │   ├── auth.api.js
│   │   ├── pets.api.js
│   │   ├── auth.ui.js
│   │   └── pets.ui.js
│   ├── appointments/              booking, status changes
│   ├── medical-records/           visits, diagnoses, treatments
│   ├── medicines/                 catalogue + stock
│   └── billing/                   invoices + payments
├── frontend/
│   ├── index.html                 login / create account
│   ├── admin.html                 doctor dashboard (all feature tabs)
│   ├── user.html                  pet-owner dashboard (pets + appointments)
│   ├── app.js                     shared browser helpers
│   └── style.css
├── api/
│   └── index.js                   Vercel serverless entry (exports the app)
├── public/                        empty static output used by Vercel
├── vercel.json                    Vercel routing / file bundling
├── SHARED/
│   └── Database/
│       ├── Migrations/000_create_full_schema.sql   ← the only database file
│       └── README.md
├── .env.example
├── package.json
└── README.md
```

There are **no SQL files anywhere else**. Every feature uses the same database,
`veterinary_clinic_db`.

## 1. Install

```bash
npm install
```

## 2. Create the database

Any PostgreSQL server works (Neon, Supabase, Railway, Aiven, or a local install). Run the single
schema file:

```bash
psql "$DATABASE_URL" -f SHARED/Database/Migrations/000_create_full_schema.sql
```

The file creates all tables and the demo data. It is safe to run again.

For a local PostgreSQL:

```bash
createdb veterinary_clinic_db
psql -d veterinary_clinic_db -f SHARED/Database/Migrations/000_create_full_schema.sql
```

## 3. Configure the connection

```bash
cp .env.example .env
```

Then edit `.env` for a local database:

```ini
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=veterinary_clinic_db
DB_USER=postgres
DB_PASSWORD=your_password
SESSION_SECRET=a-long-random-string
```

Or set a single hosted connection string instead of the `DB_*` values:

```ini
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
DB_SSL=true
SESSION_SECRET=a-long-random-string
```

## 4. Run

```bash
npm start
```

Open <http://localhost:5000>.

## 5. Deploy on Vercel

The project is already configured for Vercel (`api/index.js` + `vercel.json`). Vercel does not
host PostgreSQL itself, but its Marketplace offers **Neon Postgres** with a free plan:

1. Import the repository in Vercel (or run `npx vercel link`).
2. In the project, open **Storage** → **Create Database** → **Neon**, and connect it to the
   project. Vercel adds `DATABASE_URL` automatically.
3. Run the schema once against that database:
   ```bash
   psql "$DATABASE_URL" -f SHARED/Database/Migrations/000_create_full_schema.sql
   ```
4. Add `SESSION_SECRET` (a long random string) in **Settings → Environment Variables**.
5. Deploy. Every request is rewritten to the Express app, logins use signed stateless cookies so
   they work across serverless instances, and only `frontend/` + `*.ui.js` are served publicly.

## Demo credentials

These accounts are created by the seed section at the bottom of
**`SHARED/Database/Migrations/000_create_full_schema.sql`** — look for the banner
`DEMO USERS (credentials)`.

| Role | Email | Password | Opens |
|---|---|---|---|
| Doctor / admin | `admin@vetclinic.local` | `admin123` | `admin.html` |
| Veterinarian | `sara@vetclinic.local` | `vet123` | `admin.html` |
| Pet owner | `ahmed@vetclinic.local` | `user123` | `user.html` |

### Where to change them

In `000_create_full_schema.sql`, find the `INSERT INTO users` block. Each row stores a SHA-256
hex hash of `email:password`. Generate a new hash:

```bash
node -e "console.log(require('crypto').createHash('sha256').update('admin@vetclinic.local:NEW_PASSWORD').digest('hex'))"
```

Paste it into the matching `password_hash` value and run the SQL file again. The email in the hash
and the email column must be identical (lowercase). New pet owners can also use **Create account**
on the login page — the backend hashes their password automatically.

> The password hash is demo-grade (`SHA-256` of `email:password`), not production security.

## How the app works

- `backend/backend.js` creates the PostgreSQL pool, reads the `.env` file, signs an HTTP-only
  session cookie (no server-side session store) and mounts one router per feature.
- Every change made in the UI goes through the API and is written to PostgreSQL immediately —
  there is no local storage or fake data.
- When the doctor sets an appointment to `COMPLETED`, a visit is created automatically, so it can
  be recorded and billed.
- Creating an invoice sells medicines: stock is reduced and a `DISPENSE` movement is logged.
  Deleting that invoice returns the stock.

## API (summary)

| Method | Path | Who |
|---|---|---|
| `POST` | `/api/auth/register` | public |
| `POST` | `/api/auth/login` | public |
| `POST` | `/api/auth/logout` | logged in |
| `GET` | `/api/auth/me` | logged in |
| `GET` | `/api/auth/users?role=OWNER` | staff |
| `GET/POST` | `/api/pets` | logged in |
| `PUT/DELETE` | `/api/pets/:id` | owner / staff |
| `GET/POST` | `/api/appointments` | logged in |
| `PATCH` | `/api/appointments/:id` | owner (cancel) / staff |
| `GET/POST` | `/api/records` | staff |
| `DELETE` | `/api/records/:id` | staff |
| `GET/POST` | `/api/medicines` | staff |
| `PUT/DELETE` | `/api/medicines/:id` | staff |
| `PATCH` | `/api/medicines/:id/stock` | staff |
| `GET` | `/api/billing/services` | staff |
| `GET/POST` | `/api/billing/invoices` | staff |
| `GET` | `/api/billing/invoices/:id` | staff |
| `POST` | `/api/billing/invoices/:id/payments` | staff |
| `PATCH` | `/api/billing/invoices/:id/status` | staff |
| `DELETE` | `/api/billing/invoices/:id` | staff |

## Notes

- Run the SQL file once before `npm start`; the backend does not create tables.
- Login sessions are signed cookies (7 days) and need `SESSION_SECRET` set in production.
- The app uses relative URLs only, so it can be deployed behind a normal web host later.
