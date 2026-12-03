
# SHARED / Frontend

> **Cross-module frontend infrastructure. Owned jointly — changes require a reviewed PR.**

No React code exists yet; every file here is an empty placeholder.

## Layout

| Folder | Contents | Consumed by |
|---|---|---|
| `App/` | `App.jsx`, `main.jsx` — application bootstrap | all |
| `Config/` | `index.html`, `vite.config.js` | all |
| `Auth/` | `AuthContext`, `useAuth`, `ProtectedRoute`, `RoleRoute` | all pages |
| `Layout/` | `MainLayout`, `Navbar`, `Sidebar`, `Footer` | all pages |
| `UI/` | Button, Input, Select, Textarea, Table, Modal, Badge, Card, Pagination, Spinner, EmptyState, ErrorState, PageHeader, Toast | all modules |
| `Api/` | `client.js` — Axios instance + interceptors | all module API wrappers |
| `Context/` | `NotificationContext` — toasts | all |
| `Hooks/` | `usePagination` | all lists |
| `Socket/` | `socketClient.js` — Socket.IO connection | M2 events, notifications |
| `Styles/` | design tokens, global reset, layout grid | all |
| `Utils/` | constants, formatters, validators | all |
| `Assets/` | shared logo | all |

## Rules

1. A module owns its **pages, module components, module styles and module assets** — never this folder's files.
2. Shared components stay generic: no module-specific business rules.
3. Auth plumbing is shared infrastructure: modules consume `useAuth` but do not re-implement token storage.
4. New shared components must be announced before a PR so other members can review the API.
5. No module imports another module's frontend files directly — cross-module data flows through the API.
