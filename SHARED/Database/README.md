# SHARED / Database

The whole application uses **one** PostgreSQL database (`veterinary_clinic_db` on Neon).

The only data file in the repository is:

```text
SHARED/Database/Migrations/000_create_full_schema.sql
```

It contains:

1. every table (users, pets, appointments, visits, medical records, diagnoses, treatments,
   medicines, medicine transactions, services, invoices, invoice items, payments)
2. the demo seed (pets, appointments, records, medicines, services, invoices, payments)
3. the **demo user accounts** with their password hashes

## Run it

```bash
psql "$DATABASE_URL" -f SHARED/Database/Migrations/000_create_full_schema.sql
```

The file is safe to run more than once.

## Demo accounts

Look for the banner `DEMO USERS (credentials)` near the bottom of the file.

| Role | Email | Password |
|---|---|---|
| Doctor / admin | `admin@vetclinic.local` | `admin123` |
| Veterinarian | `sara@vetclinic.local` | `vet123` |
| Pet owner | `ahmed@vetclinic.local` | `user123` |

To change a password, generate a new SHA-256 hash and replace the matching
`password_hash` value:

```bash
node -e "console.log(require('crypto').createHash('sha256').update('admin@vetclinic.local:NEW_PASSWORD').digest('hex'))"
```

Then run the file again.

## Rules

- Do not add another `.sql` file anywhere else in the repository.
- Do not create a second database.
- Any schema change belongs in `000_create_full_schema.sql` (or a new numbered file **in this same
  folder** if the project ever needs versioned migrations).
- The backend expects the database name from `DATABASE_URL` or `.env` (`DB_NAME`). Keep it
  `veterinary_clinic_db`.
