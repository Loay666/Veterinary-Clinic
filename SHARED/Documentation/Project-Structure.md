# Project Structure

> [SHARED] documentation — generated from the actual repository contents.

**Mixed status:** the tree below is the real repository, including **M4 which is implemented**
(one Express server, one HTML page, one CSS file, one JavaScript file and the MySQL files).
All other `M#` files are still **empty placeholders**. There is no React, no JSX and no bundler anywhere.

Ownership is member-oriented: one top-level folder per member.

## Rules

- Every path has exactly one owner: `[M1]`–`[M5]` or `[SHARED]`.
- A member edits **only** their own folder.
- `SHARED/` files are joint infrastructure; changes require a small reviewed PR.
- `Database-Integration/`, `.github/` and root files are `[SHARED]`.
- No shared code is duplicated inside a member folder.
- New files must be added to this tree in the same PR that creates them.

## Full tree

```text
Veterinary-Clinic/
├── .github/                                           [SHARED]
│   ├── ISSUE_TEMPLATE/                                [SHARED]
│   │   ├── bug_report.md                              [SHARED]
│   │   ├── feature_request.md                         [SHARED]
│   │   └── module_task.md                             [SHARED]
│   ├── PULL_REQUEST_TEMPLATE/                         [SHARED]
│   │   └── pull_request_template.md                   [SHARED]
│   └── workflows/                                     [SHARED]
│       └── ci.yml                                     [SHARED]
├── Database-Integration/                              [SHARED]
│   ├── Documentation/                                 [SHARED]
│   │   ├── Integration-Guide.md                       [SHARED]
│   │   └── Migration-Order.md                         [SHARED]
│   ├── ERD/                                           [SHARED]
│   │   └── ERD.md                                     [SHARED]
│   └── README.md                                      [SHARED]
├── M1-User-Pet-Management/                            [M1]
│   ├── Backend/                                       [M1]
│   │   ├── Controllers/                               [M1]
│   │   │   ├── auth.controller.js                     [M1]
│   │   │   ├── pets.controller.js                     [M1]
│   │   │   └── users.controller.js                    [M1]
│   │   ├── Middleware/                                [M1]
│   │   │   └── petAccess.js                           [M1]
│   │   ├── Routes/                                    [M1]
│   │   │   ├── auth.routes.js                         [M1]
│   │   │   ├── pets.routes.js                         [M1]
│   │   │   └── users.routes.js                        [M1]
│   │   ├── Services/                                  [M1]
│   │   │   ├── auth.service.js                        [M1]
│   │   │   ├── pets.service.js                        [M1]
│   │   │   └── users.service.js                       [M1]
│   │   └── Validation/                                [M1]
│   │       ├── auth.validation.js                     [M1]
│   │       ├── pets.validation.js                     [M1]
│   │       └── users.validation.js                    [M1]
│   ├── Database/                                      [M1]
│   │   ├── Migrations/                                [M1]
│   │   │   └── 001_create_users_pets.sql              [M1]
│   │   ├── Seeds/                                     [M1]
│   │   │   └── 001_users_pets.sql                     [M1]
│   │   └── README.md                                  [M1]
│   ├── Documentation/                                 [M1]
│   │   ├── API-Contract.md                            [M1]
│   │   └── README.md                                  [M1]
│   ├── Frontend/                                      [M1]
│   │   ├── Assets/                                    [M1]
│   │   │   └── .gitkeep                               [M1]
│   │   ├── Components/                                [M1]
│   │   │   ├── LoginForm.js                           [M1]
│   │   │   ├── PetCard.js                             [M1]
│   │   │   ├── PetForm.js                             [M1]
│   │   │   └── RegisterForm.js                        [M1]
│   │   ├── Pages/                                     [M1]
│   │   │   ├── Login.html                             [M1]
│   │   │   ├── PetDetails.html                        [M1]
│   │   │   ├── PetFormPage.html                       [M1]
│   │   │   ├── PetList.html                           [M1]
│   │   │   ├── Profile.html                           [M1]
│   │   │   └── Register.html                          [M1]
│   │   ├── Scripts/                                   [M1]
│   │   │   ├── Login.js                               [M1]
│   │   │   ├── PetDetails.js                          [M1]
│   │   │   ├── PetFormPage.js                         [M1]
│   │   │   ├── PetList.js                             [M1]
│   │   │   ├── Profile.js                             [M1]
│   │   │   └── Register.js                            [M1]
│   │   └── Styles/                                    [M1]
│   │       ├── auth.css                               [M1]
│   │       └── pets.css                               [M1]
│   ├── Tests/                                         [M1]
│   │   ├── auth.test.js                               [M1]
│   │   ├── pets.test.js                               [M1]
│   │   ├── README.md                                  [M1]
│   │   └── users.test.js                              [M1]
│   └── README.md                                      [M1]
├── M2-Appointment-Scheduling/                         [M2]
│   ├── Backend/                                       [M2]
│   │   ├── Controllers/                               [M2]
│   │   │   └── appointments.controller.js             [M2]
│   │   ├── Middleware/                                [M2]
│   │   │   └── appointmentAccess.js                   [M2]
│   │   ├── Routes/                                    [M2]
│   │   │   └── appointments.routes.js                 [M2]
│   │   ├── Services/                                  [M2]
│   │   │   ├── appointments.service.js                [M2]
│   │   │   └── conflict.service.js                    [M2]
│   │   └── Validation/                                [M2]
│   │       └── appointments.validation.js             [M2]
│   ├── Database/                                      [M2]
│   │   ├── Migrations/                                [M2]
│   │   │   └── 003_create_appointments.sql            [M2]
│   │   ├── Seeds/                                     [M2]
│   │   │   └── 003_appointments.sql                   [M2]
│   │   └── README.md                                  [M2]
│   ├── Documentation/                                 [M2]
│   │   ├── API-Contract.md                            [M2]
│   │   └── README.md                                  [M2]
│   ├── Frontend/                                      [M2]
│   │   ├── Assets/                                    [M2]
│   │   │   └── .gitkeep                               [M2]
│   │   ├── Components/                                [M2]
│   │   │   ├── AppointmentCard.js                     [M2]
│   │   │   └── AppointmentForm.js                     [M2]
│   │   ├── Pages/                                     [M2]
│   │   │   ├── AppointmentDetails.html                [M2]
│   │   │   ├── AppointmentList.html                   [M2]
│   │   │   ├── BookAppointment.html                   [M2]
│   │   │   └── CancelAppointment.html                 [M2]
│   │   ├── Scripts/                                   [M2]
│   │   │   ├── AppointmentDetails.js                  [M2]
│   │   │   ├── AppointmentList.js                     [M2]
│   │   │   ├── BookAppointment.js                     [M2]
│   │   │   └── CancelAppointment.js                   [M2]
│   │   └── Styles/                                    [M2]
│   │       └── appointments.css                       [M2]
│   ├── Tests/                                         [M2]
│   │   ├── appointments.test.js                       [M2]
│   │   ├── conflict.test.js                           [M2]
│   │   └── README.md                                  [M2]
│   └── README.md                                      [M2]
├── M3-Medical-Records/                                [M3]
│   ├── Backend/                                       [M3]
│   │   ├── Controllers/                               [M3]
│   │   │   ├── medicalRecords.controller.js           [M3]
│   │   │   └── visits.controller.js                   [M3]
│   │   ├── Middleware/                                [M3]
│   │   │   └── recordAccess.js                        [M3]
│   │   ├── Routes/                                    [M3]
│   │   │   ├── medicalRecords.routes.js               [M3]
│   │   │   └── visits.routes.js                       [M3]
│   │   ├── Services/                                  [M3]
│   │   │   ├── medicalRecords.service.js              [M3]
│   │   │   └── visits.service.js                      [M3]
│   │   └── Validation/                                [M3]
│   │       └── visits.validation.js                   [M3]
│   ├── Database/                                      [M3]
│   │   ├── Migrations/                                [M3]
│   │   │   └── 004_create_visits_medical_records.sql  [M3]
│   │   ├── Seeds/                                     [M3]
│   │   │   └── 004_visits_medical_records.sql         [M3]
│   │   └── README.md                                  [M3]
│   ├── Documentation/                                 [M3]
│   │   ├── API-Contract.md                            [M3]
│   │   └── README.md                                  [M3]
│   ├── Frontend/                                      [M3]
│   │   ├── Assets/                                    [M3]
│   │   │   └── .gitkeep                               [M3]
│   │   ├── Components/                                [M3]
│   │   │   ├── DiagnosisForm.js                       [M3]
│   │   │   ├── TreatmentForm.js                       [M3]
│   │   │   ├── VisitForm.js                           [M3]
│   │   │   └── VisitTable.js                          [M3]
│   │   ├── Pages/                                     [M3]
│   │   │   ├── AddVisit.html                          [M3]
│   │   │   ├── Diagnosis.html                         [M3]
│   │   │   ├── MedicalRecords.html                    [M3]
│   │   │   ├── Treatment.html                         [M3]
│   │   │   └── VisitList.html                         [M3]
│   │   ├── Scripts/                                   [M3]
│   │   │   ├── AddVisit.js                            [M3]
│   │   │   ├── Diagnosis.js                           [M3]
│   │   │   ├── MedicalRecords.js                      [M3]
│   │   │   ├── Treatment.js                           [M3]
│   │   │   └── VisitList.js                           [M3]
│   │   └── Styles/                                    [M3]
│   │       └── medical-records.css                    [M3]
│   ├── Tests/                                         [M3]
│   │   ├── medicalRecords.test.js                     [M3]
│   │   ├── README.md                                  [M3]
│   │   └── visits.test.js                             [M3]
│   └── README.md                                      [M3]
├── M4-Medicine-Inventory/                             [M4]
│   ├── Backend/                                       [M4]
│   ├── Database/                                      [M4]
│   │   ├── Migrations/                                [M4]
│   │   │   └── 002_create_medicines.sql               [M4]
│   │   ├── Seeds/                                     [M4]
│   │   │   └── 002_medicines.sql                      [M4]
│   │   └── README.md                                  [M4]
│   ├── Documentation/                                 [M4]
│   │   ├── API-Contract.md                            [M4]
│   │   └── README.md                                  [M4]
│   ├── Frontend/                                      [M4]
│   │   ├── Assets/                                    [M4]
│   │   │   └── .gitkeep                               [M4]
│   │   ├── app.js                                     [M4]
│   │   ├── index.html                                 [M4]
│   │   └── style.css                                  [M4]
│   ├── README.md                                      [M4]
│   └── server.js                                      [M4]
├── M5-Billing-Payment/                                [M5]
│   ├── Backend/                                       [M5]
│   │   ├── Controllers/                               [M5]
│   │   │   ├── invoices.controller.js                 [M5]
│   │   │   └── payments.controller.js                 [M5]
│   │   ├── Middleware/                                [M5]
│   │   │   └── invoiceAccess.js                       [M5]
│   │   ├── Routes/                                    [M5]
│   │   │   ├── invoices.routes.js                     [M5]
│   │   │   └── payments.routes.js                     [M5]
│   │   ├── Services/                                  [M5]
│   │   │   ├── invoices.service.js                    [M5]
│   │   │   └── payments.service.js                    [M5]
│   │   └── Validation/                                [M5]
│   │       ├── invoices.validation.js                 [M5]
│   │       └── payments.validation.js                 [M5]
│   ├── Database/                                      [M5]
│   │   ├── Migrations/                                [M5]
│   │   │   └── 005_create_billing.sql                 [M5]
│   │   ├── Seeds/                                     [M5]
│   │   │   └── 005_billing.sql                        [M5]
│   │   └── README.md                                  [M5]
│   ├── Documentation/                                 [M5]
│   │   ├── API-Contract.md                            [M5]
│   │   └── README.md                                  [M5]
│   ├── Frontend/                                      [M5]
│   │   ├── Assets/                                    [M5]
│   │   │   └── .gitkeep                               [M5]
│   │   ├── Components/                                [M5]
│   │   │   ├── InvoiceForm.js                         [M5]
│   │   │   ├── InvoiceTable.js                        [M5]
│   │   │   └── PaymentTable.js                        [M5]
│   │   ├── Pages/                                     [M5]
│   │   │   ├── CreateInvoice.html                     [M5]
│   │   │   ├── InvoiceDetails.html                    [M5]
│   │   │   ├── InvoiceList.html                       [M5]
│   │   │   └── PaymentHistory.html                    [M5]
│   │   ├── Scripts/                                   [M5]
│   │   │   ├── CreateInvoice.js                       [M5]
│   │   │   ├── InvoiceDetails.js                      [M5]
│   │   │   ├── InvoiceList.js                         [M5]
│   │   │   └── PaymentHistory.js                      [M5]
│   │   └── Styles/                                    [M5]
│   │       └── billing.css                            [M5]
│   ├── Tests/                                         [M5]
│   │   ├── invoices.test.js                           [M5]
│   │   ├── payments.test.js                           [M5]
│   │   └── README.md                                  [M5]
│   └── README.md                                      [M5]
├── SHARED/                                            [SHARED]
│   ├── Assets/                                        [SHARED]
│   │   ├── favicon.svg                                [SHARED]
│   │   └── logo.svg                                   [SHARED]
│   ├── Backend/                                       [SHARED]
│   │   ├── Config/                                    [SHARED]
│   │   │   └── socket.js                              [SHARED]
│   │   ├── Middleware/                                [SHARED]
│   │   │   ├── authenticate.js                        [SHARED]
│   │   │   ├── authorize.js                           [SHARED]
│   │   │   └── upload.js                              [SHARED]
│   │   ├── Uploads/                                   [SHARED]
│   │   │   └── .gitkeep                               [SHARED]
│   │   └── README.md                                  [SHARED]
│   ├── Database/                                      [SHARED]
│   │   ├── Seeds/                                     [SHARED]
│   │   │   └── 000_reset.sql                          [SHARED]
│   │   ├── README.md                                  [SHARED]
│   │   ├── schema.sql                                 [SHARED]
│   │   └── seed.sql                                   [SHARED]
│   ├── Documentation/                                 [SHARED]
│   │   ├── API-Conventions.md                         [SHARED]
│   │   ├── Architecture.md                            [SHARED]
│   │   ├── Git-Workflow.md                            [SHARED]
│   │   ├── Member-Dependencies.md                     [SHARED]
│   │   ├── Project-Structure.md                       [SHARED]
│   │   ├── README.md                                  [SHARED]
│   │   ├── Setup-Guide.md                             [SHARED]
│   │   └── Team-Responsibilities.md                   [SHARED]
│   └── Frontend/                                      [SHARED]
│       ├── Api/                                       [SHARED]
│       ├── Assets/                                    [SHARED]
│       │   └── logo.svg                               [SHARED]
│       ├── Auth/                                      [SHARED]
│       │   ├── AuthContext.js                         [SHARED]
│       │   ├── ProtectedRoute.js                      [SHARED]
│       │   ├── RoleRoute.js                           [SHARED]
│       │   └── useAuth.js                             [SHARED]
│       ├── Context/                                   [SHARED]
│       │   └── NotificationContext.js                 [SHARED]
│       ├── Hooks/                                     [SHARED]
│       │   └── usePagination.js                       [SHARED]
│       ├── Layout/                                    [SHARED]
│       ├── Socket/                                    [SHARED]
│       │   └── socketClient.js                        [SHARED]
│       ├── Styles/                                    [SHARED]
│       ├── UI/                                        [SHARED]
│       │   ├── Badge.js                               [SHARED]
│       │   ├── Button.js                              [SHARED]
│       │   ├── Card.js                                [SHARED]
│       │   ├── EmptyState.js                          [SHARED]
│       │   ├── ErrorState.js                          [SHARED]
│       │   ├── Input.js                               [SHARED]
│       │   ├── Modal.js                               [SHARED]
│       │   ├── PageHeader.js                          [SHARED]
│       │   ├── Pagination.js                          [SHARED]
│       │   ├── Select.js                              [SHARED]
│       │   ├── Spinner.js                             [SHARED]
│       │   ├── Table.js                               [SHARED]
│       │   ├── Textarea.js                            [SHARED]
│       │   └── Toast.js                               [SHARED]
│       ├── Utils/                                     [SHARED]
│       │   ├── constants.js                           [SHARED]
│       │   ├── formatters.js                          [SHARED]
│       │   └── validators.js                          [SHARED]
│       └── README.md                                  [SHARED]
├── .env.example                                       [SHARED]
├── .gitignore                                         [SHARED]
├── CONTRIBUTING.md                                    [SHARED]
├── LICENSE                                            [SHARED]
├── package-lock.json                                  [SHARED]
├── package.json                                       [SHARED]
└── README.md                                          [SHARED]
```

## Ownership statistics

| Owner | Directories | Files | Total |
|---|---|---|---|
| [SHARED] | 27 | 62 | 89 |
| [M1] | 18 | 42 | 60 |
| [M2] | 18 | 27 | 45 |
| [M3] | 18 | 33 | 51 |
| [M4] | 8 | 11 | 19 |
| [M5] | 18 | 31 | 49 |
| **Total** | **107** | **206** | **313** |

## M4 layout (implemented)

```text
M4-Medicine-Inventory/
├── server.js                    Express + MySQL, all API routes
├── Frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── Database/
│   ├── Migrations/002_create_medicines.sql
│   ├── Seeds/002_medicines.sql
│   └── README.md
├── Documentation/
├── README.md
└── Frontend/Assets/.gitkeep
```

## Other modules (placeholders)

```text
M#-Module/                       (M1, M2, M3, M5 - zero-byte scaffold files)
├── Frontend/{Pages,Scripts,Components,Styles,Assets}
├── Backend/{Routes,Controllers,Services,Middleware,Validation}
├── Database/{Migrations,Seeds}
├── Documentation/
├── Tests/
└── README.md
```

## Shared paths

- `SHARED/Frontend/` — empty placeholder folders for a future shared UI/auth kit.
- `SHARED/Backend/` — placeholder middleware and upload folder.
- `SHARED/Database/` — assembled `schema.sql` + `seed.sql` + reset seed.
- `SHARED/Documentation/` — architecture, ownership, workflow, dependencies, this tree.
- `SHARED/Assets/` — shared brand assets.
- `Database-Integration/` — cross-module DB rules and ERD.
- `.github/` — templates and the CI syntax check.

Initial author of shared paths during kickoff: **M1**; afterwards any member may propose a reviewed change.
