# SHARED / Backend

> Cross-module backend infrastructure (planned). Owned jointly.

Only placeholders live here for now. The runnable M4 server is standalone in
`M4-Medicine-Inventory/server.js` and does not use this folder.

| Folder | Planned contents |
|---|---|
| `Config/` | `socket.js` placeholder |
| `Middleware/` | `authenticate`, `authorize`, `upload` placeholders |
| `Uploads/` | runtime upload directory (only `.gitkeep` is committed) |

When M1 delivers authentication, the shared middleware can move here and the M4 routes can start
using it.
