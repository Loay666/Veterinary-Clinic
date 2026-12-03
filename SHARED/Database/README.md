# SHARED / Database

> **Assembled schema and seed. Maintained by the integration owner, not by individual members.**

No assembled SQL content exists yet; `schema.sql` and `seed.sql` are empty placeholders. The M4
migration/seed inside `M4-Medicine-Inventory/Database/` are implemented.

| File | Purpose |
|---|---|
| `schema.sql` | assembled schema built from the five member migrations |
| `seed.sql` | assembled seed built from the five member seeds |
| `Seeds/000_reset.sql` | idempotent reset helper run before seeds (shared) |

## Assembly order

```text
001 M1 -> 002 M4 -> 003 M2 -> 004 M3 -> 005 M5
```

`002` (medicine_categories, medicines, stock_movements) precedes `005` (billing) because invoice items
may reference medicines.

## Rules

- Members own their migration/seed inside their own folder; they do **not** edit the assembled files.
- After a module migration is merged, the integrator appends it to `schema.sql` in order.
- The assembled files are generated artifacts kept in sync manually in this phase.
- Never edit another module's table; add a new numbered migration instead.
- No credentials or production data in this folder.
