# Setup Guide

> [SHARED] documentation. The M4 slice is runnable; M1, M2, M3 and M5 have no code yet.

## 1. Prerequisites

| Tool | Version |
|---|---|
| Node.js | 20 LTS or newer |
| npm | bundled with Node |
| MySQL | 8.x |
| Git | 2.x |

## 2. Environment

```bash
cp .env.example .env
# then set DB_PASSWORD (and DB_USER if it is not root)
```

Defaults: `PORT=5000`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_NAME=veterinary_clinic`,
`DB_USER=root`.

## 3. Database

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS veterinary_clinic"
mysql -u root -p veterinary_clinic < M4-Medicine-Inventory/Database/Migrations/002_create_medicines.sql
mysql -u root -p veterinary_clinic < M4-Medicine-Inventory/Database/Seeds/002_medicines.sql
```

The migration creates `medicine_categories`, `medicines`, `stock_movements` and the
`v_medicine_stock` view. The seed is safe to run twice.

## 4. Run

```bash
npm install
npm start
```

Open <http://localhost:5000>. The same process serves the page and the API.

For development with automatic restart:

```bash
npm run dev
```

## 5. Verification checklist

- [x] Static page is served by Express.
- [x] List, search, add, edit, delete and stock update work in the browser.
- [x] Data persists in MySQL (tested with MariaDB 11.4, MySQL-compatible).
- [ ] Login works with a seeded account (blocked on M1).
