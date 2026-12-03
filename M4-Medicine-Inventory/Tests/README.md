# M4 Tests

> Implemented with the built-in Node.js test runner — no extra dependency.

| File | Scope |
|---|---|
| `medicines.test.js` | create/update payload validation, id param, pagination query |
| `stock.test.js` | stock quantity rules + `stockGuard` middleware |
| `stockMath.test.js` | signed stock-movement delta + category name normalization |

Run from the repository root:

```bash
npm test
```

The tests do not need a database; they cover the validation and middleware layer.

Real API/database integration tests can be added once MySQL is available locally.
