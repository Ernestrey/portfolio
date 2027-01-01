const hero = document.querySelector('.hero');
const art = document.querySelector('.hero-art');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

// Без деления CSS-длин между собой, в том числе в старых WebKit.
function sizeHero() {
  const width = hero.clientWidth;
  const scale = width <= 700 ? Math.min(.6554, width / 595) : Math.max(.6, width / 1440);
  art.style.setProperty('--hero-scale', String(scale));
}
sizeHero();
new ResizeObserver(sizeHero).observe(hero);

// Каждый слой немного по-своему догоняет курсор.
const layers = {
  laptop: { x: 0, y: 0, vx: 0, vy: 0, stiffness: 32, damping: 9, moveX: 14, moveY: 9, tiltX: 9, tiltY: 12, rotation: 0 },
  coffee: { x: 0, y: 0, vx: 0, vy: 0, stiffness: 48, damping: 13, moveX: 9, moveY: 6, tiltX: 9, tiltY: 12, rotation: 0 },
  portrait: { x: 0, y: 0, vx: 0, vy: 0, stiffness: 70, damping: 16, moveX: 0, moveY: 0, tiltX: 9, tiltY: 12, rotation: 0 },
};
const target = { x: 0, y: 0 };
let frame = null;
let lastTime = null;

function drawLayer(name, layer) {
  const values = {
    [`--${name}-move-x`]: `${(layer.x * layer.moveX).toFixed(2)}px`,
    [`--${name}-move-y`]: `${(layer.y * layer.moveY).toFixed(2)}px`,
    [`--${name}-tilt-x`]: `${(-layer.y * (layer.tiltX ?? layer.tilt)).toFixed(2)}deg`,
    [`--${name}-tilt-y`]: `${(layer.x * (layer.tiltY ?? layer.tilt)).toFixed(2)}deg`,
    [`--${name}-rotation`]: `${(layer.x * layer.rotation).toFixed(2)}deg`,
  };
  for (const [property, value] of Object.entries(values)) art.style.setProperty(property, value);
}

function animate(time) {
  const dt = lastTime === null ? 1 / 60 : Math.min((time - lastTime) / 1000, 0.032);
  lastTime = time;
  let moving = false;

  for (const [name, layer] of Object.entries(layers)) {
    layer.vx += ((target.x - layer.x) * layer.stiffness - layer.vx * layer.damping) * dt;
    layer.vy += ((target.y - layer.y) * layer.stiffness - layer.vy * layer.damping) * dt;
    layer.x += layer.vx * dt;
    layer.y += layer.vy * dt;
    if (Math.abs(target.x - layer.x) + Math.abs(target.y - layer.y) + Math.abs(layer.vx) + Math.abs(layer.vy) > 0.002) moving = true;
    drawLayer(name, layer);
  }

  if (moving) {
    frame = requestAnimationFrame(animate);
  } else {
    frame = null;
    lastTime = null;
  }
}

function startAnimation() {
  if (frame === null) frame = requestAnimationFrame(animate);
}

function resetHero() {
  target.x = 0;
  target.y = 0;
  if (motionPreference.matches) {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    lastTime = null;
    for (const [name, layer] of Object.entries(layers)) {
      layer.x = layer.y = layer.vx = layer.vy = 0;
      drawLayer(name, layer);
    }
  } else {
    startAnimation();
  }
}

hero.addEventListener('pointermove', (event) => {
  if (motionPreference.matches || event.pointerType === 'touch') return;
  const bounds = hero.getBoundingClientRect();
  target.x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
  target.y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
  startAnimation();
});
hero.addEventListener('pointerleave', resetHero);
hero.addEventListener('pointercancel', resetHero);
window.addEventListener('blur', resetHero);
motionPreference.addEventListener('change', resetHero);
