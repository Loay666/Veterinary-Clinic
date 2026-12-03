// [M4] Medicine data access and business rules.
const pool = require('../../../SHARED/Backend/Config/database');

const COLUMNS =
  'id, name, category, description, price, stock_quantity, expiry_date, created_at, updated_at';

async function list({ search = '', page = 1, limit = 10 }) {
  const term = search.trim();
  const where = term ? 'WHERE name LIKE ? OR category LIKE ?' : '';
  const filters = term ? [`%${term}%`, `%${term}%`] : [];
  const offset = (page - 1) * limit;

  const [rows] = await pool.query(
    `SELECT ${COLUMNS} FROM medicines ${where} ORDER BY name ASC LIMIT ? OFFSET ?`,
    [...filters, limit, offset]
  );

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM medicines ${where}`,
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
  const [rows] = await pool.query(`SELECT ${COLUMNS} FROM medicines WHERE id = ?`, [id]);
  return rows[0] || null;
}

async function create(data) {
  const [result] = await pool.query(
    `INSERT INTO medicines (name, category, description, price, stock_quantity, expiry_date)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.name.trim(),
      data.category || null,
      data.description || null,
      data.price,
      data.stock_quantity,
      data.expiry_date || null,
    ]
  );
  return getById(result.insertId);
}

async function update(id, data) {
  const fields = [];
  const values = [];

  for (const field of [
    'name',
    'category',
    'description',
    'price',
    'stock_quantity',
    'expiry_date',
  ]) {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      fields.push(`${field} = ?`);
      let value = data[field];
      if (field === 'expiry_date' && (value === '' || value === undefined)) {
        value = null;
      }
      if ((field === 'category' || field === 'description') && value === '') {
        value = null;
      }
      values.push(value);
    }
  }

  if (fields.length > 0) {
    const [result] = await pool.query(
      `UPDATE medicines SET ${fields.join(', ')} WHERE id = ?`,
      [...values, id]
    );
    if (result.affectedRows === 0) {
      return null;
    }
  }

  return getById(id);
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM medicines WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function updateStock(id, quantity) {
  const [result] = await pool.query(
    'UPDATE medicines SET stock_quantity = ? WHERE id = ?',
    [quantity, id]
  );
  if (result.affectedRows === 0) {
    return null;
  }
  return getById(id);
}

module.exports = { list, getById, create, update, remove, updateStock };
