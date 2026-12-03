
# Database-Integration

> [SHARED] integration area. No SQL implementation — documentation and ERD only.

| Path | Contents |
|---|---|
| `Documentation/Integration-Guide.md` | ownership rules, cross-module FKs, merge procedure |
| `Documentation/Migration-Order.md` | exact migration/seed order with tables |
| `ERD/ERD.md` | entity relationship diagram and relationship list |

Members own their migration/seed inside their module folder. This folder explains how the pieces
fit together; it never contains another copy of a member's SQL.
