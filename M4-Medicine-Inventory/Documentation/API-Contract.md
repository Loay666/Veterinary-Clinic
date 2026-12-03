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
| PATCH | `/api/v1/medicines/:id/stock` | admin, staff | Set stock quantity |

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
| category | string/null | no | max 80 chars |
| description | string/null | no | text |
| price | number | yes | >= 0 |
| stock_quantity | integer | yes | >= 0 |
| expiry_date | date string/null | no | valid date |

## Status codes

| Code | Meaning |
|---|---|
| 200 | read/update success |
| 201 | medicine created |
| 400 | validation error |
| 404 | medicine not found |
| 409 | duplicate name |
| 500 | unexpected / database error |
