// [M4] Medicine details page.
import { api } from '/SHARED/Frontend/Api/client.js';
import { initMedicineLayout } from './layout.js';
import { createStockBadge } from '../Components/StockBadge.js';
import { escapeHtml, getParam, money } from './dom.js';

const BASE = '/modules/M4/Pages';
const id = getParam('id');

const app = document.getElementById('app');
initMedicineLayout('');

app.innerHTML = `
  <section class="medicine-page">
    <div id="details"><p class="page-empty">Loading...</p></div>
  </section>`;

const host = document.getElementById('details');

async function load() {
  try {
    const medicine = await api.get(`/medicines/${id}`);

    host.innerHTML = `
      <div class="medicine-meta">
        <h1 class="page-title">${escapeHtml(medicine.name)}</h1>
        <span id="badge"></span>
      </div>
      <p class="page-subtitle">${escapeHtml(medicine.category || 'Uncategorized')}</p>
      <div id="feedback"></div>

      <div class="card">
        <dl class="details-grid">
          <dt>ID</dt><dd>${medicine.id}</dd>
          <dt>Price</dt><dd class="price">${money(medicine.price)}</dd>
          <dt>Stock quantity</dt><dd>${medicine.stock_quantity}</dd>
          <dt>Expiry date</dt><dd>${escapeHtml(medicine.expiry_date || '-')}</dd>
          <dt>Description</dt><dd>${escapeHtml(medicine.description || '-')}</dd>
          <dt>Created at</dt><dd>${escapeHtml(medicine.created_at || '-')}</dd>
          <dt>Updated at</dt><dd>${escapeHtml(medicine.updated_at || '-')}</dd>
        </dl>
      </div>

      <div class="form-actions">
        <a class="btn" href="${BASE}/AddEditMedicine.html?id=${medicine.id}">Edit</a>
        <a class="btn" href="${BASE}/StockManagement.html?id=${medicine.id}">Manage stock</a>
        <button class="btn btn-danger" type="button" id="delete-button">Delete</button>
        <a class="btn" href="${BASE}/MedicineList.html">Back</a>
      </div>`;

    host.querySelector('#badge').append(createStockBadge(medicine.stock_quantity));

    host.querySelector('#delete-button').addEventListener('click', async () => {
      if (!window.confirm('Delete this medicine?')) {
        return;
      }
      try {
        await api.delete(`/medicines/${medicine.id}`);
        window.location.href = `${BASE}/MedicineList.html`;
      } catch (error) {
        host.querySelector('#feedback').innerHTML =
          `<p class="alert alert-error">${escapeHtml(error.message)}</p>`;
      }
    });
  } catch (error) {
    host.innerHTML = `
      <p class="alert alert-error">${escapeHtml(error.message)}</p>
      <a href="${BASE}/MedicineList.html">Back to medicines</a>`;
  }
}

load();
