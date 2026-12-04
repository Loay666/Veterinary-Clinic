// Veterinary Clinic - the only backend file.
// Express + PostgreSQL pool + signed session cookie + all feature routers.
// Local:  npm start   ->  http://localhost:5000
// Vercel: api/index.js exports this app (no listen needed).
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const { Pool, types } = require('pg');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
app.use(express.json());

// Keep DATE / TIMESTAMP values as plain strings (same behaviour as before),
// so the API returns "2026-12-05 10:00:00" and the browser shows local time.
types.setTypeParser(1082, (value) => value); // date
types.setTypeParser(1114, (value) => value); // timestamp without time zone
types.setTypeParser(1184, (value) => value); // timestamp with time zone

// ---- Database connection ---------------------------------------------------
// Locally: PG* / DB_* variables from .env.
// Hosted (Vercel): set DATABASE_URL to a postgres://... connection string.
function databaseConfig() {
  const url = process.env.DATABASE_URL || process.env.DB_URL;
  const useSsl = url ? process.env.DB_SSL !== 'false' : process.env.DB_SSL === 'true';

  if (url) {
    return {
      connectionString: url,
      max: 2,
      ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    };
  }

  return {
    host: process.env.DB_HOST || process.env.PGHOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || process.env.PGPORT) || 5432,
    user: process.env.DB_USER || process.env.PGUSER || 'postgres',
    password: process.env.DB_PASSWORD || process.env.PGPASSWORD || '',
    database: process.env.DB_NAME || process.env.PGDATABASE || 'veterinary_clinic_db',
    max: 2,
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  };
}

const db = new Pool(databaseConfig());
db.on('error', (error) => console.error('Database pool error:', error.message));

// Send async errors to the error handler.
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// Demo-grade password hash: SHA-256 of "email:password".
// The SQL seed stores the same hex digest (see 000_create_full_schema.sql).
function hashPassword(email, password) {
  return crypto
    .createHash('sha256')
    .update(String(email).trim().toLowerCase() + ':' + String(password))
    .digest('hex');
}

// ---- Sessions --------------------------------------------------------------
// Signed, stateless cookies: the user is stored in the cookie and verified with
// an HMAC. This works on Vercel, where each request may run in a new instance
// (an in-memory session Map would lose logins).
const SESSION_SECRET = process.env.SESSION_SECRET || 'vet-clinic-dev-secret-change-me';
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function sign(payload) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
}

function createToken(user) {
  const payload = Buffer.from(JSON.stringify(user)).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function readToken(token) {
  const [payload, signature] = String(token || '').split('.');
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch (_) {
    return null;
  }
}

function parseCookies(header) {
  const cookies = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > -1) cookies[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return cookies;
}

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
  const safe = publicUser(user);
  const secure = process.env.VERCEL ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `sid=${createToken(safe)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_MAX_AGE}${secure}`
  );
  return safe;
}

function endSession(req, res) {
  const secure = process.env.VERCEL ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `sid=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`
  );
}

const isStaff = (user) =>
  !!user && ['ADMIN', 'VETERINARIAN', 'STAFF'].includes(user.role);

app.use((req, res, next) => {
  const sid = parseCookies(req.headers.cookie).sid;
  req.user = sid ? readToken(sid) : null;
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
// Locally the repo root is next to backend/; on Vercel the included files are
// resolved from the function's working directory.
const fs = require('fs');
const LOCAL_ROOT = path.join(__dirname, '..');
const ROOT = fs.existsSync(path.join(LOCAL_ROOT, 'frontend'))
  ? LOCAL_ROOT
  : process.cwd();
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
  if (error.code === '23505') {
    return res.status(409).json({ error: 'That record already exists.' });
  }
  if (error.code === '23503') {
    return res.status(409).json({ error: 'This record is used elsewhere or references a missing record.' });
  }
  if (error.code === '23514' || error.code === '22P02') {
    return res.status(400).json({ error: 'Some of the submitted values are not valid.' });
  }
  if (['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', '57P01'].includes(error.code)) {
    return res.status(503).json({ error: 'Cannot connect to PostgreSQL. Is the database running?' });
  }
  res.status(error.status || 500).json({ error: error.message || 'Server error.' });
});

// Vercel imports the app from api/index.js; local runs start a server here.
module.exports = app;

if (require.main === module) {
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => console.log(`Veterinary Clinic ready on http://localhost:${port}`));
}
