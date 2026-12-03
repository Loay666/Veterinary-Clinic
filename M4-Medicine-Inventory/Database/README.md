# M4 Database — Medicine Management

> Implemented. One table: `medicines`.

| File | Content |
|---|---|
| `Migrations/002_create_medicines.sql` | `medicines` table with unique name, price/stock checks and timestamps |
| `Seeds/002_medicines.sql` | 5 demo medicines, idempotent via `ON DUPLICATE KEY UPDATE` |

## Table

| Column | Type | Rules |
|---|---|---|
| id | INT UNSIGNED | PK, auto increment |
| name | VARCHAR(150) | required, unique |
| category | VARCHAR(80) | nullable |
| description | TEXT | nullable |
| price | DECIMAL(10,2) | required, >= 0 |
| stock_quantity | INT | required, >= 0, default 0 |
| expiry_date | DATE | nullable |
| created_at / updated_at | TIMESTAMP | automatic |

## Order

```text
001 M1 -> 002 M4 -> 003 M2 -> 004 M3 -> 005 M5
```

M4 has no dependency on another module. M5 invoice items may reference `medicines.id`.

## Apply locally

```bash
mysql -u root -p veterinary_clinic < Migrations/002_create_medicines.sql
mysql -u root -p veterinary_clinic < Seeds/002_medicines.sql
```

Rules: only M4 edits these files; never alter another member's table; the assembled
`SHARED/Database/schema.sql` is updated by the integration owner after merge.
