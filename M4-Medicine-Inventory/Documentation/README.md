# M4 Documentation

Notes for **Medicine Management**.

| File | Purpose |
|---|---|
| `API-Contract.md` | endpoints, fields and error codes |
| `README.md` | this index |

Decisions kept intentionally simple:

- One HTML page, one CSS file, one JavaScript file.
- One Express file (`server.js`) with all routes; no controllers/services layers.
- The database is normalized to 3NF: `medicine_categories`, `medicines`, `stock_movements`.
- Current stock is derived from signed stock movements (`SUM(change_qty)`) and never stored twice.
- Search is a case-insensitive `LIKE` on name and category.
- Shared authentication is not implemented yet, so the routes are open locally.
