# SHARED / Frontend

> **Cross-module frontend infrastructure. Owned jointly — changes require a reviewed PR.**
> Plain **HTML + CSS + JavaScript (ES modules)**. No React, no JSX, no bundler, no build step.

## What exists today

Only what the M4 slice needs is implemented. The rest are empty placeholders.

| Folder | Contents | Status |
|---|---|---|
| `Api/` | `client.js` — `fetch` wrapper that unwraps the API envelope | implemented |
| `Layout/` | `layout.js` — fills the shared header/footer (`data-layout` slots) | implemented |
| `Styles/` | `variables.css`, `global.css`, `layout.css` | implemented |
| `Assets/` | shared logo | asset |
| `Auth/` | `AuthContext`, `useAuth`, `ProtectedRoute`, `RoleRoute` | placeholder (M1) |
| `UI/` | Button, Input, Select, Textarea, Table, Modal, Badge, Card, Pagination, Spinner, EmptyState, ErrorState, PageHeader, Toast | placeholder |
| `Context/` | `NotificationContext` — toasts | placeholder |
| `Hooks/` | `usePagination` | placeholder |
| `Socket/` | `socketClient.js` — Socket.IO connection | placeholder |
| `Utils/` | constants, formatters, validators | placeholder |

Every module page links the shared stylesheets and imports `Api/client.js` and `Layout/layout.js`
from `/SHARED/Frontend/...` (the Express server mounts this folder at that URL).

## Page pattern

```html
<link rel="stylesheet" href="/SHARED/Frontend/Styles/global.css" />
...
<header class="app-header" data-layout="header"></header>
<main class="app-main" id="app"></main>
<footer class="app-footer" data-layout="footer"></footer>
<script type="module" src="../Scripts/MedicineList.js"></script>
```

## Rules

1. A module owns its **pages, scripts, components, styles and assets** — never this folder's files.
2. Shared components stay generic: no module-specific business rules.
3. Auth plumbing is shared infrastructure: modules consume it but do not re-implement token storage.
4. New shared components must be announced before a PR so other members can review the API.
5. No module imports another module's frontend files directly — cross-module data flows through the API.
6. No framework, no transpiler: code must run as-is in the browser (ES modules).
