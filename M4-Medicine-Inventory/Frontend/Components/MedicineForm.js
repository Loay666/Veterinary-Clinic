// [M4] Reusable medicine form (create + edit).
import { escapeHtml } from '../Scripts/dom.js';

export function renderMedicineForm(container, { initial = {}, onSubmit, submitLabel = 'Save medicine' }) {
  container.innerHTML = `
    <form class="card form" novalidate>
      <p class="alert alert-error" data-error hidden></p>

      <label>Name *
        <input name="name" maxlength="150" required value="${escapeHtml(initial.name || '')}" />
      </label>

      <label>Category
        <input name="category" maxlength="80" value="${escapeHtml(initial.category || '')}" />
      </label>

      <label>Description
        <textarea name="description">${escapeHtml(initial.description || '')}</textarea>
      </label>

      <label>Price *
        <input name="price" type="number" min="0" step="0.01" required value="${escapeHtml(initial.price ?? '')}" />
      </label>

      <label>Stock quantity *
        <input name="stock_quantity" type="number" min="0" step="1" required value="${escapeHtml(initial.stock_quantity ?? '')}" />
      </label>

      <label>Expiry date
        <input name="expiry_date" type="date" value="${escapeHtml(initial.expiry_date || '')}" />
      </label>

      <div class="form-actions">
        <button class="btn btn-primary" type="submit">${escapeHtml(submitLabel)}</button>
      </div>
    </form>`;

  const form = container.querySelector('form');
  const errorBox = form.querySelector('[data-error]');
  const button = form.querySelector('button[type="submit"]');

  function setError(message) {
    errorBox.textContent = message || '';
    errorBox.hidden = !message;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setError('');

    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || '').trim(),
      category: String(data.get('category') || '').trim() || null,
      description: String(data.get('description') || '').trim() || null,
      price: Number(data.get('price')),
      stock_quantity: Number(data.get('stock_quantity')),
      expiry_date: data.get('expiry_date') || null,
    };

    if (!payload.name) {
      setError('Name is required.');
      return;
    }
    if (!Number.isFinite(payload.price) || payload.price < 0) {
      setError('Price must be 0 or more.');
      return;
    }
    if (!Number.isInteger(payload.stock_quantity) || payload.stock_quantity < 0) {
      setError('Stock quantity must be a whole number greater than or equal to 0.');
      return;
    }

    button.disabled = true;
    button.textContent = 'Saving...';

    try {
      await onSubmit(payload);
    } catch (error) {
      setError(error.message);
      button.disabled = false;
      button.textContent = submitLabel;
    }
  });
}
