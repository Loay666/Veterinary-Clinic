# Team Responsibilities

> [SHARED] documentation. Update it whenever ownership changes (via PR).

## 1. Ownership matrix

| Member | Module | Frontend | Backend | Database | Branch |
|---|---|---|---|---|---|
| **M1** | User & Pet Management | Assigned | Assigned | Assigned | `feature/M1-user-pet` |
| **M2** | Appointment & Scheduling | Assigned | Assigned | Assigned | `feature/M2-appointments` |
| **M3** | Medical Records | Assigned | Assigned | Assigned | `feature/M3-medical-records` |
| **M4** | Medicine & Inventory | Assigned | Assigned | Assigned | `feature/M4-medicine` |
| **M5** | Billing & Payment | Assigned | Assigned | Assigned | `feature/M5-billing` |

Replace *Assigned* with the member's real name at project kickoff.

Every member owns the **full vertical slice** of their module: frontend pages/components, backend
routes/controllers/services and database migrations/seeds. Frontend and backend are **not**
separated between different people.

---

## 2. [M1] User & Pet Management

**Frontend (placeholders)**

- `frontend/src/components/layout/` — shared layout (`[SHARED]`, initial author M1)
- `frontend/src/pages/auth/Login.jsx`, `Register.jsx`
- `frontend/src/pages/profile/Profile.jsx`, `Settings.jsx`
- `frontend/src/pages/dashboard/OwnerDashboard.jsx`
- `frontend/src/pages/pets/PetList.jsx`, `PetFormPage.jsx`, `PetDetails.jsx`
- `frontend/src/pages/users/UserManagement.jsx`, `RoleManagement.jsx`
- `frontend/src/components/auth/`, `components/pets/`
- `frontend/src/context/AuthContext.jsx`
- `frontend/src/api/authApi.js`, `usersApi.js`, `ownersApi.js`, `petsApi.js`

**Backend**

- `backend/src/modules/auth/` — authentication, password hashing, JWT, refresh tokens
- `backend/src/modules/users/` — user & role management (incl. `roles.routes.js`)
- `backend/src/modules/owners/` — owner management
- `backend/src/modules/pets/` — pet management + image upload
- Shared initial implementation: auth/RBAC middleware (owned jointly afterwards)

**Database**

- `database/migrations/001_create_roles_users_owners_pets.sql`
- `database/seeds/001_roles_users_owners_pets.sql`
- Tables: **User, Owner, Pet, Roles**

---

## 3. [M2] Appointment & Scheduling

**Frontend**

- `frontend/src/pages/appointments/` — AppointmentDashboard, AppointmentCalendar, BookAppointment,
  AvailableSlots, AppointmentDetails, MyAppointments, RescheduleAppointment, VetSchedule,
  AppointmentManagement, StaffScheduling
- `frontend/src/components/appointments/`
- `frontend/src/api/appointmentsApi.js`
- `frontend/src/socket/`, `frontend/src/hooks/useSocket.js`

**Backend**

- `backend/src/modules/appointments/` — appointment CRUD, booking, availability, conflict prevention,
  scheduling, reschedule/cancel, filtering & pagination, socket notifications, reminders
- Vet schedules and time off: `schedules.*`, `timeOff.routes.js`

**Database**

- `database/migrations/003_create_appointments.sql`
- `database/seeds/003_appointments.sql`
- Tables: **Appointment, Vet Schedule, Availability, Appointment Status**

---

## 4. [M3] Medical Records

**Frontend**

- `frontend/src/pages/medical-records/` — MedicalRecordsDashboard, PetMedicalHistory, VisitList,
  CreateVisit, VisitDetails, Diagnosis, Treatment, PrescriptionList, CreatePrescription,
  PrescriptionDetails
- `frontend/src/components/medical-records/`
- `frontend/src/api/medicalRecordsApi.js`, `prescriptionsApi.js`

**Backend**

- `backend/src/modules/medical-records/` — visits, diagnoses, treatments, prescriptions,
  medical history queries, document upload

**Database**

- `database/migrations/004_create_medical_records.sql`
- `database/seeds/004_medical_records.sql`
- Tables: **Visit, Diagnosis, Treatment, Prescription**

---

## 5. [M4] Medicine & Inventory

**Frontend**

- `frontend/src/pages/medicine/` — MedicineDashboard, MedicineList, AddEditMedicine, MedicineDetails,
  StockManagement, ExpiryTracking
- `frontend/src/components/medicine/`
- `frontend/src/api/medicinesApi.js`

**Backend**

- `backend/src/modules/medicine/` — medicine CRUD, stock management, search/filtering, pagination,
  expiry tracking, availability

**Database**

- `database/migrations/002_create_medicines.sql`
- `database/seeds/002_medicines.sql`
- Table: **Medicine** (categories, stock quantity, expiry date columns)

---

## 6. [M5] Billing & Payment

**Frontend**

- `frontend/src/pages/billing/` — BillingDashboard, InvoiceList, CreateInvoice, InvoiceDetails,
  PaymentManagement, PaymentHistory, Receipt
- `frontend/src/components/billing/`
- `frontend/src/api/invoicesApi.js`, `paymentsApi.js`

**Backend**

- `backend/src/modules/billing/` — invoices, items, totals, payments, statuses, receipts, analytics

**Database**

- `database/migrations/005_create_billing.sql`
- `database/seeds/005_billing.sql`
- Tables: **Invoice, InvoiceItem, Payment**

---

## 7. Shared ownership (`[SHARED]`)

| Area | Paths | Initial author |
|---|---|---|
| Root docs & scaffolding | `README.md`, `CONTRIBUTING.md`, `.gitignore`, `.env.example` | M1 |
| GitHub config | `.github/ISSUE_TEMPLATE/*`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/workflows/ci.yml` | M1 |
| Frontend bootstrap | `frontend/index.html`, `frontend/vite.config.js`, `src/main.jsx`, `App.jsx`, `src/routes/*` | M1 |
| UI kit & layout | `frontend/src/components/ui/*`, `layout/*` | M1 |
| Styles & assets | `frontend/src/styles/*`, `assets/*`, `public/*` | M1 |
| HTTP client & context | `frontend/src/api/client.js`, `context/NotificationContext.jsx` | M1 |
| Backend app shell | `backend/src/app.js`, `server.js`, `routes/index.js`, `config/*` | M1 |
| Backend shared code | `backend/src/shared/**` (auth middleware, RBAC, validation, errors, response, logger, upload) | M1 |
| Database shell | `database/schema.sql`, `database/seed.sql`, `database/README.md` | M1 |
| Tests directories | `backend/tests/`, `frontend/src/__tests__/` | SHARED |

After the initial scaffold, any member may submit a small reviewed PR to a shared file.

---

## 8. Coordination rules

1. **One owner per file.** Ownership conflicts are not allowed; if two modules need the same helper,
   it belongs to `[SHARED]`, not duplicated.
2. **Contract before code.** Agree on payload shapes between modules in an issue/PR description.
3. **Database boundaries.** Only the owner edits their migration/seed file. Cross-module foreign keys
   are allowed but must be documented in the owning migration's header.
4. **Temporary ids.** While modules are developed in parallel, seed/demo ids are used temporarily and
   replaced with real API values during integration.
5. **Weekly integration.** Merge `develop` into every feature branch, run migrations and tests.
