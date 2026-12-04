# Contributing

This repository uses **features**, not member modules. Every folder under `features/` owns one
vertical slice: its API routes, its browser UI, and the tables it reads from the single shared
database.

## Rules

1. **One database.** All features use `veterinary_clinic_db`. The only SQL file is
   `SHARED/Database/Migrations/000_create_full_schema.sql`; never add another `.sql` file.
2. **Keep it simple.** Plain HTML/CSS/JS and a small Express router. No frameworks, no build step.
3. **One backend.** New routes are mounted in `backend/backend.js`; do not create another server.
4. **Feature folder = feature code.** Put the router in `<feature>.api.js` and the browser code in
   `<feature>.ui.js` inside the matching `features/` folder.
5. **No secrets.** `.env` stays local; `.env.example` is the template.
6. **Update the README** if you add a feature or an endpoint.

## Adding a feature

```text
features/my-feature/
├── my-feature.api.js     module.exports = (ctx) => { ... return router; }
└── my-feature.ui.js      FeatureUI['my-feature'] = { async render(panel) { ... } }
```

Then:

- mount it in `backend/backend.js` with `app.use('/api/my-feature', require('../features/my-feature/my-feature.api')(ctx));`
- add its UI script to `frontend/admin.html` (and `user.html` only if owners should see it)
- add a tab button with `data-feature="my-feature"`
- add the tables to `000_create_full_schema.sql` if needed.

## Branches

| Branch | Purpose |
|---|---|
| `main` | stable deliverable |
| `develop` | integration |
| `feature/...` | one feature at a time |

Commits use a short scope, for example:

```text
feat(billing): record partial payments
fix(pets): keep owner when editing
docs: update the API table
```
