// Veterinary Clinic - the only backend file.
// Express + MySQL pool + session cookie + all feature routers.
// Run: npm start  ->  http://localhost:5000
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'veterinary_clinic_db',
  connectionLimit: 5,
  dateStrings: true, // keep DATE/DATETIME values as strings (no timezone shift)
});

// Send async errors to the error handler.
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// Demo-grade password hash: SHA-256 of "email:password".
// The SQL seed uses the same formula: SHA2(CONCAT(email, ':', password), 256).
function hashPassword(email, password) {
  return crypto
    .createHash('sha256')
    .update(String(email).trim().toLowerCase() + ':' + String(password))
    .digest('hex');
}

function parseCookies(header) {
  const cookies = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > -1) cookies[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return cookies;
}

// Sessions live in memory. Restarting the backend logs everyone out.
const sessions = new Map();

function publicUser(user) {
  return {
    user_id: user.user_id,
    full_name: user.full_name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}

function startSession(res, user) {
  const sid = crypto.randomBytes(24).toString('hex');
  const safe = publicUser(user);
  sessions.set(sid, safe);
  res.setHeader('Set-Cookie', `sid=${sid}; HttpOnly; Path=/; SameSite=Lax`);
  return safe;
}

function endSession(req, res) {
  const sid = parseCookies(req.headers.cookie).sid;
  if (sid) sessions.delete(sid);
  res.setHeader('Set-Cookie', 'sid=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
}

const isStaff = (user) =>
  !!user && ['ADMIN', 'VETERINARIAN', 'STAFF'].includes(user.role);

app.use((req, res, next) => {
  const sid = parseCookies(req.headers.cookie).sid;
  req.user = sid ? sessions.get(sid) || null : null;
  next();
});

function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in.' });
  next();
}

function requireStaff(req, res, next) {
  if (!isStaff(req.user)) return res.status(403).json({ error: 'Staff access only.' });
  next();
}

const ctx = {
  db,
  wrap,
  fail,
  requireAuth,
  requireStaff,
  isStaff,
  startSession,
  endSession,
  hashPassword,
};

// ---- Feature routers -------------------------------------------------------
app.use('/api/auth', require('../features/auth-pets/auth.api')(ctx));
app.use('/api/pets', require('../features/auth-pets/pets.api')(ctx));
app.use('/api/appointments', require('../features/appointments/appointments.api')(ctx));
app.use('/api/records', require('../features/medical-records/records.api')(ctx));
app.use('/api/medicines', require('../features/medicines/medicines.api')(ctx));
app.use('/api/billing', require('../features/billing/billing.api')(ctx));

// ---- Static files ----------------------------------------------------------
const ROOT = path.join(__dirname, '..');
app.use(express.static(path.join(ROOT, 'frontend')));

// Feature UI modules are public; the .api.js files are blocked.
app.use(
  '/features',
  (req, res, next) => {
    if (req.path.endsWith('.api.js')) return res.status(404).end();
    next();
  },
  express.static(path.join(ROOT, 'features'), { index: false })
);

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));

// Friendly errors instead of stack traces.
app.use((error, req, res, next) => {
  console.error(error.message);
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'That record already exists.' });
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ error: 'A referenced record does not exist.' });
  }
  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ error: 'This record is used elsewhere and cannot be deleted.' });
  }
  if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
    return res.status(503).json({ error: 'Cannot connect to MySQL. Is the server running?' });
  }
  res.status(error.status || 500).json({ error: error.message || 'Server error.' });
});

const port = Number(process.env.PORT) || 5000;
app.listen(port, () => console.log(`Veterinary Clinic ready on http://localhost:${port}`));
