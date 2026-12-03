
# Member Dependencies

> [SHARED] documentation. Read before changing an endpoint, payload or foreign key.

## 1. Dependency graph

```text
        M1 (users, owners, pets, auth)
         ^        ^              ^
         |        |              |
        M2 ------+--------------+
         ^                       |
         |                       |
        M3 -----> M4 (medicines) |
         ^                       |
         |                       |
        M5 ----------------------+
```

| Member | Depends on | Because |
|---|---|---|
| M1 | — | foundation module (identity + pets) |
| M2 | M1 | pets, owners, veterinarian users |
| M3 | M1, M2, M4 | pet history, appointment-linked visits, prescriptions |
| M4 | — | standalone catalog referenced by M3 |
| M5 | M1, M2, M3 | billing references owners, pets, appointments and visits |

## 2. Integration order

1. **M1** merges first (auth + users + owners + pets).
2. **M4** can merge next (medicines needed by prescriptions).
3. **M2** merges appointments (needs M1).
4. **M3** merges visits/prescriptions (needs M1, M2, M4).
5. **M5** merges billing last (needs all references).

During parallel development, members may use **seeded temporary ids** (documented in their module
README) and replace them with real API values during integration.

## 3. Cross-module contracts

| Provider | Contract | Consumers |
|---|---|---|
| M1 | `GET /pets`, `GET /owners`, user/role data, JWT claims | M2, M3, M5 |
| M2 | appointment id/status/time, availability slots | M3, M5 |
| M3 | visit id, diagnoses, prescriptions | M5 |
| M4 | medicine id, stock availability, price | M3, M5 |
| M5 | invoice/payment status | dashboards |

Changes to these contracts require a comment on the dependent member's issue/PR and a docs update.

## 4. Database foreign keys across modules

| From | To | Rule |
|---|---|---|
| appointments.pet_id | pets.id (M1) | required |
| appointments.vet_id | users.id (M1, role vet) | required |
| visits.pet_id | pets.id (M1) | required |
| visits.appointment_id | appointments.id (M2) | unique, nullable |
| prescriptions.visit_id | visits.id (M3) | required |
| prescriptions.medicine_id | medicines.id (M4) | required |
| invoices.owner_id | owners.id (M1) | required |
| invoices.pet_id | pets.id (M1) | nullable |
| invoices.visit_id | visits.id (M3) | nullable |
| invoice_items.medicine_id | medicines.id (M4) | nullable |
| payments.invoice_id | invoices.id (M5) | required |

Full rules and ERD: `Database-Integration/`.
