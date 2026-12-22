// Hlavní soubor hry: propojuje kočičku, tlačítka, úkoly a ukládání.

import * as storage from './storage.js';
import * as Pet from './pet.js';
import * as sound from './sound.js';
import * as limit from './limit.js';
import { createScene, decorationText } from './scene.js';
import { XMAS_TEXTS, xmasSeason } from './xmas.js';
import { holiday, GREETINGS } from './seasons.js';
import { ITEMS, SLOTS, STEP, FREE, price, forSale } from './clothes.js';
import { FUR, portrait } from './animals.js';
import { words } from './kinds.js';
import { createMath } from './math.js';
import { TASKS, currentTask, WAIT_TASKS, currentWait, readyAt, whenText } from './tasks.js';
import { icon } from './px.js';

// ---------- Stav ----------
const data = storage.load();
let pet = data.pets.find((p) => p.id === data.activePetId) || null;
let mode = 'idle'; // idle | feeding | playing | washing | falling-asleep | math
let tempFace = null;
let tempFaceTimer = 0;

// ---------- Prvky stránky ----------
document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const layer = $('layer');
const scene = createScene($('sceneHolder'));
const actionButtons = [...document.querySelectorAll('.act')];
const btn = (name) => actionButtons.find((b) => b.dataset.action === name);

sound.setEnabled(data.settings.sound);

// Čeština: tvary slov podle zvířátka (kočička, kocourek, fenka, pejsek).
const w = () => words(pet);

function needText(need) {
  const x = w();
  return {
    food: `${x.name} má hlad.`,
    energy: `${x.name} je ${x.g('unavená', 'unavený')}.`,
    clean: `${x.name} by se ${x.g('ráda', 'rád')} umyl${x.g('a', '')}.`,
    fun: `${x.name} se nudí.`,
    love: `${x.name} se chce mazlit.`,
  }[need];
}

// ---------- Pomocníci ----------
let resetting = false; // po smazání už se nesmí nic uložit zpátky
function save() {
  if (resetting) return;
  if (pet) pet.lastUpdate = pet.lastUpdate || Date.now();
  storage.save(data);
}

let toastTimer = 0;
function toast(text, ms = 3000) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  t.style.animation = 'none';
  void t.offsetWidth;
  t.style.animation = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), ms);
}

function local(pt) {
  const r = stage.getBoundingClientRect();
  return { x: pt.x - r.left, y: pt.y - r.top };
}

function fx(pt, emoji, cls = '', vars = {}) {
  const el = document.createElement('div');
  el.className = 'fx ' + cls;
  el.innerHTML = icon(emoji);
  const p = local(pt);
  el.style.left = p.x + 'px';
  el.style.top = p.y + 'px';
  for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

function starBurst(pt) {
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10;
    fx(pt, i % 2 ? 'star' : 'spark', 'star', { '--dx': Math.cos(a) * 140 + 'px', '--dy': Math.sin(a) * 110 + 'px' });
  }
}

function showFace(face, ms) {
  tempFace = face;
  clearTimeout(tempFaceTimer);
  tempFaceTimer = setTimeout(() => { tempFace = null; render(); }, ms);
  render();
}

function inRect(x, y, r, pad = 0) {
  return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
}

// ---------- Ukazatele nahoře ----------
const statEls = {};
for (const s of Pet.STATS) {
  const el = document.createElement('button');
  el.className = 'stat';
  el.innerHTML = `<span class="head">${icon(s.icon)}<span>${s.label}</span></span><span class="bar"><span class="fill"></span></span>`;
  el.addEventListener('click', () => explain(s.key));
  $('stats').appendChild(el);
  statEls[s.key] = el;
}

// Klepnutí na ukazatel vysvětlí, co znamená, a rozsvítí tlačítko, které pomůže.
function explain(key) {
  if (!pet) return;
  const x = w();
  const [text, action] = {
    food: [`Jídlo: kolik má ${x.name} v bříšku. Pomůže tlačítko Krmit.`, 'feed'],
    energy: [`Spánek: jak je ${x.name} ${x.g('vyspaná', 'vyspaný')}. Pomůže tlačítko Spát.`, 'sleep'],
    clean: [`Čistota: jak je ${x.name} ${x.g('čistá', 'čistý')}. Pomůže tlačítko Umýt.`, 'wash'],
    fun: [`Hraní: jak moc se ${x.name} baví. Pomůže tlačítko Hrát.`, 'play'],
    love: [`Mazlení: kolik lásky ${x.name} dostává. Pomůže tlačítko Hladit.`, 'pet'],
  }[key];
  sound.click();
  emit('stat-tap');
  toast(`${text} Plný proužek je nejlepší!`, 6000);
  resetIdle();
  if (!pet.asleep || action === 'sleep') glow(action);
}

// ---------- Vykreslení stavu ----------
// Obrázek vymění jen při změně (render běží často).
function setIcon(el, name) {
  if (el.dataset.icon === name) return;
  el.dataset.icon = name;
  el.innerHTML = icon(name);
}

function render() {
  if (!pet) return;
  const m = Pet.mood(pet);
  const need = Pet.biggestNeed(pet);

  for (const s of Pet.STATS) {
    const v = pet.stats[s.key];
    const el = statEls[s.key];
    el.querySelector('.fill').style.width = v + '%';
    el.classList.toggle('low', v < 25);
    el.classList.toggle('mid', v >= 25 && v < 50);
  }

  let face = pet.asleep ? 'sleep' : m;
  if (tempFace) face = tempFace;
  scene.setFace(face);
  if (pet.asleep) data.lightOff = true; // spí se jen potmě
  scene.setFlags({ sad: m === 'sad' && !pet.asleep, sleeping: pet.asleep, dark: !!data.lightOff });
  const picture = { food: w().foodIcon, fun: w().toyIcon }[need] || Pet.NEED_PICTURE[need];
  scene.setBubble(!pet.asleep && mode === 'idle' && need ? picture : null);
  scene.setDirt((50 - pet.stats.clean) / 35);

  $('petName').textContent = pet.name;
  $('starsCount').textContent = balance();
  setIcon($('soundBtn'), data.settings.sound ? 'soundOn' : 'soundOff');

  const sleepBtn = btn('sleep');
  setIcon(sleepBtn.querySelector('.ico'), pet.asleep ? 'sun' : 'moon');
  sleepBtn.querySelector('.lbl').textContent = pet.asleep ? 'Vzbudit' : 'Spát';
  for (const b of actionButtons) {
    b.classList.toggle('disabled', pet.asleep && b.dataset.action !== 'sleep');
  }
}

// ---------- Hvězdičky ----------
// Každý splněný úkol i každý příklad napoprvé je jeden dílek. Dva dílky jsou hvězdička.
const STAR_SIZE = 2;
const starCount = () => Math.floor(data.points / STAR_SIZE);
const addPoint = () => { data.points++; };
// Hvězdičky, které ještě nejsou utracené za oblečení.
const balance = () => starCount() - (data.wardrobe?.spent || 0);
const pips = () => `<span class="pips">${Array.from({ length: STAR_SIZE }, (_, k) => `<i class="${k < data.points % STAR_SIZE ? 'on' : ''}"></i>`).join('')}</span>`;

// ---------- Vánoce ----------
// Ozdoby se počítají od dílků získaných od chvíle, kdy letošní Vánoce začaly.
// Vrátí počet ozdob, nebo null mimo vánoční čas.
function xmasCount() {
  const year = xmasSeason();
  if (year === null) return null;
  if (data.xmas?.year !== year) {
    data.xmas = { year, base: data.points };
    save();
  }
  return Math.min(XMAS_TEXTS.length, data.points - data.xmas.base);
}

// ---------- Šatník ----------
// Skříň je odměna: objeví se po několika dílcích. Oblečení se v ní kupuje za hvězdičky.
// Vrátí zprávu o novince, nebo ''.
function syncWardrobe() {
  if (!data.wardrobe) {
    data.wardrobe = { base: data.points, owned: [] };
    save();
  }
  const { base, owned } = data.wardrobe;
  const want = data.points - base >= STEP ? [...FREE] : [];
  if ((xmasCount() ?? 0) >= 2) want.push('santa');
  const fresh = want.filter((id) => !owned.includes(id));
  if (!fresh.length) return '';
  owned.push(...fresh);
  if (fresh.includes('santa')) pet.wear = { ...pet.wear, head: 'santa' };
  save();
  scene.setPet(pet);
  const newCloset = fresh.includes('collar');
  scene.showCloset(hasCloset(), newCloset);
  return newCloset ? 'V pokojíčku je nová skříň! Za hvězdičky si v ní můžeš koupit oblečení.' : '';
}
const hasCloset = () => !!data.wardrobe?.owned.includes('collar');

const starWord = (n) => (n === 1 ? 'hvězdička' : n >= 2 && n <= 4 ? 'hvězdičky' : 'hvězdiček');
let asking = null; // oblečení, u kterého čekáme na druhé klepnutí "koupit"

function openWardrobe(message = '') {
  const owned = new Set(data.wardrobe.owned);
  const bow = starCount() >= 3;
  if (bow) owned.add('neckbow');
  const shop = forSale(pet.gender);
  const look = (wear) => portrait(pet.species, pet.gender, pet.color, 'happy', wear, bow);
  $('wardrobeLook').replaceChildren(look(pet.wear));
  $('wardrobeStars').innerHTML = `Máš ${icon('star')} ${balance()}`;
  $('wardrobeNext').textContent = message;
  const redraw = (msg) => {
    const card = $('wardrobePanel').querySelector('.card');
    const top = card.scrollTop;
    openWardrobe(msg);
    card.scrollTop = top;
  };
  const list = $('wardrobeList');
  list.replaceChildren();
  for (const [slot, title] of SLOTS) {
    const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].slot === slot && (owned.has(id) || shop.includes(id)));
    ids.sort((x, y) => owned.has(y) - owned.has(x) || price(x) - price(y));
    const head = document.createElement('h3');
    head.textContent = title;
    const row = document.createElement('div');
    row.className = 'choice';
    const fallback = slot === 'head' ? (pet.gender === 'm' ? 'cap' : 'bow') : null;
    for (const id of ['none', ...ids]) {
      const mine = id === 'none' || owned.has(id);
      const b = document.createElement('button');
      b.className = 'wear' + ((pet.wear?.[slot] || fallback) === id ? ' selected' : '') + (mine ? '' : ' shop') + (asking === id ? ' asking' : '');
      b.innerHTML = `<span class="pic"></span><span>${id === 'none' ? 'nic' : ITEMS[id].name}</span>` +
        (mine ? '' : `<span class="cost">${asking === id ? 'Koupit? ' : ''}${icon('star')} ${price(id)}</span>`);
      b.querySelector('.pic').append(look({ ...pet.wear, [slot]: id }));
      b.addEventListener('click', () => {
        if (!mine) {
          const missing = price(id) - balance();
          if (missing > 0) {
            asking = null;
            sound.click();
            redraw(`Ještě ti chybí ${missing} ${starWord(missing)}.`);
            return;
          }
          if (asking !== id) { // první klepnutí se jen zeptá
            asking = id;
            sound.click();
            redraw('Klepni ještě jednou a koupíš si to.');
            return;
          }
          data.wardrobe.spent = (data.wardrobe.spent || 0) + price(id);
          data.wardrobe.owned.push(id);
          sound.star();
        } else sound.click();
        asking = null;
        pet.wear = { ...pet.wear, [slot]: id };
        save();
        scene.setPet(pet);
        render();
        redraw(mine ? '' : `Koupeno: ${ITEMS[id].name}!`);
      });
      row.append(b);
    }
    list.append(head, row);
  }
  $('wardrobePanel').hidden = false;
}

// ---------- Úkoly ----------
let taskCardTimer = 0;

// Čekací úkoly se objeví, jakmile dítě zvládne první krmení. Zapamatuje se, kdy se objevil.
function waitState() {
  const task = data.tasks.done.includes('feed') ? currentWait(data.tasks.done) : null;
  if (!task) return null;
  if (data.tasks.wait?.id !== task.id) {
    data.tasks.wait = { id: task.id, since: Date.now() };
    save();
  }
  const at = readyAt(task, data.tasks.wait.since);
  return { task, at, ready: Date.now() >= at };
}

// Úkol, který je právě vidět nahoře: připravený čekací má přednost.
function shownTask() {
  const wait = waitState();
  if (wait?.ready) return wait.task;
  return currentTask(data.tasks.done);
}

let cardKey = '';
function renderTaskCard() {
  const card = $('taskCard');
  const wait = waitState();
  const t = shownTask();
  card.classList.remove('done');
  cardKey = `${t?.id}|${wait?.task.id}|${wait?.ready}`;
  if (!t && !wait) { card.hidden = true; return; }
  card.hidden = false;
  if (!t) {
    card.innerHTML = `<span class="badge">${icon('clock')}</span><span>${wait.task.text(w())}${progressText(wait.task)}<small>Půjde splnit ${whenText(wait.at)}.</small></span>`;
    return;
  }
  const isWait = wait && t === wait.task;
  card.innerHTML = `<span class="badge">${icon(isWait ? 'clock' : t.icon)}</span><span>${t.text(w())}${progressText(t)}${isWait ? '<small>Čekací úkol: už ho můžeš splnit!</small>' : ''}</span>`;
  if (t.id === 'install' && isStandalone()) setTimeout(() => emit('standalone'), 1200);
}

// Hlídá, jestli se mezitím nezměnilo, co má být na kartě (třeba dozrál čekací úkol).
function watchTasks() {
  if (taskCardTimer) return;
  const wait = waitState();
  const t = shownTask();
  const key = `${t?.id}|${wait?.task.id}|${wait?.ready}`;
  if (key === cardKey) return;
  const ripe = wait?.ready && cardKey.endsWith(`${wait.task.id}|false`);
  renderTaskCard();
  if (ripe) {
    sound.star();
    toast('Čekací úkol je připravený!', 4000);
  }
}

// Počet u úkolů, které se musí povést několikrát: " (1 z 3)".
const progressText = (t) => (t.times && !data.tasks.done.includes(t.id) ? ` (${data.tasks.progress[t.id] || 0} z ${t.times})` : '');

function advance(t) {
  if (t.times) {
    const n = (data.tasks.progress[t.id] || 0) + 1;
    data.tasks.progress[t.id] = n;
    if (n < t.times) {
      save();
      if (!taskCardTimer) renderTaskCard();
      return;
    }
  }
  complete(t);
}

function emit(event) {
  const wait = waitState();
  if (wait?.ready && wait.task.event === event) advance(wait.task);
  const t = currentTask(data.tasks.done);
  if (t && t.event === event) advance(t);
}

function complete(t) {
  data.tasks.done.push(t.id);
  const before = starCount();
  const xmasBefore = xmasCount();
  addPoint();
  save();
  const xmas = xmasCount();
  const xmasNews = xmas > xmasBefore ? XMAS_TEXTS[xmas - 1] : '';
  const wardrobeNews = syncWardrobe();
  const count = starCount();
  const newStar = count > before;
  newStar ? sound.star() : sound.click();
  clearHint();

  const card = $('taskCard');
  const decoName = decorationText(count, pet);
  const allDone = !currentTask(data.tasks.done) && !currentWait(data.tasks.done);
  card.hidden = false;
  card.classList.remove('done');
  void card.offsetWidth;
  card.classList.add('done');
  const praise = newStar ? `Hvězdička! ${decoName || ''}` : `Splněno! Dílek do hvězdičky: ${pips()}`;
  card.innerHTML = `<span class="badge">${icon('star')}</span><span>${praise}${xmasNews ? ' ' + xmasNews : ''}${wardrobeNews ? ' ' + wardrobeNews : ''}${allDone ? ' Všechny úkoly máš splněné!' : ''}</span>`;
  const r = card.getBoundingClientRect();
  if (newStar) starBurst({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

  scene.showDecorations(count, newStar ? count : -1);
  scene.showXmas(xmas);
  scene.hop();
  render();

  clearTimeout(taskCardTimer);
  taskCardTimer = setTimeout(() => {
    taskCardTimer = 0;
    if (allDone) $('taskCard').hidden = true;
    else renderTaskCard();
    resetIdle();
  }, allDone ? 7000 : 4000);
}

function isStandalone() {
  return window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
}

// Otočení iPadu
const portraitMQ = window.matchMedia('(orientation: portrait)');
const onRotate = () => { if (mode !== 'math') emit('rotated'); setTimeout(() => { clearHint(); resetIdle(); }, 600); };
if (portraitMQ.addEventListener) portraitMQ.addEventListener('change', onRotate);
else portraitMQ.addListener(onRotate);

// ---------- Nápověda (ručička) ----------
let hintEl = null;
let idleTimer = 0;

function clearHint() {
  if (hintEl) { hintEl.remove(); hintEl = null; }
  actionButtons.forEach((b) => b.classList.remove('glow'));
}

function resetIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(showHint, 6000);
}

function finger(pt, cls) {
  clearHint();
  hintEl = document.createElement('div');
  hintEl.className = 'hint ' + cls;
  hintEl.innerHTML = icon('hand');
  const p = local(pt);
  hintEl.style.left = p.x + 'px';
  hintEl.style.top = p.y + 'px';
  layer.appendChild(hintEl);
  return hintEl;
}

function fingerMove(from, to, ms = 1600) {
  const el = finger(from, 'drag');
  el.animate(
    [
      { transform: 'translate(0,0)', opacity: 0 },
      { transform: 'translate(0,0)', opacity: 1, offset: 0.15 },
      { transform: `translate(${to.x - from.x}px, ${to.y - from.y}px)`, opacity: 1, offset: 0.8 },
      { transform: `translate(${to.x - from.x}px, ${to.y - from.y}px)`, opacity: 0 },
    ],
    { duration: ms, iterations: Infinity, easing: 'ease-in-out' }
  );
}

function fingerSwipe(center) {
  const el = finger(center, 'swipe');
  el.animate(
    [
      { transform: 'translate(-70px, 10px)' },
      { transform: 'translate(70px, -10px)' },
      { transform: 'translate(-70px, 10px)' },
    ],
    { duration: 1400, iterations: Infinity, easing: 'ease-in-out' }
  );
}

function glow(name) {
  clearHint();
  btn(name).classList.add('glow');
}

function showHint() {
  if (!pet || !$('limitLock').hidden || mode === 'math' || !$('setup').hidden || !$('tasksPanel').hidden || !$('resetPanel').hidden) return;
  const t = shownTask();
  if (!t || !t.hint) return;
  const item = (cls) => layer.querySelector('.item.' + cls);
  const itemPt = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

  const pointAt = (id) => {
    const r = $(id).getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    finger({ x: r.left + r.width / 2, y: s.top + 10 }, 'tap'); // ručička pod horní lištou
  };
  switch (t.hint) {
    case 'wake': glow('sleep'); break;
    case 'stats': pointAt('stats'); break;
    case 'sound': pointAt('soundBtn'); break;
    case 'list': pointAt('starsBtn'); break;
    case 'tap-cat': finger(scene.catCenter(), 'tap'); break;
    case 'double-cat': finger(scene.catCenter(), 'double'); break;
    case 'swipe-cat': if (!pet.asleep) fingerSwipe(scene.catCenter()); break;
    case 'feed': {
      const fish = item('fish');
      if (fish) fingerMove(itemPt(fish), scene.mouthPoint());
      else if (!pet.asleep) glow('feed');
      else glow('sleep');
      break;
    }
    case 'play': {
      const yarn = item('yarn');
      if (yarn) finger(itemPt(yarn), 'tap');
      else if (!pet.asleep) glow('play');
      else glow('sleep');
      break;
    }
    case 'wash': {
      const sponge = item('sponge');
      if (sponge) fingerMove(itemPt(sponge), scene.catCenter(), 1400);
      else if (!pet.asleep) glow('wash');
      else glow('sleep');
      break;
    }
    case 'sleep':
      if (mode === 'falling-asleep') finger(scene.catCenter(), 'hold');
      else if (!pet.asleep && !data.lightOff) finger(scene.lampPoint(), 'tap');
      else if (!pet.asleep) glow('sleep');
      break;
  }
}

// ---------- Předměty k přetahování ----------
function makeItem(emoji, cls, pt) {
  const el = document.createElement('div');
  el.className = 'item appear ' + cls;
  el.innerHTML = icon(emoji);
  const p = local(pt);
  el.style.left = p.x + 'px';
  el.style.top = p.y + 'px';
  layer.appendChild(el);
  return el;
}

function draggable(el, { onMove, onDrop }) {
  let id = null;
  el.addEventListener('pointerdown', (e) => {
    id = e.pointerId;
    el.setPointerCapture(id);
    el.classList.remove('back', 'appear');
    el.classList.add('dragging');
    e.preventDefault();
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const p = local({ x: e.clientX, y: e.clientY });
    el.style.left = p.x + 'px';
    el.style.top = p.y + 'px';
    onMove && onMove(e.clientX, e.clientY);
  });
  const end = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    el.classList.remove('dragging');
    onDrop && onDrop(e.clientX, e.clientY);
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

function clearItems() {
  layer.querySelectorAll('.item').forEach((el) => el.remove());
  scene.showStaticYarn(true);
}

let bathTimer = 0; // po umytí zůstane zvířátko ještě chvíli ve vaně

function endMode() {
  clearItems();
  clearTimeout(bathTimer);
  scene.bath(false);
  if (mode === 'falling-asleep' && !pet.asleep) scene.moveCat('center');
  cancelHold();
  mode = 'idle';
}

// ---------- Péče: nakrmit ----------
function feed() {
  endMode();
  if (!pet.hasFood) {
    mode = 'math';
    math.food(() => { pet.hasFood = true; save(); feed(); });
    return;
  }
  mode = 'feeding';
  const start = scene.bowlPoint();
  start.y -= 30;
  const fish = makeItem(w().foodIcon, 'fish', start);
  toast(`Chyť ${w().food} a dones ji ${w().dat} k pusince.`);
  let eaten = false;

  draggable(fish, {
    onMove(x, y) {
      if (eaten) return;
      const m = scene.mouthPoint();
      if (Math.hypot(x - m.x, y - m.y) < 75) {
        eaten = true;
        pet.hasFood = false;
        fish.remove();
        const full = pet.stats.food >= 95;
        Pet.add(pet, 'food', 30);
        Pet.add(pet, 'love', 3);
        sound.crunch();
        showFace('eat', 1300);
        fx(m, 'spark');
        if (full) toast(`${w().name} už je ${w().g('plná', 'plný')}! Víc už nesní.`);
        else toast('Mňam! Děkuju.');
        setTimeout(() => { sound.meow(1.1); fx(scene.headPoint(), 'heart'); }, 900);
        mode = 'idle';
        emit('fed');
        save();
        render();
      }
    },
    onDrop() {
      if (eaten) return;
      const p = local(start);
      fish.classList.add('back');
      fish.style.left = p.x + 'px';
      fish.style.top = p.y + 'px';
    },
  });
}

// ---------- Péče: pohladit (přejíždění prstem po kočičce) ----------
let stroke = 0;
let strokeTotal = 0;
let lastPurr = 0;

function petStroke(x, y, dist) {
  if (!inRect(x, y, scene.catRect(), 10)) return;
  stroke += dist;
  strokeTotal += dist;
  if (stroke > 70) {
    stroke = 0;
    fx({ x, y }, 'heart');
    Pet.add(pet, 'love', 2);
    if (tempFace !== 'happy') showFace('happy', 1500);
    else { clearTimeout(tempFaceTimer); tempFaceTimer = setTimeout(() => { tempFace = null; render(); }, 1500); }
  }
  const now = Date.now();
  if (now - lastPurr > 1300) { sound.purr(1.3); lastPurr = now; }
  if (strokeTotal > 700) {
    strokeTotal = -100000; // jednou za pohlazení
    toast(`${w().name} ${w().purrs}. Má tě ${w().g('ráda', 'rád')}!`);
    emit('petted');
    save();
  }
}

// ---------- Péče: pohrát si ----------
function play() {
  endMode();
  mode = 'playing';
  const yarn = makeItem(w().toyIcon, 'yarn', scene.yarnPoint());
  scene.showStaticYarn(false);
  let taps = 0;
  toast(`Klepej na ${w().toy}!`);

  yarn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    taps++;
    sound.boing();
    Pet.add(pet, 'fun', 7);
    Pet.add(pet, 'energy', -2);
    scene.hop();
    showFace('happy', 1200);

    const r = stage.getBoundingClientRect();
    const nx = r.width * (0.15 + Math.random() * 0.7);
    const ny = r.height * (0.5 + Math.random() * 0.35);
    yarn.classList.remove('bounce', 'appear');
    void yarn.offsetWidth;
    yarn.classList.add('bounce', 'back');
    yarn.style.left = nx + 'px';
    yarn.style.top = ny + 'px';
    fx({ x: e.clientX, y: e.clientY }, 'spark');

    if (taps >= 5) {
      Pet.add(pet, 'fun', 10);
      toast('To byla zábava!');
      setTimeout(() => {
        if (mode === 'playing') endMode();
        render();
      }, 700);
      emit('played');
      save();
    }
    render();
  });
}

// ---------- Péče: umýt ----------
function wash() {
  endMode();
  if (!data.shampoo) {
    mode = 'math';
    math.shampoo(() => { data.shampoo = 3; save(); wash(); });
    return;
  }
  mode = 'washing';
  scene.bath(true);
  const c = scene.catCenter();
  const r = stage.getBoundingClientRect();
  const sponge = makeItem('sponge', 'sponge', { x: Math.min(c.x + 170, r.right - 60), y: c.y + 40 });
  toast(`Drž houbičku a drhni ${w().acc}.`);
  let progress = 0;
  let last = null;
  let lastBubble = 0;

  draggable(sponge, {
    onMove(x, y) {
      if (last && inRect(x, y, scene.catRect(), 10)) {
        const d = Math.hypot(x - last.x, y - last.y);
        progress += d;
        Pet.add(pet, 'clean', d * 0.07);
        const now = Date.now();
        if (now - lastBubble > 110) {
          lastBubble = now;
          fx({ x: x + (Math.random() * 60 - 30), y: y + (Math.random() * 40 - 20) }, 'bubble', 'bubble', { '--dx': Math.random() * 60 - 30 + 'px' });
          sound.bubble();
        }
        if (progress > 1300) {
          pet.stats.clean = 100;
          data.shampoo--;
          sponge.remove();
          mode = 'idle';
          scene.rinse(1800);
          bathTimer = setTimeout(() => scene.bath(false), 2200);
          scene.shake();
          sound.meow(1.15);
          showFace('happy', 2000);
          fx(scene.headPoint(), 'spark');
          toast(`${w().name} je ${w().g('čisťoučká', 'čisťoučký')}!`);
          emit('washed');
          save();
        }
        render();
      }
      last = { x, y };
    },
    onDrop() { last = null; },
  });
}

// ---------- Péče: uspat / probudit ----------
let holdTimer = 0;
let ringEl = null;

function startSleep() {
  endMode();
  if (!data.lightOff) {
    toast('Nejdřív zhasni. Klepni na lampu.', 4000);
    finger(scene.lampPoint(), 'tap');
    return;
  }
  mode = 'falling-asleep';
  scene.moveCat('bed');
  toast(`Podrž prst na ${w().loc}, dokud neusne.`, 4000);
  setTimeout(() => { if (mode === 'falling-asleep') { clearHint(); finger(scene.catCenter(), 'hold'); } }, 1500);
}

function startHold(x, y) {
  cancelHold();
  const p = local({ x, y });
  ringEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ringEl.setAttribute('viewBox', '0 0 120 120');
  ringEl.classList.add('ring');
  ringEl.innerHTML = '<circle cx="60" cy="60" r="50" stroke-dasharray="314" stroke-dashoffset="314"/>';
  ringEl.style.left = p.x + 'px';
  ringEl.style.top = p.y + 'px';
  layer.appendChild(ringEl);
  ringEl.querySelector('circle').animate([{ strokeDashoffset: 314 }, { strokeDashoffset: 0 }], { duration: 1600, fill: 'forwards' });
  sound.purr(1.6);
  holdTimer = setTimeout(() => { cancelHold(); fallAsleep(); }, 1600);
}

function cancelHold(tooShort = false) {
  if (holdTimer) {
    clearTimeout(holdTimer);
    holdTimer = 0;
    if (tooShort) toast('Drž prst déle, až se kroužek dokreslí.');
  }
  if (ringEl) { ringEl.remove(); ringEl = null; }
}

function fallAsleep() {
  mode = 'idle';
  clearHint();
  pet.asleep = true;
  sound.lullaby();
  toast(`Dobrou noc! ${w().name} už spinká.`);
  emit('slept');
  save();
  render();
}

function wakeUp(auto = false) {
  pet.asleep = false;
  data.lightOff = false;
  scene.moveCat('center');
  setTimeout(() => sound.meow(), 600);
  if (!auto) emit('woke');
  toast(auto ? `${w().name} se ${w().g('vyspala', 'vyspal')}. Dobré ráno!` : 'Dobré ráno!');
  save();
  render();
}

// ---------- Lampa ----------
scene.lampHit.addEventListener('click', () => {
  if (!pet) return;
  sound.click();
  clearHint();
  resetIdle();
  if (pet.asleep) { wakeUp(); return; } // rozsvícení zvířátko probudí
  data.lightOff = !data.lightOff;
  if (data.lightOff) {
    toast('Zhasnuto. Teď můžeš klepnout na Spát.');
    glow('sleep');
  } else if (mode === 'falling-asleep') {
    endMode();
    toast('Při rozsvícené lampě se neusne.');
  } else toast('Rozsvíceno.');
  save();
  render();
});

// ---------- Počítací minihry ----------
// Obrázek zvířátka v minihře; umí se na chvíli zatvářit jinak.
function mathPortrait() {
  const box = document.createElement('div');
  box.className = 'math-pet';
  let timer = 0;
  const show = (face) => box.replaceChildren(portrait(pet.species, pet.gender, pet.color, face, pet.wear, starCount() >= 3), ...box.querySelectorAll('.math-fly'));
  box.react = (face) => {
    show(face);
    if (face === 'eat' || face === 'happy') sound.meow(1.1);
    clearTimeout(timer);
    if (face !== 'happy') timer = setTimeout(() => show('ok'), 1500);
  };
  show('ok');
  return box;
}

let mathEvents = [];
const math = createMath({
  state: data.math,
  pet: () => ({ name: pet.name, species: pet.species }),
  portrait: mathPortrait,
  sound,
  stars: () => ({ count: starCount(), filled: data.points % STAR_SIZE, size: STAR_SIZE }),
  onSolved() {
    const before = starCount();
    addPoint();
    mathEvents.push('solved');
    if (starCount() > before) scene.showDecorations(starCount(), starCount());
    scene.showXmas(xmasCount());
    save();
    render();
  },
  onPaid() { mathEvents.push('paid'); },
  onClose() {
    mode = 'idle';
    mathEvents.splice(0).forEach(emit);
    render();
    resetIdle();
  },
});

// ---------- Dotyky na kočičku ----------
let catPointer = null;
let lastTap = 0;

scene.catHit.addEventListener('pointerdown', (e) => {
  if (!pet || mode === 'washing' || mode === 'feeding') return;
  e.preventDefault();
  if (mode === 'falling-asleep') {
    startHold(e.clientX, e.clientY);
    catPointer = { id: e.pointerId, hold: true };
    return;
  }
  catPointer = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: Date.now(), moved: false };
  stroke = 0;
  strokeTotal = 0;
});

window.addEventListener('pointermove', (e) => {
  if (!catPointer || e.pointerId !== catPointer.id || catPointer.hold) return;
  const d = Math.hypot(e.clientX - catPointer.lx, e.clientY - catPointer.ly);
  if (Math.hypot(e.clientX - catPointer.x, e.clientY - catPointer.y) > 14) catPointer.moved = true;
  if (catPointer.moved && !pet.asleep) petStroke(e.clientX, e.clientY, d);
  catPointer.lx = e.clientX;
  catPointer.ly = e.clientY;
});

function catPointerEnd(e) {
  if (!catPointer || e.pointerId !== catPointer.id) return;
  const cp = catPointer;
  catPointer = null;
  if (cp.hold) { cancelHold(true); return; }
  if (cp.moved || Date.now() - cp.t > 500) return;

  // Krátké klepnutí
  if (pet.asleep) {
    toast(`Pst! ${w().name} spí.`);
    return;
  }
  const now = Date.now();
  if (now - lastTap < 380) {
    lastTap = 0;
    scene.jump();
    sound.meow(1.3);
    showFace('happy', 1200);
    fx(scene.headPoint(), 'paw');
    emit('cat-double');
  } else {
    lastTap = now;
    const sad = Pet.mood(pet) === 'sad';
    sad ? sound.sadMeow() : sound.meow();
    showFace('meow', 600);
    fx(scene.headPoint(), sad ? 'tear' : 'note');
    emit('cat-tap');
  }
}
window.addEventListener('pointerup', catPointerEnd);
window.addEventListener('pointercancel', catPointerEnd);

// ---------- Tlačítka ----------
for (const b of actionButtons) {
  b.addEventListener('click', () => {
    if (!pet) return;
    sound.click();
    clearHint();
    resetIdle();
    const a = b.dataset.action;
    if (pet.asleep && a !== 'sleep') {
      toast(`Pst! ${w().name} spí. Nejdřív ${w().acc} probuď.`);
      btn('sleep').classList.add('glow');
      return;
    }
    if (a === 'feed') feed();
    if (a === 'pet') {
      endMode();
      toast(`Přejížděj prstem po ${w().loc} sem a tam.`);
      fingerSwipe(scene.catCenter());
      setTimeout(clearHint, 3000);
    }
    if (a === 'play') play();
    if (a === 'wash') wash();
    if (a === 'sleep') {
      if (pet.asleep) wakeUp();
      else if (mode === 'falling-asleep') { endMode(); toast('Tak ještě nespinkáme.'); }
      else startSleep();
    }
    render();
  });
}

$('soundBtn').addEventListener('click', () => {
  data.settings.sound = !data.settings.sound;
  sound.setEnabled(data.settings.sound);
  save();
  render();
  sound.click();
  if (data.settings.sound) emit('sound-on');
});

// ---------- Seznam úkolů ----------
$('starsBtn').addEventListener('click', () => {
  const list = $('tasksList');
  const cur = currentTask(data.tasks.done);
  list.innerHTML = `<li><span class="mark">${icon('star')}</span><span>Do další hvězdičky: ${pips()}</span></li>`;
  const xmas = xmasCount();
  if (xmas !== null) {
    const left = XMAS_TEXTS.length - xmas;
    list.innerHTML += `<li><span class="mark">${icon('spark')}</span><span>Vánoční ozdoby: ${xmas} z ${XMAS_TEXTS.length}${left ? '. Další přibude za úkol nebo příklad.' : '. Máš všechny!'}</span></li>`;
  }
  for (const t of TASKS) {
    const done = data.tasks.done.includes(t.id);
    const li = document.createElement('li');
    li.className = done ? 'done' : t === cur ? 'current' : 'todo';
    li.innerHTML = `<span class="mark">${done ? '✓' : t === cur ? icon('hand') : ''}</span><span>${t.text(w())}${t === cur ? progressText(t) : ''}</span>`;
    list.appendChild(li);
  }
  const wait = waitState();
  for (const t of WAIT_TASKS) {
    const done = data.tasks.done.includes(t.id);
    if (!done && t !== wait?.task) continue; // další čekací úkoly jsou překvapení
    const li = document.createElement('li');
    li.className = done ? 'done' : 'current';
    const note = done ? '' : `<small>${wait.ready ? 'Už ho můžeš splnit!' : `Půjde splnit ${whenText(wait.at)}.`}</small>`;
    li.innerHTML = `<span class="mark">${done ? '✓' : icon('clock')}</span><span>${t.text(w())}${progressText(t)}${note}</span>`;
    list.appendChild(li);
  }
  $('tasksPanel').hidden = false;
});
$('tasksClose').addEventListener('click', () => { $('tasksPanel').hidden = true; emit('list-closed'); resetIdle(); });
scene.closetHit.addEventListener('click', () => {
  if (!pet || mode !== 'idle') return;
  clearHint();
  sound.click();
  asking = null;
  openWardrobe();
});
$('wardrobeClose').addEventListener('click', () => { $('wardrobePanel').hidden = true; render(); resetIdle(); });

// ---------- Tlačítka, která je potřeba podržet 3 vteřiny ----------
function holdButton(button, done) {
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

// ---------- Úplný restart: podržet 3 vteřiny a potvrdit ----------
holdButton($('resetBtn'), () => {
  $('tasksPanel').hidden = true;
  $('resetPanel').hidden = false;
});
$('resetNo').addEventListener('click', () => { $('resetPanel').hidden = true; resetIdle(); });
$('resetYes').addEventListener('click', () => {
  resetting = true;
  storage.reset();
  location.reload();
});

// ---------- Denní limit: zvířátko jde spát ----------
function goToBed() {
  if (!$('wardrobePanel').hidden) $('wardrobePanel').hidden = true;
  $('tasksPanel').hidden = true;
  $('resetPanel').hidden = true;
  if (mode === 'math') math.close();
  endMode();
  clearHint();
  clearTimeout(idleTimer);
  // Zvířátko usne samo. Úkol "Uspat" se tím nesplní.
  pet.asleep = true;
  scene.moveCat('bed');
  $('toast').hidden = true;
  clearTimeout(taskCardTimer);
  taskCardTimer = 0;
  $('taskCard').hidden = true;
  $('limitTitle').textContent = `${w().name} už spí.`;
  $('limitLock').hidden = false;
  limit.setSlept(true);
  sound.lullaby();
  save();
  render();
}

// Vrátí true, když se dnes už nehraje.
function checkLimit() {
  const locked = !$('limitLock').hidden;
  if (limit.over() >= 0) {
    // Rozpočítaný příklad se nechá dokončit, nejvýš ale 3 minuty.
    if (!locked && (mode !== 'math' || limit.over() > 180)) goToBed();
    return !$('limitLock').hidden;
  }
  if (limit.slept()) { // nový den, nebo rodič přidal čas
    limit.setSlept(false);
    $('limitLock').hidden = true;
    if (pet.asleep) wakeUp(true);
    renderTaskCard();
    resetIdle();
  }
  if (limit.shouldWarn()) toast(`${w().name} už zívá. Za chvilku půjde spát.`, 6000);
  return false;
}

// ---------- Rodičovské nastavení ----------
let gate = 0; // správný výsledek příkladu pro rodiče

function askParent() {
  const a = 12 + Math.floor(Math.random() * 8);
  const b = 6 + Math.floor(Math.random() * 4);
  gate = a * b;
  $('parentQuestion').textContent = `Kolik je ${a} × ${b}?`;
  $('parentAnswer').value = '';
  $('parentGate').hidden = false;
  $('parentSettings').hidden = true;
  $('parentPanel').hidden = false;
}

function showParentSettings() {
  $('parentGate').hidden = true;
  $('parentSettings').hidden = false;
  const on = limit.isOn();
  $('parentSwitch').textContent = on ? 'Limit: ZAPNUTÝ' : 'Limit: VYPNUTÝ';
  $('parentSwitch').classList.toggle('selected', on);
  $('parentSwitch').setAttribute('aria-pressed', on);
  $('parentLimits').hidden = !on;
  $('parentUsed').textContent = `Dnes hráno: ${limit.usedMinutes()} min.`;
  $('parentChoices').replaceChildren(...limit.CHOICES.map((m) => {
    const b = document.createElement('button');
    b.className = 'big-choice' + (m === limit.minutes() ? ' selected' : '');
    b.textContent = `${m} min`;
    b.addEventListener('click', () => { limit.setMinutes(m); showParentSettings(); });
    return b;
  }));
  $('parentExtra').hidden = limit.over() < 0;
}

function closeParent() {
  $('parentAnswer').blur();
  $('parentPanel').hidden = true;
  window.scrollTo(0, 0);
  if (pet && !checkLimit()) resetIdle();
}

holdButton($('parentBtn'), () => { $('tasksPanel').hidden = true; askParent(); });
holdButton($('limitParentBtn'), askParent);
$('parentGate').addEventListener('submit', (e) => {
  e.preventDefault();
  if (Number($('parentAnswer').value) === gate) {
    $('parentAnswer').blur();
    showParentSettings();
  } else askParent(); // špatně: nový příklad
});
$('parentSwitch').addEventListener('click', () => { limit.setOn(!limit.isOn()); showParentSettings(); });
$('parentExtra').addEventListener('click', () => { limit.addExtra(); closeParent(); });
for (const id of ['parentCancel', 'parentClose']) $(id).addEventListener('click', closeParent);

// ---------- První spuštění: výběr zvířátka a jména ----------
function setup() {
  const s = { species: null, gender: null, color: 'orange' };
  const overlay = $('setup');
  const nameInput = $('nameInput');
  const done = $('setupDone');
  const speciesButtons = [...document.querySelectorAll('#speciesChoice button')];
  const genderButtons = [...document.querySelectorAll('#genderChoice button')];
  const colorBox = $('colorChoice');
  overlay.hidden = false;

  const check = () => { done.disabled = !(s.species && s.gender && nameInput.value.trim()); };

  // Překreslí obrázky v tlačítkách a barvy podle toho, co je zrovna vybrané.
  function refresh() {
    const species = s.species || 'cat';
    const gender = s.gender || 'f';
    for (const b of speciesButtons) {
      b.classList.toggle('selected', b.dataset.species === s.species);
      b.querySelector('.pic').replaceChildren(portrait(b.dataset.species, gender, s.color));
    }
    for (const b of genderButtons) {
      const g = b.dataset.gender;
      b.classList.toggle('selected', g === s.gender);
      b.querySelector('.pic').replaceChildren(portrait(species, g, s.color));
      b.querySelector('.word').textContent = words({ species, gender: g }).nom;
    }
    colorBox.replaceChildren(...Object.entries(FUR[species]).map(([key, c]) => {
      const b = document.createElement('button');
      b.className = 'swatch' + (key === s.color ? ' selected' : '');
      b.style.background = c.fur;
      b.setAttribute('aria-label', c.name);
      b.addEventListener('click', () => { s.color = key; sound.click(); refresh(); });
      return b;
    }));
    scene.setPet({ species, gender, color: s.color });
    scene.setFace('happy');
    check();
  }

  function speak() {
    sound.setVoice(s.species || 'cat', s.gender || 'f');
    sound.meow();
  }
  speciesButtons.forEach((b) => b.addEventListener('click', () => { s.species = b.dataset.species; refresh(); speak(); }));
  genderButtons.forEach((b) => b.addEventListener('click', () => { s.gender = b.dataset.gender; refresh(); speak(); }));

  nameInput.addEventListener('input', check);
  nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') nameInput.blur(); });

  done.addEventListener('click', () => {
    const name = nameInput.value.trim();
    if (!name || !s.species || !s.gender) return;
    const name1 = name.charAt(0).toUpperCase() + name.slice(1);
    pet = storage.createPet({ species: s.species, name: name1, gender: s.gender, color: s.color });
    data.pets.push(pet);
    data.activePetId = pet.id;
    save();
    overlay.hidden = true;
    nameInput.blur();
    window.scrollTo(0, 0);
    start(true);
  });
  refresh();
}

// ---------- Hlavní smyčka ----------
let lastSave = 0;
let lastNag = Date.now();

function loop() {
  if (!pet) return;
  const now = Date.now();
  const live = now - pet.lastUpdate < 10000;
  Pet.tick(pet, now, live);

  limit.count(!document.hidden && $('limitLock').hidden && $('parentPanel').hidden);
  if (checkLimit()) {
    if (now - lastSave > 5000) { lastSave = now; save(); }
    render();
    return;
  }

  if (pet.asleep && pet.stats.energy >= 100 && shownTask()?.id !== 'wake') wakeUp(true);
  // Úkol "Vzbudit" potřebuje spící zvířátko.
  if (!pet.asleep && shownTask()?.id === 'wake' && mode === 'idle' && !taskCardTimer) {
    pet.asleep = true;
    scene.moveCat('bed');
  }
  watchTasks();
  scene.showXmas(xmasCount());
  if (mode === 'idle' && !taskCardTimer) {
    const news = syncWardrobe();
    if (news) toast(news, 6000);
  }

  // Občas kočička připomene, co potřebuje.
  if (!pet.asleep && mode === 'idle' && now - lastNag > 25000) {
    lastNag = now;
    const need = Pet.biggestNeed(pet);
    if (need) {
      sound.sadMeow();
      toast(needText(need));
    } else if (Math.random() < 0.4) {
      scene.hop();
      sound.meow(1.1);
    }
  }

  if (now - lastSave > 5000) { lastSave = now; save(); }
  render();
}

// Ikonky jídla a hračky podle zvířátka (rybička a klubíčko, nebo kostička a míček).
function applyKind() {
  const x = w();
  scene.setPet(pet);
  sound.setVoice(pet.species, pet.gender);
  for (const [stat, action, name] of [['food', 'feed', x.foodIcon], ['fun', 'play', x.toyIcon]]) {
    setIcon(btn(action).querySelector('.ico'), name);
    statEls[stat].querySelector('.head img').outerHTML = icon(name);
  }
}

function start(firstTime = false) {
  applyKind();
  scene.showDecorations(starCount());
  const newXmas = xmasSeason() !== null && data.xmas?.year !== xmasSeason();
  scene.showXmas(xmasCount());
  syncWardrobe();
  scene.showCloset(hasCloset());
  scene.moveCat(pet.asleep ? 'bed' : 'center');

  const away = Date.now() - pet.lastUpdate;
  Pet.tick(pet, Date.now(), false);
  render();
  renderTaskCard();
  resetIdle();

  if (firstTime) {
    toast(`Ahoj, já jsem ${pet.name}!`, 4000);
  } else if (newXmas) {
    toast('Blíží se Vánoce! Plň úkoly a ozdob stromeček.', 6000);
  } else if (holiday()) {
    toast(GREETINGS[holiday()], 5000);
  } else if (away > 60 * 60 * 1000 && !pet.asleep) {
    const need = Pet.biggestNeed(pet);
    toast(`Stýskalo se mi po tobě!${need ? ' ' + needText(need) : ''}`, 4500);
  }
  checkLimit(); // dnes už dohráno, nebo je ráno a zvířátko se vzbudí
  setInterval(loop, 1000);
}

// Uložit, když se aplikace zavře nebo schová.
document.addEventListener('visibilitychange', () => {
  if (!pet) return;
  if (document.hidden) save();
  else loop();
});
window.addEventListener('pagehide', save);

// Zvuk smí hrát až po prvním dotyku; zároveň skryje nápovědu.
window.addEventListener('pointerdown', () => { limit.touch(); sound.unlock(); clearHint(); resetIdle(); }, { capture: true });
window.addEventListener('pointermove', limit.touch, { capture: true });

// Zákaz přibližování a menu při dlouhém podržení (iPad).
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Offline režim a instalace na plochu.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

if (pet) start();
else setup();
