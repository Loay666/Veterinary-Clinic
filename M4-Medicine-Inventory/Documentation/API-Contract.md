# M4 API Contract

All routes are under `/api/medicines`. Responses are plain JSON.

| Method | Endpoint | Body | Returns |
|---|---|---|---|
| GET | `/api/medicines?search=` | — | Array of medicines |
| POST | `/api/medicines` | Medicine fields | `201` + created medicine |
| PUT | `/api/medicines/:id` | Medicine fields | Updated medicine |
| PATCH | `/api/medicines/:id/stock` | `{ "stock_quantity": 25 }` | Updated medicine |
| DELETE | `/api/medicines/:id` | — | `{ "success": true }` |

## Medicine object

```json
{
  "id": 1,
  "name": "Amoxicillin 250mg",
  "category_id": 1,
  "category": "Antibiotic",
  "description": "Broad-spectrum antibiotic capsules.",
  "price": "12.50",
  "stock_quantity": 40,
  "expiry_date": "2027-06-30",
  "created_at": "2026-12-03 17:40:01",
  "updated_at": "2026-12-03 17:40:01"
}
```

| Field | Required | Rules |
|---|---|---|
| `name` | yes | 1–150 characters, unique |
| `category` | no | text, created automatically if new |
| `description` | no | text |
| `price` | yes | number ≥ 0 |
| `stock_quantity` | yes | whole number ≥ 0 |
| `expiry_date` | no | `YYYY-MM-DD` |

## Errors

```json
{ "error": "Name is required." }
```

| Code | Meaning |
|---|---|
| 400 | invalid input |
| 404 | medicine not found |
| 409 | duplicate medicine name |
| 503 | MySQL is not running |
