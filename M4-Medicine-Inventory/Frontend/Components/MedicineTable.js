// [M4] Renders the medicine table.
import { createStockBadge } from './StockBadge.js';
import { escapeHtml, money } from '../Scripts/dom.js';

const BASE = '/modules/M4/Pages';

export function renderMedicineTable(container, items, { onDelete } = {}) {
  container.innerHTML = '';

  if (!items || items.length === 0) {
    container.innerHTML = '<p class="page-empty">No medicines found.</p>';
    return;
  }

  const wrap = document.createElement('div');
  wrap.className = 'table-wrap';
  wrap.innerHTML = `
    <table class="table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Category</th>
          <th>Price</th>
          <th>Stock</th>
          <th>Expiry</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>`;

  const tbody = wrap.querySelector('tbody');

  for (const medicine of items) {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><a href="${BASE}/MedicineDetails.html?id=${medicine.id}">${escapeHtml(medicine.name)}</a></td>
      <td>${escapeHtml(medicine.category || '-')}</td>
      <td class="price">${money(medicine.price)}</td>
      <td></td>
      <td>${escapeHtml(medicine.expiry_date || '-')}</td>
      <td>
        <div class="row-actions">
          <a href="${BASE}/AddEditMedicine.html?id=${medicine.id}">Edit</a>
          <a href="${BASE}/StockManagement.html?id=${medicine.id}">Stock</a>
          <button type="button" class="btn btn-danger" data-delete="${medicine.id}">Delete</button>
        </div>
      </td>`;

    row.children[3].append(createStockBadge(medicine.stock_quantity));
    tbody.append(row);
  }

  tbody.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-delete]');
    if (button && onDelete) {
      onDelete(Number(button.dataset.delete));
    }
  });

  container.append(wrap);
}
