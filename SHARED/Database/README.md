
# SHARED / Database

> **Assembled schema and seed. Maintained by the integration owner, not by individual members.**

No SQL content exists yet; the files are empty placeholders.

| File | Purpose |
|---|---|
| `schema.sql` | assembled schema built from the five member migrations |
| `seed.sql` | assembled seed built from the five member seeds |
| `Seeds/000_reset.sql` | idempotent reset helper run before seeds (shared) |

## Assembly order

```text
001 M1 -> 002 M4 -> 003 M2 -> 004 M3 -> 005 M5
```

`002` (medicines) must precede `004` (medical records) because prescriptions reference medicines.

## Rules

- Members own their migration/seed inside their own folder; they do **not** edit the assembled files.
- After a module migration is merged, the integrator appends it to `schema.sql` in order.
- The assembled files are generated artifacts kept in sync manually in this phase.
- Never edit another module's table; add a new numbered migration instead.
- No credentials or production data in this folder.
