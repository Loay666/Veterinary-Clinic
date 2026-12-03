// Vet Clinic - Medicine Inventory. One small Express server + MySQL.
// Run: npm start   ->   http://localhost:5000
const path = require('path');
const express = require('express');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'Frontend')));

const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'veterinary_clinic',
  connectionLimit: 5,
  dateStrings: true, // keep DATE values as YYYY-MM-DD (no timezone shift)
});

// Small helper so async errors reach the error handler.
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// Find a category by name, creating it when it does not exist yet.
async function categoryId(value) {
  const name = String(value || '').trim();
  if (!name) return null;
  await db.query('INSERT IGNORE INTO medicine_categories (name) VALUES (?)', [name]);
  const [rows] = await db.query('SELECT id FROM medicine_categories WHERE name = ?', [name]);
  return rows[0].id;
}

// Set stock by recording a signed movement (the only place stock is stored).
async function setStock(id, value) {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 0) {
    const error = new Error('Stock must be a whole number of 0 or more.');
    error.status = 400;
    throw error;
  }
  const [rows] = await db.query('SELECT stock_quantity FROM v_medicine_stock WHERE id = ?', [id]);
  const delta = quantity - Number(rows[0]?.stock_quantity || 0);
  if (delta !== 0) {
    await db.query(
      "INSERT INTO stock_movements (medicine_id, change_qty, reason) VALUES (?, ?, 'manual')",
      [id, delta]
    );
  }
}

function checkInput(body) {
  if (!String(body.name || '').trim()) {
    const error = new Error('Name is required.');
    error.status = 400;
    throw error;
  }
  const price = Number(body.price);
  if (!Number.isFinite(price) || price < 0) {
    const error = new Error('Price must be 0 or more.');
    error.status = 400;
    throw error;
  }
  return { name: String(body.name).trim(), price };
}

// List + search (newest columns come from the v_medicine_stock view).
app.get(
  '/api/medicines',
  wrap(async (req, res) => {
    const search = String(req.query.search || '').trim();
    const where = search ? 'WHERE name LIKE ? OR category LIKE ?' : '';
    const params = search ? [`%${search}%`, `%${search}%`] : [];
    const [rows] = await db.query(
      `SELECT * FROM v_medicine_stock ${where} ORDER BY name`,
      params
    );
    res.json(rows);
  })
);

// Create. stock_quantity is optional and becomes the opening movement.
app.post(
  '/api/medicines',
  wrap(async (req, res) => {
    const { name, price } = checkInput(req.body);
    const { category, description, expiry_date, stock_quantity } = req.body;

    const [result] = await db.query(
      'INSERT INTO medicines (name, category_id, description, price, expiry_date) VALUES (?, ?, ?, ?, ?)',
      [name, await categoryId(category), description || null, price, expiry_date || null]
    );
    await setStock(result.insertId, Number(stock_quantity) || 0);

    const [rows] = await db.query('SELECT * FROM v_medicine_stock WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  })
);

// Update the whole medicine form (the page always sends every field).
app.put(
  '/api/medicines/:id',
  wrap(async (req, res) => {
    const { name, price } = checkInput(req.body);
    const [exists] = await db.query('SELECT id FROM medicines WHERE id = ?', [req.params.id]);
    if (!exists[0]) return res.status(404).json({ error: 'Medicine not found.' });

    const { category, description, expiry_date, stock_quantity } = req.body;
    await db.query(
      'UPDATE medicines SET name = ?, category_id = ?, description = ?, price = ?, expiry_date = ? WHERE id = ?',
      [name, await categoryId(category), description || null, price, expiry_date || null, req.params.id]
    );
    await setStock(req.params.id, Number(stock_quantity) || 0);

    const [rows] = await db.query('SELECT * FROM v_medicine_stock WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  })
);

// Update only the stock number (from the table row).
app.patch(
  '/api/medicines/:id/stock',
  wrap(async (req, res) => {
    const [exists] = await db.query('SELECT id FROM medicines WHERE id = ?', [req.params.id]);
    if (!exists[0]) return res.status(404).json({ error: 'Medicine not found.' });

    await setStock(req.params.id, req.body.stock_quantity);
    const [rows] = await db.query('SELECT * FROM v_medicine_stock WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  })
);

app.delete(
  '/api/medicines/:id',
  wrap(async (req, res) => {
    const [result] = await db.query('DELETE FROM medicines WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Medicine not found.' });
    res.json({ success: true });
  })
);

// Friendly errors instead of stack traces.
app.use((error, req, res, next) => {
  console.error(error.message);
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'A medicine with this name already exists.' });
  }
  if (error.code === 'ER_NO_SUCH_TABLE') {
    return res.status(500).json({ error: 'Tables are missing. Run database/schema.sql first.' });
  }
  if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
    return res.status(503).json({ error: 'Cannot connect to MySQL. Is the server running?' });
  }
  res.status(error.status || 500).json({ error: error.message || 'Server error.' });
});

const port = Number(process.env.PORT) || 5000;
app.listen(port, () => console.log(`Vet Clinic ready on http://localhost:${port}`));
