# Frontend (React + Vite) — scaffolding

> [SHARED] folder. Pages and components are owned per module.

**Status:** structure and empty placeholders only. No React code, no `package.json`,
no installed dependencies, no build configuration content.

## Ownership

| Path | Owner | Purpose |
|---|---|---|
| `index.html`, `vite.config.js` | SHARED | planned Vite entry (empty placeholders) |
| `src/main.jsx`, `src/App.jsx` | SHARED | application bootstrap |
| `src/routes/` | SHARED | router + protected/role guards |
| `src/components/layout/` | SHARED | MainLayout, Navbar, Sidebar, Footer |
| `src/components/ui/` | SHARED | reusable Button, Input, Select, Table, Modal, etc. |
| `src/context/AuthContext.jsx` | M1 | authentication state |
| `src/context/NotificationContext.jsx` | SHARED | toasts |
| `src/api/client.js` | SHARED | HTTP client |
| `src/api/*Api.js` | per module | endpoint wrappers (M1/M2/M3/M4/M5) |
| `src/pages/auth`, `pages/profile`, `pages/dashboard`, `pages/pets`, `pages/users` | M1 | module screens |
| `src/pages/appointments` | M2 | module screens |
| `src/pages/medical-records` | M3 | module screens |
| `src/pages/medicine` | M4 | module screens |
| `src/pages/billing` | M5 | module screens |
| `src/components/auth`, `components/pets` | M1 | module widgets |
| `src/components/appointments` | M2 | module widgets |
| `src/components/medical-records` | M3 | module widgets |
| `src/components/medicine` | M4 | module widgets |
| `src/components/billing` | M5 | module widgets |
| `src/hooks/`, `src/socket/` | M2 | realtime + shared hooks |
| `src/styles/`, `src/utils/`, `src/assets/`, `public/` | SHARED | design tokens, helpers, assets |
| `src/__tests__/` | SHARED | frontend tests (placeholder) |

All files are **empty placeholders** — ownership is authoritative in
[`../docs/Project-Structure.md`](../docs/Project-Structure.md).

## Implementation notes (later phase)

- `package.json`, tooling configuration and dependency installation are added by the team when implementation starts.
- Each page imports module components/API wrappers; pages never call Axios directly.
- Protected routes and role guards live in `src/routes/` and stay shared.
