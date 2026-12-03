
# Architecture

> [SHARED] documentation — scaffolding phase.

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

- `SHARED/Frontend/App/` bootstraps React Router.
- `SHARED/Frontend/Auth/` provides session state and route guards.
- `SHARED/Frontend/Layout/` wraps every authenticated page.
- A member page imports shared UI/layout and its own module components.
- Module API wrappers call `SHARED/Frontend/Api/client.js`; pages never call Axios directly.
- Modules never import each other's frontend files; shared state comes from the API.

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
| M1 | roles, users, refresh_tokens, owners, pets |
| M4 | medicines |
| M2 | vet_schedules, vet_time_offs, appointments, appointment_status_history |
| M3 | visits, diagnoses, treatments, prescriptions |
| M5 | invoices, invoice_items, payments |
| SHARED | schema_migrations (integration bookkeeping) |

See `Database-Integration/ERD/ERD.md` for relationships.

## 5. Non-goals (current phase)

No application code, no SQL implementation, no dependency installation, no build, no runtime.
