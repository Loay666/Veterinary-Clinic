# Database (scaffolding)

> [SHARED] folder. **No SQL schema, migration or seed content exists yet.**

This folder holds the database work of all five members. Each member will implement only their
own migration and seed files during the implementation phase.

## Planned files and owners

| File | Owner | Planned tables / content |
|---|---|---|
| `schema.sql` | SHARED | full schema assembled from all migrations |
| `seed.sql` | SHARED | full demo data assembled from all seeds |
| `migrations/001_create_roles_users_owners_pets.sql` | M1 | Roles, User, Owner, Pet |
| `migrations/002_create_medicines.sql` | M4 | Medicine (categories, stock, expiry) |
| `migrations/003_create_appointments.sql` | M2 | Vet Schedule, Availability, Appointment, Appointment Status |
| `migrations/004_create_medical_records.sql` | M3 | Visit, Diagnosis, Treatment, Prescription |
| `migrations/005_create_billing.sql` | M5 | Invoice, InvoiceItem, Payment |
| `seeds/001_roles_users_owners_pets.sql` | M1 | roles + users + owners + pets |
| `seeds/002_medicines.sql` | M4 | medicines |
| `seeds/003_appointments.sql` | M2 | schedules + appointments |
| `seeds/004_medical_records.sql` | M3 | visits + diagnoses + treatments + prescriptions |
| `seeds/005_billing.sql` | M5 | invoices + items + payments |

## Planned order

`001 (M1) → 002 (M4) → 003 (M2) → 004 (M3) → 005 (M5)`

`002` must run before `004` because prescriptions reference medicines.
`005` runs last because billing references owners, pets, appointments and visits.

## Rules

1. Only the owner edits their migration/seed file.
2. Cross-module foreign keys are allowed but must be documented in the file header.
3. Never drop another module's table — add a new numbered migration instead.
4. `schema.sql` / `seed.sql` are assembled and maintained jointly; section headers keep ownership clear.
5. No real credentials or production data in this folder.
