# 🐾 Veterinary Clinic — Medicine Inventory

A small university web project: a veterinary clinic medicine inventory built with **plain HTML, CSS and JavaScript**, a small **Node.js/Express** server and **MySQL**.

No React, no build step, no complicated layers.

## Features

- List all medicines and search by name or category
- Add, edit and delete a medicine from one simple form
- Update the stock number directly in the table
- Low-stock (yellow) and out-of-stock (red) badges
- Every stock change is saved as a signed movement in the database

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML + CSS + vanilla JavaScript |
| Backend | Node.js + Express |
| Database | MySQL (`mysql2`) |

## Project structure

```text
Veterinary-Clinic/
├── package.json
├── .env.example
├── M4-Medicine-Inventory/        ← the working module
│   ├── server.js                 the backend: Express + MySQL + all API routes
│   ├── Frontend/                 index.html, style.css, app.js
│   ├── Database/                 schema + demo data
│   └── README.md
├── M1-User-Pet-Management/       README only (not implemented)
├── M2-Appointment-Scheduling/    README only (not implemented)
├── M3-Medical-Records/           README only (not implemented)
├── M5-Billing-Payment/           README only (not implemented)
├── SHARED/                       reserved folders (READMEs only)
└── Database-Integration/         ERD and migration order
```

The **backend** is `M4-Medicine-Inventory/server.js`. One Express file creates the server,
connects to MySQL and contains every API route. It also serves the static page, so the whole app
runs with a single `npm start`.

Only **M4** is implemented. M1, M2, M3 and M5 contain a short README only (no code yet).

## Run it

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create the database and load the schema + demo data:

   ```bash
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS veterinary_clinic"
   mysql -u root -p veterinary_clinic < M4-Medicine-Inventory/Database/Migrations/002_create_medicines.sql
   mysql -u root -p veterinary_clinic < M4-Medicine-Inventory/Database/Seeds/002_medicines.sql
   ```

3. Create your `.env` from the example and set your MySQL password:

   ```bash
   cp .env.example .env
   ```

4. Start the server:

   ```bash
   npm start
   ```

5. Open <http://localhost:5000>

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/medicines?search=` | List / search medicines |
| POST | `/api/medicines` | Add a medicine |
| PUT | `/api/medicines/:id` | Update a medicine |
| PATCH | `/api/medicines/:id/stock` | Set the stock number |
| DELETE | `/api/medicines/:id` | Delete a medicine |

Example body:

```json
{
  "name": "Amoxicillin 250mg",
  "category": "Antibiotic",
  "price": 12.5,
  "stock_quantity": 40,
  "expiry_date": "2027-06-30",
  "description": "Broad-spectrum antibiotic."
}
```

## Database (normalized, 3NF)

```text
medicine_categories 1 ──< medicines 1 ──< stock_movements
                              │
                              └── v_medicine_stock (view)
```

- `medicine_categories` — one row per category (no repeated category names).
- `medicines` — medicine details, linked to a category by `category_id`.
- `stock_movements` — every stock change as a signed `change_qty` (+ / −).
- `v_medicine_stock` — read-only view that calculates `stock_quantity = SUM(change_qty)`.

The current stock is **never stored twice**: setting a new stock value inserts a movement, so the sum of movements is always the real stock.

## Notes

- Authentication is not implemented yet (that belongs to M1). The M4 routes are open locally.
- The site and the API run on the same server, so there is no CORS or second dev server.
- No secrets are committed; `.env` is ignored by Git.
