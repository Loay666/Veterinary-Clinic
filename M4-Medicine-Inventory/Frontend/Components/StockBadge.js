// [M4] Colored stock indicator.
export function createStockBadge(quantity) {
  const value = Number(quantity) || 0;
  const badge = document.createElement('span');

  if (value === 0) {
    badge.className = 'badge badge-out';
    badge.textContent = 'Out of stock';
  } else if (value < 10) {
    badge.className = 'badge badge-low';
    badge.textContent = `${value} left`;
  } else {
    badge.className = 'badge badge-ok';
    badge.textContent = `${value} in stock`;
  }

  return badge;
}
