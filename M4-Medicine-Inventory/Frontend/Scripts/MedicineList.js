// [M4] Medicine list page: search, pagination, delete.
import { api } from '/SHARED/Frontend/Api/client.js';
import { initMedicineLayout } from './layout.js';
import { renderMedicineTable } from '../Components/MedicineTable.js';
import { escapeHtml } from './dom.js';

const PAGE_SIZE = 10;
const BASE = '/modules/M4/Pages';

const app = document.getElementById('app');
initMedicineLayout('Medicines');

app.innerHTML = `
  <section class="medicine-page">
    <div>
      <h1 class="page-title">Medicines</h1>
      <p class="page-subtitle">Search, add, edit, delete and manage stock.</p>
    </div>

    <div class="toolbar">
      <form class="search-form" id="search-form">
        <input id="search-input" placeholder="Search by name or category" />
        <button class="btn" type="submit">Search</button>
        <button class="btn" type="button" id="clear-button" hidden>Clear</button>
      </form>
      <a class="btn btn-primary" href="${BASE}/AddEditMedicine.html">Add medicine</a>
    </div>

    <div id="feedback"></div>
    <div id="list"></div>
    <div class="pagination" id="pager"></div>
  </section>`;

const listEl = document.getElementById('list');
const pagerEl = document.getElementById('pager');
const feedbackEl = document.getElementById('feedback');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const clearButton = document.getElementById('clear-button');

let page = 1;
let search = '';

function showFeedback(message, type) {
  feedbackEl.innerHTML = message
    ? `<p class="alert alert-${type}">${escapeHtml(message)}</p>`
    : '';
}

function renderPager(pagination) {
  pagerEl.innerHTML = '';

  const previous = document.createElement('button');
  previous.className = 'btn';
  previous.type = 'button';
  previous.textContent = 'Previous';
  previous.disabled = pagination.page <= 1;
  previous.addEventListener('click', () => {
    page = pagination.page - 1;
    load();
  });

  const info = document.createElement('span');
  info.textContent = `Page ${pagination.page} of ${pagination.totalPages || 1} (${pagination.total} total)`;

  const next = document.createElement('button');
  next.className = 'btn';
  next.type = 'button';
  next.textContent = 'Next';
  next.disabled = pagination.page >= pagination.totalPages;
  next.addEventListener('click', () => {
    page = pagination.page + 1;
    load();
  });

  pagerEl.append(previous, info, next);
}

async function deleteMedicine(id) {
  if (!window.confirm('Delete this medicine?')) {
    return;
  }

  try {
    await api.delete(`/medicines/${id}`);
    showFeedback('Medicine deleted.', 'success');
    load();
  } catch (error) {
    showFeedback(error.message, 'error');
  }
}

async function load() {
  showFeedback('', 'success');
  listEl.innerHTML = '<p class="page-empty">Loading...</p>';
  pagerEl.innerHTML = '';

  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (search) {
    query.set('search', search);
  }

  try {
    const data = await api.get(`/medicines?${query.toString()}`);
    renderMedicineTable(listEl, data.items, { onDelete: deleteMedicine });
    renderPager(data.pagination);
  } catch (error) {
    listEl.innerHTML = '';
    showFeedback(error.message, 'error');
  }
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  page = 1;
  search = searchInput.value.trim();
  clearButton.hidden = !search;
  load();
});

clearButton.addEventListener('click', () => {
  page = 1;
  search = '';
  searchInput.value = '';
  clearButton.hidden = true;
  load();
});

load();
