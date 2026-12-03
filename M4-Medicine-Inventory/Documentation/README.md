# M4 Documentation

Design and integration notes for **Medicine Management**.

| File | Purpose |
|---|---|
| `API-Contract.md` | implemented endpoints, fields, envelope and status codes |
| `README.md` | this index |

Implementation decisions:

- Plain HTML pages + ES modules; the Express server serves them as static files.
- No build step, no React.
- Validation lives in `Backend/Validation` and is reused by the shared `validate` middleware.
- Stock is a plain integer column; the API rejects negative or fractional values.
- Search is a case-insensitive `LIKE` on name/category (utf8mb4 collation).
- Cross-module decisions belong to `SHARED/Documentation/` or `Database-Integration/`.
