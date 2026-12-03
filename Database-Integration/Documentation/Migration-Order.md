# Migration & Seed Order

> Only **step 2 (M4)** is implemented today. The other steps are planned.

| Step | Owner | Status | Migration / Seed | Tables |
|---|---|---|---|---|
| 1 | M1 | planned | `001_create_users_pets.sql` | users, pets |
| 2 | M4 | **implemented** | `M4-Medicine-Inventory/Database/` (`002_create_medicines.sql` + `002_medicines.sql`) | medicine_categories, medicines, stock_movements |
| 3 | M2 | planned | `003_create_appointments.sql` | appointments |
| 4 | M3 | planned | `004_create_visits_medical_records.sql` | visits, medical_records |
| 5 | M5 | planned | `005_create_billing.sql` | invoices, invoice_items, payments |

```text
001 M1 -> 002 M4 -> 003 M2 -> 004 M3 -> 005 M5
```

## Rules

- Numbers are global and never reused.
- A member never renumbers another member's file.
- Seeds run after their matching migration; dependent seeds run after their target module.
- If the other modules are implemented later, the integration owner can assemble all migrations in
  this order inside `SHARED/Database/`.
