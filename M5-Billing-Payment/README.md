# M5 — Billing & Payment

> **Implemented.** Billing and payment management module for the Veterinary Clinic system.

## Database

M5 runs on the **shared database schema** (`SHARED/Database/Migrations/000_create_full_schema.sql`,
database `veterinary_clinic_db`). It uses the team's agreed tables:

- `invoices` — `invoice_id` PK, `visit_id` (required → M3 `visits`), `created_by` (required → M1 `users`)
- `invoice_items` — `item_id` PK, `item_type` = `SERVICE` (→ `services.service_id`) or `MEDICINE` (→ `medicines.medicine_id`, M4)
- `payments` — `payment_id` PK, `received_by` (required → M1 `users`)

Real foreign keys are enforced by the shared schema — every invoice needs a valid
`visit_id` and `created_by`, every payment a valid `received_by`, and every item a
valid `service_id` or `medicine_id`.

Demo seed (`Database/Seeds/005_billing.sql`) inserts the minimum parent rows
(users, pets, visits, medicines, services) plus 3 invoices, 9 items and 3 payments.

## Features

- **Invoice Management**: Create, view, edit, issue/cancel, and delete invoices
- **Invoice Items**: Add SERVICE and MEDICINE items with automatic line totals
- **Payment Recording**: Transactional payments with overpayment protection
- **Payment History**: Full history per invoice
- **Automatic Calculations**: Subtotal, discount, tax, total, paid, remaining, payment status
- **Search & Filter**: By invoice number, invoice status, payment status
- **Reference dropdowns**: Visits, staff users, medicines and services loaded from the shared tables

## Tech Stack

- **Backend**: Node.js + Express + MySQL (mysql2)
- **Frontend**: Plain HTML + CSS + JavaScript (no frameworks)
- **Database**: MySQL 8.x, shared schema `veterinary_clinic_db`

## Project Structure

```
M5-Billing-Payment/
├── server.js                          # Express server + all API routes
├── Frontend/
│   ├── index.html                     # Main billing interface
│   ├── style.css                      # Styles matching team design
│   └── app.js                         # Frontend logic
├── Database/
│   └── Seeds/
│       └── 005_billing.sql            # Demo data (shared schema)
└── README.md                          # This file
```

## API Endpoints

### Invoices

- `GET /api/invoices` — list (search/status/payment_status filters)
- `GET /api/invoices/:id` — details + items
- `POST /api/invoices` — create (`visit_id`, `created_by` required)
- `PUT /api/invoices/:id` — update visit/created_by/discount/tax
- `DELETE /api/invoices/:id` — delete (items + payments removed in one transaction)
- `PATCH /api/invoices/:id/status` — DRAFT / ISSUED / CANCELLED

### Invoice Items

- `GET /api/invoices/:id/items`
- `POST /api/invoices/:id/items` — SERVICE needs `service_id`, MEDICINE needs `medicine_id`
- `DELETE /api/invoices/:id/items/:itemId`

### Payments

- `GET /api/invoices/:id/payments`
- `POST /api/invoices/:id/payments` — `amount`, `payment_method`, `received_by` required

### Reference data

- `GET /api/visits` — visits for the invoice form
- `GET /api/users` — active staff for created_by / received_by
- `GET /api/medicines` — shared medicines table
- `GET /api/services` — active services

## Business Logic

1. **Line Total** = `quantity × unit_price`
2. **Subtotal** = sum of line totals
3. **Total** = `subtotal - discount + tax` (clamped ≥ 0)
4. **Paid** = sum of payments; **Remaining** = `total - paid` (clamped ≥ 0)
5. **Payment Status**: UNPAID / PARTIALLY_PAID / PAID (auto-recalculated)
6. **Validation**: no overpayment, no payments/items on cancelled invoices,
   one invoice per visit, all FK references must exist

## Setup

```bash
# 1. MySQL running, then create the shared schema once:
mysql -u root -p < SHARED/Database/Migrations/000_create_full_schema.sql

# 2. M5 demo data (includes placeholder parent rows):
mysql -u root -p veterinary_clinic_db < M5-Billing-Payment/Database/Seeds/005_billing.sql

# 3. .env in project root (see .env.example), then:
npm run start:m5        # http://localhost:5001
```

## Integration Notes

- M5 consumes M3 `visits`, M1 `users`, M4 `medicines` and shared `services` directly —
  the shared schema enforces all foreign keys, so no placeholder ids are needed at
  the database level (the seed file provides demo parent rows for now).
- The old per-module migration `005_create_billing.sql` was removed; M5 now uses the
  shared schema only.
