// [M4] Validation tests (no database required). Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const validation = require('../Backend/Validation/medicines.validation');

test('create accepts a valid medicine payload', () => {
  const errors = validation.create({
    body: {
      name: 'Amoxicillin 250mg',
      category: 'Antibiotic',
      description: 'Capsules',
      price: 12.5,
      stock_quantity: 40,
      expiry_date: '2027-06-30',
    },
  });
  assert.deepEqual(errors, []);
});

test('create accepts numeric strings coming from a form', () => {
  const errors = validation.create({
    body: { name: 'Saline', price: '3.25', stock_quantity: '60' },
  });
  assert.deepEqual(errors, []);
});

test('create rejects missing name, negative price and negative stock', () => {
  const errors = validation.create({
    body: { name: '   ', price: -1, stock_quantity: -2 },
  });
  assert.deepEqual(
    errors.map((error) => error.field),
    ['name', 'price', 'stock_quantity']
  );
});

test('create rejects a non-integer stock quantity', () => {
  const errors = validation.create({
    body: { name: 'Saline', price: 3, stock_quantity: 1.5 },
  });
  assert.equal(errors.length, 1);
  assert.equal(errors[0].field, 'stock_quantity');
});

test('create rejects an invalid expiry date', () => {
  const errors = validation.create({
    body: { name: 'Saline', price: 3, stock_quantity: 2, expiry_date: 'not-a-date' },
  });
  assert.equal(errors.length, 1);
  assert.equal(errors[0].field, 'expiry_date');
});

test('update requires at least one editable field', () => {
  const errors = validation.update({ body: {} });
  assert.equal(errors.length, 1);
  assert.equal(errors[0].field, 'body');
});

test('update accepts a partial payload', () => {
  const errors = validation.update({ body: { price: 15 } });
  assert.deepEqual(errors, []);
});

test('idParam rejects non numeric ids', () => {
  assert.equal(validation.idParam({ params: { id: 'abc' } }).length, 1);
  assert.deepEqual(validation.idParam({ params: { id: '7' } }), []);
});

test('listQuery applies safe defaults', () => {
  assert.deepEqual(validation.listQuery({ query: {} }), []);
});

test('listQuery rejects out of range pagination', () => {
  const errors = validation.listQuery({ query: { page: '0', limit: '500' } });
  assert.deepEqual(errors.map((error) => error.field), ['page', 'limit']);
});
