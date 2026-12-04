// Medical records feature: visits, diagnoses, treatments (staff only).
module.exports = ({ db, wrap, fail, requireStaff }) => {
  const router = require('express').Router();

  const SELECT = `
    SELECT v.*, p.pet_name, p.species, p.owner_id,
           o.full_name AS owner_name,
           vet.full_name AS veterinarian_name,
           mr.medical_notes, mr.allergies,
           (SELECT string_agg(d.diagnosis_name, ', ')
              FROM diagnoses d WHERE d.visit_id = v.visit_id) AS diagnoses,
           (SELECT string_agg(t.treatment_description, '; ')
              FROM treatments t WHERE t.visit_id = v.visit_id) AS treatments,
           (SELECT i.invoice_id FROM invoices i WHERE i.visit_id = v.visit_id LIMIT 1) AS invoice_id
    FROM visits v
    JOIN pets p ON p.pet_id = v.pet_id
    JOIN users o ON o.user_id = p.owner_id
    LEFT JOIN users vet ON vet.user_id = v.veterinarian_id
    LEFT JOIN medical_records mr ON mr.visit_id = v.visit_id`;

  const toDbDateTime = (value) => {
    const text = String(value || '').trim().replace('T', ' ');
    if (!text) return '';
    return text.length === 16 ? text + ':00' : text;
  };

  router.get(
    '/',
    requireStaff,
    wrap(async (req, res) => {
      const result = await db.query(`${SELECT} ORDER BY v.visit_date DESC`);
      res.json(result.rows);
    })
  );

  router.post(
    '/',
    requireStaff,
    wrap(async (req, res) => {
      const pet_id = Number(req.body.pet_id);
      if (!Number.isInteger(pet_id) || pet_id <= 0) throw fail(400, 'Choose a pet.');

      const pets = await db.query('SELECT pet_id FROM pets WHERE pet_id = $1', [pet_id]);
      if (!pets.rows[0]) throw fail(404, 'Pet not found.');

      const appointment_id = req.body.appointment_id ? Number(req.body.appointment_id) : null;
      if (appointment_id) {
        const appointments = await db.query(
          'SELECT * FROM appointments WHERE appointment_id = $1',
          [appointment_id]
        );
        if (!appointments.rows[0]) throw fail(404, 'Appointment not found.');
        if (appointments.rows[0].pet_id !== pet_id) {
          throw fail(400, 'That appointment belongs to another pet.');
        }
        const existing = await db.query('SELECT visit_id FROM visits WHERE appointment_id = $1', [
          appointment_id,
        ]);
        if (existing.rows[0]) throw fail(409, 'This appointment already has a visit.');
      }

      const veterinarian_id = Number(req.body.veterinarian_id) || req.user.user_id;
      const visit_date = toDbDateTime(req.body.visit_date) || new Date();

      const conn = await db.connect();
      try {
        await conn.query('BEGIN');
        const created = await conn.query(
          `INSERT INTO visits (appointment_id, pet_id, veterinarian_id, visit_date, notes)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING visit_id`,
          [
            appointment_id,
            pet_id,
            veterinarian_id,
            visit_date,
            String(req.body.notes || '').trim() || null,
          ]
        );
        const visitId = created.rows[0].visit_id;

        await conn.query(
          'INSERT INTO medical_records (visit_id, medical_notes, allergies) VALUES ($1, $2, $3)',
          [
            visitId,
            String(req.body.medical_notes || '').trim() || null,
            String(req.body.allergies || '').trim() || null,
          ]
        );

        const diagnosis_name = String(req.body.diagnosis_name || '').trim();
        if (diagnosis_name) {
          await conn.query(
            'INSERT INTO diagnoses (visit_id, diagnosis_name, description) VALUES ($1, $2, $3)',
            [
              visitId,
              diagnosis_name,
              String(req.body.diagnosis_description || '').trim() || null,
            ]
          );
        }

        const treatment_description = String(req.body.treatment_description || '').trim();
        if (treatment_description) {
          await conn.query(
            `INSERT INTO treatments
               (visit_id, medicine_id, treatment_description, dosage, duration)
             VALUES ($1, $2, $3, $4, $5)`,
            [
              visitId,
              req.body.medicine_id ? Number(req.body.medicine_id) : null,
              treatment_description,
              String(req.body.dosage || '').trim() || null,
              String(req.body.duration || '').trim() || null,
            ]
          );
        }

        await conn.query('COMMIT');
        const result = await db.query(`${SELECT} WHERE v.visit_id = $1`, [visitId]);
        res.status(201).json(result.rows[0]);
      } catch (error) {
        await conn.query('ROLLBACK');
        throw error;
      } finally {
        conn.release();
      }
    })
  );

  router.delete(
    '/:id',
    requireStaff,
    wrap(async (req, res) => {
      const found = await db.query('SELECT visit_id FROM visits WHERE visit_id = $1', [
        req.params.id,
      ]);
      if (!found.rows[0]) throw fail(404, 'Visit not found.');

      const invoices = await db.query('SELECT invoice_id FROM invoices WHERE visit_id = $1', [
        req.params.id,
      ]);
      if (invoices.rows[0]) throw fail(409, 'Delete the invoice for this visit first.');

      const conn = await db.connect();
      try {
        await conn.query('BEGIN');
        await conn.query('DELETE FROM diagnoses WHERE visit_id = $1', [req.params.id]);
        await conn.query('DELETE FROM treatments WHERE visit_id = $1', [req.params.id]);
        await conn.query('DELETE FROM medical_records WHERE visit_id = $1', [req.params.id]);
        await conn.query('DELETE FROM visits WHERE visit_id = $1', [req.params.id]);
        await conn.query('COMMIT');
        res.json({ ok: true });
      } catch (error) {
        await conn.query('ROLLBACK');
        throw error;
      } finally {
        conn.release();
      }
    })
  );

  return router;
};
