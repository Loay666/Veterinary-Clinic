# SHARED / Documentation

| File | Contents |
|---|---|
| `Project-Structure.md` | the real repository tree |
| `API.md` | every HTTP endpoint, who can call it and the main fields |
| `../Database/README.md` | the single schema and the demo credentials |

## The short version

- One PostgreSQL database: `veterinary_clinic_db`.
- One backend: `backend/backend.js` (Express, PostgreSQL pool, signed-cookie sessions).
  `api/index.js` is only the Vercel serverless entry that exports the same app.
- Five feature folders: `features/auth-pets` (login + pets), `features/appointments`,
  `features/medical-records`, `features/medicines`, `features/billing`.
- Two interfaces: `frontend/admin.html` (doctor/admin) and `frontend/user.html` (pet owner).
- One login page: `frontend/index.html` with Login and Create account.

See the root `README.md` for setup and credentials.
