# SHARED / Database

> **Complete schema implemented in `Migrations/000_create_full_schema.sql`.**

One MySQL database (`veterinary_clinic_db`) covering all 5 modules — 13 tables:
users, pets, appointments, visits, medical_records, diagnoses, medicines,
treatments, medicine_transactions, services, invoices, invoice_items, payments.

Per-module schemas (currently only M4 has its own) live in each module's
`Database/` folder. Migration order if modules are assembled separately:

```text
001 M1 -> 002 M4 -> 003 M2 -> 004 M3 -> 005 M5
```
