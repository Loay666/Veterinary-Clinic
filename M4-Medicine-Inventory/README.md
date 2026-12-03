# M4 — Medicine Inventory

The only fully working module of the project.

| File | What it does |
|---|---|
| `server.js` | Express server, MySQL connection and all medicine routes |
| `Frontend/index.html` | The whole page: medicine table + add/edit form |
| `Frontend/style.css` | Styling |
| `Frontend/app.js` | List, search, add, edit, delete, stock update |
| `Database/Migrations/002_create_medicines.sql` | 3 tables + 1 view (normalized) |
| `Database/Seeds/002_medicines.sql` | 5 demo medicines with opening stock |
| `Database/README.md` | Table details and normalization notes |
| `Documentation/API-Contract.md` | Endpoint reference |

## How it works

The page talks to the Express server with `fetch`. The server talks to MySQL with `mysql2`.
Stock is stored only as signed movements in `stock_movements`; the `v_medicine_stock` view adds them up.

## Run

From the repository root:

```bash
npm install
npm start
```

Then open <http://localhost:5000>. See the root `README.md` for the database setup.

## Notes

- One page, one script, one stylesheet — on purpose.
- Routes are unauthenticated until M1 provides the shared login.
