# M4 Database — Medicine Management

> Implemented **normalized relational schema (3NF)**: 3 tables + 1 read-only view.

| File | Content |
|---|---|
| `Migrations/002_create_medicines.sql` | `medicine_categories`, `medicines`, `stock_movements` and the `v_medicine_stock` view |
| `Seeds/002_medicines.sql` | 5 categories, 5 medicines and their opening stock movements (idempotent) |

## Tables

### `medicine_categories`

| Column | Type | Rules |
|---|---|---|
| id | INT UNSIGNED | PK, auto increment |
| name | VARCHAR(80) | required, unique |
| description | VARCHAR(255) | nullable |
| created_at | TIMESTAMP | automatic |

### `medicines`

| Column | Type | Rules |
|---|---|---|
| id | INT UNSIGNED | PK, auto increment |
| name | VARCHAR(150) | required, unique |
| category_id | INT UNSIGNED | FK → `medicine_categories.id`, nullable, `ON DELETE SET NULL` |
| description | TEXT | nullable |
| price | DECIMAL(10,2) | required, `CHECK (price >= 0)` |
| expiry_date | DATE | nullable |
| created_at / updated_at | TIMESTAMP | automatic |

### `stock_movements`

| Column | Type | Rules |
|---|---|---|
| id | INT UNSIGNED | PK, auto increment |
| medicine_id | INT UNSIGNED | FK → `medicines.id`, `ON DELETE CASCADE` |
| change_qty | INT | signed change, `CHECK (change_qty <> 0)` |
| reason | VARCHAR(30) | `initial`, `adjustment`, `manual` |
| note | VARCHAR(255) | nullable |
| created_at | TIMESTAMP | automatic |

## View

`v_medicine_stock` = `medicines` ⨝ `medicine_categories` ⨝ aggregated `stock_movements`, exposing
`stock_quantity = SUM(change_qty)`.

## Normalization

| Form | How it is satisfied |
|---|---|
| 1NF | Every column is atomic; no repeating groups or comma-separated lists. |
| 2NF | Each table has a single-column primary key; every non-key column depends on the whole key. |
| 3NF | Category text is moved to `medicine_categories`; no non-key column depends on another non-key column. |
| No redundancy | Current stock is **not** stored on `medicines`. It is derived with `SUM(change_qty)`, so the medicine row and the movement log can never disagree. |

Writing a new stock value therefore inserts a **signed movement**:

```text
delta = target_quantity - current_quantity
INSERT INTO stock_movements (medicine_id, change_qty, reason) VALUES (?, delta, 'manual')
```

## Relationships

```text
medicine_categories 1 ──< medicines 1 ──< stock_movements
```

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

Both files are safe to re-run (`CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE VIEW`,
`ON DUPLICATE KEY UPDATE`). The seed only inserts opening stock when a medicine has no movements yet.

Rules: only M4 edits these files; never alter another member's table; the assembled
`SHARED/Database/schema.sql` is updated by the integration owner after merge.
