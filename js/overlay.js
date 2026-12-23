// Obrazovka přes celou hru: nákup, brigáda, hry a výlety. Nahoře má návrat, nadpis a peníze.

import { icon } from './px.js';
import { portrait } from './animals.js';
import { data, game } from './state.js';
import { el, scene } from './ui.js';
import * as sound from './sound.js';
import { balance } from './rewards.js';

const root = el('div', 'math');
root.hidden = true;
document.body.appendChild(root);

let token = 0;       // zavřením nebo další obrazovkou se zruší naplánované kroky
let onLeave = null;  // úklid právě otevřené hry
let onClosed = () => {};
export const setOnClosed = (fn) => { onClosed = fn; };

export const isOpen = () => !root.hidden;

// Dohraná hra: odměna přijde po krátké pauze. Kdo mezitím klepne na Domů, o ni nepřijde.
let ending = null;
export function laterEnd(ms, fn) {
  ending = () => { ending = null; fn(); };
  later(ms, () => ending?.());
}

export function later(ms, fn) {
  const t = token;
  setTimeout(() => { if (t === token) fn(); }, ms);
}

function clear() {
  token++;
  onLeave?.();
  onLeave = null;
  ending = null;
  // Paměť velkých obrázků se uvolní hned. Safari ji jinak drží, dokud se samo nerozhodne uklidit.
  for (const cv of root.querySelectorAll('canvas')) cv.width = cv.height = 0;
  root.innerHTML = '';
}

export function close() {
  if (!isOpen()) return;
  ending?.();
  clear();
  root.hidden = true;
  document.body.classList.remove('covered');
  scene.pause(false);
  game.mode = 'idle';
  onClosed();
}

const meter = () => `${icon('coin')}<span>${balance()}&nbsp;Kč</span>`;
export const refreshMeter = () => { const m = root.querySelector('.math-stars'); if (m) m.innerHTML = meter(); };

// Otevře novou obrazovku a vrátí její obsah. step = "Krok 1 ze 2".
export function screen(title, { step = '', cls = '', leave = null, tabs = null } = {}) {
  clear();
  onLeave = leave;
  game.mode = 'busy';
  root.hidden = false;
  document.body.classList.add('covered'); // zastaví pohyb v pokojíčku pod hrou
  scene.pause(true); // pod hrou není pokojíček vidět, tak se nekreslí
  const head = el('header', 'math-head');
  const back = el('button', 'math-btn', '✕ Domů');
  back.addEventListener('click', () => { sound.click(); if (ending) ending(); else close(); });
  head.append(back, el('h2', '', `${title}${step ? `<small>${step}</small>` : ''}`), el('div', 'math-stars', meter()));
  const body = el('div', 'math-body ' + cls);
  root.append(head);
  if (tabs) root.append(tabs);
  root.append(body);
  return body;
}

// Obrázek zvířátka; react() ho na chvíli nechá zatvářit jinak.
export function petPicture() {
  const box = el('div', 'math-pet');
  const { species, gender, color, wear } = game.pet;
  let timer = 0;
  const show = (face) => box.replaceChildren(portrait(species, gender, color, face, wear));
  box.react = (face) => {
    show(face);
    clearTimeout(timer);
    if (face !== 'happy') timer = setTimeout(() => show('ok'), 1500);
  };
  show('ok');
  return box;
}

// Závěrečná obrazovka hry nebo výletu.
export function finish(title, text, { again, home: other, picture = null, note = '', glad = true } = {}) {
  const body = screen(title, { cls: 'end' });
  const who = petPicture();
  const row = el('div', 'choice');
  const home = el('button', 'math-btn', other?.label || 'Domů');
  home.addEventListener('click', () => { sound.click(); (other?.run || close)(); });
  row.append(home);
  if (again) {
    const more = el('button', 'math-btn primary', again.label);
    more.addEventListener('click', () => { sound.click(); again.run(); });
    row.append(more);
  }
  body.append(who);
  if (picture) body.append(el('div', 'end-pic', picture));
  body.append(el('p', 'math-say', text));
  if (note) body.append(el('p', 'end-note', note));
  body.append(row);
  if (!glad) return;
  who.react('happy');
  sound.star();
}

// Nedávné otázky, ať se neopakují.
export function remember(ids) {
  data.quiz.seen = [...data.quiz.seen, ...ids].slice(-200);
}
