// Billing feature: services, invoices, items and payments (staff only).
module.exports = ({ db, wrap, fail, requireStaff }) => {
  const router = require('express').Router();

  router.use(requireStaff);

  const round = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

  const INVOICE_SELECT = `
    SELECT i.*, v.pet_id, v.visit_date,
           p.pet_name, p.species,
           o.full_name AS owner_name, o.user_id AS owner_id
    FROM invoices i
    JOIN visits v ON v.visit_id = i.visit_id
    JOIN pets p ON p.pet_id = v.pet_id
    JOIN users o ON o.user_id = p.owner_id`;

  async function generateInvoiceNumber() {
    for (let attempt = 0; attempt < 5; attempt++) {
      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const candidate = `INV-${now.getFullYear()}-${month}-${Math.floor(Math.random() * 9000) + 1000}`;
      const [rows] = await db.query('SELECT invoice_id FROM invoices WHERE invoice_number = ?', [
        candidate,
      ]);
      if (!rows[0]) return candidate;
    }
    return `INV-${Date.now()}`;
  }

  async function getInvoice(invoiceId) {
    const [rows] = await db.query(`${INVOICE_SELECT} WHERE i.invoice_id = ?`, [invoiceId]);
    if (!rows[0]) return null;
    const [items] = await db.query(
      'SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY item_id',
      [invoiceId]
    );
    const [payments] = await db.query(
      'SELECT * FROM payments WHERE invoice_id = ? ORDER BY payment_date DESC',
      [invoiceId]
    );
    return { ...rows[0], items, payments };
  }

  router.get(
    '/services',
    wrap(async (req, res) => {
      const [rows] = await db.query(
        'SELECT * FROM services WHERE is_active = 1 ORDER BY service_name'
      );
      res.json(rows);
    })
  );

  router.get(
    '/invoices',
    wrap(async (req, res) => {
      const [rows] = await db.query(`${INVOICE_SELECT} ORDER BY i.invoice_date DESC`);
      res.json(rows);
    })
  );

  router.get(
    '/invoices/:id',
    wrap(async (req, res) => {
      const invoice = await getInvoice(req.params.id);
      if (!invoice) throw fail(404, 'Invoice not found.');
      res.json(invoice);
    })
  );

  router.post(
    '/invoices',
    wrap(async (req, res) => {
      const visit_id = Number(req.body.visit_id);
      if (!Number.isInteger(visit_id) || visit_id <= 0) throw fail(400, 'Choose a visit.');

      const [visits] = await db.query('SELECT visit_id FROM visits WHERE visit_id = ?', [visit_id]);
      if (!visits[0]) throw fail(404, 'Visit not found.');

      const [existing] = await db.query('SELECT invoice_id FROM invoices WHERE visit_id = ?', [
        visit_id,
      ]);
      if (existing[0]) throw fail(409, 'This visit already has an invoice.');

      const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
      if (!rawItems.length) throw fail(400, 'Add at least one service or medicine.');

      const discount = Number(req.body.discount || 0);
      const taxPercent = Number(req.body.tax_percent || 0);
      if (!Number.isFinite(discount) || discount < 0) throw fail(400, 'Discount must be 0 or more.');
      if (!Number.isFinite(taxPercent) || taxPercent < 0) {
        throw fail(400, 'Tax percent must be 0 or more.');
      }

      // Prices always come from the database, never from the browser.
      const items = [];
      for (const raw of rawItems) {
        const item_type = String(raw.item_type || '').toUpperCase();
        const quantity = Number(raw.quantity);
        if (!['SERVICE', 'MEDICINE'].includes(item_type)) {
          throw fail(400, 'Item type must be SERVICE or MEDICINE.');
        }
        if (!Number.isFinite(quantity) || quantity <= 0) {
          throw fail(400, 'Item quantity must be greater than 0.');
        }

        if (item_type === 'SERVICE') {
          const [rows] = await db.query(
            'SELECT * FROM services WHERE service_id = ? AND is_active = 1',
            [raw.service_id]
          );
          if (!rows[0]) throw fail(400, 'Service not found.');
          items.push({
            item_type,
            service_id: rows[0].service_id,
            medicine_id: null,
            item_name: rows[0].service_name,
            quantity,
            unit_price: Number(rows[0].price),
          });
        } else {
          const [rows] = await db.query('SELECT * FROM medicines WHERE medicine_id = ?', [
            raw.medicine_id,
          ]);
          if (!rows[0]) throw fail(400, 'Medicine not found.');
          if (Number(rows[0].stock_quantity) < quantity) {
            throw fail(400, `Not enough stock for ${rows[0].medicine_name}. Available: ${rows[0].stock_quantity}.`);
          }
          items.push({
            item_type,
            service_id: null,
            medicine_id: rows[0].medicine_id,
            item_name: rows[0].medicine_name,
            quantity,
            unit_price: Number(rows[0].unit_price),
          });
        }
      }

      const subtotal = round(items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0));
      const taxable = Math.max(0, subtotal - discount);
      const tax = round((taxable * taxPercent) / 100);
      const total_amount = round(taxable + tax);

      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();
        const invoice_number = await generateInvoiceNumber();
        const [result] = await conn.query(
          `INSERT INTO invoices
             (invoice_number, visit_id, created_by, subtotal, discount, tax,
              total_amount, paid_amount, remaining_amount, invoice_status, payment_status)
           VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 'ISSUED', 'UNPAID')`,
          [
            invoice_number,
            visit_id,
            req.user.user_id,
            subtotal,
            discount,
            tax,
            total_amount,
            total_amount,
          ]
        );

        for (const item of items) {
          await conn.query(
            `INSERT INTO invoice_items
               (invoice_id, item_type, service_id, medicine_id, item_name,
                quantity, unit_price, line_total)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              result.insertId,
              item.item_type,
              item.service_id,
              item.medicine_id,
              item.item_name,
              item.quantity,
              item.unit_price,
              round(item.quantity * item.unit_price),
            ]
          );

          if (item.item_type === 'MEDICINE') {
            await conn.query(
              'UPDATE medicines SET stock_quantity = stock_quantity - ? WHERE medicine_id = ?',
              [item.quantity, item.medicine_id]
            );
            await conn.query(
              `INSERT INTO medicine_transactions
                 (medicine_id, user_id, transaction_type, quantity, notes)
               VALUES (?, ?, 'DISPENSE', ?, ?)`,
              [item.medicine_id, req.user.user_id, item.quantity, `Invoice ${invoice_number}`]
            );
          }
        }

        await conn.commit();
        res.status(201).json(await getInvoice(result.insertId));
      } catch (error) {
        await conn.rollback();
        throw error;
      } finally {
        conn.release();
      }
    })
  );

  router.post(
    '/invoices/:id/payments',
    wrap(async (req, res) => {
      const amount = Number(req.body.amount);
      const method = String(req.body.payment_method || '').toUpperCase();
      if (!Number.isFinite(amount) || amount <= 0) {
        throw fail(400, 'Payment amount must be greater than 0.');
      }
      if (!['CASH', 'CARD', 'BANK_TRANSFER'].includes(method)) {
        throw fail(400, 'Payment method must be CASH, CARD or BANK_TRANSFER.');
      }

      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();
        const [rows] = await conn.query(
          'SELECT * FROM invoices WHERE invoice_id = ? FOR UPDATE',
          [req.params.id]
        );
        const invoice = rows[0];
        if (!invoice) {
          await conn.rollback();
          throw fail(404, 'Invoice not found.');
        }
        if (invoice.invoice_status === 'CANCELLED') {
          await conn.rollback();
          throw fail(400, 'Cannot pay a cancelled invoice.');
        }
        if (amount > Number(invoice.remaining_amount)) {
          await conn.rollback();
          throw fail(400, `Amount exceeds the remaining balance (${invoice.remaining_amount}).`);
        }

        await conn.query(
          `INSERT INTO payments
             (invoice_id, received_by, amount, payment_method, transaction_reference, notes)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            req.params.id,
            req.user.user_id,
            amount,
            method,
            String(req.body.transaction_reference || '').trim() || null,
            String(req.body.notes || '').trim() || null,
          ]
        );

        const paid = round(Number(invoice.paid_amount) + amount);
        const remaining = round(Math.max(0, Number(invoice.total_amount) - paid));
        const payment_status = remaining <= 0 ? 'PAID' : 'PARTIALLY_PAID';

        await conn.query(
          `UPDATE invoices
           SET paid_amount = ?, remaining_amount = ?, payment_status = ?
           WHERE invoice_id = ?`,
          [paid, remaining, payment_status, req.params.id]
        );

        await conn.commit();
        res.status(201).json(await getInvoice(req.params.id));
      } catch (error) {
        await conn.rollback();
        throw error;
      } finally {
        conn.release();
      }
    })
  );

  router.patch(
    '/invoices/:id/status',
    wrap(async (req, res) => {
      const status = String(req.body.invoice_status || '').toUpperCase();
      if (!['DRAFT', 'ISSUED', 'CANCELLED'].includes(status)) {
        throw fail(400, 'Invoice status must be DRAFT, ISSUED or CANCELLED.');
      }
      const [result] = await db.query(
        'UPDATE invoices SET invoice_status = ? WHERE invoice_id = ?',
        [status, req.params.id]
      );
      if (!result.affectedRows) throw fail(404, 'Invoice not found.');
      res.json(await getInvoice(req.params.id));
    })
  );

  router.delete(
    '/invoices/:id',
    wrap(async (req, res) => {
      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();

        const [items] = await conn.query(
          "SELECT medicine_id, quantity FROM invoice_items WHERE invoice_id = ? AND item_type = 'MEDICINE'",
          [req.params.id]
        );
        for (const item of items) {
          await conn.query(
            'UPDATE medicines SET stock_quantity = stock_quantity + ? WHERE medicine_id = ?',
            [item.quantity, item.medicine_id]
          );
          await conn.query(
            `INSERT INTO medicine_transactions
               (medicine_id, user_id, transaction_type, quantity, notes)
             VALUES (?, ?, 'RETURN', ?, 'Invoice deleted')`,
            [item.medicine_id, req.user.user_id, item.quantity]
          );
        }

        await conn.query('DELETE FROM payments WHERE invoice_id = ?', [req.params.id]);
        await conn.query('DELETE FROM invoice_items WHERE invoice_id = ?', [req.params.id]);
        const [result] = await conn.query('DELETE FROM invoices WHERE invoice_id = ?', [
          req.params.id,
        ]);
        if (!result.affectedRows) {
          await conn.rollback();
          throw fail(404, 'Invoice not found.');
        }

        await conn.commit();
        res.json({ ok: true });
      } catch (error) {
        await conn.rollback();
        throw error;
      } finally {
        conn.release();
      }
    })
  );

  return router;
};
