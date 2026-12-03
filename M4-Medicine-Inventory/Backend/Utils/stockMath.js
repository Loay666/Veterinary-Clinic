// [M4] Pure helpers for the normalized stock model (no database required).
// Current stock is derived from stock_movements; a manual "set stock" becomes a delta row.

function deltaFor(current, target) {
  const from = Number(current) || 0;
  const to = Number(target);
  if (!Number.isFinite(to)) {
    return 0;
  }
  return to - from;
}

function categoryName(value) {
  if (typeof value !== 'string') {
    return null;
  }
  const name = value.trim();
  return name.length > 0 ? name : null;
}

module.exports = { deltaFor, categoryName };
