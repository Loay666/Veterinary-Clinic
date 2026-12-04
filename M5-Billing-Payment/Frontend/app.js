// Vet Clinic - Billing Module JavaScript (shared schema)
const invoiceRows = document.getElementById('invoice-rows');
const invoiceForm = document.getElementById('invoice-form');
const message = document.getElementById('message');
const modal = document.getElementById('invoice-modal');
const modalBody = document.getElementById('modal-body');
const closeModal = document.getElementById('close-modal');

let invoices = [];
let currentInvoiceId = null;
let refCache = { visits: null, users: null, medicines: null, services: null };
let notifyTimer = null;

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function notify(text, ok = true) {
  clearTimeout(notifyTimer);
  message.textContent = text;
  message.className = 'message ' + (ok ? 'ok' : 'error');
  message.hidden = !text;
  if (text) notifyTimer = setTimeout(() => { message.hidden = true; }, 3500);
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

const money = (v) => '$' + Number(v || 0).toFixed(2);

function statusBadge(status) {
  const classes = {
    DRAFT: 'draft',
    ISSUED: 'issued',
    CANCELLED: 'cancelled',
    UNPAID: 'unpaid',
    PARTIALLY_PAID: 'partially-paid',
    PAID: 'paid',
  };
  return `<span class="badge ${classes[status] || ''}">${esc(status)}</span>`;
}

async function getRef(kind) {
  if (refCache[kind]) return refCache[kind];
  try {
    refCache[kind] = await request('/' + kind);
  } catch {
    refCache[kind] = [];
  }
  return refCache[kind];
}

function renderInvoices() {
  if (invoices.length === 0) {
    invoiceRows.innerHTML = '<tr><td colspan="9" class="empty">No invoices found.</td></tr>';
    return;
  }

  invoiceRows.innerHTML = invoices
    .map(
      (inv) => `
      <tr>
        <td><strong>${esc(inv.invoice_number)}</strong></td>
        <td>${inv.visit_id ?? '—'}</td>
        <td>${esc(String(inv.invoice_date).slice(0, 10))}</td>
        <td>${money(inv.total_amount)}</td>
        <td>${money(inv.paid_amount)}</td>
        <td>${money(inv.remaining_amount)}</td>
        <td>${statusBadge(inv.invoice_status)}</td>
        <td>${statusBadge(inv.payment_status)}</td>
        <td class="actions-cell">
          <button class="btn btn-small" data-action="view" data-id="${inv.invoice_id}">View</button>
          <button class="btn btn-small" data-action="delete" data-id="${inv.invoice_id}">Delete</button>
        </td>
      </tr>`
    )
    .join('');
}

async function loadInvoices(search = '', status = '', paymentStatus = '') {
  try {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (status) params.append('status', status);
    if (paymentStatus) params.append('payment_status', paymentStatus);

    invoices = await request('/invoices?' + params.toString());
    renderInvoices();
  } catch (error) {
    invoiceRows.innerHTML = '<tr><td colspan="9" class="empty">Could not load invoices.</td></tr>';
    notify(error.message, false);
  }
}

async function loadInvoiceDetails(invoiceId) {
  try {
    const invoice = await request(`/invoices/${invoiceId}`);
    const payments = await request(`/invoices/${invoiceId}/payments`);
    invoice.payments = payments;
    return invoice;
  } catch (error) {
    notify(error.message, false);
    return null;
  }
}

function renderInvoiceDetail(invoice) {
  if (!invoice) return;

  const cancelled = invoice.invoice_status === 'CANCELLED';

  const itemsHtml = (invoice.items || [])
    .map(
      (item) => `
      <tr>
        <td>${esc(item.item_name)}</td>
        <td>${esc(item.item_type)}</td>
        <td>${Number(item.quantity).toFixed(2)}</td>
        <td>${money(item.unit_price)}</td>
        <td>${money(item.line_total)}</td>
        <td class="actions-cell">
          ${!cancelled ? `<button class="btn btn-small btn-danger" data-action="delete-item" data-item-id="${item.item_id}">Remove</button>` : ''}
        </td>
      </tr>`
    )
    .join('');

  const paymentsHtml = (invoice.payments || [])
    .map(
      (p) => `
      <tr>
        <td>${money(p.amount)}</td>
        <td>${esc(p.payment_method)}</td>
        <td>${esc(String(p.payment_date).slice(0, 10))}</td>
        <td>${esc(p.transaction_reference || '—')}</td>
      </tr>`
    )
    .join('');

  modalBody.innerHTML = `
    <div class="invoice-detail">
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Invoice Number:</span>
        <span class="invoice-detail-value">${esc(invoice.invoice_number)}</span>
      </div>
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Visit ID:</span>
        <span class="invoice-detail-value">${invoice.visit_id ?? '—'}</span>
      </div>
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Created By:</span>
        <span class="invoice-detail-value">${invoice.created_by ?? '—'}</span>
      </div>
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Invoice Date:</span>
        <span class="invoice-detail-value">${esc(String(invoice.invoice_date).slice(0, 10))}</span>
      </div>
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Status:</span>
        <span class="invoice-detail-value">${statusBadge(invoice.invoice_status)}</span>
      </div>
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Payment Status:</span>
        <span class="invoice-detail-value">${statusBadge(invoice.payment_status)}</span>
      </div>
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Subtotal:</span>
        <span class="invoice-detail-value">${money(invoice.subtotal)}</span>
      </div>
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Discount:</span>
        <span class="invoice-detail-value">-${money(invoice.discount)}</span>
      </div>
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Tax:</span>
        <span class="invoice-detail-value">${money(invoice.tax)}</span>
      </div>
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Total Amount:</span>
        <span class="invoice-detail-value"><strong>${money(invoice.total_amount)}</strong></span>
      </div>
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Paid Amount:</span>
        <span class="invoice-detail-value">${money(invoice.paid_amount)}</span>
      </div>
      <div class="invoice-detail-row">
        <span class="invoice-detail-label">Remaining Amount:</span>
        <span class="invoice-detail-value"><strong>${money(invoice.remaining_amount)}</strong></span>
      </div>
    </div>

    ${!cancelled ? `
    <div class="invoice-actions">
      ${invoice.invoice_status === 'DRAFT' ? '<button class="btn btn-small btn-primary" data-action="issue" data-id="${invoice.invoice_id}">Mark as Issued</button>' : ''}
      <button class="btn btn-small btn-danger" data-action="cancel-invoice-status" data-id="${invoice.invoice_id}">Cancel Invoice</button>
    </div>

    <form id="update-invoice-form" class="payment-form">
      <h4>Edit Invoice</h4>
      <div class="row">
        <label>Visit
          <select name="visit_id" id="edit-visit" required></select>
        </label>
        <label>Created By
          <select name="created_by" id="edit-created-by" required></select>
        </label>
      </div>
      <div class="row">
        <label>Discount <input name="discount" type="number" min="0" step="0.01" required value="${Number(invoice.discount).toFixed(2)}" /></label>
        <label>Tax <input name="tax" type="number" min="0" step="0.01" required value="${Number(invoice.tax).toFixed(2)}" /></label>
      </div>
      <button type="submit" class="btn btn-primary">Save Changes</button>
    </form>
    ` : '<p class="empty">This invoice is cancelled and can no longer be modified.</p>'}

    <h3>Invoice Items</h3>
    <div class="table-wrap invoice-items-table">
      <table>
        <thead>
          <tr>
            <th>Item Name</th>
            <th>Type</th>
            <th>Quantity</th>
            <th>Unit Price</th>
            <th>Line Total</th>
            <th></th>
          </tr>
        </thead>
        <tbody id="invoice-items-body">
          ${itemsHtml || '<tr><td colspan="6" class="empty">No items yet.</td></tr>'}
        </tbody>
      </table>
    </div>

    ${!cancelled ? `
    <form id="add-item-form" class="payment-form">
      <h4>Add Invoice Item</h4>
      <div class="row">
        <label>Item Type
          <select name="item_type" id="item-type">
            <option value="SERVICE">Service</option>
            <option value="MEDICINE">Medicine</option>
          </select>
        </label>
        <label id="ref-label">Service
          <select name="service_id" id="service-select"></select>
        </label>
        <label id="med-label" hidden>Medicine
          <select name="medicine_id" id="medicine-select"></select>
        </label>
      </div>
      <label>Item Name <input name="item_name" id="item-name" required placeholder="Item name" /></label>
      <div class="row">
        <label>Quantity <input name="quantity" type="number" min="0.01" step="0.01" required value="1" /></label>
        <label>Unit Price <input name="unit_price" type="number" min="0" step="0.01" required placeholder="0.00" /></label>
      </div>
      <button type="submit" class="btn btn-primary">Add Item</button>
    </form>
    ` : ''}

    <div class="payments-section">
      <h3>Payment History</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Amount</th>
              <th>Method</th>
              <th>Date</th>
              <th>Reference</th>
            </tr>
          </thead>
          <tbody id="payments-body">
            ${paymentsHtml || '<tr><td colspan="4" class="empty">No payments yet.</td></tr>'}
          </tbody>
        </table>
      </div>

      ${!cancelled && Number(invoice.remaining_amount) > 0 ? `
      <form id="payment-form" class="payment-form">
        <h4>Record Payment</h4>
        <div class="row">
          <label>Amount <input name="amount" type="number" min="0.01" step="0.01" required placeholder="${Number(invoice.remaining_amount).toFixed(2)}" max="${Number(invoice.remaining_amount).toFixed(2)}" /></label>
          <label>Received By
            <select name="received_by" id="received-by" required></select>
          </label>
        </div>
        <label>Payment Method
          <select name="payment_method" required>
            <option value="CASH">Cash</option>
            <option value="CARD">Card</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
          </select>
        </label>
        <label>Transaction Reference <input name="transaction_reference" placeholder="Optional" /></label>
        <label>Notes <textarea name="notes" rows="2" placeholder="Optional notes"></textarea></label>
        <button type="submit" class="btn btn-primary">Record Payment</button>
      </form>
      ` : ''}
    </div>
  `;

  currentInvoiceId = invoice.invoice_id;
  modal.hidden = false;

  setupDetailHandlers(invoice);
}

function fillSelect(select, items, valueKey, labelFn, selected) {
  select.innerHTML = items
    .map((it) => `<option value="${it[valueKey]}" ${String(it[valueKey]) === String(selected) ? 'selected' : ''}>${esc(labelFn(it))}</option>`)
    .join('');
}

function setupDetailHandlers(invoice) {
  const cancelled = invoice.invoice_status === 'CANCELLED';

  // Status actions (issue / cancel)
  modalBody.querySelectorAll('[data-action="issue"], [data-action="cancel-invoice-status"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const newStatus = btn.dataset.action === 'issue' ? 'ISSUED' : 'CANCELLED';
      if (newStatus === 'CANCELLED' && !confirm('Cancel this invoice? This cannot be undone.')) return;
      try {
        await request(`/invoices/${currentInvoiceId}/status`, { method: 'PATCH', body: { invoice_status: newStatus } });
        notify(newStatus === 'ISSUED' ? 'Invoice issued.' : 'Invoice cancelled.');
        await refreshDetail();
      } catch (error) {
        notify(error.message, false);
      }
    });
  });

  // Edit invoice form
  const updateForm = document.getElementById('update-invoice-form');
  if (updateForm) {
    Promise.all([getRef('visits'), getRef('users')]).then(([visits, users]) => {
      fillSelect(document.getElementById('edit-visit'), visits, 'visit_id',
        (v) => `Visit #${v.visit_id} — ${v.pet_name || 'pet'} (${String(v.visit_date).slice(0, 10)})`, invoice.visit_id);
      fillSelect(document.getElementById('edit-created-by'), users, 'user_id',
        (u) => `${u.full_name} (${u.role})`, invoice.created_by);
    });

    updateForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(updateForm));
      try {
        await request(`/invoices/${currentInvoiceId}`, { method: 'PUT', body: data });
        notify('Invoice updated.');
        await refreshDetail();
      } catch (error) {
        notify(error.message, false);
      }
    });
  }

  // Item type switching + reference dropdowns
  const itemTypeSelect = document.getElementById('item-type');
  const serviceSelect = document.getElementById('service-select');
  const medicineSelect = document.getElementById('medicine-select');
  const itemNameInput = document.getElementById('item-name');
  const unitPriceInput = document.querySelector('#add-item-form input[name="unit_price"]');

  if (!cancelled && itemTypeSelect) {
    Promise.all([getRef('services'), getRef('medicines')]).then(([services, medicines]) => {
      fillSelect(serviceSelect, [{ service_id: '', service_name: 'Select a service...' }, ...services], 'service_id',
        (s) => s.service_id === '' ? s.service_name : `${s.service_name} - ${money(s.price)}`);
      fillSelect(medicineSelect, [{ medicine_id: '', medicine_name: 'Select a medicine...' }, ...medicines], 'medicine_id',
        (m) => m.medicine_id === '' ? m.medicine_name : `${m.medicine_name} - ${money(m.unit_price)}`);
    });

    itemTypeSelect.addEventListener('change', () => {
      const isMed = itemTypeSelect.value === 'MEDICINE';
      document.getElementById('ref-label').hidden = isMed;
      document.getElementById('med-label').hidden = !isMed;
      serviceSelect.disabled = isMed;
      medicineSelect.disabled = !isMed;
      itemNameInput.value = '';
      if (unitPriceInput) unitPriceInput.value = '';
    });
    serviceSelect.disabled = true;

    const applyRef = async () => {
      if (itemTypeSelect.value === 'SERVICE') {
        const id = Number(serviceSelect.value);
        const svc = (await getRef('services')).find((s) => Number(s.service_id) === id);
        if (svc) {
          itemNameInput.value = svc.service_name;
          if (unitPriceInput) unitPriceInput.value = Number(svc.price).toFixed(2);
        }
      } else {
        const id = Number(medicineSelect.value);
        const med = (await getRef('medicines')).find((m) => Number(m.medicine_id) === id);
        if (med) {
          itemNameInput.value = med.medicine_name;
          if (unitPriceInput) unitPriceInput.value = Number(med.unit_price).toFixed(2);
        }
      }
    };
    serviceSelect.addEventListener('change', applyRef);
    medicineSelect.addEventListener('change', applyRef);
  }

  // Add item form
  const addItemForm = document.getElementById('add-item-form');
  if (addItemForm) {
    addItemForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(addItemForm));

      if (data.item_type === 'SERVICE') {
        if (!data.service_id) { notify('Please select a service.', false); return; }
        data.medicine_id = null;
      } else {
        if (!data.medicine_id) { notify('Please select a medicine.', false); return; }
        data.service_id = null;
      }

      try {
        await request(`/invoices/${currentInvoiceId}/items`, { method: 'POST', body: data });
        notify('Item added successfully.');
        await refreshDetail();
      } catch (error) {
        notify(error.message, false);
      }
    });
  }

  // Payment form (received_by dropdown)
  const paymentForm = document.getElementById('payment-form');
  if (paymentForm) {
    getRef('users').then((users) => {
      const sel = document.getElementById('received-by');
      if (sel) fillSelect(sel, users, 'user_id', (u) => `${u.full_name} (${u.role})`);
    });

    paymentForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(paymentForm));

      try {
        await request(`/invoices/${currentInvoiceId}/payments`, { method: 'POST', body: data });
        notify('Payment recorded successfully.');
        await refreshDetail();
      } catch (error) {
        notify(error.message, false);
      }
    });
  }
}

async function refreshDetail() {
  const invoice = await loadInvoiceDetails(currentInvoiceId);
  renderInvoiceDetail(invoice);
}

// Search and filter
document.getElementById('search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  loadInvoices(
    document.getElementById('search').value,
    document.getElementById('filter-status').value,
    document.getElementById('filter-payment').value
  );
});

// Invoice table actions
invoiceRows.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = Number(button.dataset.id);

  try {
    if (button.dataset.action === 'delete') {
      if (!confirm('Delete this invoice?')) return;
      await request('/invoices/' + id, { method: 'DELETE' });
      notify('Invoice deleted.');
      await loadInvoices();
    }

    if (button.dataset.action === 'view') {
      const invoice = await loadInvoiceDetails(id);
      renderInvoiceDetail(invoice);
    }
  } catch (error) {
    notify(error.message, false);
  }
});

// Remove-item buttons live inside the modal (not the invoice table)
modalBody.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action="delete-item"]');
  if (!button || !currentInvoiceId) return;
  try {
    if (!confirm('Remove this item?')) return;
    await request(`/invoices/${currentInvoiceId}/items/${button.dataset.itemId}`, { method: 'DELETE' });
    notify('Item removed.');
    await refreshDetail();
  } catch (error) {
    notify(error.message, false);
  }
});

// Create invoice form (visit + created_by dropdowns)
Promise.all([getRef('visits'), getRef('users')]).then(([visits, users]) => {
  fillSelect(document.getElementById('visit-select'), visits, 'visit_id',
    (v) => `Visit #${v.visit_id} — ${v.pet_name || 'pet'} (${String(v.visit_date).slice(0, 10)})`);
  fillSelect(document.getElementById('created-by-select'), users, 'user_id',
    (u) => `${u.full_name} (${u.role})`);
});

invoiceForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(invoiceForm));

  try {
    await request('/invoices', { method: 'POST', body: data });
    notify('Invoice created successfully.');
    invoiceForm.reset();
    await loadInvoices();
  } catch (error) {
    notify(error.message, false);
  }
});

// Modal close
closeModal.addEventListener('click', (e) => {
  e.preventDefault();
  modal.hidden = true;
  currentInvoiceId = null;
});

modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    modal.hidden = true;
    currentInvoiceId = null;
  }
});

// Also close on Escape key
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !modal.hidden) {
    modal.hidden = true;
    currentInvoiceId = null;
  }
});

// Initial load
loadInvoices();
