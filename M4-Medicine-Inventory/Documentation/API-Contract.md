# M4 API Contract — Medicine Management

> Implemented. All endpoints are mounted at `/api/v1/medicines`.

## Endpoints

| Method | Endpoint | Roles (future) | Purpose |
|---|---|---|---|
| GET | `/api/v1/medicines?search=&page=1&limit=10` | any authenticated | List + search, paginated |
| POST | `/api/v1/medicines` | admin, staff | Create medicine |
| GET | `/api/v1/medicines/:id` | any authenticated | Medicine details |
| PATCH | `/api/v1/medicines/:id` | admin, staff | Partial update |
| DELETE | `/api/v1/medicines/:id` | admin | Delete medicine |
| PATCH | `/api/v1/medicines/:id/stock` | admin, staff | Set stock quantity (signed movement) |
| GET | `/api/v1/medicines/:id/movements?limit=20` | any authenticated | Stock movement history |

Until M1 delivers the shared auth middleware, routes are open in local development.

## Envelope

Success:

```json
{ "success": true, "message": "Medicine fetched.", "data": { } }
```

List:

```json
{
  "success": true,
  "message": "Medicines fetched.",
  "data": {
    "items": [],
    "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
  }
}
```

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "name", "message": "Name is required." }]
}
```

## Fields

| Field | Type | Required | Rules |
|---|---|---|---|
| name | string | yes | 1–150 chars, unique |
| category | string/null | no | max 80 chars, resolved to `medicine_categories` |
| category_id | integer/null | read-only | returned by the API |
| description | string/null | no | text |
| price | number | yes | >= 0 |
| stock_quantity | integer | yes | >= 0, stored as stock movements |
| expiry_date | date string/null | no | valid date |

`stock_quantity` is **derived** from the `v_medicine_stock` view (`SUM(change_qty)`), not stored on
the medicine row. Sending a new value records a signed movement:

```json
{ "quantity": 25 }
```

becomes `change_qty = 25 - current_stock` in `stock_movements`.

Movement object:

```json
{
  "id": 3,
  "medicine_id": 1,
  "change_qty": 15,
  "reason": "manual",
  "note": "Stock updated from the stock page",
  "created_at": "2026-12-03T17:00:00.000Z"
}
```

## Status codes

| Code | Meaning |
|---|---|
| 200 | read/update success |
| 201 | medicine created |
| 400 | validation error |
| 404 | medicine not found |
| 409 | duplicate name, or the record is still referenced |
| 500 | unexpected error |
| 503 | database unavailable |
