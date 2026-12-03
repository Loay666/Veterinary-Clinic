# API Conventions

> [SHARED] documentation. Written to match the implemented M4 API.

## 1. Base URL

`/api` — the M4 server (`M4-Medicine-Inventory/server.js`) serves the page and the API on the same
port, so no CORS is needed.

## 2. Response format

The API returns plain JSON, with no wrapper envelope.

List:

```json
[
  { "id": 1, "name": "Amoxicillin 250mg", "category": "Antibiotic", "price": "12.50", "stock_quantity": 40 }
]
```

Error:

```json
{ "error": "Name is required." }
```

## 3. Status codes

| Code | Use |
|---|---|
| 200 | read / update / delete success |
| 201 | medicine created |
| 400 | invalid input |
| 404 | medicine not found |
| 409 | duplicate medicine name |
| 500 | unexpected error |
| 503 | MySQL is not running |

## 4. Auth

Not implemented yet. Authentication belongs to M1; until then the M4 routes are open locally.

## 5. Naming

- Resources are plural nouns: `/medicines`.
- Actions as sub-paths when not CRUD: `/medicines/:id/stock`.
- JSON fields use `snake_case` (`stock_quantity`, `expiry_date`).

## 6. Dates and money

- Dates are `YYYY-MM-DD` strings (the pool uses `dateStrings` to avoid timezone shifts).
- Money is a 2-decimal number; totals are computed on the server.
