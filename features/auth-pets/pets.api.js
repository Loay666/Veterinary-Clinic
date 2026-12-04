// Pets feature: users see and add their own pets; staff manage every pet.
module.exports = ({ db, wrap, fail, requireAuth, isStaff }) => {
  const router = require('express').Router();

  const canTouch = (user, pet) => isStaff(user) || pet.owner_id === user.user_id;

  function readPet(body) {
    const pet_name = String(body.pet_name || '').trim();
    const species = String(body.species || '').trim();
    if (!pet_name || !species) throw fail(400, 'Pet name and species are required.');

    const genderRaw = String(body.gender || '').toUpperCase();
    const gender = ['MALE', 'FEMALE', 'UNKNOWN'].includes(genderRaw) ? genderRaw : null;

    const weight =
      body.weight === '' || body.weight === undefined || body.weight === null
        ? null
        : Number(body.weight);
    if (weight !== null && (!Number.isFinite(weight) || weight <= 0)) {
      throw fail(400, 'Weight must be greater than 0.');
    }

    return {
      pet_name,
      species,
      breed: String(body.breed || '').trim() || null,
      gender,
      date_of_birth: body.date_of_birth || null,
      weight,
      notes: String(body.notes || '').trim() || null,
    };
  }

  router.get(
    '/',
    requireAuth,
    wrap(async (req, res) => {
      const staff = isStaff(req.user);
      const result = await db.query(
        `SELECT p.*, u.full_name AS owner_name, u.email AS owner_email
         FROM pets p
         JOIN users u ON u.user_id = p.owner_id
         ${staff ? '' : 'WHERE p.owner_id = $1'}
         ORDER BY p.pet_name`,
        staff ? [] : [req.user.user_id]
      );
      res.json(result.rows);
    })
  );

  router.post(
    '/',
    requireAuth,
    wrap(async (req, res) => {
      const pet = readPet(req.body);
      const owner_id =
        isStaff(req.user) && req.body.owner_id
          ? Number(req.body.owner_id)
          : req.user.user_id;
      if (!Number.isInteger(owner_id) || owner_id <= 0) {
        throw fail(400, 'Choose a valid owner.');
      }

      const created = await db.query(
        `INSERT INTO pets (owner_id, pet_name, species, breed, gender, date_of_birth, weight, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          owner_id,
          pet.pet_name,
          pet.species,
          pet.breed,
          pet.gender,
          pet.date_of_birth,
          pet.weight,
          pet.notes,
        ]
      );
      res.status(201).json(created.rows[0]);
    })
  );

  router.put(
    '/:id',
    requireAuth,
    wrap(async (req, res) => {
      const found = await db.query('SELECT * FROM pets WHERE pet_id = $1', [req.params.id]);
      const pet = found.rows[0];
      if (!pet) throw fail(404, 'Pet not found.');
      if (!canTouch(req.user, pet)) throw fail(403, 'This pet belongs to another owner.');

      const next = readPet(req.body);
      const owner_id =
        isStaff(req.user) && req.body.owner_id ? Number(req.body.owner_id) : pet.owner_id;

      const updated = await db.query(
        `UPDATE pets
         SET owner_id = $1, pet_name = $2, species = $3, breed = $4, gender = $5,
             date_of_birth = $6, weight = $7, notes = $8
         WHERE pet_id = $9
         RETURNING *`,
        [
          owner_id,
          next.pet_name,
          next.species,
          next.breed,
          next.gender,
          next.date_of_birth,
          next.weight,
          next.notes,
          req.params.id,
        ]
      );
      res.json(updated.rows[0]);
    })
  );

  router.delete(
    '/:id',
    requireAuth,
    wrap(async (req, res) => {
      const found = await db.query('SELECT * FROM pets WHERE pet_id = $1', [req.params.id]);
      const pet = found.rows[0];
      if (!pet) throw fail(404, 'Pet not found.');
      if (!canTouch(req.user, pet)) throw fail(403, 'This pet belongs to another owner.');

      await db.query('DELETE FROM pets WHERE pet_id = $1', [req.params.id]);
      res.json({ ok: true });
    })
  );

  return router;
};
