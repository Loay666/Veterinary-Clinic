# Member Dependencies

> [SHARED] documentation. Read before changing an endpoint, payload or foreign key.

## 1. Dependency graph

```text
        M1 (users, pets, auth)
         ^        ^
         |        |
        M2 ------+----------------+
         ^                        |
         |                        |
        M3                        |
         ^                        |
         |                        |
        M5 -----------------------+

        M4 (medicines)  <-- referenced optionally by M5 invoice items
```

| Member | Depends on | Because |
|---|---|---|
| M1 | — | foundation module (identity + pets) |
| M2 | M1 | pets, users (clients and veterinarians) |
| M3 | M1, M2 | pet history, appointment-linked visits |
| M4 | — | standalone catalog referenced optionally by M5 |
| M5 | M1, M2, M3 (M4 optional) | billing references users, pets, appointments, visits and optionally medicines |

## 2. Integration order

1. **M1** merges first (auth + users + pets).
2. **M4** can merge next (standalone catalog).
3. **M2** merges appointments (needs M1).
4. **M3** merges visits and medical records (needs M1, M2).
5. **M5** merges billing last (needs M1, M2, M3; M4 for medicine-linked items).

During parallel development, members may use **seeded temporary ids** (documented in their module
README) and replace them with real API values during integration.

## 3. Cross-module contracts

| Provider | Contract | Consumers |
|---|---|---|
| M1 | `GET /pets`, `GET /users`, user identity, JWT claims | M2, M3, M5 |
| M2 | appointment id/status/time | M3, M5 |
| M3 | visit id, diagnosis, treatment, medical record | M5 |
| M4 | medicine id, stock availability, price | M5 |
| M5 | invoice/payment status | dashboards |

Changes to these contracts require a comment on the dependent member's issue/PR and a docs update.

## 4. Database foreign keys across modules

| From | To | Rule |
|---|---|---|
| appointments.pet_id | pets.id (M1) | required |
| appointments.client_id | users.id (M1) | required |
| appointments.vet_id | users.id (M1, vet) | required |
| visits.pet_id | pets.id (M1) | required |
| visits.appointment_id | appointments.id (M2) | nullable, unique |
| visits.vet_id | users.id (M1, vet) | required |
| medical_records.visit_id | visits.id (M3) | required, unique |
| invoices.user_id | users.id (M1) | required |
| invoices.pet_id | pets.id (M1) | nullable |
| invoices.visit_id | visits.id (M3) | nullable |
| invoice_items.invoice_id | invoices.id (M5) | required |
| invoice_items.medicine_id | medicines.id (M4) | nullable |
| payments.invoice_id | invoices.id (M5) | required |

Full rules and ERD: `Database-Integration/`.
