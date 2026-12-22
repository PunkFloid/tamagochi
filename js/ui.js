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

let toastTimer = 0;
export function toast(text, ms = 3000) {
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

export function fx(pt, name, cls = '', vars = {}) {
  const e = el('div', 'fx ' + cls, icon(name));
  const p = local(pt);
  e.style.left = p.x + 'px';
  e.style.top = p.y + 'px';
  for (const [k, v] of Object.entries(vars)) e.style.setProperty(k, v);
  layer.appendChild(e);
  setTimeout(() => e.remove(), 1300);
}

export function starBurst(pt) {
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10;
    fx(pt, i % 2 ? 'star' : 'spark', 'star', { '--dx': Math.cos(a) * 140 + 'px', '--dy': Math.sin(a) * 110 + 'px' });
  }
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
