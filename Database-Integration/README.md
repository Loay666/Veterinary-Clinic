
# Database-Integration

> [SHARED] integration area. The M4 schema is implemented in `M4-Medicine-Inventory/Database/`;
> this folder documents how the modules fit together.

| Path | Contents |
|---|---|
| `Documentation/Integration-Guide.md` | ownership rules, cross-module FKs, merge procedure |
| `Documentation/Migration-Order.md` | exact migration/seed order with tables |
| `ERD/ERD.md` | entity relationship diagram and relationship list |

Members own their migration/seed inside their module folder. This folder explains how the pieces
fit together; it never contains another copy of a member's SQL.
