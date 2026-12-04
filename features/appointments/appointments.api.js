// Appointments feature: owners book/cancel for their pets; staff manage all.
module.exports = ({ db, wrap, fail, requireAuth, isStaff }) => {
  const router = require('express').Router();

  const STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];

  const SELECT = `
    SELECT a.*, p.pet_name, p.species, p.owner_id,
           o.full_name AS owner_name,
           v.full_name AS veterinarian_name,
           (SELECT COUNT(*) FROM visits w WHERE w.appointment_id = a.appointment_id) AS has_visit
    FROM appointments a
    JOIN pets p ON p.pet_id = a.pet_id
    JOIN users o ON o.user_id = p.owner_id
    LEFT JOIN users v ON v.user_id = a.veterinarian_id`;

  const toMysqlDate = (value) => {
    const text = String(value || '').trim().replace('T', ' ');
    if (!text) return '';
    return text.length === 16 ? text + ':00' : text;
  };

  async function firstVet() {
    const [rows] = await db.query(
      "SELECT user_id FROM users WHERE role = 'VETERINARIAN' AND is_active = 1 ORDER BY user_id LIMIT 1"
    );
    return rows[0] ? rows[0].user_id : null;
  }

  router.get(
    '/',
    requireAuth,
    wrap(async (req, res) => {
      const staff = isStaff(req.user);
      const [rows] = await db.query(
        `${SELECT} ${staff ? '' : 'WHERE p.owner_id = ?'} ORDER BY a.appointment_date DESC`,
        staff ? [] : [req.user.user_id]
      );
      res.json(rows);
    })
  );

  router.post(
    '/',
    requireAuth,
    wrap(async (req, res) => {
      const pet_id = Number(req.body.pet_id);
      if (!Number.isInteger(pet_id) || pet_id <= 0) throw fail(400, 'Choose a pet.');

      const [pets] = await db.query('SELECT * FROM pets WHERE pet_id = ?', [pet_id]);
      const pet = pets[0];
      if (!pet) throw fail(404, 'Pet not found.');
      if (!isStaff(req.user) && pet.owner_id !== req.user.user_id) {
        throw fail(403, 'That pet is not yours.');
      }

      const appointment_date = toMysqlDate(req.body.appointment_date);
      if (!appointment_date) throw fail(400, 'Choose an appointment date and time.');

      const staff = isStaff(req.user);
      let status = String(req.body.status || 'PENDING').toUpperCase();
      if (!staff) status = 'PENDING';
      if (!STATUSES.includes(status)) throw fail(400, 'Invalid appointment status.');

      const veterinarian_id =
        (staff && req.body.veterinarian_id ? Number(req.body.veterinarian_id) : null) ||
        (await firstVet()) ||
        req.user.user_id;

      const [result] = await db.query(
        `INSERT INTO appointments
           (pet_id, veterinarian_id, appointment_date, reason, status)
         VALUES (?, ?, ?, ?, ?)`,
        [
          pet_id,
          veterinarian_id,
          appointment_date,
          String(req.body.reason || '').trim() || null,
          status,
        ]
      );
      const [rows] = await db.query(`${SELECT} WHERE a.appointment_id = ?`, [result.insertId]);
      res.status(201).json(rows[0]);
    })
  );

  router.patch(
    '/:id',
    requireAuth,
    wrap(async (req, res) => {
      const [rows] = await db.query(`${SELECT} WHERE a.appointment_id = ?`, [req.params.id]);
      const appointment = rows[0];
      if (!appointment) throw fail(404, 'Appointment not found.');

      const staff = isStaff(req.user);
      if (!staff && appointment.owner_id !== req.user.user_id) {
        throw fail(403, 'That appointment is not yours.');
      }

      const status = String(req.body.status || appointment.status).toUpperCase();
      if (!STATUSES.includes(status)) throw fail(400, 'Invalid appointment status.');
      if (!staff && status !== 'CANCELLED') {
        throw fail(403, 'You can only cancel your appointment.');
      }
      if (!staff && appointment.status === 'COMPLETED') {
        throw fail(400, 'Completed appointments cannot be cancelled.');
      }

      const appointment_date = req.body.appointment_date
        ? toMysqlDate(req.body.appointment_date)
        : appointment.appointment_date;
      const reason =
        req.body.reason !== undefined ? String(req.body.reason).trim() || null : appointment.reason;
      const veterinarian_id =
        staff && req.body.veterinarian_id
          ? Number(req.body.veterinarian_id)
          : appointment.veterinarian_id;

      await db.query(
        `UPDATE appointments
         SET appointment_date = ?, reason = ?, status = ?, veterinarian_id = ?
         WHERE appointment_id = ?`,
        [appointment_date, reason, status, veterinarian_id, req.params.id]
      );

      // Completing an appointment with no visit creates one, ready for billing.
      if (status === 'COMPLETED' && !Number(appointment.has_visit)) {
        await db.query(
          `INSERT IGNORE INTO visits (appointment_id, pet_id, veterinarian_id, visit_date, notes)
           VALUES (?, ?, ?, NOW(), ?)`,
          [
            appointment.appointment_id,
            appointment.pet_id,
            veterinarian_id,
            'Created from appointment #' + appointment.appointment_id,
          ]
        );
      }

      const [updated] = await db.query(`${SELECT} WHERE a.appointment_id = ?`, [req.params.id]);
      res.json(updated[0]);
    })
  );

  return router;
};
