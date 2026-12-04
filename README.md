# Veterinary Clinic

A small veterinary clinic web app: **one MySQL database**, **one Express backend**, and **two
role-based interfaces** (doctor/admin and pet owner). Plain HTML, CSS and JavaScript — no
frameworks and no build step.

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
│   └── backend.js                 the only backend file (Express + MySQL + sessions)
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

```bash
mysql -u root -p < SHARED/Database/Migrations/000_create_full_schema.sql
```

The file creates the `veterinary_clinic_db` database, all tables and the demo data. It is safe to
run again.

## 3. Configure the connection

```bash
cp .env.example .env
```

Then edit `.env`:

```ini
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=veterinary_clinic_db
DB_USER=root
DB_PASSWORD=your_password
```

## 4. Run

```bash
npm start
```

Open <http://localhost:5000>.

## 5. Deploy on Vercel

Vercel runs the Node app, but it does **not** provide MySQL. You need any hosted
MySQL (Aiven, TiDB Cloud Serverless, Railway, PlanetScale, or your own server).

1. Create the hosted database and run the single schema against it:
   ```bash
   mysql -h YOUR_HOST -P 3306 -u YOUR_USER -p < SHARED/Database/Migrations/000_create_full_schema.sql
   ```
2. Import this GitHub repository in Vercel (or run `npx vercel`).
3. Add these Environment Variables in the Vercel project:
   | Name | Value |
   |---|---|
   | `DATABASE_URL` | `mysql://user:password@host:3306/veterinary_clinic_db` |
   | `DB_SSL` | `true` (most hosted MySQL providers require TLS) |
   | `SESSION_SECRET` | a long random string |
4. Deploy. `api/index.js` + `vercel.json` are already configured — every request
   goes to the same Express app, and logins use signed stateless cookies so they
   work across Vercel's serverless instances.

> If your provider needs extra TLS settings, start from `DB_SSL=true`; set
> `DB_SSL=false` only for a database that does not use SSL.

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

In `000_create_full_schema.sql`, find the `INSERT INTO users` block and edit the plain password
inside `SHA2(...)`:

```sql
INSERT INTO users (user_id, full_name, email, password_hash, phone, role) VALUES
  (1, 'Dr. Clinic Admin', 'admin@vetclinic.local',
      SHA2(CONCAT('admin@vetclinic.local', ':admin123'), 256), '01000000001', 'ADMIN'),
  ...
```

The email in the `CONCAT` and the email column must be identical. Run the SQL file again after
editing it. New pet owners can also use **Create account** on the login page.

> The password hash is demo-grade (`SHA-256` of `email:password`), not production security.

## How the app works

- `backend/backend.js` creates the MySQL pool, reads the `.env` file, signs an HTTP-only session
  cookie (no server-side session store) and mounts one router per feature.
- Every change made in the UI goes through the API and is written to MySQL immediately — there is
  no local storage or fake data.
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
