// Úkoly: co je právě na kartě, počítání postupu a zprávy o odměnách.

import * as Pet from './pet.js';
import * as sound from './sound.js';
import * as limit from './limit.js';
import { icon } from './px.js';
import { data, game, save, w } from './state.js';
import { $, scene, starBurst, toast } from './ui.js';
import { SAVE_GOAL, TASKS, currentWait, readyAt, waitText, whenText } from './tasks.js';
import { dailyTasks, dayKey } from './daily.js';
import { forSale } from './clothes.js';
import { newTask, repeatTask, taskDone } from './pace.js';
import { ROOM } from './room.js';
import { REWARD, addPoint, balance, news, syncWardrobe, tell } from './rewards.js';
import { render } from './view.js';

let newsTimer = 0; // běží, dokud je na kartě zpráva o odměně

// Čekací úkoly se objeví, jakmile dítě zvládne první krmení. Zapamatuje se, kdy se objevil.
export function waitState() {
  const task = data.tasks.done.includes('feed') ? currentWait(data.tasks.done) : null;
  if (!task) return null;
  if (data.tasks.wait?.id !== task.id) {
    data.tasks.wait = { id: task.id, since: Date.now() };
    save();
  }
  const at = readyAt(task, data.tasks.wait.since);
  return { task, at, ready: Date.now() >= at };
}

// Dnešní úkoly začnou, až dítě zná základní péči. Každý den začínají znovu.
export function dailyState() {
  if (!data.tasks.done.includes('sleep')) return null;
  const today = dayKey();
  if (data.daily?.day !== today) data.daily = { day: today, done: [], progress: {} };
  return { tasks: dailyTasks(), ...data.daily };
}

// Úkol, který je právě vidět nahoře: připravený čekací, nový hlavní, dnešní a nakonec starší na zopakování.
export function shownTask() {
  const wait = waitState();
  if (wait?.ready) return { t: wait.task, kind: 'wait' };
  const main = newTask(data);
  if (main) return { t: main, kind: 'main' };
  const day = dailyState();
  const t = day?.tasks.find((x) => !day.done.includes(x.id));
  if (t) return { t, kind: 'day' };
  const old = repeatTask(data);
  return old ? { t: old, kind: 'repeat' } : null;
}

// Počet u úkolů, které mají víc kroků: " (1 z 3)".
export function progressText(t, book = data.tasks) {
  const total = t.parts?.length || t.times;
  if (!total || book.done.includes(t.id)) return '';
  const got = book.progress[t.id];
  return `&nbsp;(${(t.parts ? got?.length : got) || 0}&nbsp;z&nbsp;${total})`;
}

// Čeká úkol na placení mincemi?
export function shopTask() {
  const wait = waitState();
  return [newTask(data), repeatTask(data), wait?.ready ? wait.task : null].some((t) => t?.event === 'paid-min');
}

let cardKey = '';
const keyNow = () => { const s = shownTask(), wait = waitState(); return `${limit.notice(game.pet, w(), Date.now(), data.stock.shampoo)?.text}|${s?.kind}|${s?.t.id}|${wait?.task.id}|${wait?.ready}`; };

export function renderTaskCard() {
  const card = $('taskCard');
  const s = shownTask();
  const wait = waitState();
  cardKey = keyNow();
  card.classList.remove('done');
  const now = limit.notice(game.pet, w(), Date.now(), data.stock.shampoo);
  if (now) {
    card.hidden = false;
    card.innerHTML = `<span class="badge">${icon(now.icon)}</span><span>${now.text}</span>`;
    return;
  }
  card.hidden = !s && !wait;
  if (card.hidden) return;
  if (!s) {
    card.innerHTML = `<span class="badge">${icon('clock')}</span><span>${waitText(wait.task, w(), false)}${progressText(wait.task)}<small>Půjde splnit ${whenText(wait.at)}.</small></span>`;
    return;
  }
  const { t, kind } = s;
  const note = { wait: '<small>Čekací úkol: už ho můžeš splnit!</small>', day: '<small>Dnešní úkol</small>', repeat: '<small>Úkol na zopakování</small>', main: '' }[kind];
  card.innerHTML = `<span class="badge">${icon(kind === 'wait' ? 'clock' : t.icon)}</span><span>${kind === 'wait' ? waitText(t, w(), true) : t.text(w())}${progressText(t, { day: data.daily, repeat: data.repeat }[kind] || data.tasks)}${note}</span>`;
}

// Hlídá, jestli se mezitím nezměnilo, co má být na kartě (třeba dozrál čekací úkol).
export function watchTasks() {
  if (newsTimer) return;
  const key = keyNow();
  if (key === cardKey) return;
  const wait = waitState();
  const ripe = wait?.ready && cardKey.endsWith(`${wait.task.id}|false`);
  renderTaskCard();
  if (ripe) {
    sound.star();
    toast('Čekací úkol je připravený!', 4000);
  }
}

// ---------- Zprávy ----------
// Ukazují se jedna po druhé a jen když je vidět pokojíček. Pod otevřeným oknem by si jich nikdo nevšiml.
const covered = () => !!document.querySelector('.overlay:not([hidden])');
export function showNews() {
  if (newsTimer || game.mode !== 'idle' || !news.length || covered()) return;
  const { text, star, icon: name } = news.shift();
  const card = $('taskCard');
  card.hidden = false;
  card.classList.remove('done');
  void card.offsetWidth;
  card.classList.add('done');
  card.innerHTML = `<span class="badge">${icon(name)}</span><span>${text}</span>`;
  if (star) {
    sound.star();
    scene.hop();
    const r = card.getBoundingClientRect();
    starBurst({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  } else sound.click();
  newsTimer = setTimeout(() => {
    newsTimer = 0;
    if (game.pet) { renderTaskCard(); showNews(); }
  }, 4000);
}

// ---------- Postup ----------
// book = kam se postup zapisuje (hlavní úkoly, nebo dnešní)
function advance(t, event, book) {
  if (book.done.includes(t.id)) return;
  const got = book.progress[t.id];
  let finished = false;
  if (event === t.resetOn) {
    if (!got) return;
    book.progress[t.id] = 0;
  } else if (t.parts) {
    if (!t.parts.includes(event) || got?.includes(event)) return;
    book.progress[t.id] = [...(got || []), event];
    finished = book.progress[t.id].length === t.parts.length;
  } else {
    if (event !== t.event) return;
    const n = (got || 0) + 1;
    if (t.times) book.progress[t.id] = n;
    finished = n >= (t.times || 1);
  }
  if (finished) complete(t, book);
  save();
  if (!newsTimer) renderTaskCard();
}

export function emit(event) {
  const wait = waitState();
  const main = newTask(data);
  const old = repeatTask(data);
  const day = dailyState();
  if (wait?.ready) advance(wait.task, event, data.tasks);
  if (main) advance(main, event, data.tasks);
  if (old) advance(old, event, data.repeat);
  if (day) day.tasks.forEach((t) => advance(t, event, data.daily));
  showNews();
}

function complete(t, book) {
  book.done.push(t.id);
  if (book === data.repeat) taskDone(data, t.id, true);
  else if (TASKS.includes(t)) taskDone(data, t.id, false);
  addPoint();
  if (book === data.daily && dailyTasks().every((x) => book.done.includes(x.id))) {
    addPoint();
    addPoint();
    tell(`Všechny dnešní úkoly jsou splněné! Dostáváš ${3 * REWARD} Kč.`, true, 'sun');
  } else tell(`Splněno! Dostáváš ${REWARD} Kč.`, true);
  syncWardrobe();
  render();
}

// Úkoly, které se splní samy, jakmile je toho dosaženo.
export function checkGoals() {
  if (game.mode !== 'idle' || newsTimer) return;
  if (Pet.STATS.every((s) => Pet.value(game.pet, s.key) >= Pet.FULL)) emit('all-good');
  if (balance() >= SAVE_GOAL) emit('rich');
  // Když už není co koupit, úkol o nákupu nesmí zůstat viset.
  if (data.wardrobe && forSale(game.pet.gender).every((id) => data.wardrobe.owned.includes(id))) emit('bought');
  if (Object.keys(ROOM).every((id) => !ROOM[id].price || data.room.owned.includes(id))) emit('bought-room');
}
