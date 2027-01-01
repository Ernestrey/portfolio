const backToTop = document.querySelector('.back-to-top');

// Внутренние переходы между страницами; якоря на текущей странице остаются обычными.
window.navigateWithTransition = (url) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.location.assign(url);
    return;
  }
  document.body.classList.add('page-leaving');
  window.setTimeout(() => window.location.assign(url), 220);
};
window.addEventListener('pageshow', () => document.body.classList.remove('page-leaving'));

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
  if (link.getAttribute('href') === '#top') {
    event.preventDefault();
    window.scrollTo({ top: 0 });
    return;
  }
  const destination = new URL(link.href, location.href);
  const current = new URL(location.href);
  if (destination.protocol !== current.protocol || destination.host !== current.host || (destination.pathname === current.pathname && destination.search === current.search)) return;
  event.preventDefault();
  window.navigateWithTransition(destination.href);
});

function updateBackToTop() {
  if (!backToTop) return;
  // Нижняя кнопка не перекрывает ссылки или меню футера.
  const remaining = document.documentElement.scrollHeight - window.scrollY - innerHeight;
  // На узком экране поле почты доходит до кнопки. Оставляем кнопку над контактами.
  const clearance = innerWidth <= 360 ? 222 : 68;
  backToTop.style.setProperty('--footer-clearance', Math.max(0, clearance - remaining) + 'px');
  // При прокрутке узкого экрана не перекрываем стрелку следующего проекта.
  const next = innerWidth <= 700 && document.querySelector('.project-switch [rel=next]');
  const link = next && next.getBoundingClientRect();
  const button = link && backToTop.getBoundingClientRect();
  const overlaps = link && link.right > button.left && link.bottom > button.top && link.top < button.bottom;
  const visible = window.scrollY > 20 && !overlaps;
  backToTop.classList.toggle('is-visible', visible);
  backToTop.tabIndex = visible ? 0 : -1;
}

window.addEventListener('scroll', updateBackToTop, { passive: true });
window.addEventListener('resize', updateBackToTop);
backToTop?.addEventListener('click', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
});
updateBackToTop();

// Показываем текстовый курсор только во время выделения мышью.
let pointerIsDown = false;
document.addEventListener('pointerdown', (event) => {
  pointerIsDown = event.pointerType === 'mouse' && event.button === 0 &&
    !event.target.closest('a, button, .case-card');
});
document.addEventListener('selectionchange', () => {
  if (pointerIsDown && !window.getSelection().isCollapsed) {
    document.body.classList.add('is-selecting-text');
  }
});
function endTextSelection() {
  pointerIsDown = false;
  document.body.classList.remove('is-selecting-text');
}
document.addEventListener('pointerup', endTextSelection);
document.addEventListener('pointercancel', endTextSelection);
window.addEventListener('blur', endTextSelection);

// Шапка кейса создается отложенным скриптом после блока контактов.
function setupMenus() {
  const mobile = matchMedia('(max-width: 700px)');
  const menus = [];

  function setOpen(menu, open) {
    const {toggle, nav, identity} = menu;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню');
    nav.inert = mobile.matches && !open;
    identity.inert = open;
  }
  function closeMenus(except) {
    for (const menu of menus) if (menu !== except) setOpen(menu, false);
  }
  for (const nav of document.querySelectorAll('.header nav, .footer nav')) {
    const identity = nav.previousElementSibling;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'menu-toggle';
    nav.id = 'portfolio-nav-' + menus.length;
    toggle.setAttribute('aria-controls', nav.id);
    toggle.innerHTML = '<span></span><span></span><span></span>';
    const menu = {toggle, nav, identity};
    toggle.addEventListener('click', () => {
      closeMenus(menu);
      setOpen(menu, toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.before(toggle);
    menus.push(menu);
    setOpen(menu, false);
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('.menu-toggle')) closeMenus();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const active = menus.find(m => m.toggle.getAttribute('aria-expanded') === 'true');
    if (!active) return;
    closeMenus();
    active.toggle.focus({preventScroll:true});
  });
  document.addEventListener('focusin', event => {
    closeMenus(menus.find(m => m.nav.parentElement.contains(event.target)));
  });
  mobile.addEventListener('change', () => closeMenus());
  window.addEventListener('pageshow', () => closeMenus());
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupMenus, { once: true });
} else setupMenus();

// Первый визит в этой вкладке. Ожидаем только шрифты и первый экран.
function showPortfolioLoader() {
  if (location.hash || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
  const cover = document.querySelector('.intro, .project-cover, .lost');
  if (!cover) return;
  const visible = el => {
    const r = el.getBoundingClientRect();
    return el.getClientRects().length && r.bottom >= 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };
  const pictures = [...document.images].filter(img => img.loading !== 'lazy' && visible(img));
  const backgrounds = new Set();
  for (const el of document.querySelectorAll('.intro, .project-star, .project-intro, .project-card, .cover-surface, .about')) {
    if (!visible(el)) continue;
    for (const match of getComputedStyle(el).backgroundImage.matchAll(/url\("([^"]+)"\)/g)) backgrounds.add(match[1]);
  }
  for (const url of backgrounds) {
    const image = new Image();
    image.src = url;
    pictures.push(image);
  }
  const fonts = document.fonts;
  if (pictures.every(img => img.complete) && fonts?.status !== 'loading') return;

  const panel = document.createElement('div');
  panel.className = 'portfolio-loading';
  panel.setAttribute('role', 'progressbar');
  panel.setAttribute('aria-label', 'Загрузка');
  panel.innerHTML = '<div aria-hidden="true"><i></i><i></i><i></i></div><span>еще пара штрихов…</span><span>0%</span>';
  const tasks = pictures.map(img => img.decode());
  if (fonts) tasks.push(fonts.load('400 74px Whimsy'), fonts.load('350 22px "Roboto Condensed"'));
  let settled = 0;
  // Suppress brief flashes on cache hits. Only showing the panel is deferred.
  const reveal = setTimeout(() => {
    if (pictures.some(img => !img.complete) || fonts?.status === 'loading') document.body.append(panel);
  }, 120);
  const limit = setTimeout(finish, 8000);
  function finish() {
    clearTimeout(reveal);
    clearTimeout(limit);
    panel.remove();
    for (const type of events) window.removeEventListener(type, dismiss, true);
  }
  function dismiss(event) {
    if (panel.isConnected) {
      // Keep the overlay as the mouse target until the click has fired.
      if (event.type === 'pointerdown') return;
      const activation = event.type === 'keydown' && ['Enter', ' '].includes(event.key);
      if (event.type === 'click' || event.type === 'touchstart' || activation) {
        if (event.cancelable) event.preventDefault();
        event.stopImmediatePropagation();
      }
    }
    finish();
  }
  const events = ['pagehide','keydown','pointerdown','click','wheel','touchstart'];
  for (const type of events) window.addEventListener(type, dismiss, {capture:true, passive:type === 'wheel'});
  function update() {
    const progress = Math.floor(++settled * 100 / tasks.length);
    panel.style.setProperty('--progress', progress);
    panel.lastElementChild.textContent = progress + '%';
    panel.setAttribute('aria-valuenow', progress);
    if (settled === tasks.length) finish();
  }
  tasks.forEach(task => task.then(update, update));
}
if (document.body.hidden) {
  document.addEventListener('portfolio-ready', showPortfolioLoader, {once:true});
} else showPortfolioLoader();


// Один активный элемент. Делегирование учитывает пересборку галерей при смене ширины.
function setupPeerHighlight() {
  const selector = '.project-switch > a, .header nav > a, .footer nav > a, .contact-links > a, .viewer > button, .project-gallery > .gallery-item';
  let active = null;
  let keyboard = false;

  function select(target) {
    const next = target instanceof Element ? target.closest(selector) : null;
    if (next === active) return;
    active?.classList.remove('peer-active');
    active = next;
    active?.classList.add('peer-active');
  }
  function reset() {
    keyboard = false;
    select(null);
  }
  function pointer(event) {
    keyboard = false;
    select(event.pointerType === 'touch' ? null : event.target);
  }
  document.addEventListener('pointerdown', pointer, true);
  document.addEventListener('pointermove', pointer, true);
  document.addEventListener('pointerover', event => {
    if (!keyboard) pointer(event);
  });
  document.addEventListener('pointerout', event => {
    if (!keyboard && event.pointerType !== 'touch') select(event.relatedTarget);
  });
  document.addEventListener('pointercancel', reset, true);
  document.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    keyboard = true;
    select(event.target.matches?.(':focus-visible') ? event.target : null);
  }, true);
  document.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) {
      keyboard = true;
      select(event.target);
    } else if (event.target !== active) select(null);
  });
  document.addEventListener('focusout', () => {
    if (keyboard) select(null);
  });
  window.addEventListener('blur', reset);
  window.addEventListener('pagehide', reset);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
  });
  window.matchMedia('(max-width: 700px)').addEventListener('change', () => {
    if (!active?.getClientRects().length) reset();
  });
}
setupPeerHighlight();
