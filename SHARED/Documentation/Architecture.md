# Architecture

> [SHARED] documentation — M4 implemented, M1/M2/M3/M5 still scaffolding.

## 1. Principle

The repository is organized **by member**, not by technical layer. Each top-level `M#` folder is a
vertical slice containing frontend pages, backend layers, database migration, tests and docs.
`SHARED` contains everything that must exist exactly once.

```text
                         +----------------------+
                         |   SHARED (one copy)  |
                         | auth, UI kit, layout |
                         | Express shell, pool  |
                         | schema assembler     |
                         +----------+-----------+
                                    |
     +--------------+---------------+----------------+--------------+
     |              |               |                |              |
   M1 slice       M2 slice        M3 slice         M4 slice       M5 slice
  users/pets    appointments    medical records   medicines      billing
     |              |               |                |              |
     +--------------+-------+-------+----------------+--------------+
                            |
                  Database-Integration (ERD, FK rules)
```

## 2. Frontend composition

- There is **no bundler and no framework**: pages are plain `.html` files served by Express.
- `SHARED/Frontend/Layout/layout.js` injects the header/footer into `[data-layout]` slots.
- `SHARED/Frontend/Auth/` will provide session state and page guards (placeholder until M1).
- Each module page loads its own `Frontend/Scripts/<Page>.js` ES module.
- Page controllers call `SHARED/Frontend/Api/client.js` (a `fetch` wrapper); they never build requests by hand.
- Modules never import each other's frontend files; shared state comes from the API.

Static routing (Express, `SHARED/Backend/App/app.js`):

```text
/modules/M4/*   -> M4-Medicine-Inventory/Frontend/*
/SHARED/Frontend/* -> SHARED/Frontend/*
/               -> redirect to /modules/M4/Pages/MedicineList.html
```

## 3. Backend composition

```text
request
  -> SHARED app (helmet, cors, json, logger)
  -> SHARED routes/index.js  (mounts member routers)
  -> member Routes
  -> SHARED validate middleware
  -> member Controllers
  -> member Services
  -> SHARED Config/database.js (single pool)
```

- Member services own their SQL and business rules.
- Cross-module reads go through the owning module's service/API contract, never through duplicated SQL
  in another member's folder.
- Shared middleware (`authenticate`, `authorize`) enforces identity and roles for every module.

## 4. Data ownership

| Owner | Tables |
|---|---|
| M1 | users, pets |
| M4 | medicines |
| M2 | appointments |
| M3 | visits, medical_records |
| M5 | invoices, invoice_items, payments |
| SHARED | schema_migrations (integration bookkeeping) |

See `Database-Integration/ERD/ERD.md` for relationships.

## 5. Scope of the current phase

- **M4** is implemented end-to-end: HTML/CSS/JS pages, Express CRUD API, a normalized MySQL schema
  (`medicine_categories`, `medicines`, `stock_movements`) and 18 unit tests.
- **M1, M2, M3, M5** are still empty placeholders (documentation + zero-byte files).
- Shared auth is not wired yet; M4 routes are open in local development.
- M4 was verified with the Node test runner, the API health/validation routes, the static pages, and a
  full CRUD/stock run against a local MySQL-compatible server (MariaDB 11.4).
  This machine has no MySQL Server service installed.
