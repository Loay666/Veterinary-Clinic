// [M4] Normalized stock model helpers (no database required). Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { deltaFor, categoryName } = require('../Backend/Utils/stockMath');

test('deltaFor returns the signed change between current and target stock', () => {
  assert.equal(deltaFor(10, 25), 15);
  assert.equal(deltaFor(10, 4), -6);
  assert.equal(deltaFor(10, 10), 0);
});

test('deltaFor treats a missing current stock as zero', () => {
  assert.equal(deltaFor(undefined, 5), 5);
  assert.equal(deltaFor(null, 0), 0);
});

test('deltaFor ignores an invalid target', () => {
  assert.equal(deltaFor(10, 'abc'), 0);
});

test('categoryName trims and normalizes empty values', () => {
  assert.equal(categoryName('  Antibiotic  '), 'Antibiotic');
  assert.equal(categoryName('   '), null);
  assert.equal(categoryName(null), null);
  assert.equal(categoryName(42), null);
});
