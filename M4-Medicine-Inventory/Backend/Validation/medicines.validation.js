// [M4] Request validation for medicine endpoints.
// Validators return an array of { field, message } objects.

const EDITABLE_FIELDS = [
  'name',
  'category',
  'description',
  'price',
  'stock_quantity',
  'expiry_date',
];

function has(body, key) {
  return Object.prototype.hasOwnProperty.call(body, key);
}

function toNumber(value) {
  if (value === '' || value === null || value === undefined) {
    return NaN;
  }
  return Number(value);
}

function validatePayload(body = {}, { partial = false } = {}) {
  const errors = [];

  if (!partial || has(body, 'name')) {
    if (typeof body.name !== 'string' || body.name.trim().length === 0) {
      errors.push({ field: 'name', message: 'Name is required.' });
    } else if (body.name.trim().length > 150) {
      errors.push({ field: 'name', message: 'Name must be at most 150 characters.' });
    }
  }

  if (!partial || has(body, 'price')) {
    const price = toNumber(body.price);
    if (!Number.isFinite(price) || price < 0) {
      errors.push({ field: 'price', message: 'Price must be a number greater than or equal to 0.' });
    }
  }

  if (!partial || has(body, 'stock_quantity')) {
    const quantity = toNumber(body.stock_quantity);
    if (!Number.isInteger(quantity) || quantity < 0) {
      errors.push({
        field: 'stock_quantity',
        message: 'Stock quantity must be an integer greater than or equal to 0.',
      });
    }
  }

  if (has(body, 'expiry_date') && body.expiry_date !== null && body.expiry_date !== '') {
    if (typeof body.expiry_date !== 'string' || Number.isNaN(Date.parse(body.expiry_date))) {
      errors.push({ field: 'expiry_date', message: 'Expiry date must be a valid date.' });
    }
  }

  if (has(body, 'category') && body.category !== null && typeof body.category !== 'string') {
    errors.push({ field: 'category', message: 'Category must be text.' });
  }

  if (has(body, 'description') && body.description !== null && typeof body.description !== 'string') {
    errors.push({ field: 'description', message: 'Description must be text.' });
  }

  if (partial && !EDITABLE_FIELDS.some((field) => has(body, field))) {
    errors.push({ field: 'body', message: 'At least one editable field is required.' });
  }

  return errors;
}

function validateId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return [{ field: 'id', message: 'A valid medicine id is required.' }];
  }
  return [];
}

function validateListQuery(req) {
  const errors = [];
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

  if (!Number.isInteger(page) || page < 1) {
    errors.push({ field: 'page', message: 'Page must be an integer greater than or equal to 1.' });
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    errors.push({ field: 'limit', message: 'Limit must be an integer between 1 and 100.' });
  }
  if (req.query.search !== undefined && String(req.query.search).length > 150) {
    errors.push({ field: 'search', message: 'Search text must be at most 150 characters.' });
  }

  return errors;
}

module.exports = {
  create: (req) => validatePayload(req.body, { partial: false }),
  update: (req) => validatePayload(req.body, { partial: true }),
  stock: (req) => {
    const quantity = toNumber(req.body && req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 0) {
      return [{
        field: 'quantity',
        message: 'Quantity must be an integer greater than or equal to 0.',
      }];
    }
    return [];
  },
  idParam: validateId,
  listQuery: validateListQuery,
};
