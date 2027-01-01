const casesSection = document.querySelector('.cases');
const casesStage = document.querySelector('.cases-stage');
const cards = [...document.querySelectorAll('.case-card')];
const projectLinks = [...document.querySelectorAll('.case-index-list a')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let highestLayer = 10;

function bringForward(card) {
  card.style.zIndex = ++highestLayer;
}

function highlight(id) {
  projectLinks.forEach((link) => {
    link.classList.toggle('is-dimmed', Boolean(id) && link.dataset.case !== id);
  });
  cards.forEach((card) => {
    card.classList.toggle('is-dimmed', Boolean(id) && card.id !== id);
    card.classList.toggle('is-highlighted', card.id === id);
  });
}

// Карточки и список используют один активный проект. Движение мыши
// отменяет подсветку с клавиатуры, но не перемещает фокус.
const projectSelector = '.case-card, .case-index-list a';
let keyboardMode = false;
let activeProject = null;

function selectProject(target) {
  const item = target instanceof Element ? target.closest(projectSelector) : null;
  const id = item && casesStage.contains(item) ? item.dataset.case || item.id : null;
  if (activeProject === id) return;
  activeProject = id;
  highlight(id);
}

function resetProjects() {
  keyboardMode = false;
  selectProject(null);
}

function trackPointer(event) {
  keyboardMode = false;
  if (event.pointerType === 'touch') {
    selectProject(null);
    return;
  }
  const captured = event.target.hasPointerCapture?.(event.pointerId);
  selectProject(captured ? document.elementFromPoint(event.clientX, event.clientY) : event.target);
}

document.addEventListener('pointerdown', trackPointer, true);
casesStage.addEventListener('pointermove', trackPointer);
casesStage.addEventListener('pointerover', trackPointer);
casesStage.addEventListener('pointerout', (event) => {
  if (event.pointerType !== 'touch' && !keyboardMode) selectProject(event.relatedTarget);
});
casesStage.addEventListener('pointerleave', resetProjects);
document.addEventListener('pointercancel', resetProjects, true);
window.addEventListener('blur', resetProjects);
window.addEventListener('pagehide', resetProjects);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) resetProjects();
});

document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  keyboardMode = true;
  if (event.target.matches?.(':focus-visible')) selectProject(event.target);
}, true);
casesStage.addEventListener('focusin', (event) => {
  if (keyboardMode && event.target.matches(':focus-visible')) selectProject(event.target);
});
casesStage.addEventListener('focusout', () => {
  if (keyboardMode) selectProject(null);
});

cards.forEach((card) => {
  let drag = null;
  let suppressClick = false;
  let x = 0;
  let y = 0;

  function position() {
    // Оставляем карточку в пределах доски, даже после поворота экрана.
    x = Math.max(-card.offsetLeft, Math.min(casesStage.clientWidth - card.offsetLeft - card.offsetWidth, x));
    y = Math.max(-card.offsetTop, Math.min(casesStage.clientHeight - card.offsetTop - card.offsetHeight, y));
    card.style.setProperty('--drag-x', `${x}px`);
    card.style.setProperty('--drag-y', `${y}px`);
  }

  card.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !casesSection.classList.contains('cases-visible')) return;
    if (!event.isPrimary) return;
    suppressClick = false;
    if (event.pointerType === 'mouse') event.preventDefault();
    const scale = casesStage.getBoundingClientRect().width / casesStage.offsetWidth || 1;
    if (casesSection.classList.contains('cases-awaiting') && !card.classList.contains('arrival-interrupted')) {
      const transform = new DOMMatrixReadOnly(getComputedStyle(card).transform);
      x = transform.m41;
      y = transform.m42;
      position();
    }
    drag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x, y, scale, moved: false };
    card.classList.add('arrival-interrupted');
    card.setPointerCapture(event.pointerId);
  });

  card.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6 && !drag.moved) return;
    if (!drag.moved && event.pointerType === 'touch' &&
        Math.abs(event.clientY - drag.startY) > Math.abs(event.clientX - drag.startX)) {
      suppressClick = true;
      return;
    }
    if (!drag.moved) {
      bringForward(card);
      card.classList.add('is-dragging');
      drag.moved = true;
    }
    x = drag.x + (event.clientX - drag.startX) / drag.scale;
    y = drag.y + (event.clientY - drag.startY) / drag.scale;
    position();
  });

  function endDrag(event) {
    if (!drag || (event.pointerId != null && event.pointerId !== drag.pointerId)) return;
    suppressClick ||= drag.moved || event.type !== 'pointerup' ||
      Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) >= 6;
    const pointerId = drag.pointerId;
    drag = null;
    card.classList.remove('is-dragging');
    if (event.type === 'pointerup' && event.pointerType !== 'touch') {
      selectProject(document.elementFromPoint(event.clientX, event.clientY));
    } else {
      resetProjects();
    }
    if (card.hasPointerCapture(pointerId)) card.releasePointerCapture(pointerId);
  }

  window.addEventListener('blur', endDrag);
  window.addEventListener('pagehide', endDrag);
  card.addEventListener('pointerup', endDrag);
  card.addEventListener('pointercancel', endDrag);
  card.addEventListener('lostpointercapture', endDrag);
  card.addEventListener('dragstart', (event) => event.preventDefault());
  card.addEventListener('click', (event) => {
    if (suppressClick && event.detail) event.preventDefault();
    suppressClick = false;
  });
  const bounds = new ResizeObserver(() => {
    if (!drag && (x || y)) position();
  });
  bounds.observe(casesStage);
  card.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
      event.preventDefault();
      card.click();
      return;
    }
    const movements = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
    if (!movements[event.key]) return;
    event.preventDefault();
    bringForward(card);
    card.classList.add('arrival-interrupted');
    x += movements[event.key][0];
    y += movements[event.key][1];
    position();
  });
});

function showCards() {
  casesSection.classList.add('cases-visible');
  window.setTimeout(() => casesSection.classList.remove('cases-awaiting'), 1700);
}

// Use the resting positions, unaffected by the cards' entrance transforms.
function checkCardArrival() {
  const firstTop = casesStage.getBoundingClientRect().top + Math.min(...cards.map(card => card.offsetTop));
  if (!reducedMotion.matches && firstTop > window.innerHeight * .7) return;
  window.removeEventListener('scroll', checkCardArrival);
  window.removeEventListener('resize', checkCardArrival);
  reducedMotion.removeEventListener('change', checkCardArrival);
  showCards();
}

if (!reducedMotion.matches) {
  casesSection.classList.add('cases-awaiting');
  window.addEventListener('scroll', checkCardArrival, { passive: true });
  window.addEventListener('resize', checkCardArrival);
  reducedMotion.addEventListener('change', checkCardArrival);
  checkCardArrival();
} else {
  showCards();
}
