// [SHARED] Fills the page header/footer so every module page shares one layout.
export function initLayout({ brand, subtitle = '', links = [], active = '' }) {
  const header = document.querySelector('[data-layout="header"]');
  if (header) {
    const nav = links
      .map(
        (link) =>
          `<a href="${link.href}"${link.label === active ? ' class="active"' : ''}>${link.label}</a>`
      )
      .join('');

    header.innerHTML = `
      <a class="app-brand" href="${links[0]?.href || '/'}">
        ${brand}${subtitle ? `<span>${subtitle}</span>` : ''}
      </a>
      <nav class="app-nav">${nav}</nav>`;
  }

  const footer = document.querySelector('[data-layout="footer"]');
  if (footer) {
    footer.textContent = `${brand}${subtitle ? ` - ${subtitle}` : ''} | simplified runnable slice`;
  }
}
