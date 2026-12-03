// [M4] Add / edit medicine page.
import { api } from '/SHARED/Frontend/Api/client.js';
import { initMedicineLayout } from './layout.js';
import { renderMedicineForm } from '../Components/MedicineForm.js';
import { escapeHtml, getParam } from './dom.js';

const BASE = '/modules/M4/Pages';
const id = getParam('id');
const isEdit = Boolean(id);

const app = document.getElementById('app');
initMedicineLayout(isEdit ? '' : 'Add medicine');

app.innerHTML = `
  <section class="medicine-page">
    <div>
      <h1 class="page-title">${isEdit ? 'Edit medicine' : 'Add medicine'}</h1>
      <p class="page-subtitle">
        ${isEdit ? 'Update the medicine information.' : 'Register a new medicine in the catalog.'}
      </p>
    </div>

    <div id="form-host"><p class="page-empty">Loading...</p></div>
    <div><a href="${BASE}/MedicineList.html">Back to medicines</a></div>
  </section>`;

const host = document.getElementById('form-host');

async function start() {
  let initial = {};

  if (isEdit) {
    try {
      const medicine = await api.get(`/medicines/${id}`);
      initial = {
        name: medicine.name,
        category: medicine.category || '',
        description: medicine.description || '',
        price: medicine.price,
        stock_quantity: medicine.stock_quantity,
        expiry_date: medicine.expiry_date || '',
      };
    } catch (error) {
      host.innerHTML = `<p class="alert alert-error">${escapeHtml(error.message)}</p>`;
      return;
    }
  }

  host.innerHTML = '';
  renderMedicineForm(host, {
    initial,
    submitLabel: isEdit ? 'Update medicine' : 'Create medicine',
    onSubmit: async (payload) => {
      if (isEdit) {
        await api.patch(`/medicines/${id}`, payload);
      } else {
        await api.post('/medicines', payload);
      }
      window.location.href = `${BASE}/MedicineList.html`;
    },
  });
}

start();
