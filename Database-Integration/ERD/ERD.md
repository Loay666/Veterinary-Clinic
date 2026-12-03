# Entity Relationship Diagram

> [SHARED] documentation — **M4 entities are implemented** (3NF); the other entities are still planned.

```mermaid
erDiagram
    users ||--o{ pets : owns
    users ||--o{ appointments : "books as client"
    users ||--o{ appointments : "works as vet"
    pets ||--o{ appointments : "booked for"
    users ||--o{ visits : "attends as vet"
    pets ||--o{ visits : receives
    appointments ||--o| visits : produces
    visits ||--|| medical_records : has
    users ||--o{ invoices : "billed to"
    pets ||--o{ invoices : subject
    visits ||--o| invoices : "billed as"
    invoices ||--o{ invoice_items : contains
    medicine_categories ||--o{ medicines : categorizes
    medicines ||--o{ stock_movements : logs
    medicines ||--o{ invoice_items : references
    invoices ||--o{ payments : paid_by
```

## Entities by owner

| Owner | Entities |
|---|---|
| M1 | users, pets |
| M4 | medicine_categories, medicines, stock_movements |
| M2 | appointments |
| M3 | visits, medical_records |
| M5 | invoices, invoice_items, payments |
| SHARED | schema_migrations |

## Key rules

- A pet belongs to a user; a user may own several pets.
- An appointment links a pet, the requesting client and the assigned veterinarian.
- `visits.appointment_id` is nullable and unique: walk-in visits have no appointment, and one
  appointment produces at most one visit.
- Each visit has exactly one medical record holding the diagnosis and treatment.
- Invoice totals are derived from invoice items; payments never exceed the invoice total.
- A medicine belongs to at most one category (`category_id` is nullable).
- A medicine's current stock is **derived** from `stock_movements` (`SUM(change_qty)`), never stored twice.
- Deleting a medicine cascades its stock movements; a future invoice item referencing a medicine must
  restrict deletion (`ER_ROW_IS_REFERENCED`).
