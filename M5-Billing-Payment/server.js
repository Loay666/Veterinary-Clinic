// Vet Clinic - Billing & Payment (M5). One small Express server + MySQL.
// Runs on the SHARED database schema (veterinary_clinic_db).
// Run: npm run start:m5   ->   http://localhost:5001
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
  database: process.env.DB_NAME || 'veterinary_clinic_db',
  connectionLimit: 5,
  dateStrings: true, // keep DATE/DATETIME values as strings (no timezone shift)
});

// Small helper so async errors reach the error handler.
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// Shared-schema invoice list/detail projection (replaces the old module view).
const INVOICE_SELECT = `
  SELECT i.*,
         (SELECT COUNT(*) FROM payments p WHERE p.invoice_id = i.invoice_id) AS payment_count,
         (SELECT COALESCE(SUM(p.amount), 0) FROM payments p WHERE p.invoice_id = i.invoice_id) AS total_payments
  FROM invoices i`;

// Generate unique invoice number (retries on the unlikely duplicate)
async function generateInvoiceNumber() {
  for (let attempt = 0; attempt < 5; attempt++) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const candidate = `INV-${year}-${month}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    const [rows] = await db.query('SELECT invoice_id FROM invoices WHERE invoice_number = ?', [candidate]);
    if (!rows[0]) return candidate;
  }
  return `INV-${Date.now()}`;
}

// Parse a required positive integer id (FK references).
function requiredId(value, field) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) {
    const error = new Error(`${field} must be a positive integer.`);
    error.status = 400;
    throw error;
  }
  return n;
}

// Parse a non-negative money amount.
function moneyAmount(value, field) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) {
    const error = new Error(`${field} must be 0 or more.`);
    error.status = 400;
    throw error;
  }
  return n;
}

// Validate invoice item input (shared schema: SERVICE or MEDICINE only)
function checkInvoiceItem(body) {
  if (!String(body.item_name || '').trim()) {
    const error = new Error('Item name is required.');
    error.status = 400;
    throw error;
  }
  if (!['SERVICE', 'MEDICINE'].includes(body.item_type)) {
    const error = new Error('Item type must be SERVICE or MEDICINE.');
    error.status = 400;
    throw error;
  }
  const quantity = Number(body.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    const error = new Error('Quantity must be greater than 0.');
    error.status = 400;
    throw error;
  }
  const unitPrice = Number(body.unit_price);
  if (!Number.isFinite(unitPrice) || unitPrice < 0) {
    const error = new Error('Unit price must be 0 or more.');
    error.status = 400;
    throw error;
  }
  let serviceId = null;
  let medicineId = null;
  if (body.item_type === 'SERVICE') {
    serviceId = requiredId(body.service_id, 'Service ID');
  } else {
    medicineId = requiredId(body.medicine_id, 'Medicine ID');
  }
  return {
    item_name: String(body.item_name).trim(),
    item_type: body.item_type,
    service_id: serviceId,
    medicine_id: medicineId,
    quantity,
    unit_price: unitPrice,
  };
}

// Recalculate invoice totals from items
async function recalculateInvoice(invoiceId) {
  const [items] = await db.query(
    'SELECT quantity, unit_price FROM invoice_items WHERE invoice_id = ?',
    [invoiceId]
  );

  let subtotal = 0;
  for (const item of items) {
    subtotal += Number(item.quantity) * Number(item.unit_price);
  }

  const [invoiceRows] = await db.query(
    'SELECT discount, tax FROM invoices WHERE invoice_id = ?',
    [invoiceId]
  );

  if (!invoiceRows[0]) {
    const error = new Error('Invoice not found.');
    error.status = 404;
    throw error;
  }

  const discount = Number(invoiceRows[0].discount) || 0;
  const tax = Number(invoiceRows[0].tax) || 0;
  const totalAmount = Math.max(0, subtotal - discount + tax);

  const [paymentRows] = await db.query(
    'SELECT COALESCE(SUM(amount), 0) AS total_paid FROM payments WHERE invoice_id = ?',
    [invoiceId]
  );
  const paidAmount = Number(paymentRows[0].total_paid) || 0;
  // Clamp at 0: removing items from a paid invoice can leave payments > total.
  const remainingAmount = Math.max(0, totalAmount - paidAmount);

  let paymentStatus = 'UNPAID';
  if (paidAmount >= totalAmount && totalAmount > 0) {
    paymentStatus = 'PAID';
  } else if (paidAmount > 0) {
    paymentStatus = 'PARTIALLY_PAID';
  }

  await db.query(
    `UPDATE invoices
     SET subtotal = ?, total_amount = ?, paid_amount = ?, remaining_amount = ?, payment_status = ?
     WHERE invoice_id = ?`,
    [subtotal, totalAmount, paidAmount, remainingAmount, paymentStatus, invoiceId]
  );

  return { subtotal, totalAmount, paidAmount, remainingAmount, paymentStatus };
}

// List invoices with optional search and filter
app.get(
  '/api/invoices',
  wrap(async (req, res) => {
    const search = String(req.query.search || '').trim();
    const status = String(req.query.status || '').trim();
    const paymentStatus = String(req.query.payment_status || '').trim();

    let where = 'WHERE 1=1';
    const params = [];

    if (search) {
      where += ' AND (i.invoice_number LIKE ?)';
      params.push(`%${search}%`);
    }

    if (status && ['DRAFT', 'ISSUED', 'CANCELLED'].includes(status.toUpperCase())) {
      where += ' AND i.invoice_status = ?';
      params.push(status.toUpperCase());
    }

    if (paymentStatus && ['UNPAID', 'PARTIALLY_PAID', 'PAID'].includes(paymentStatus.toUpperCase())) {
      where += ' AND i.payment_status = ?';
      params.push(paymentStatus.toUpperCase());
    }

    const [rows] = await db.query(
      `${INVOICE_SELECT} ${where} ORDER BY i.invoice_date DESC`,
      params
    );
    res.json(rows);
  })
);

// Get invoice details with items
app.get(
  '/api/invoices/:id',
  wrap(async (req, res) => {
    const [invoiceRows] = await db.query(
      `${INVOICE_SELECT} WHERE i.invoice_id = ?`,
      [req.params.id]
    );

    if (!invoiceRows[0]) {
      return res.status(404).json({ error: 'Invoice not found.' });
    }

    const [itemRows] = await db.query(
      `SELECT ii.*,
              s.service_name,
              m.medicine_name
       FROM invoice_items ii
       LEFT JOIN services s ON ii.service_id = s.service_id
       LEFT JOIN medicines m ON ii.medicine_id = m.medicine_id
       WHERE ii.invoice_id = ?`,
      [req.params.id]
    );

    res.json({ ...invoiceRows[0], items: itemRows });
  })
);

// Create new invoice
app.post(
  '/api/invoices',
  wrap(async (req, res) => {
    const { visit_id, created_by, discount, tax, invoice_status } = req.body;

    const visitId = requiredId(visit_id, 'Visit ID');
    const createdBy = requiredId(created_by, 'Created by (staff user ID)');
    const discountValue = moneyAmount(discount ?? 0, 'Discount');
    const taxValue = moneyAmount(tax ?? 0, 'Tax');

    // One invoice per visit (uq_invoices_visit)
    const [existing] = await db.query(
      'SELECT invoice_id FROM invoices WHERE visit_id = ?',
      [visitId]
    );
    if (existing[0]) {
      const error = new Error('An invoice already exists for this visit.');
      error.status = 409;
      throw error;
    }

    const validStatuses = ['DRAFT', 'ISSUED', 'CANCELLED'];
    const status = invoice_status || 'DRAFT';
    if (!validStatuses.includes(status)) {
      const error = new Error('Invoice status must be DRAFT, ISSUED, or CANCELLED.');
      error.status = 400;
      throw error;
    }

    const invoiceNumber = await generateInvoiceNumber();

    const [result] = await db.query(
      `INSERT INTO invoices (invoice_number, visit_id, created_by, discount, tax, invoice_status, payment_status)
       VALUES (?, ?, ?, ?, ?, ?, 'UNPAID')`,
      [invoiceNumber, visitId, createdBy, discountValue, taxValue, status]
    );

    const [rows] = await db.query(
      `${INVOICE_SELECT} WHERE i.invoice_id = ?`,
      [result.insertId]
    );

    res.status(201).json(rows[0]);
  })
);

// Update invoice
app.put(
  '/api/invoices/:id',
  wrap(async (req, res) => {
    const [exists] = await db.query('SELECT invoice_id FROM invoices WHERE invoice_id = ?', [req.params.id]);
    if (!exists[0]) return res.status(404).json({ error: 'Invoice not found.' });

    const { visit_id, created_by, discount, tax } = req.body;

    const visitId = requiredId(visit_id, 'Visit ID');
    const createdBy = requiredId(created_by, 'Created by (staff user ID)');
    const discountValue = moneyAmount(discount ?? 0, 'Discount');
    const taxValue = moneyAmount(tax ?? 0, 'Tax');

    const [dup] = await db.query(
      'SELECT invoice_id FROM invoices WHERE visit_id = ? AND invoice_id <> ?',
      [visitId, req.params.id]
    );
    if (dup[0]) {
      const error = new Error('Another invoice already exists for this visit.');
      error.status = 409;
      throw error;
    }

    await db.query(
      `UPDATE invoices SET visit_id = ?, created_by = ?, discount = ?, tax = ? WHERE invoice_id = ?`,
      [visitId, createdBy, discountValue, taxValue, req.params.id]
    );

    await recalculateInvoice(req.params.id);

    const [rows] = await db.query(
      `${INVOICE_SELECT} WHERE i.invoice_id = ?`,
      [req.params.id]
    );

    res.json(rows[0]);
  })
);

// Delete invoice. The shared schema FKs are NO ACTION on delete, so items and
// payments are removed explicitly first (inside one transaction).
app.delete(
  '/api/invoices/:id',
  wrap(async (req, res) => {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const [exists] = await conn.query('SELECT invoice_id FROM invoices WHERE invoice_id = ?', [req.params.id]);
      if (!exists[0]) {
        await conn.rollback();
        return res.status(404).json({ error: 'Invoice not found.' });
      }

      await conn.query('DELETE FROM payments WHERE invoice_id = ?', [req.params.id]);
      await conn.query('DELETE FROM invoice_items WHERE invoice_id = ?', [req.params.id]);
      await conn.query('DELETE FROM invoices WHERE invoice_id = ?', [req.params.id]);

      await conn.commit();
      res.json({ success: true });
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  })
);

// Get invoice items
app.get(
  '/api/invoices/:id/items',
  wrap(async (req, res) => {
    const [invoice] = await db.query('SELECT invoice_id FROM invoices WHERE invoice_id = ?', [req.params.id]);
    if (!invoice[0]) return res.status(404).json({ error: 'Invoice not found.' });

    const [rows] = await db.query(
      `SELECT ii.*,
              s.service_name,
              m.medicine_name
       FROM invoice_items ii
       LEFT JOIN services s ON ii.service_id = s.service_id
       LEFT JOIN medicines m ON ii.medicine_id = m.medicine_id
       WHERE ii.invoice_id = ?`,
      [req.params.id]
    );

    res.json(rows);
  })
);

// Add invoice item
app.post(
  '/api/invoices/:id/items',
  wrap(async (req, res) => {
    const [invoice] = await db.query('SELECT invoice_id, invoice_status FROM invoices WHERE invoice_id = ?', [req.params.id]);
    if (!invoice[0]) return res.status(404).json({ error: 'Invoice not found.' });

    if (invoice[0].invoice_status === 'CANCELLED') {
      const error = new Error('Cannot add items to a cancelled invoice.');
      error.status = 400;
      throw error;
    }

    const itemData = checkInvoiceItem(req.body);
    const lineTotal = itemData.quantity * itemData.unit_price;

    const [result] = await db.query(
      `INSERT INTO invoice_items (invoice_id, item_type, service_id, medicine_id, item_name, quantity, unit_price, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.params.id, itemData.item_type, itemData.service_id, itemData.medicine_id, itemData.item_name, itemData.quantity, itemData.unit_price, lineTotal]
    );

    await recalculateInvoice(req.params.id);

    const [rows] = await db.query('SELECT * FROM invoice_items WHERE item_id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  })
);

// Delete invoice item
app.delete(
  '/api/invoices/:id/items/:itemId',
  wrap(async (req, res) => {
    const [invoice] = await db.query('SELECT invoice_id, invoice_status FROM invoices WHERE invoice_id = ?', [req.params.id]);
    if (!invoice[0]) return res.status(404).json({ error: 'Invoice not found.' });

    if (invoice[0].invoice_status === 'CANCELLED') {
      const error = new Error('Cannot modify items of a cancelled invoice.');
      error.status = 400;
      throw error;
    }

    const [result] = await db.query(
      'DELETE FROM invoice_items WHERE item_id = ? AND invoice_id = ?',
      [req.params.itemId, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Invoice item not found.' });
    }

    await recalculateInvoice(req.params.id);

    res.json({ success: true });
  })
);

// Get payment history for an invoice
app.get(
  '/api/invoices/:id/payments',
  wrap(async (req, res) => {
    const [invoice] = await db.query('SELECT invoice_id FROM invoices WHERE invoice_id = ?', [req.params.id]);
    if (!invoice[0]) return res.status(404).json({ error: 'Invoice not found.' });

    const [rows] = await db.query(
      'SELECT * FROM payments WHERE invoice_id = ? ORDER BY payment_date DESC',
      [req.params.id]
    );

    res.json(rows);
  })
);

// Record a payment (with transaction)
app.post(
  '/api/invoices/:id/payments',
  wrap(async (req, res) => {
    const conn = await db.getConnection();

    try {
      await conn.beginTransaction();

      const [invoiceRows] = await conn.query(
        'SELECT invoice_id, total_amount, paid_amount, remaining_amount, invoice_status FROM invoices WHERE invoice_id = ? FOR UPDATE',
        [req.params.id]
      );

      if (!invoiceRows[0]) {
        await conn.rollback();
        return res.status(404).json({ error: 'Invoice not found.' });
      }

      const invoice = invoiceRows[0];

      if (invoice.invoice_status === 'CANCELLED') {
        await conn.rollback();
        const error = new Error('Cannot accept payments for cancelled invoices.');
        error.status = 400;
        throw error;
      }

      const amount = Number(req.body.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        await conn.rollback();
        const error = new Error('Payment amount must be greater than 0.');
        error.status = 400;
        throw error;
      }

      if (amount > invoice.remaining_amount) {
        await conn.rollback();
        const error = new Error(`Payment amount (${amount}) exceeds remaining balance (${invoice.remaining_amount}).`);
        error.status = 400;
        throw error;
      }

      const { payment_method, transaction_reference, notes, received_by } = req.body;
      if (!['CASH', 'CARD', 'BANK_TRANSFER'].includes(payment_method)) {
        await conn.rollback();
        const error = new Error('Payment method must be CASH, CARD, or BANK_TRANSFER.');
        error.status = 400;
        throw error;
      }

      const receivedBy = requiredId(received_by, 'Received by (staff user ID)');

      const [paymentResult] = await conn.query(
        `INSERT INTO payments (invoice_id, received_by, amount, payment_method, transaction_reference, notes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [req.params.id, receivedBy, amount, payment_method, transaction_reference || null, notes || null]
      );

      const newPaidAmount = Number(invoice.paid_amount) + amount;
      const newRemainingAmount = Math.max(0, Number(invoice.total_amount) - newPaidAmount);

      let newPaymentStatus = 'PARTIALLY_PAID';
      if (newRemainingAmount <= 0) {
        newPaymentStatus = 'PAID';
      }

      await conn.query(
        `UPDATE invoices
         SET paid_amount = ?, remaining_amount = ?, payment_status = ?
         WHERE invoice_id = ?`,
        [newPaidAmount, newRemainingAmount, newPaymentStatus, req.params.id]
      );

      await conn.commit();

      const [updatedInvoice] = await db.query(
        `${INVOICE_SELECT} WHERE i.invoice_id = ?`,
        [req.params.id]
      );

      const [paymentRows] = await db.query(
        'SELECT * FROM payments WHERE payment_id = ?',
        [paymentResult.insertId]
      );

      res.status(201).json({
        payment: paymentRows[0],
        invoice: updatedInvoice[0],
      });
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  })
);

// Update invoice status
app.patch(
  '/api/invoices/:id/status',
  wrap(async (req, res) => {
    const [exists] = await db.query('SELECT invoice_id FROM invoices WHERE invoice_id = ?', [req.params.id]);
    if (!exists[0]) return res.status(404).json({ error: 'Invoice not found.' });

    const { invoice_status } = req.body;

    if (!['DRAFT', 'ISSUED', 'CANCELLED'].includes(invoice_status)) {
      const error = new Error('Invoice status must be DRAFT, ISSUED, or CANCELLED.');
      error.status = 400;
      throw error;
    }

    await db.query(
      'UPDATE invoices SET invoice_status = ? WHERE invoice_id = ?',
      [invoice_status, req.params.id]
    );

    const [rows] = await db.query(
      `${INVOICE_SELECT} WHERE i.invoice_id = ?`,
      [req.params.id]
    );

    res.json(rows[0]);
  })
);

// ---- Reference data endpoints (shared schema) ----

// Visits for the invoice form dropdown
app.get(
  '/api/visits',
  wrap(async (req, res) => {
    const [rows] = await db.query(
      `SELECT v.visit_id, v.pet_id, v.veterinarian_id, v.visit_date, p.pet_name
       FROM visits v
       LEFT JOIN pets p ON v.pet_id = p.pet_id
       ORDER BY v.visit_date DESC`
    );
    res.json(rows);
  })
);

// Staff users for created_by / received_by dropdowns
app.get(
  '/api/users',
  wrap(async (req, res) => {
    const [rows] = await db.query(
      `SELECT user_id, full_name, role FROM users WHERE is_active = 1 ORDER BY full_name`
    );
    res.json(rows);
  })
);

// Medicines for invoice items (M4 shared table)
app.get(
  '/api/medicines',
  wrap(async (req, res) => {
    const search = String(req.query.search || '').trim();
    const where = search ? 'WHERE medicine_name LIKE ?' : '';
    const params = search ? [`%${search}%`] : [];

    const [rows] = await db.query(
      `SELECT medicine_id, medicine_name, unit_price, stock_quantity FROM medicines ${where} ORDER BY medicine_name`,
      params
    );

    res.json(rows);
  })
);

// Services for invoice items
app.get(
  '/api/services',
  wrap(async (req, res) => {
    const [rows] = await db.query(
      'SELECT service_id, service_name, price FROM services WHERE is_active = 1 ORDER BY service_name'
    );
    res.json(rows);
  })
);

// Friendly errors instead of stack traces.
app.use((error, req, res, next) => {
  console.error(error.message);
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Duplicate entry detected.' });
  }
  if (error.code === 'ER_NO_SUCH_TABLE') {
    return res.status(500).json({ error: 'Tables are missing. Run the shared schema migration first.' });
  }
  if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
    return res.status(503).json({ error: 'Cannot connect to MySQL. Is the server running?' });
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ error: 'Referenced record does not exist (visit, user, medicine or service).' });
  }
  res.status(error.status || 500).json({ error: error.message || 'Server error.' });
});

const port = Number(process.env.PORT) || 5001;
app.listen(port, () => console.log(`Vet Clinic Billing ready on http://localhost:${port}`));
