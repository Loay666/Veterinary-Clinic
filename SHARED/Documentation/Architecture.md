# Architecture

> [SHARED] documentation — M4 is implemented; M1, M2, M3 and M5 are not implemented yet.

## 1. Principle

The repository is organized **by member**. Each top-level `M#` folder belongs to one student and
contains that module's frontend, backend, database files and documentation. `SHARED` is for code that
must exist exactly once, and `Database-Integration` documents how the modules fit together.

## 2. Current shape (deliberately small)

```text
M4-Medicine-Inventory/
├── server.js          Express server + MySQL connection + all routes
├── Frontend/
│   ├── index.html     table, search and add/edit form
│   ├── style.css      one stylesheet
│   └── app.js         one script (list, search, CRUD, stock)
└── Database/
    ├── Migrations/002_create_medicines.sql
    └── Seeds/002_medicines.sql
```

- One Express process serves both the API and the static page on port `5000`.
- No bundler, no framework, no controllers/services/middleware layers.
- The page is plain HTML + CSS + JavaScript and uses `fetch`.

## 3. Request flow

```text
browser (app.js)
  -> fetch /api/medicines
  -> Express route in server.js
  -> mysql2 pool
  -> MySQL tables (medicine_categories, medicines, stock_movements)
  -> v_medicine_stock view (SUM of stock movements)
  -> JSON response -> table re-render
```

## 4. Data ownership

| Owner | Tables |
|---|---|
| M1 (planned) | users, pets |
| M4 (implemented) | medicine_categories, medicines, stock_movements |
| M2 (planned) | appointments |
| M3 (planned) | visits, medical_records |
| M5 (planned) | invoices, invoice_items, payments |

See `Database-Integration/ERD/ERD.md` for relationships.

## 5. Scope of the current phase

- **M4** is implemented end-to-end: one HTML page, one script, one stylesheet, an Express CRUD API
  and a normalized MySQL schema.
- **M1, M2, M3, M5** are not implemented yet; each folder contains a short README only.
- Shared authentication is not wired yet; M4 routes are open in local development.
- M4 was executed against a local MySQL-compatible server (MariaDB 11.4). This machine has no
  MySQL Server service installed, so the same SQL files can be run with MySQL 8 by the user.
