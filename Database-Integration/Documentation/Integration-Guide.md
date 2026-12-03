# Database Integration Guide

> [SHARED] documentation. No SQL is implemented in this phase.

## 1. Ownership

| Owner | Migration | Tables |
|---|---|---|
| M1 | `001_create_users_pets.sql` | users, pets |
| M4 | `002_create_medicines.sql` | medicine_categories, medicines, stock_movements (+ `v_medicine_stock` view) |
| M2 | `003_create_appointments.sql` | appointments |
| M3 | `004_create_visits_medical_records.sql` | visits, medical_records |
| M5 | `005_create_billing.sql` | invoices, invoice_items, payments |

`SHARED/Database/` additionally holds `schema_migrations` bookkeeping and the `000_reset.sql` helper.

## 2. Migration order

```text
001 M1  ->  002 M4  ->  003 M2  ->  004 M3  ->  005 M5
```

Rationale:

- `002` is independent, so it can merge early.
- `003` references `users` and `pets` (M1).
- `004` references `appointments` (M2) and `pets` (M1).
- `005` references `users`, `pets`, `appointments` and `visits`; invoice items may reference `medicines`.

## 3. Cross-module foreign keys

Every FK that points outside the owner's tables must be declared in the migration header AND listed
in `SHARED/Documentation/Member-Dependencies.md`. The referencing module waits for the target
migration to be merged before applying.

## 4. Merge procedure

1. Member opens a PR with migration + seed + README update.
2. Reviewer checks: order number, FK targets, charset/collation, idempotent seed.
3. After merge, the integration owner appends the migration to `SHARED/Database/schema.sql` in order.
4. The integration owner appends the seed to `SHARED/Database/seed.sql`.
5. Members re-run `000_reset.sql` locally before seeding.

## 5. Review checklist

- [ ] File name uses the next free number and belongs to the correct owner.
- [ ] No edits to another member's table.
- [ ] Cross-module FKs documented.
- [ ] Seed is idempotent and contains no real personal data or credentials.
- [ ] ERD updated if a relationship changed.
