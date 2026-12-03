# Migration & Seed Order

> [SHARED] documentation. `002` (M4) is implemented as a normalized 3-table schema; the other files are empty placeholders.

| Step | Owner | Migration | Seed | Tables |
|---|---|---|---|---|
| 1 | M1 | `M1-User-Pet-Management/Database/Migrations/001_create_users_pets.sql` | `M1-User-Pet-Management/Database/Seeds/001_users_pets.sql` | users, pets |
| 2 | M4 | `M4-Medicine-Inventory/Database/Migrations/002_create_medicines.sql` | `M4-Medicine-Inventory/Database/Seeds/002_medicines.sql` | medicine_categories, medicines, stock_movements |
| 3 | M2 | `M2-Appointment-Scheduling/Database/Migrations/003_create_appointments.sql` | `M2-Appointment-Scheduling/Database/Seeds/003_appointments.sql` | appointments |
| 4 | M3 | `M3-Medical-Records/Database/Migrations/004_create_visits_medical_records.sql` | `M3-Medical-Records/Database/Seeds/004_visits_medical_records.sql` | visits, medical_records |
| 5 | M5 | `M5-Billing-Payment/Database/Migrations/005_create_billing.sql` | `M5-Billing-Payment/Database/Seeds/005_billing.sql` | invoices, invoice_items, payments |
| — | SHARED | `SHARED/Database/Seeds/000_reset.sql` | — | reset helper |

```text
000 reset -> 001 M1 -> 002 M4 -> 003 M2 -> 004 M3 -> 005 M5
```

## Rules

- Numbers are global and never reused.
- A member never renumbers another member's file.
- Seeds run after their matching migration; dependent seeds run after their target module.
- The assembled `SHARED/Database/schema.sql` mirrors this order exactly.
