// Единая шапка для главной страницы и страниц кейсов.
window.createPortfolioHeader = function (page) {
  const header = document.createElement('header');
  header.className = 'header';

  const name = document.createElement('a');
  name.className = 'name text-display-small';
  name.href = page === 'home' ? '#top' : 'index.html';
  name.textContent = 'алена войнова';

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Разделы портфолио');
  [['обо мне', 'about'], ['кейсы', 'cases'], ['контакты', 'contacts']].forEach(([label, id]) => {
    const link = document.createElement('a');
    link.href = `${page === 'home' || id === 'contacts' ? '' : 'index.html'}#${id}`;
    link.textContent = label;
    nav.append(link);
  });

  header.append(name, nav);
  return header;
};

document.querySelectorAll('[data-shared-header]').forEach((placeholder) => {
  placeholder.replaceWith(window.createPortfolioHeader(placeholder.dataset.sharedHeader));
});
