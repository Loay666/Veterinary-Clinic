// [M4] Stock rules and guard tests (no database required). Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const validation = require('../Backend/Validation/medicines.validation');
const stockGuard = require('../Backend/Middleware/stockGuard');

function runGuard(body) {
  const req = { body };
  let result = null;
  stockGuard(req, {}, (error) => {
    result = { error, req };
  });
  return result;
}

test('stock accepts zero', () => {
  assert.deepEqual(validation.stock({ body: { quantity: 0 } }), []);
});

test('stock rejects negative and fractional values', () => {
  assert.equal(validation.stock({ body: { quantity: -1 } }).length, 1);
  assert.equal(validation.stock({ body: { quantity: 2.5 } }).length, 1);
  assert.equal(validation.stock({ body: {} }).length, 1);
});

test('stockGuard normalizes a numeric string', () => {
  const result = runGuard({ quantity: '15' });
  assert.equal(result.error, undefined);
  assert.equal(result.req.body.quantity, 15);
});

test('stockGuard forwards a 400 error for invalid input', () => {
  const result = runGuard({ quantity: 'abc' });
  assert.ok(result.error);
  assert.equal(result.error.statusCode, 400);
  assert.equal(result.error.errors[0].field, 'quantity');
});
