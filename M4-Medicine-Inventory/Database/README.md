# M4 Database — Medicine & Inventory

> Empty SQL placeholders. No schema or seed content is implemented yet.

| File | Planned content |
|---|---|
| `Migrations/002_create_medicines.sql` | tables owned by M4 |
| `Seeds/002_medicines.sql` | demo rows for M4 |

## Order

The global migration order is `001 M1 → 002 M4 → 003 M2 → 004 M3 → 005 M5`.
Why: prescriptions (M3) reference medicines (M4), appointments (M2) reference pets/owners (M1),
and billing (M5) references visits/appointments.

## Rules

- Only M4 edits these two files.
- Every cross-module foreign key must be listed in the file header and in
  `Database-Integration/Documentation/Integration-Guide.md`.
- Never drop or alter another member's table — add a new numbered migration instead.
- Seed data must be idempotent and must not contain real personal data or credentials.
- The shared assembler `SHARED/Database/schema.sql` / `seed.sql` is updated by the integrator only,
  after the module migration is merged.
