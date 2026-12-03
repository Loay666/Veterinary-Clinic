// [M4] Small DOM helpers shared by the medicine pages.
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[character];
  });
}

export function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

export function money(value) {
  return Number(value || 0).toFixed(2);
}
