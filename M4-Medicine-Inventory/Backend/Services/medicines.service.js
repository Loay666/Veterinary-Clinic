// [M4] Medicine data access and business rules against the normalized schema.
// Tables: medicine_categories, medicines, stock_movements. Stock is read from v_medicine_stock.
const pool = require('../../../SHARED/Backend/Config/database');
const { deltaFor, categoryName } = require('../Utils/stockMath');

const COLUMNS =
  'id, name, category_id, category, description, price, stock_quantity, expiry_date, created_at, updated_at';

async function findOrCreateCategory(connection, value) {
  const name = categoryName(value);
  if (!name) {
    return null;
  }

  const [rows] = await connection.query(
    'SELECT id FROM medicine_categories WHERE name = ? LIMIT 1',
    [name]
  );
  if (rows[0]) {
    return rows[0].id;
  }

  try {
    const [result] = await connection.query(
      'INSERT INTO medicine_categories (name) VALUES (?)',
      [name]
    );
    return result.insertId;
  } catch (error) {
    // Two requests may create the same category at once.
    if (error.code === 'ER_DUP_ENTRY') {
      const [again] = await connection.query(
        'SELECT id FROM medicine_categories WHERE name = ? LIMIT 1',
        [name]
      );
      return again[0] ? again[0].id : null;
    }
    throw error;
  }
}

async function list({ search = '', page = 1, limit = 10 }) {
  const term = search.trim();
  const where = term ? 'WHERE name LIKE ? OR category LIKE ?' : '';
  const filters = term ? [`%${term}%`, `%${term}%`] : [];
  const offset = (page - 1) * limit;

  const [rows] = await pool.query(
    `SELECT ${COLUMNS} FROM v_medicine_stock ${where} ORDER BY name ASC LIMIT ? OFFSET ?`,
    [...filters, limit, offset]
  );

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM v_medicine_stock ${where}`,
    filters
  );

  const total = Number(countRows[0].total);

  return {
    items: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function getById(id) {
  const [rows] = await pool.query(
    `SELECT ${COLUMNS} FROM v_medicine_stock WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function currentStock(connection, id) {
  const [rows] = await connection.query(
    'SELECT CAST(COALESCE(SUM(change_qty), 0) AS SIGNED) AS stock FROM stock_movements WHERE medicine_id = ?',
    [id]
  );
  return Number(rows[0].stock) || 0;
}

async function create(data) {
  const connection = await pool.getConnection();
  let id;

  try {
    await connection.beginTransaction();

    const categoryId = await findOrCreateCategory(connection, data.category);
    const [result] = await connection.query(
      `INSERT INTO medicines (name, category_id, description, price, expiry_date)
       VALUES (?, ?, ?, ?, ?)`,
      [
        data.name.trim(),
        categoryId,
        data.description || null,
        data.price,
        data.expiry_date || null,
      ]
    );
    id = result.insertId;

    const opening = Number(data.stock_quantity) || 0;
    if (opening > 0) {
      await connection.query(
        `INSERT INTO stock_movements (medicine_id, change_qty, reason, note)
         VALUES (?, ?, 'initial', 'Opening stock')`,
        [id, opening]
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  return getById(id);
}

async function update(id, data) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      'SELECT id FROM medicines WHERE id = ? FOR UPDATE',
      [id]
    );
    if (!existing[0]) {
      await connection.rollback();
      return null;
    }

    const fields = [];
    const values = [];

    for (const field of ['name', 'description', 'price', 'expiry_date']) {
      if (Object.prototype.hasOwnProperty.call(data, field)) {
        fields.push(`${field} = ?`);
        let value = data[field];
        if (field === 'expiry_date' && (value === '' || value === undefined)) {
          value = null;
        }
        if (field === 'description' && value === '') {
          value = null;
        }
        values.push(value);
      }
    }

    if (Object.prototype.hasOwnProperty.call(data, 'category')) {
      const categoryId = await findOrCreateCategory(connection, data.category);
      fields.push('category_id = ?');
      values.push(categoryId);
    }

    if (fields.length > 0) {
      await connection.query(
        `UPDATE medicines SET ${fields.join(', ')} WHERE id = ?`,
        [...values, id]
      );
    }

    // Editing the stock field is recorded as a stock movement, not as a duplicated column.
    if (Object.prototype.hasOwnProperty.call(data, 'stock_quantity')) {
      const current = await currentStock(connection, id);
      const delta = deltaFor(current, data.stock_quantity);
      if (delta !== 0) {
        await connection.query(
          `INSERT INTO stock_movements (medicine_id, change_qty, reason, note)
           VALUES (?, ?, 'adjustment', 'Stock set from the edit form')`,
          [id, delta]
        );
      }
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  return getById(id);
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM medicines WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function updateStock(id, quantity) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      'SELECT id FROM medicines WHERE id = ? FOR UPDATE',
      [id]
    );
    if (!existing[0]) {
      await connection.rollback();
      return null;
    }

    const current = await currentStock(connection, id);
    const delta = deltaFor(current, quantity);
    if (delta !== 0) {
      await connection.query(
        `INSERT INTO stock_movements (medicine_id, change_qty, reason, note)
         VALUES (?, ?, 'manual', 'Stock updated from the stock page')`,
        [id, delta]
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  return getById(id);
}

async function listMovements(id, limit = 20) {
  const [exists] = await pool.query('SELECT id FROM medicines WHERE id = ?', [id]);
  if (!exists[0]) {
    return null;
  }

  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const [rows] = await pool.query(
    `SELECT id, medicine_id, change_qty, reason, note, created_at
     FROM stock_movements
     WHERE medicine_id = ?
     ORDER BY id DESC
     LIMIT ?`,
    [id, safeLimit]
  );

  return rows;
}

module.exports = { list, getById, create, update, remove, updateStock, listMovements };
