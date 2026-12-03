// [M4] Stock management page: current stock, set stock, movement history.
import { api } from '/SHARED/Frontend/Api/client.js';
import { initMedicineLayout } from './layout.js';
import { createStockBadge } from '../Components/StockBadge.js';
import { escapeHtml, getParam } from './dom.js';

const BASE = '/modules/M4/Pages';
const id = getParam('id');

const app = document.getElementById('app');
initMedicineLayout('');

app.innerHTML = `
  <section class="medicine-page">
    <div>
      <h1 class="page-title">Stock management</h1>
      <p class="page-subtitle" id="subtitle">Loading...</p>
    </div>
    <div id="feedback"></div>
    <div id="content"></div>
    <div><a href="${BASE}/MedicineList.html">Back to medicines</a></div>
  </section>`;

const subtitle = document.getElementById('subtitle');
const feedback = document.getElementById('feedback');
const content = document.getElementById('content');

let current = null;
let movements = [];

function showFeedback(message, type) {
  feedback.innerHTML = message
    ? `<p class="alert alert-${type}">${escapeHtml(message)}</p>`
    : '';
}

function renderMovements() {
  if (movements.length === 0) {
    return '<p class="stock-hint">No stock movements yet.</p>';
  }

  const rows = movements
    .map((movement) => {
      const change = Number(movement.change_qty);
      const sign = change > 0 ? '+' : '';
      const kind = change > 0 ? 'in' : 'out';
      return `
        <tr>
          <td>${escapeHtml(movement.created_at || '-')}</td>
          <td class="stock-change stock-change-${kind}">${sign}${change}</td>
          <td>${escapeHtml(movement.reason || '-')}</td>
          <td>${escapeHtml(movement.note || '-')}</td>
        </tr>`;
    })
    .join('');

  return `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr><th>Date</th><th>Change</th><th>Reason</th><th>Note</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function render() {
  subtitle.textContent = current.name;
  content.innerHTML = `
    <div class="card">
      <div class="medicine-meta">
        <span>Current stock:</span>
        <span id="badge"></span>
      </div>

      <form class="stock-form" id="stock-form">
        <label>New quantity
          <input id="quantity" type="number" min="0" step="1" value="${current.stock_quantity}" />
        </label>
        <button class="btn btn-primary" type="submit">Update stock</button>
      </form>
      <p class="stock-hint">
        The new quantity is saved as a signed stock movement; current stock is always the sum of movements.
      </p>
    </div>

    <h2 class="page-title">Movement history</h2>
    <div id="movements"></div>`;

  content.querySelector('#badge').append(createStockBadge(current.stock_quantity));
  content.querySelector('#movements').innerHTML = renderMovements();

  content.querySelector('#stock-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    showFeedback('', 'success');

    const input = content.querySelector('#quantity');
    const quantity = Number(input.value);

    if (!Number.isInteger(quantity) || quantity < 0) {
      showFeedback('Quantity must be a whole number greater than or equal to 0.', 'error');
      return;
    }

    try {
      await api.patch(`/medicines/${id}/stock`, { quantity });
      showFeedback('Stock quantity updated.', 'success');
      await refresh();
    } catch (error) {
      showFeedback(error.message, 'error');
    }
  });
}

async function load() {
  try {
    const [medicine, history] = await Promise.all([
      api.get(`/medicines/${id}`),
      api.get(`/medicines/${id}/movements`),
    ]);
    current = medicine;
    movements = history;
    render();
  } catch (error) {
    subtitle.textContent = 'Medicine not found';
    showFeedback(error.message, 'error');
  }
}

async function refresh() {
  const [medicine, history] = await Promise.all([
    api.get(`/medicines/${id}`),
    api.get(`/medicines/${id}/movements`),
  ]);
  current = medicine;
  movements = history;
  render();
}

load();
