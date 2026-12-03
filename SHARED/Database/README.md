# SHARED / Database

> **Reserved for the assembled database. Currently empty.**

The only implemented schema lives in `M4-Medicine-Inventory/Database/`:

- `Migrations/002_create_medicines.sql` — 3 tables + 1 view
- `Seeds/002_medicines.sql` — demo data

When M1, M2, M3 or M5 add their own migration, the integration owner can assemble all of them here
in this order:

```text
001 M1 -> 002 M4 -> 003 M2 -> 004 M3 -> 005 M5
```
