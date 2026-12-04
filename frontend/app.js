// Shared browser helpers: session, fetch, tabs, dialog, formatting.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const state = { user: null };

const isStaff = (user) => !!user && ['ADMIN', 'VETERINARIAN', 'STAFF'].includes(user.role);

const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character])
  );

const money = (value) => '$' + Number(value || 0).toFixed(2);

function fmtDate(value) {
  if (!value) return '—';
  const date = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function toDbDateTime(value) {
  const text = String(value || '').trim().replace('T', ' ');
  if (!text) return '';
  return text.length === 16 ? text + ':00' : text;
}

function toast(message, isError = false) {
  let element = $('#toast');
  if (!element) {
    element = document.createElement('div');
    element.id = 'toast';
    document.body.appendChild(element);
  }
  element.textContent = message;
  element.className = 'toast show' + (isError ? ' error' : '');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    element.className = 'toast';
  }, 3500);
}

async function api(url, options = {}) {
  const config = { credentials: 'same-origin', ...options };
  if (config.body && typeof config.body !== 'string') {
    config.headers = { 'Content-Type': 'application/json', ...(config.headers || {}) };
    config.body = JSON.stringify(config.body);
  }
  const response = await fetch(url, config);
  let data = {};
  try {
    data = await response.json();
  } catch (_) {
    // non-JSON response
  }
  if (!response.ok) {
    if (response.status === 401 && !$('#auth-page')) {
      location.href = '/';
      throw new Error('Please log in.');
    }
    throw new Error(data.error || 'Request failed.');
  }
  return data;
}

/* Reusable dialog containing a generated form. */
function openDialog(title, fields, onSubmit) {
  const dialog = $('#dialog');
  const form = $('#dialog-form');
  $('#dialog-title').textContent = title;

  form.innerHTML =
    fields
      .map((field) => {
        if (field.type === 'select') {
          const options = (field.options || [])
            .map(
              (option) =>
                `<option value="${esc(option.value)}" ${
                  String(option.value) === String(field.value) ? 'selected' : ''
                }>${esc(option.label)}</option>`
            )
            .join('');
          return `<label>${esc(field.label)}<select name="${esc(field.name)}" ${
            field.required ? 'required' : ''
          }>${options}</select></label>`;
        }
        return `<label>${esc(field.label)}<input name="${esc(field.name)}" type="${esc(
          field.type || 'text'
        )}" value="${esc(field.value ?? '')}" ${field.required ? 'required' : ''} ${
          field.step ? `step="${esc(field.step)}"` : ''
        } ${field.min !== undefined ? `min="${esc(field.min)}"` : ''} placeholder="${esc(
          field.placeholder || ''
        )}"></label>`;
      })
      .join('') +
    '<div class="actions"><button type="submit">Save</button><button type="button" class="secondary" id="dialog-cancel">Cancel</button></div>';

  $('#dialog-cancel').onclick = () => dialog.close();
  form.onsubmit = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    dialog.close();
    try {
      await onSubmit(data);
    } catch (error) {
      toast(error.message, true);
    }
  };
  dialog.showModal();
}

function showDetails(title, html) {
  const dialog = $('#dialog');
  const form = $('#dialog-form');
  $('#dialog-title').textContent = title;
  form.innerHTML =
    html +
    '<div class="actions"><button type="button" class="secondary" id="dialog-cancel">Close</button></div>';
  $('#dialog-cancel').onclick = () => dialog.close();
  form.onsubmit = (event) => event.preventDefault();
  dialog.showModal();
}

/* ---------- Login / register page ---------- */
function initAuthPage() {
  if (window.FeatureUI && window.FeatureUI.auth) window.FeatureUI.auth.init();
  api('/api/auth/me')
    .then((user) => {
      location.href = isStaff(user) ? '/admin.html' : '/user.html';
    })
    .catch(() => {});
}

/* ---------- Admin / user dashboard ---------- */
async function initDashboard() {
  try {
    state.user = await api('/api/auth/me');
  } catch (_) {
    return;
  }

  const adminPage = document.body.dataset.page === 'admin';
  if (isStaff(state.user) !== adminPage) {
    location.href = isStaff(state.user) ? '/admin.html' : '/user.html';
    return;
  }

  $('#user-name').textContent = state.user.full_name;
  $('#user-role').textContent = state.user.role;
  $('#logout').onclick = async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch (_) {
      // ignore
    }
    location.href = '/';
  };

  $$('[data-feature]').forEach((button) => {
    button.onclick = () => showFeature(button.dataset.feature);
  });

  const first = $('[data-feature]');
  if (first) showFeature(first.dataset.feature);
}

function showFeature(name) {
  $$('[data-feature]').forEach((button) =>
    button.classList.toggle('active', button.dataset.feature === name)
  );
  const panel = $('#panel');
  if (!panel) return;
  panel.innerHTML = '<p class="muted">Loading…</p>';

  const feature = window.FeatureUI && window.FeatureUI[name];
  if (feature && typeof feature.render === 'function') {
    Promise.resolve(feature.render(panel)).catch((error) => {
      panel.innerHTML = `<p class="error">${esc(error.message)}</p>`;
    });
  } else {
    panel.innerHTML = '<p class="muted">This feature is not available.</p>';
  }
}

window.$ = $;
window.$$ = $$;
window.api = api;
window.esc = esc;
window.money = money;
window.fmtDate = fmtDate;
window.toDbDateTime = toDbDateTime;
window.toast = toast;
window.openDialog = openDialog;
window.showDetails = showDetails;
window.isStaff = isStaff;
window.state = state;

document.addEventListener('DOMContentLoaded', () => {
  if ($('#auth-page')) initAuthPage();
  else if ($('#dashboard')) initDashboard();
});
