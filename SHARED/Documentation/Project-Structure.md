# Project Structure

> Generated from the real repository contents. 17 directories, 37 files.

```text
Veterinary-Clinic/
├── .github/
│   └── workflows/
│       └── ci.yml
├── .vercel/
│   ├── project.json
│   └── README.txt
├── api/
│   └── index.js
├── backend/
│   └── backend.js
├── features/
│   ├── appointments/
│   │   ├── appointments.api.js
│   │   └── appointments.ui.js
│   ├── auth-pets/
│   │   ├── auth.api.js
│   │   ├── auth.ui.js
│   │   ├── pets.api.js
│   │   └── pets.ui.js
│   ├── billing/
│   │   ├── billing.api.js
│   │   └── billing.ui.js
│   ├── medical-records/
│   │   ├── records.api.js
│   │   └── records.ui.js
│   └── medicines/
│       ├── medicines.api.js
│       └── medicines.ui.js
├── frontend/
│   ├── admin.html
│   ├── app.js
│   ├── index.html
│   ├── style.css
│   └── user.html
├── public/
│   └── .gitkeep
├── SHARED/
│   ├── Database/
│   │   ├── Migrations/
│   │   │   └── 000_create_full_schema.sql
│   │   └── README.md
│   └── Documentation/
│       ├── API.md
│       ├── Project-Structure.md
│       └── README.md
├── .env.example
├── .env.local
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── package-lock.json
├── package.json
├── README.md
└── vercel.json
```

## Rules

- One database: `SHARED/Database/Migrations/000_create_full_schema.sql`.
- One backend: `backend/backend.js`.
- Each `features/<name>/` folder owns its `<name>.api.js` router and `<name>.ui.js` browser module.
- The two dashboards live in `frontend/admin.html` and `frontend/user.html`.
