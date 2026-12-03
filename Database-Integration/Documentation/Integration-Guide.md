# Database Integration Guide

> [SHARED] documentation. Only the M4 schema is implemented; the rest is a plan.

## 1. Ownership

| Owner | Status | Tables |
|---|---|---|
| M1 | planned | users, pets |
| M4 | **implemented** | medicine_categories, medicines, stock_movements (+ `v_medicine_stock` view) |
| M2 | planned | appointments |
| M3 | planned | visits, medical_records |
| M5 | planned | invoices, invoice_items, payments |

The working migration and seed are in `M4-Medicine-Inventory/Database/`.

## 2. Migration order

```text
001 M1  ->  002 M4  ->  003 M2  ->  004 M3  ->  005 M5
```

Rationale:

- `002` is independent, so it was implemented first.
- `003` (planned) references `users` and `pets` (M1).
- `004` (planned) references `appointments` (M2) and `pets` (M1).
- `005` (planned) references users, pets, appointments and visits; invoice items may reference
  `medicines`.

## 3. Rules for future modules

- A foreign key that points outside the owner's tables must be declared in the migration header and
  listed in `SHARED/Documentation/Member-Dependencies.md`.
- Never edit another member's table; add a new numbered migration.
- Seeds must be idempotent and contain no real personal data or credentials.
- Update the ERD when a relationship changes.
- Only one schema is active now: apply `M4-Medicine-Inventory/Database/Migrations/002_create_medicines.sql`
  then `M4-Medicine-Inventory/Database/Seeds/002_medicines.sql`.
