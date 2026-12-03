# M1 Database — User & Pet Management

> Empty SQL placeholders. No schema or seed content is implemented yet.

| File | Planned content |
|---|---|
| `Migrations/001_create_roles_users_owners_pets.sql` | tables owned by M1 |
| `Seeds/001_roles_users_owners_pets.sql` | demo rows for M1 |

## Order

The global migration order is `001 M1 → 002 M4 → 003 M2 → 004 M3 → 005 M5`.
Why: prescriptions (M3) reference medicines (M4), appointments (M2) reference pets/owners (M1),
and billing (M5) references visits/appointments.

## Rules

- Only M1 edits these two files.
- Every cross-module foreign key must be listed in the file header and in
  `Database-Integration/Documentation/Integration-Guide.md`.
- Never drop or alter another member's table — add a new numbered migration instead.
- Seed data must be idempotent and must not contain real personal data or credentials.
- The shared assembler `SHARED/Database/schema.sql` / `seed.sql` is updated by the integrator only,
  after the module migration is merged.
