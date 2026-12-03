// Vet Clinic - one small script for the whole page.
const rows = document.getElementById('rows');
const form = document.getElementById('medicine-form');
const message = document.getElementById('message');
const formTitle = document.getElementById('form-title');
const cancel = document.getElementById('cancel');

let medicines = [];
let editingId = null;

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function notify(text, ok = true) {
  message.textContent = text;
  message.className = 'message ' + (ok ? 'ok' : 'error');
  message.hidden = !text;
  if (text) setTimeout(() => { message.hidden = true; }, 3500);
}

async function request(url, options = {}) {
  const response = await fetch('/api' + url, {
    method: options.method || 'GET',
    headers: options.body ? { 'Content-Type': 'application/json' } : {},
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data;
}

function stockClass(stock) {
  if (stock === 0) return 'out';
  return stock < 10 ? 'low' : 'ok';
}

function render() {
  if (medicines.length === 0) {
    rows.innerHTML = '<tr><td colspan="6" class="empty">No medicines found.</td></tr>';
    return;
  }

  rows.innerHTML = medicines
    .map(
      (m) => `
      <tr>
        <td>
          <strong>${esc(m.name)}</strong>
          ${m.description ? `<div class="note">${esc(m.description)}</div>` : ''}
        </td>
        <td>${m.category ? `<span class="tag">${esc(m.category)}</span>` : '—'}</td>
        <td>$${Number(m.price).toFixed(2)}</td>
        <td>
          <span class="badge ${stockClass(m.stock_quantity)}">${m.stock_quantity}</span>
          <input class="stock-input" type="number" min="0" step="1" value="${m.stock_quantity}" data-stock="${m.id}" />
          <button class="btn btn-small" data-action="stock" data-id="${m.id}">Set</button>
        </td>
        <td>${m.expiry_date ? esc(String(m.expiry_date).slice(0, 10)) : '—'}</td>
        <td class="actions-cell">
          <button class="btn btn-small" data-action="edit" data-id="${m.id}">Edit</button>
          <button class="btn btn-small btn-danger" data-action="delete" data-id="${m.id}">Delete</button>
        </td>
      </tr>`
    )
    .join('');
}

async function load(search = '') {
  try {
    medicines = await request('/medicines?search=' + encodeURIComponent(search));
    render();
  } catch (error) {
    rows.innerHTML = '<tr><td colspan="6" class="empty">Could not load medicines.</td></tr>';
    notify(error.message, false);
  }
}

document.getElementById('search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  load(document.getElementById('search').value);
});

rows.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = Number(button.dataset.id);

  try {
    if (button.dataset.action === 'delete') {
      if (!confirm('Delete this medicine?')) return;
      await request('/medicines/' + id, { method: 'DELETE' });
      notify('Medicine deleted.');
      await load(document.getElementById('search').value);
    }

    if (button.dataset.action === 'edit') {
      const medicine = medicines.find((m) => m.id === id);
      editingId = id;
      formTitle.textContent = 'Edit medicine';
      cancel.hidden = false;
      for (const field of ['name', 'category', 'price', 'stock_quantity', 'expiry_date', 'description']) {
        form.elements[field].value = medicine[field] ?? '';
      }
      form.elements.name.focus();
    }

    if (button.dataset.action === 'stock') {
      const input = rows.querySelector(`input[data-stock="${id}"]`);
      await request(`/medicines/${id}/stock`, {
        method: 'PATCH',
        body: { stock_quantity: Number(input.value) },
      });
      notify('Stock updated.');
      await load(document.getElementById('search').value);
    }
  } catch (error) {
    notify(error.message, false);
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));

  try {
    if (editingId) {
      await request('/medicines/' + editingId, { method: 'PUT', body: data });
      notify('Medicine updated.');
    } else {
      await request('/medicines', { method: 'POST', body: data });
      notify('Medicine added.');
    }
    resetForm();
    await load();
  } catch (error) {
    notify(error.message, false);
  }
});

cancel.addEventListener('click', resetForm);

function resetForm() {
  editingId = null;
  form.reset();
  formTitle.textContent = 'Add medicine';
  cancel.hidden = true;
}

load();
