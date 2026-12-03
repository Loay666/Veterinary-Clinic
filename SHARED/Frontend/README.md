# SHARED / Frontend

> Cross-module frontend infrastructure (planned). Plain HTML + CSS + JavaScript.

The M4 page is self-contained in `M4-Medicine-Inventory/Frontend/` and does not depend on this
folder yet. Everything here is an empty placeholder for the other modules.

| Folder | Planned contents |
|---|---|
| `Auth/` | login state, protected routes (M1) |
| `UI/` | shared Button, Input, Table, Modal, ... components |
| `Context/` | notification/toast context |
| `Hooks/` | pagination helper |
| `Socket/` | Socket.IO client |
| `Utils/` | constants, formatters, validators |
| `Assets/` | shared logo |

Rules: no framework, no JSX and no build step — files must run as-is in the browser.
