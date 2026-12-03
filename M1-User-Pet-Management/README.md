# [M1] User & Pet Management

> **Member-owned module folder — scaffolding only.**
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
│   │   ├── owners.controller.js
│   │   ├── pets.controller.js
│   │   └── users.controller.js
│   ├── Middleware/
│   │   └── ownerScope.js
│   ├── Routes/
│   │   ├── auth.routes.js
│   │   ├── owners.routes.js
│   │   ├── pets.routes.js
│   │   ├── roles.routes.js
│   │   └── users.routes.js
│   ├── Services/
│   │   ├── auth.service.js
│   │   ├── owners.service.js
│   │   ├── pets.service.js
│   │   └── users.service.js
│   └── Validation/
│       ├── auth.validation.js
│       ├── owners.validation.js
│       ├── pets.validation.js
│       └── users.validation.js
├── Database/
│   ├── Migrations/
│   │   └── 001_create_roles_users_owners_pets.sql
│   ├── Seeds/
│   │   └── 001_roles_users_owners_pets.sql
│   └── README.md
├── Documentation/
│   ├── API-Contract.md
│   └── README.md
├── Frontend/
│   ├── Assets/
│   │   └── .gitkeep
│   ├── Components/
│   │   ├── LoginForm.jsx
│   │   ├── PetCard.jsx
│   │   ├── PetForm.jsx
│   │   ├── RegisterForm.jsx
│   │   ├── RoleTable.jsx
│   │   └── UserTable.jsx
│   ├── Pages/
│   │   ├── Login.jsx
│   │   ├── OwnerDashboard.jsx
│   │   ├── PetDetails.jsx
│   │   ├── PetFormPage.jsx
│   │   ├── PetList.jsx
│   │   ├── Profile.jsx
│   │   ├── Register.jsx
│   │   ├── RoleManagement.jsx
│   │   ├── Settings.jsx
│   │   └── UserManagement.jsx
│   └── Styles/
│       ├── auth.css
│       ├── pets.css
│       └── users.css
├── Tests/
│   ├── auth.test.js
│   ├── pets.test.js
│   ├── README.md
│   └── users.test.js
└── README.md
```

## Frontend

All pages/components are empty placeholders. Screens owned by this member:

- `Frontend/Pages/Login.jsx`
- `Frontend/Pages/Register.jsx`
- `Frontend/Pages/Profile.jsx`
- `Frontend/Pages/Settings.jsx`
- `Frontend/Pages/OwnerDashboard.jsx`
- `Frontend/Pages/PetList.jsx`
- `Frontend/Pages/PetFormPage.jsx`
- `Frontend/Pages/PetDetails.jsx`
- `Frontend/Pages/UserManagement.jsx`
- `Frontend/Pages/RoleManagement.jsx`

Module components:

- `Frontend/Components/LoginForm.jsx`
- `Frontend/Components/RegisterForm.jsx`
- `Frontend/Components/PetCard.jsx`
- `Frontend/Components/PetForm.jsx`
- `Frontend/Components/UserTable.jsx`
- `Frontend/Components/RoleTable.jsx`

Styles and assets are module-scoped (`Frontend/Styles/`, `Frontend/Assets/`).
Global styles, the UI kit, layout and auth plumbing are **imported from `SHARED/Frontend/`** and must not be copied here.

## Backend

**Routes**

| File | Purpose |
|---|---|
| `auth.routes.js` | routes (empty placeholder) |
| `users.routes.js` | routes (empty placeholder) |
| `roles.routes.js` | routes (empty placeholder) |
| `owners.routes.js` | routes (empty placeholder) |
| `pets.routes.js` | routes (empty placeholder) |

**Controllers**

| File | Purpose |
|---|---|
| `auth.controller.js` | controllers (empty placeholder) |
| `users.controller.js` | controllers (empty placeholder) |
| `owners.controller.js` | controllers (empty placeholder) |
| `pets.controller.js` | controllers (empty placeholder) |

**Services**

| File | Purpose |
|---|---|
| `auth.service.js` | services (empty placeholder) |
| `users.service.js` | services (empty placeholder) |
| `owners.service.js` | services (empty placeholder) |
| `pets.service.js` | services (empty placeholder) |

**Middleware**

| File | Purpose |
|---|---|
| `ownerScope.js` | middleware (empty placeholder) |

**Validation**

| File | Purpose |
|---|---|
| `auth.validation.js` | validation (empty placeholder) |
| `users.validation.js` | validation (empty placeholder) |
| `owners.validation.js` | validation (empty placeholder) |
| `pets.validation.js` | validation (empty placeholder) |

Every module route is mounted by the shared router owner in `SHARED/Backend/Routes/index.js`.
Controllers stay HTTP-only, services hold business rules and SQL, validation schemas live under `Validation/`.

## Database

| File | Purpose |
|---|---|
| `Database/Migrations/001_create_roles_users_owners_pets.sql` | schema changes owned by M1 |
| `Database/Seeds/001_roles_users_owners_pets.sql` | demo/seed data owned by M1 |
| `Database/README.md` | table list, constraints and integration order |

The shared assembler lives in `SHARED/Database/`; integration rules and the global ERD live in
`Database-Integration/`. Never edit another member's migration.

## Tests

- `Tests/auth.test.js`
- `Tests/users.test.js`
- `Tests/pets.test.js`

Planned tools: Jest + Supertest (backend). Tests are written and executed by this member only.
Do not report a test as passing unless it was actually run.

## Shared dependencies — import, never edit

| Shared area | Path | Why this module needs it |
|---|---|---|
| Auth plumbing | `SHARED/Frontend/Auth/` | token storage, `useAuth`, protected/role routes |
| UI kit | `SHARED/Frontend/UI/` | Button, Input, Table, Modal, Pagination… |
| Layout | `SHARED/Frontend/Layout/` | Navbar, Sidebar, MainLayout |
| HTTP client | `SHARED/Frontend/Api/client.js` | Axios instance + interceptors |
| Shared styles | `SHARED/Frontend/Styles/` | variables + global + layout tokens |
| Backend shell | `SHARED/Backend/App/`, `SHARED/Backend/Routes/index.js` | Express app + route mounting |
| Middleware | `SHARED/Backend/Middleware/` | `authenticate`, `authorize`, `validate`, upload, errors |
| Utilities | `SHARED/Backend/Utils/` | response envelope, ApiError, pagination, JWT, logger |
| DB connection | `SHARED/Backend/Config/database.js` | single mysql2 pool |
| Schema assembler | `SHARED/Database/` | assembled schema + seed |

Changes to a shared file require a small PR reviewed by another member — never a direct edit.

## Integration contract

**Depends on:** None. M1 is the foundation module — every other module depends on its users, roles, owners and pets.

**Provides:** Authentication (JWT + refresh), RBAC roles, users, owners, pets and pet image upload.

Cross-module references are documented in `Database-Integration/Documentation/Integration-Guide.md` and
`SHARED/Documentation/Member-Dependencies.md`. Foreign keys across modules are allowed but must be declared
in this module's migration header and announced in the PR.

## Planned API surface

| Method | Endpoint | Roles | Notes |
|---|---|---|---|
| POST | /api/v1/auth/register | Public | Owner self-registration |
| POST | /api/v1/auth/login | Public | Access + refresh tokens |
| POST | /api/v1/auth/refresh | Public (refresh token) | Rotate refresh token |
| POST | /api/v1/auth/logout | Authenticated | Revoke refresh token |
| GET | /api/v1/auth/me | Authenticated | Current user + role |
| GET | /api/v1/users | admin | Paginated users |
| POST | /api/v1/users | admin | Create staff / vet / admin |
| GET | /api/v1/users/:id | admin | User details |
| PATCH | /api/v1/users/:id | admin | Update user |
| DELETE | /api/v1/users/:id | admin | Deactivate user |
| GET | /api/v1/roles | admin | List roles |
| GET | /api/v1/owners | admin, staff, vet | Search owners |
| POST | /api/v1/owners | admin, staff | Create owner |
| GET | /api/v1/owners/:id | admin, staff, vet, owner (self) | Owner + pets |
| PATCH | /api/v1/owners/:id | admin, staff | Update owner |
| DELETE | /api/v1/owners/:id | admin | Delete owner (no pets) |
| GET | /api/v1/pets | Authenticated (owner = own pets) | List pets |
| POST | /api/v1/pets | owner, staff, admin | Create pet |
| GET | /api/v1/pets/:id | Authenticated (scoped) | Pet details |
| PATCH | /api/v1/pets/:id | owner, staff, admin (scoped) | Update pet |
| DELETE | /api/v1/pets/:id | staff, admin | Delete pet |
| POST | /api/v1/pets/:id/photo | owner, staff, admin (scoped) | Image upload |

All responses follow the shared envelope: `{ success, message, data }` (paginated payloads use
`{ items, pagination }`). Validation errors return `400` with a `errors` array.

## Working rules

1. Write only inside `M1-User-Pet-Management/`.
2. Import shared code from `SHARED/`; never duplicate it.
3. Register new routes through `SHARED/Backend/Routes/index.js` (reviewed PR).
4. Keep the planned endpoint paths stable; announce changes to dependent members.
5. Update this README when the folder structure changes.
