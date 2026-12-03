# [M4] Medicine Management

> **Implemented module.** Plain **HTML + CSS + JavaScript** frontend, **Node.js + Express** API,
> **MySQL** database. No React, no JSX, no bundler.
> M1, M2, M3 and M5 remain empty placeholders.

| Field | Value |
|---|---|
| Member | M4 |
| Module | Medicine Management |
| Branch | `feature/M4-medicine` |
| Folder | `M4-Medicine-Inventory/` |
| API base | `/api/v1/medicines` |
| UI base | `/modules/M4/Pages/` |

## What is implemented

| Area | Feature |
|---|---|
| Frontend | Medicine list with search + pagination |
| Frontend | Add medicine |
| Frontend | Edit medicine |
| Frontend | Medicine details |
| Frontend | Stock management |
| Backend | Medicine CRUD (list, get, create, update, delete) |
| Backend | Search by name/category |
| Backend | Stock quantity update, recorded as a signed movement |
| Backend | Stock movement history per medicine |
| Database | Normalized 3NF schema: `medicine_categories`, `medicines`, `stock_movements` + `v_medicine_stock` view |
| Tests | 18 validation/guard/stock-math tests (Node test runner) |

## Folder map

```text
M4-Medicine-Inventory/
├── Frontend/
│   ├── Pages/
│   │   ├── MedicineList.html
│   │   ├── AddEditMedicine.html
│   │   ├── MedicineDetails.html
│   │   └── StockManagement.html
│   ├── Scripts/
│   │   ├── dom.js                 (escape + query helpers)
│   │   ├── layout.js              (M4 nav config)
│   │   ├── MedicineList.js
│   │   ├── AddEditMedicine.js
│   │   ├── MedicineDetails.js
│   │   └── StockManagement.js
│   ├── Components/
│   │   ├── MedicineForm.js
│   │   ├── MedicineTable.js
│   │   └── StockBadge.js
│   ├── Styles/medicine.css
│   └── Assets/.gitkeep
├── Backend/
│   ├── Routes/medicines.routes.js
│   ├── Controllers/medicines.controller.js
│   ├── Services/medicines.service.js
│   ├── Middleware/stockGuard.js
│   ├── Utils/stockMath.js
│   └── Validation/medicines.validation.js
├── Database/
│   ├── Migrations/002_create_medicines.sql
│   ├── Seeds/002_medicines.sql
│   └── README.md
├── Documentation/{README.md,API-Contract.md}
├── Tests/{medicines.test.js,stock.test.js,stockMath.test.js,README.md}
└── README.md
```

The page header/footer, fetch client and shared styles come from `SHARED/` — they are **not copied**
into this folder.

## Run it

Prerequisites: Node.js 20+, MySQL 8.x.

```bash
# from the repository root
npm install

cp .env.example .env
# edit .env: DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD

# create the database (once)
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS veterinary_clinic"

# apply M4 schema + demo data
mysql -u root -p veterinary_clinic < M4-Medicine-Inventory/Database/Migrations/002_create_medicines.sql
mysql -u root -p veterinary_clinic < M4-Medicine-Inventory/Database/Seeds/002_medicines.sql

# start the API + static frontend
npm run dev
```

Open: **http://localhost:5000** (redirects to the medicines page).

The Express server serves the UI, so there is no second dev server and no CORS setup.

## API

All responses use `{ success, message, data }`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/medicines?search=&page=1&limit=10` | List / search |
| POST | `/api/v1/medicines` | Create |
| GET | `/api/v1/medicines/:id` | Details |
| PATCH | `/api/v1/medicines/:id` | Update |
| DELETE | `/api/v1/medicines/:id` | Delete |
| PATCH | `/api/v1/medicines/:id/stock` | Set stock quantity (recorded as a movement) |
| GET | `/api/v1/medicines/:id/movements` | Stock movement history |

Create body:

```json
{
  "name": "Amoxicillin 250mg",
  "category": "Antibiotic",
  "description": "Capsules",
  "price": 12.5,
  "stock_quantity": 40,
  "expiry_date": "2027-06-30"
}
```

Stock body:

```json
{ "quantity": 25 }
```

## Authentication

M4 depends on M1 for authentication. Until M1 provides the shared `authenticate` /
`authorize` middleware, the medicine endpoints are open for local development. Wiring them later is a
one-line change per route, without touching the service layer.

## Tests and checks

```bash
npm test
```

Runs `node --test` over `M4-Medicine-Inventory/Tests` (validation, stock guard and stock math).
No database needed.

## Normalized database

`002_create_medicines.sql` creates a 3NF schema instead of one flat table:

- `medicine_categories` — one row per category (no repeated category text).
- `medicines` — medicine facts, with `category_id` as a foreign key.
- `stock_movements` — every stock change as a signed delta (`initial`, `adjustment`, `manual`).
- `v_medicine_stock` — view that exposes `stock_quantity = SUM(change_qty)`.

Current stock is never stored twice: setting a stock value inserts a signed movement, so the movement
log is the single source of truth. See `Database/README.md` for the full normalization notes.

## Verification status

| Check | Result |
|---|---|
| 18 unit tests | passed |
| API boot + `/api/v1/health` | passed |
| Validation error envelope (400) | passed |
| Unknown route envelope (404) | passed |
| Migration + seed on a real server | passed (MariaDB 11.4, MySQL-compatible) |
| 16 CRUD/stock/movement integration checks | passed (create, search, update, stock, history, delete) |
| UI add + UI stock update in a browser | passed |
| Frontend in a browser | served as static HTML/CSS/JS (no build step) |

The machine has no MySQL Server service installed; the database integration was executed against a
portable **MariaDB 11.4** instance (same SQL dialect and the exact MySQL migration/seed files).

## Integration contract

**Depends on:** M1 (users/pets) for authentication and identity.
**Provides:** medicine CRUD, search, stock quantity — referenced optionally by M5 invoice items.

Global migration order: `001 M1 → 002 M4 → 003 M2 → 004 M3 → 005 M5`.
