// Pomůcky pro stránku: hlášky, efekty, přetahování a tlačítka na podržení.

import { icon } from './px.js';
import { createScene } from './scene.js';

export const $ = (id) => document.getElementById(id);
export const stage = $('stage');
export const layer = $('layer');
export const scene = createScene($('sceneHolder'));

export function el(tag, cls = '', html = '') {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.innerHTML = html;
  return e;
}

// Obrázek vymění jen při změně (vykreslení běží často).
export function setIcon(target, name) {
  if (target.dataset.icon === name && target.firstChild) return;
  target.dataset.icon = name;
  target.innerHTML = icon(name);
}

// Dva hlasy, které se nepletou: hra radí v tmavém pruhu dole (toast),
// zvířátko mluví v první osobě v bublině u své hlavy (say). Vidět je vždy jen jeden.
let toastTimer = 0;
let speechTimer = 0;
let follow = 0;

function hush() {
  clearTimeout(speechTimer);
  clearInterval(follow);
  $('speech').hidden = true;
  scene.speaking(false);
}

// Bublina sedí vpravo vedle hlavy a jde se zvířátkem, když se přesouvá do pelíšku.
// Přepisuje se, jen když se zvířátko pohnulo.
let placed = '';
function place() {
  const b = $('speech');
  const s = stage.getBoundingClientRect();
  const cat = scene.catRect();
  const key = [cat.right, cat.top, cat.height, s.left, s.top, s.width].join();
  if (key === placed) return;
  placed = key;
  const left = cat.right - s.left - 6;
  b.style.left = left + 'px';
  b.style.maxWidth = Math.max(180, Math.min(340, s.width - left - 10)) + 'px';
  b.style.top = Math.max(8, cat.top - s.top + cat.height * 0.3 - b.offsetHeight) + 'px';
}

export function say(name, text, ms = 3500) {
  clearTimeout(toastTimer);
  $('toast').hidden = true;
  hush();
  const b = $('speech');
  b.querySelector('b').textContent = name;
  b.querySelector('span').textContent = text;
  b.hidden = false;
  scene.speaking(true);
  placed = '';
  place();
  follow = setInterval(place, 60);
  speechTimer = setTimeout(hush, ms);
}

export function toast(text, ms = 3000) {
  hush();
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  t.style.animation = 'none';
  void t.offsetWidth;
  t.style.animation = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), ms);
}

export function local(pt) {
  const r = stage.getBoundingClientRect();
  return { x: pt.x - r.left, y: pt.y - r.top };
}

// over = okno přes celou obrazovku, když má být efekt vidět nad ním
export function fx(pt, name, cls = '', vars = {}, over = null) {
  const e = el('div', 'fx ' + cls, icon(name));
  const p = over ? pt : local(pt);
  e.style.left = p.x + 'px';
  e.style.top = p.y + 'px';
  for (const [k, v] of Object.entries(vars)) e.style.setProperty(k, v);
  (over || layer).appendChild(e);
  setTimeout(() => e.remove(), 1300);
}

export function starBurst(pt, over = null) {
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10;
    fx(pt, i % 2 ? 'star' : 'spark', 'star', { '--dx': Math.cos(a) * 140 + 'px', '--dy': Math.sin(a) * 110 + 'px' }, over);
  }
}

// Podržení prstu na iPadu otevírá lupu pro výběr textu. Tam, kde se prst drží nebo tahá, ji vypneme.
export function noLoupe(node) {
  node.addEventListener('touchstart', (e) => {
    if (!e.target.closest('button, input')) e.preventDefault();
  }, { passive: false });
}

export function inRect(x, y, r, pad = 0) {
  return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
}

// ---------- Předměty k přetahování ----------
export function makeItem(name, cls, pt) {
  const e = el('div', 'item appear ' + cls, icon(name));
  const p = local(pt);
  e.style.left = p.x + 'px';
  e.style.top = p.y + 'px';
  layer.appendChild(e);
  return e;
}

export function draggable(e, { onMove, onDrop }) {
  let id = null;
  e.addEventListener('pointerdown', (ev) => {
    id = ev.pointerId;
    e.setPointerCapture(id);
    e.classList.remove('back', 'appear');
    e.classList.add('dragging');
    ev.preventDefault();
  });
  e.addEventListener('pointermove', (ev) => {
    if (ev.pointerId !== id) return;
    const p = local({ x: ev.clientX, y: ev.clientY });
    e.style.left = p.x + 'px';
    e.style.top = p.y + 'px';
    onMove && onMove(ev.clientX, ev.clientY);
  });
  const end = (ev) => {
    if (ev.pointerId !== id) return;
    id = null;
    e.classList.remove('dragging');
    onDrop && onDrop(ev.clientX, ev.clientY);
  };
  e.addEventListener('pointerup', end);
  e.addEventListener('pointercancel', end);
}

export const clearItems = () => layer.querySelectorAll('.item').forEach((e) => e.remove());

// ---------- Tlačítka, která je potřeba podržet 3 vteřiny ----------
export function holdButton(button, done) {
  let timer = 0;
  button.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  const cancel = () => {
    clearTimeout(timer);
    button.classList.remove('holding');
  };
  button.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    cancel();
    button.classList.add('holding');
    timer = setTimeout(() => { cancel(); done(); }, 3000);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, cancel);
  // Dotykem se "pointerleave" při sjetí prstu neozve, hlídáme to sami.
  button.addEventListener('pointermove', (e) => {
    if (!inRect(e.clientX, e.clientY, button.getBoundingClientRect())) cancel();
  });
}
