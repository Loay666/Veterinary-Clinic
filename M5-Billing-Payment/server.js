// Vet Clinic - Billing & Payment. One small Express server + MySQL.
// Run: npm start   ->   http://localhost:5001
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

// Generate unique invoice number (retries on the unlikely duplicate)
async function generateInvoiceNumber() {
  for (let attempt = 0; attempt < 5; attempt++) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const candidate = `INV-${year}-${month}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    const [rows] = await db.query('SELECT id FROM invoices WHERE invoice_number = ?', [candidate]);
    if (!rows[0]) return candidate;
  }
  // Extremely unlikely fallback: timestamp-based number
  return `INV-${Date.now()}`;
}

// Parse an optional positive integer id (user/pet/visit references).
// Returns undefined when the field is absent/empty, null-passthrough otherwise.
function optionalId(value, field) {
  if (value === undefined || value === null || value === '') return undefined;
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

// Validate invoice item input
function checkInvoiceItem(body) {
  if (!String(body.item_name || '').trim()) {
    const error = new Error('Item name is required.');
    error.status = 400;
    throw error;
  }
  if (!['MEDICINE', 'CUSTOM'].includes(body.item_type)) {
    const error = new Error('Item type must be MEDICINE or CUSTOM.');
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
  // Validate medicine reference for MEDICINE type
  if (body.item_type === 'MEDICINE' && !body.medicine_id) {
    const error = new Error('Medicine ID is required for MEDICINE items.');
    error.status = 400;
    throw error;
  }
  return {
    item_name: String(body.item_name).trim(),
    item_type: body.item_type,
    medicine_id: body.medicine_id || null,
    quantity,
    unit_price: unitPrice,
  };
}

// Recalculate invoice totals from items
async function recalculateInvoice(invoiceId) {
  // Get all items for this invoice
  const [items] = await db.query(
    'SELECT item_type, medicine_id, item_name, quantity, unit_price FROM invoice_items WHERE invoice_id = ?',
    [invoiceId]
  );

  // Calculate subtotal
  let subtotal = 0;
  for (const item of items) {
    const lineTotal = Number(item.quantity) * Number(item.unit_price);
    subtotal += lineTotal;
  }

  // Get current invoice values (discount, tax)
  const [invoiceRows] = await db.query(
    'SELECT discount, tax FROM invoices WHERE id = ?',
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

  // Get total paid amount
  const [paymentRows] = await db.query(
    'SELECT COALESCE(SUM(amount), 0) AS total_paid FROM payments WHERE invoice_id = ?',
    [invoiceId]
  );
  const paidAmount = Number(paymentRows[0].total_paid) || 0;
  // Clamp at 0: removing items from a paid invoice can leave payments > total.
  const remainingAmount = Math.max(0, totalAmount - paidAmount);

  // Determine payment status
  let paymentStatus = 'UNPAID';
  if (paidAmount >= totalAmount && totalAmount > 0) {
    paymentStatus = 'PAID';
  } else if (paidAmount > 0) {
    paymentStatus = 'PARTIALLY_PAID';
  }

  // Update invoice with recalculated values
  await db.query(
    `UPDATE invoices 
     SET subtotal = ?, total_amount = ?, paid_amount = ?, remaining_amount = ?, payment_status = ?
     WHERE id = ?`,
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
      where += ' AND (invoice_number LIKE ?)';
      params.push(`%${search}%`);
    }

    if (status && ['DRAFT', 'ISSUED', 'CANCELLED'].includes(status.toUpperCase())) {
      where += ' AND invoice_status = ?';
      params.push(status.toUpperCase());
    }

    if (paymentStatus && ['UNPAID', 'PARTIALLY_PAID', 'PAID'].includes(paymentStatus.toUpperCase())) {
      where += ' AND payment_status = ?';
      params.push(paymentStatus.toUpperCase());
    }

    const [rows] = await db.query(
      `SELECT * FROM v_invoice_summary ${where} ORDER BY invoice_date DESC`,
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
      'SELECT * FROM v_invoice_summary WHERE id = ?',
      [req.params.id]
    );

    if (!invoiceRows[0]) {
      return res.status(404).json({ error: 'Invoice not found.' });
    }

    // Get invoice items
    const [itemRows] = await db.query(
      `SELECT ii.*, 
              CASE 
                WHEN ii.item_type = 'MEDICINE' THEN m.name 
                ELSE NULL 
              END AS medicine_name
       FROM invoice_items ii
       LEFT JOIN medicines m ON ii.medicine_id = m.id
       WHERE ii.invoice_id = ?`,
      [req.params.id]
    );

    const response = {
      ...invoiceRows[0],
      items: itemRows,
    };

    res.json(response);
  })
);

// Create new invoice
app.post(
  '/api/invoices',
  wrap(async (req, res) => {
    const { user_id, pet_id, visit_id, created_by, discount, tax, invoice_status } = req.body;

    const userId = optionalId(user_id, 'User ID');
    if (userId === undefined) {
      const error = new Error('User ID is required.');
      error.status = 400;
      throw error;
    }
    const petId = optionalId(pet_id, 'Pet ID') ?? null;
    const visitId = optionalId(visit_id, 'Visit ID') ?? null;
    const createdBy = optionalId(created_by, 'Created by') ?? null;
    const discountValue = moneyAmount(discount ?? 0, 'Discount');
    const taxValue = moneyAmount(tax ?? 0, 'Tax');

    if (visitId !== null) {
      // Check if invoice already exists for this visit
      const [existing] = await db.query(
        'SELECT id FROM invoices WHERE visit_id = ?',
        [visitId]
      );

      if (existing[0]) {
        const error = new Error('An invoice already exists for this visit.');
        error.status = 409;
        throw error;
      }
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
      `INSERT INTO invoices (invoice_number, user_id, pet_id, visit_id, created_by, discount, tax, invoice_status, payment_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'UNPAID')`,
      [invoiceNumber, userId, petId, visitId, createdBy, discountValue, taxValue, status]
    );

    const [rows] = await db.query(
      'SELECT * FROM v_invoice_summary WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(rows[0]);
  })
);

// Update invoice
app.put(
  '/api/invoices/:id',
  wrap(async (req, res) => {
    const [exists] = await db.query('SELECT id FROM invoices WHERE id = ?', [req.params.id]);
    if (!exists[0]) return res.status(404).json({ error: 'Invoice not found.' });

    const { user_id, pet_id, visit_id, discount, tax } = req.body;

    const userId = optionalId(user_id, 'User ID');
    if (userId === undefined) {
      const error = new Error('User ID is required.');
      error.status = 400;
      throw error;
    }
    const petId = optionalId(pet_id, 'Pet ID') ?? null;
    const visitId = optionalId(visit_id, 'Visit ID') ?? null;
    const discountValue = moneyAmount(discount ?? 0, 'Discount');
    const taxValue = moneyAmount(tax ?? 0, 'Tax');

    if (visitId !== null) {
      const [dup] = await db.query(
        'SELECT id FROM invoices WHERE visit_id = ? AND id <> ?',
        [visitId, req.params.id]
      );
      if (dup[0]) {
        const error = new Error('Another invoice already exists for this visit.');
        error.status = 409;
        throw error;
      }
    }

    await db.query(
      `UPDATE invoices SET user_id = ?, pet_id = ?, visit_id = ?, discount = ?, tax = ? WHERE id = ?`,
      [userId, petId, visitId, discountValue, taxValue, req.params.id]
    );

    // Recalculate totals
    await recalculateInvoice(req.params.id);

    const [rows] = await db.query(
      'SELECT * FROM v_invoice_summary WHERE id = ?',
      [req.params.id]
    );

    res.json(rows[0]);
  })
);

// Delete invoice
app.delete(
  '/api/invoices/:id',
  wrap(async (req, res) => {
    const [result] = await db.query('DELETE FROM invoices WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Invoice not found.' });
    res.json({ success: true });
  })
);

// Get invoice items
app.get(
  '/api/invoices/:id/items',
  wrap(async (req, res) => {
    const [invoice] = await db.query('SELECT id FROM invoices WHERE id = ?', [req.params.id]);
    if (!invoice[0]) return res.status(404).json({ error: 'Invoice not found.' });

    const [rows] = await db.query(
      `SELECT ii.*, 
              CASE 
                WHEN ii.item_type = 'MEDICINE' THEN m.name 
                ELSE NULL 
              END AS medicine_name
       FROM invoice_items ii
       LEFT JOIN medicines m ON ii.medicine_id = m.id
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
    const [invoice] = await db.query('SELECT id, invoice_status FROM invoices WHERE id = ?', [req.params.id]);
    if (!invoice[0]) return res.status(404).json({ error: 'Invoice not found.' });

    if (invoice[0].invoice_status === 'CANCELLED') {
      const error = new Error('Cannot add items to a cancelled invoice.');
      error.status = 400;
      throw error;
    }

    const itemData = checkInvoiceItem(req.body);
    const lineTotal = itemData.quantity * itemData.unit_price;

    const [result] = await db.query(
      `INSERT INTO invoice_items (invoice_id, item_type, medicine_id, item_name, quantity, unit_price, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.params.id, itemData.item_type, itemData.medicine_id, itemData.item_name, itemData.quantity, itemData.unit_price, lineTotal]
    );

    // Recalculate invoice totals
    await recalculateInvoice(req.params.id);

    const [rows] = await db.query('SELECT * FROM invoice_items WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  })
);

// Delete invoice item
app.delete(
  '/api/invoices/:id/items/:itemId',
  wrap(async (req, res) => {
    const [invoice] = await db.query('SELECT id, invoice_status FROM invoices WHERE id = ?', [req.params.id]);
    if (!invoice[0]) return res.status(404).json({ error: 'Invoice not found.' });

    if (invoice[0].invoice_status === 'CANCELLED') {
      const error = new Error('Cannot modify items of a cancelled invoice.');
      error.status = 400;
      throw error;
    }

    const [result] = await db.query(
      'DELETE FROM invoice_items WHERE id = ? AND invoice_id = ?',
      [req.params.itemId, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Invoice item not found.' });
    }

    // Recalculate invoice totals
    await recalculateInvoice(req.params.id);

    res.json({ success: true });
  })
);

// Get payment history for an invoice
app.get(
  '/api/invoices/:id/payments',
  wrap(async (req, res) => {
    const [invoice] = await db.query('SELECT id FROM invoices WHERE id = ?', [req.params.id]);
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

      // Get invoice details
      const [invoiceRows] = await conn.query(
        'SELECT id, total_amount, paid_amount, remaining_amount, invoice_status FROM invoices WHERE id = ? FOR UPDATE',
        [req.params.id]
      );

      if (!invoiceRows[0]) {
        await conn.rollback();
        return res.status(404).json({ error: 'Invoice not found.' });
      }

      const invoice = invoiceRows[0];

      // Validate invoice status
      if (invoice.invoice_status === 'CANCELLED') {
        await conn.rollback();
        const error = new Error('Cannot accept payments for cancelled invoices.');
        error.status = 400;
        throw error;
      }

      // Validate payment amount
      const amount = Number(req.body.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        await conn.rollback();
        const error = new Error('Payment amount must be greater than 0.');
        error.status = 400;
        throw error;
      }

      // Check for overpayment
      if (amount > invoice.remaining_amount) {
        await conn.rollback();
        const error = new Error(`Payment amount (${amount}) exceeds remaining balance (${invoice.remaining_amount}).`);
        error.status = 400;
        throw error;
      }

      // Validate payment method
      const { payment_method, transaction_reference, notes, received_by } = req.body;
      if (!['CASH', 'CARD', 'BANK_TRANSFER'].includes(payment_method)) {
        await conn.rollback();
        const error = new Error('Payment method must be CASH, CARD, or BANK_TRANSFER.');
        error.status = 400;
        throw error;
      }

      // Insert payment
      const [paymentResult] = await conn.query(
        `INSERT INTO payments (invoice_id, received_by, amount, payment_method, transaction_reference, notes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [req.params.id, optionalId(received_by, 'Received by') ?? null, amount, payment_method, transaction_reference || null, notes || null]
      );

      // Update invoice paid amount and remaining amount
      const newPaidAmount = Number(invoice.paid_amount) + amount;
      const newRemainingAmount = Number(invoice.total_amount) - newPaidAmount;

      // Determine new payment status
      let newPaymentStatus = 'PARTIALLY_PAID';
      if (newRemainingAmount <= 0) {
        newPaymentStatus = 'PAID';
      }

      await conn.query(
        `UPDATE invoices 
         SET paid_amount = ?, remaining_amount = ?, payment_status = ?
         WHERE id = ?`,
        [newPaidAmount, newRemainingAmount, newPaymentStatus, req.params.id]
      );

      await conn.commit();

      // Get updated invoice
      const [updatedInvoice] = await db.query(
        'SELECT * FROM v_invoice_summary WHERE id = ?',
        [req.params.id]
      );

      // Get the created payment
      const [paymentRows] = await db.query(
        'SELECT * FROM payments WHERE id = ?',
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
    const [exists] = await db.query('SELECT id FROM invoices WHERE id = ?', [req.params.id]);
    if (!exists[0]) return res.status(404).json({ error: 'Invoice not found.' });

    const { invoice_status } = req.body;

    if (!['DRAFT', 'ISSUED', 'CANCELLED'].includes(invoice_status)) {
      const error = new Error('Invoice status must be DRAFT, ISSUED, or CANCELLED.');
      error.status = 400;
      throw error;
    }

    await db.query(
      'UPDATE invoices SET invoice_status = ? WHERE id = ?',
      [invoice_status, req.params.id]
    );

    const [rows] = await db.query(
      'SELECT * FROM v_invoice_summary WHERE id = ?',
      [req.params.id]
    );

    res.json(rows[0]);
  })
);

// Get medicines for dropdown (integrates with M4)
app.get(
  '/api/medicines',
  wrap(async (req, res) => {
    const search = String(req.query.search || '').trim();
    const where = search ? 'WHERE name LIKE ?' : '';
    const params = search ? [`%${search}%`] : [];

    const [rows] = await db.query(
      `SELECT id, name, price FROM medicines ${where} ORDER BY name`,
      params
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
    return res.status(500).json({ error: 'Tables are missing. Run database migrations first.' });
  }
  if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
    return res.status(503).json({ error: 'Cannot connect to MySQL. Is the server running?' });
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ error: 'Referenced record does not exist (e.g., medicine or visit).' });
  }
  res.status(error.status || 500).json({ error: error.message || 'Server error.' });
});

const port = Number(process.env.PORT) || 5001;
app.listen(port, () => console.log(`Vet Clinic Billing ready on http://localhost:${port}`));
