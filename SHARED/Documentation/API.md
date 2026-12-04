# API

All endpoints return JSON. Login sets an HTTP-only `sid` cookie. Staff roles are `ADMIN`,
`VETERINARIAN` and `STAFF`; `OWNER` is the pet-owner role.

## Auth — `features/auth-pets/auth.api.js`

| Method | Path | Who | Body / query |
|---|---|---|---|
| `POST` | `/api/auth/register` | public | `full_name`, `email`, `password`, `phone?` |
| `POST` | `/api/auth/login` | public | `email`, `password` |
| `POST` | `/api/auth/logout` | logged in | — |
| `GET` | `/api/auth/me` | logged in | — |
| `GET` | `/api/auth/users` | staff | `?role=OWNER` or `?role=VETERINARIAN` |

## Pets — `features/auth-pets/pets.api.js`

| Method | Path | Who | Body |
|---|---|---|---|
| `GET` | `/api/pets` | logged in | owners receive only their own pets |
| `POST` | `/api/pets` | logged in | `pet_name`, `species`, `breed?`, `gender?`, `date_of_birth?`, `weight?`, `notes?`, `owner_id?` (staff) |
| `PUT` | `/api/pets/:id` | owner / staff | same fields as `POST` |
| `DELETE` | `/api/pets/:id` | owner / staff | — |

## Appointments — `features/appointments/appointments.api.js`

| Method | Path | Who | Body |
|---|---|---|---|
| `GET` | `/api/appointments` | logged in | owners receive only appointments for their pets |
| `POST` | `/api/appointments` | logged in | `pet_id`, `appointment_date`, `reason?`, `veterinarian_id?` (staff), `status?` (staff) |
| `PATCH` | `/api/appointments/:id` | owner / staff | `status`, `appointment_date?`, `reason?`, `veterinarian_id?` (staff). Owners may only cancel. |

Status values: `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`. Setting `COMPLETED`
creates a visit when none exists.

## Medical records — `features/medical-records/records.api.js`

| Method | Path | Who | Body |
|---|---|---|---|
| `GET` | `/api/records` | staff | visits with pet, owner, vet, diagnoses, treatments and invoice id |
| `POST` | `/api/records` | staff | `pet_id`, `appointment_id?`, `veterinarian_id?`, `visit_date?`, `notes?`, `medical_notes?`, `allergies?`, `diagnosis_name?`, `diagnosis_description?`, `treatment_description?`, `medicine_id?`, `dosage?`, `duration?` |
| `DELETE` | `/api/records/:id` | staff | — (the invoice must be deleted first) |

## Medicines — `features/medicines/medicines.api.js`

| Method | Path | Who | Body |
|---|---|---|---|
| `GET` | `/api/medicines` | staff | `?search=` |
| `POST` | `/api/medicines` | staff | `medicine_name`, `unit_price`, `stock_quantity?`, `reorder_level?`, `description?`, `expiry_date?` |
| `PUT` | `/api/medicines/:id` | staff | same fields as `POST` |
| `PATCH` | `/api/medicines/:id/stock` | staff | `type` (`STOCK_IN`, `DISPENSE`, `RETURN`, `ADJUSTMENT`), `quantity`, `notes?` |
| `DELETE` | `/api/medicines/:id` | staff | — |

## Billing — `features/billing/billing.api.js`

| Method | Path | Who | Body |
|---|---|---|---|
| `GET` | `/api/billing/services` | staff | active services |
| `GET` | `/api/billing/invoices` | staff | invoice list with pet / owner |
| `GET` | `/api/billing/invoices/:id` | staff | invoice with `items[]` and `payments[]` |
| `POST` | `/api/billing/invoices` | staff | `visit_id`, `items[]`, `discount?`, `tax_percent?` |
| `POST` | `/api/billing/invoices/:id/payments` | staff | `amount`, `payment_method` (`CASH`, `CARD`, `BANK_TRANSFER`), `transaction_reference?`, `notes?` |
| `PATCH` | `/api/billing/invoices/:id/status` | staff | `invoice_status` (`DRAFT`, `ISSUED`, `CANCELLED`) |
| `DELETE` | `/api/billing/invoices/:id` | staff | — (returns medicine stock) |

An invoice item is one of:

```json
{ "item_type": "SERVICE", "service_id": 1, "quantity": 1 }
{ "item_type": "MEDICINE", "medicine_id": 1, "quantity": 2 }
```

Prices are read from the database, not from the browser. Tax is
`(subtotal - discount) * tax_percent / 100`.
