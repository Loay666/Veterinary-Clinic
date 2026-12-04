// Authentication feature: register, login, logout, current user, staff list.
module.exports = ({
  db,
  wrap,
  fail,
  requireAuth,
  requireStaff,
  startSession,
  endSession,
  hashPassword,
}) => {
  const router = require('express').Router();

  router.post(
    '/register',
    wrap(async (req, res) => {
      const full_name = String(req.body.full_name || '').trim();
      const email = String(req.body.email || '').trim().toLowerCase();
      const password = String(req.body.password || '');
      const phone = String(req.body.phone || '').trim() || null;

      if (!full_name || !email || !password) {
        throw fail(400, 'Name, email and password are required.');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw fail(400, 'Enter a valid email address.');
      }
      if (password.length < 6) {
        throw fail(400, 'Password must be at least 6 characters.');
      }

      const existing = await db.query('SELECT user_id FROM users WHERE email = $1', [email]);
      if (existing.rows[0]) throw fail(409, 'This email is already registered. Try logging in.');

      const created = await db.query(
        "INSERT INTO users (full_name, email, password_hash, phone, role) VALUES ($1, $2, $3, $4, 'OWNER') RETURNING *",
        [full_name, email, hashPassword(email, password), phone]
      );
      res.status(201).json(startSession(res, created.rows[0]));
    })
  );

  router.post(
    '/login',
    wrap(async (req, res) => {
      const email = String(req.body.email || '').trim().toLowerCase();
      const password = String(req.body.password || '');
      if (!email || !password) throw fail(400, 'Email and password are required.');

      const result = await db.query(
        'SELECT * FROM users WHERE email = $1 AND is_active = TRUE',
        [email]
      );
      const user = result.rows[0];
      if (!user || user.password_hash !== hashPassword(email, password)) {
        throw fail(401, 'Wrong email or password.');
      }
      res.json(startSession(res, user));
    })
  );

  router.post('/logout', (req, res) => {
    endSession(req, res);
    res.json({ ok: true });
  });

  router.get('/me', requireAuth, (req, res) => res.json(req.user));

  // Used by admin dropdowns (owners, veterinarians).
  router.get(
    '/users',
    requireStaff,
    wrap(async (req, res) => {
      const role = String(req.query.role || '').trim().toUpperCase();
      const valid = ['ADMIN', 'STAFF', 'VETERINARIAN', 'OWNER'];
      const filter = valid.includes(role) ? 'AND role = $1' : '';
      const result = await db.query(
        `SELECT user_id, full_name, email, phone, role
         FROM users WHERE is_active = TRUE ${filter} ORDER BY full_name`,
        valid.includes(role) ? [role] : []
      );
      res.json(result.rows);
    })
  );

  return router;
};
