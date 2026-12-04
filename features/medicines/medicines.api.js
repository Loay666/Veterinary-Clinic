// Medicine inventory feature: catalogue, stock and stock movements (staff only).
module.exports = ({ db, wrap, fail, requireStaff }) => {
  const router = require('express').Router();

  router.use(requireStaff);

  function readMedicine(body) {
    const medicine_name = String(body.medicine_name || '').trim();
    if (!medicine_name) throw fail(400, 'Medicine name is required.');

    const unit_price = Number(body.unit_price);
    if (!Number.isFinite(unit_price) || unit_price < 0) {
      throw fail(400, 'Unit price must be 0 or more.');
    }

    const stock_quantity =
      body.stock_quantity === '' || body.stock_quantity === undefined || body.stock_quantity === null
        ? 0
        : Number(body.stock_quantity);
    if (!Number.isFinite(stock_quantity) || stock_quantity < 0) {
      throw fail(400, 'Stock must be 0 or more.');
    }

    const reorder_level =
      body.reorder_level === '' || body.reorder_level === undefined || body.reorder_level === null
        ? 10
        : Number(body.reorder_level);
    if (!Number.isFinite(reorder_level) || reorder_level < 0) {
      throw fail(400, 'Reorder level must be 0 or more.');
    }

    return {
      medicine_name,
      description: String(body.description || '').trim() || null,
      unit_price,
      stock_quantity,
      reorder_level,
      expiry_date: body.expiry_date || null,
    };
  }

  router.get(
    '/',
    wrap(async (req, res) => {
      const search = String(req.query.search || '').trim();
      const [rows] = await db.query(
        `SELECT * FROM medicines
         ${search ? 'WHERE medicine_name LIKE ? OR description LIKE ?' : ''}
         ORDER BY medicine_name`,
        search ? [`%${search}%`, `%${search}%`] : []
      );
      res.json(rows);
    })
  );

  router.post(
    '/',
    wrap(async (req, res) => {
      const medicine = readMedicine(req.body);
      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();
        const [result] = await conn.query(
          `INSERT INTO medicines
             (medicine_name, description, unit_price, stock_quantity, reorder_level, expiry_date)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            medicine.medicine_name,
            medicine.description,
            medicine.unit_price,
            medicine.stock_quantity,
            medicine.reorder_level,
            medicine.expiry_date,
          ]
        );
        if (medicine.stock_quantity > 0) {
          await conn.query(
            `INSERT INTO medicine_transactions
               (medicine_id, user_id, transaction_type, quantity, notes)
             VALUES (?, ?, 'STOCK_IN', ?, 'Opening stock')`,
            [result.insertId, req.user.user_id, medicine.stock_quantity]
          );
        }
        await conn.commit();
        const [rows] = await db.query('SELECT * FROM medicines WHERE medicine_id = ?', [
          result.insertId,
        ]);
        res.status(201).json(rows[0]);
      } catch (error) {
        await conn.rollback();
        throw error;
      } finally {
        conn.release();
      }
    })
  );

  router.put(
    '/:id',
    wrap(async (req, res) => {
      const [rows] = await db.query('SELECT * FROM medicines WHERE medicine_id = ?', [
        req.params.id,
      ]);
      const current = rows[0];
      if (!current) throw fail(404, 'Medicine not found.');

      const medicine = readMedicine(req.body);
      await db.query(
        `UPDATE medicines
         SET medicine_name = ?, description = ?, unit_price = ?,
             stock_quantity = ?, reorder_level = ?, expiry_date = ?
         WHERE medicine_id = ?`,
        [
          medicine.medicine_name,
          medicine.description,
          medicine.unit_price,
          medicine.stock_quantity,
          medicine.reorder_level,
          medicine.expiry_date,
          req.params.id,
        ]
      );

      const difference = Number(medicine.stock_quantity) - Number(current.stock_quantity);
      if (difference !== 0) {
        await db.query(
          `INSERT INTO medicine_transactions
             (medicine_id, user_id, transaction_type, quantity, notes)
           VALUES (?, ?, 'ADJUSTMENT', ?, ?)`,
          [
            req.params.id,
            req.user.user_id,
            Math.abs(difference),
            `Stock edited from ${current.stock_quantity} to ${medicine.stock_quantity}`,
          ]
        );
      }

      const [updated] = await db.query('SELECT * FROM medicines WHERE medicine_id = ?', [
        req.params.id,
      ]);
      res.json(updated[0]);
    })
  );

  router.patch(
    '/:id/stock',
    wrap(async (req, res) => {
      const [rows] = await db.query('SELECT * FROM medicines WHERE medicine_id = ?', [
        req.params.id,
      ]);
      const current = rows[0];
      if (!current) throw fail(404, 'Medicine not found.');

      const type = String(req.body.type || 'ADJUSTMENT').toUpperCase();
      const quantity = Number(req.body.quantity);
      if (!Number.isFinite(quantity) || quantity < 0) {
        throw fail(400, 'Quantity must be 0 or more.');
      }

      let newStock;
      if (type === 'ADJUSTMENT') newStock = quantity;
      else if (type === 'STOCK_IN' || type === 'RETURN') newStock = Number(current.stock_quantity) + quantity;
      else if (type === 'DISPENSE') newStock = Number(current.stock_quantity) - quantity;
      else throw fail(400, 'Type must be STOCK_IN, DISPENSE, RETURN or ADJUSTMENT.');

      if (newStock < 0) throw fail(400, 'Not enough stock for this operation.');

      const delta = Math.abs(newStock - Number(current.stock_quantity));
      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();
        await conn.query('UPDATE medicines SET stock_quantity = ? WHERE medicine_id = ?', [
          newStock,
          req.params.id,
        ]);
        if (delta > 0) {
          await conn.query(
            `INSERT INTO medicine_transactions
               (medicine_id, user_id, transaction_type, quantity, notes)
             VALUES (?, ?, ?, ?, ?)`,
            [
              req.params.id,
              req.user.user_id,
              type,
              delta,
              String(req.body.notes || '').trim() || null,
            ]
          );
        }
        await conn.commit();
        const [updated] = await db.query('SELECT * FROM medicines WHERE medicine_id = ?', [
          req.params.id,
        ]);
        res.json(updated[0]);
      } catch (error) {
        await conn.rollback();
        throw error;
      } finally {
        conn.release();
      }
    })
  );

  router.delete(
    '/:id',
    wrap(async (req, res) => {
      const [result] = await db.query('DELETE FROM medicines WHERE medicine_id = ?', [
        req.params.id,
      ]);
      if (!result.affectedRows) throw fail(404, 'Medicine not found.');
      res.json({ ok: true });
    })
  );

  return router;
};
