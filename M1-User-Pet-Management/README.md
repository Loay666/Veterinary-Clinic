# [M1] User & Pet Management

> **Member-owned module folder — scaffolding only (HTML/CSS/JS).**
> Every source file here is an **empty placeholder (0 bytes)**. No implementation code exists.

| Field | Value |
|---|---|
| Member | M1 |
| Module | User & Pet Management |
| Branch | `feature/M1-user-pet` |
| Folder | `M1-User-Pet-Management/` |
| Integration base | `/api/v1` (registered by `SHARED/Backend/Routes/index.js`) |

## Folder map

```text
M1-User-Pet-Management/
├── Backend/
│   ├── Controllers/
│   │   ├── auth.controller.js
│   │   ├── pets.controller.js
│   │   └── users.controller.js
│   ├── Middleware/
│   │   └── petAccess.js
│   ├── Routes/
│   │   ├── auth.routes.js
│   │   ├── pets.routes.js
│   │   └── users.routes.js
│   ├── Services/
│   │   ├── auth.service.js
│   │   ├── pets.service.js
│   │   └── users.service.js
│   └── Validation/
│       ├── auth.validation.js
│       ├── pets.validation.js
│       └── users.validation.js
├── Database/
│   ├── Migrations/
│   │   └── 001_create_users_pets.sql
│   ├── Seeds/
│   │   └── 001_users_pets.sql
│   └── README.md
├── Documentation/
│   ├── API-Contract.md
│   └── README.md
├── Frontend/
│   ├── Assets/
│   │   └── .gitkeep
│   ├── Components/
│   │   ├── LoginForm.js
│   │   ├── PetCard.js
│   │   ├── PetForm.js
│   │   └── RegisterForm.js
│   ├── Pages/
│   │   ├── Login.html
│   │   ├── PetDetails.html
│   │   ├── PetFormPage.html
│   │   ├── PetList.html
│   │   ├── Profile.html
│   │   └── Register.html
│   ├── Scripts/
│   │   ├── Login.js
│   │   ├── PetDetails.js
│   │   ├── PetFormPage.js
│   │   ├── PetList.js
│   │   ├── Profile.js
│   │   └── Register.js
│   └── Styles/
│       ├── auth.css
│       └── pets.css
├── Tests/
│   ├── auth.test.js
│   ├── pets.test.js
│   ├── README.md
│   └── users.test.js
└── README.md
```

## Frontend (HTML + CSS + JS only)

Screens owned by this member (empty `.html` placeholders):

- `Frontend/Pages/Login.html`
- `Frontend/Pages/Register.html`
- `Frontend/Pages/Profile.html`
- `Frontend/Pages/PetList.html`
- `Frontend/Pages/PetFormPage.html`
- `Frontend/Pages/PetDetails.html`

Page controllers (empty `.js` placeholders, one per screen):

- `Frontend/Scripts/Login.js`
- `Frontend/Scripts/Register.js`
- `Frontend/Scripts/Profile.js`
- `Frontend/Scripts/PetList.js`
- `Frontend/Scripts/PetFormPage.js`
- `Frontend/Scripts/PetDetails.js`

Reusable DOM components (empty `.js` placeholders):

- `Frontend/Components/LoginForm.js`
- `Frontend/Components/RegisterForm.js`
- `Frontend/Components/PetCard.js`
- `Frontend/Components/PetForm.js`

Stylesheets:

- `Frontend/Styles/auth.css`
- `Frontend/Styles/pets.css`

No React, no JSX, no bundler. Pages are plain HTML files that load shared CSS and ES modules.
Shared layout, fetch client and styles are **imported from `SHARED/Frontend/`** and must not be
copied here.

## Backend

| Folder | Files |
|---|---|
| `Backend/Routes/` | auth.routes.js, users.routes.js, pets.routes.js |
| `Backend/Controllers/` | auth.controller.js, users.controller.js, pets.controller.js |
| `Backend/Services/` | auth.service.js, users.service.js, pets.service.js |
| `Backend/Middleware/` | petAccess.js |
| `Backend/Validation/` | auth.validation.js, users.validation.js, pets.validation.js |

Every module route is mounted by the shared router owner in `SHARED/Backend/Routes/index.js`.
Controllers stay HTTP-only, services hold business rules and SQL, validation schemas live under `Validation/`.

## Database

| File | Purpose |
|---|---|
| `Database/Migrations/001_create_users_pets.sql` | schema for users, pets |
| `Database/Seeds/001_users_pets.sql` | demo rows for users, pets |
| `Database/README.md` | table list, constraints and integration order |

Tables owned by M1: **users, pets**.

The shared assembler lives in `SHARED/Database/`; integration rules and the global ERD live in
`Database-Integration/`. Never edit another member's migration.

## Tests

- `Tests/auth.test.js`
- `Tests/users.test.js`
- `Tests/pets.test.js`

Planned tooling: Jest + Supertest (backend), a plain browser or jsdom for the HTML pages.
Tests are written and executed by this member only. Do not report a test as passing unless it was actually run.

## Shared dependencies — import, never edit

| Shared area | Path | Why this module needs it |
|---|---|---|
| Layout | `SHARED/Frontend/Layout/layout.js` | shared header/footer |
| HTTP client | `SHARED/Frontend/Api/client.js` | fetch wrapper + envelope handling |
| Shared styles | `SHARED/Frontend/Styles/` | variables + global + layout tokens |
| Auth helpers | `SHARED/Frontend/Auth/` | token storage and guards (placeholder until M1) |
| UI helpers | `SHARED/Frontend/UI/` | reusable DOM helpers (placeholders) |
| Backend shell | `SHARED/Backend/App/`, `SHARED/Backend/Routes/index.js` | Express app + route mounting |
| Middleware | `SHARED/Backend/Middleware/` | `authenticate`, `authorize`, `validate`, errors |
| Utilities | `SHARED/Backend/Utils/` | response envelope, ApiError, pagination, JWT, logger |
| DB connection | `SHARED/Backend/Config/database.js` | single mysql2 pool |
| Schema assembler | `SHARED/Database/` | assembled schema + seed |

Changes to a shared file require a small PR reviewed by another member — never a direct edit.

## Integration contract

**Depends on:** None. M1 is the foundation module — M2, M3 and M5 depend on its users and pets.

**Provides:** Authentication (JWT), user CRUD and pet CRUD.

Cross-module references are documented in `Database-Integration/Documentation/Integration-Guide.md` and
`SHARED/Documentation/Member-Dependencies.md`. Foreign keys across modules are allowed but must be declared
in this module's migration header and announced in the PR.

## Planned API surface

| Method | Endpoint | Roles | Notes |
|---|---|---|---|
| POST | /api/v1/auth/register | Public | Register an account |
| POST | /api/v1/auth/login | Public | Access token |
| POST | /api/v1/auth/refresh | Public (refresh token) | Refresh the session |
| POST | /api/v1/auth/logout | Authenticated | End the session |
| GET | /api/v1/auth/me | Authenticated | Current user profile |
| GET | /api/v1/users | admin | List users |
| POST | /api/v1/users | admin | Create user |
| GET | /api/v1/users/:id | admin | User details |
| PATCH | /api/v1/users/:id | admin | Update user |
| DELETE | /api/v1/users/:id | admin | Delete user |
| GET | /api/v1/pets | Authenticated (owner = own pets) | List pets |
| POST | /api/v1/pets | owner, staff, admin | Create pet |
| GET | /api/v1/pets/:id | Authenticated (scoped) | Pet details |
| PATCH | /api/v1/pets/:id | owner, staff, admin (scoped) | Update pet |
| DELETE | /api/v1/pets/:id | staff, admin | Delete pet |

All responses follow the shared envelope: `{ success, message, data }` (paginated payloads use
`{ items, pagination }`). Validation errors return `400` with a `errors` array.

## Working rules

1. Write only inside `M1-User-Pet-Management/`.
2. Plain HTML/CSS/JS only — import shared code from `SHARED/`, never duplicate it.
3. Register new routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Keep the planned endpoint paths stable; announce changes to dependent members.
5. Update this README when the folder structure changes.
