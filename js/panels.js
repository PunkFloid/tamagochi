// Okna nad pokojíčkem: úkoly, obchod do pokojíčku, deník a skříň s oblečením.

import * as sound from './sound.js';
import * as limit from './limit.js';
import { icon } from './px.js';
import { data, game, save, w } from './state.js';
import { $, el, scene, toast } from './ui.js';
import { TASKS, WAIT_TASKS, whenText } from './tasks.js';
import { ITEMS, SLOTS, price, forSale } from './clothes.js';
import { portrait } from './animals.js';
import { GROUPS, ROOM, itemName, thumbnail, used } from './room.js';
import { BADGES, FINDS, badgeValue, daysTogether } from './diary.js';
import { XMAS_TEXTS } from './xmas.js';
import { balance, pips, spend, starWord, xmasCount } from './rewards.js';
import { dailyState, emit, progressText, waitState } from './progress.js';
import { PRACTICE_PER_DAY, completion, newTask, repeatTask, today } from './pace.js';
import { render } from './view.js';

// ---------- Nákup za hvězdičky (společné pro oblečení i pokojíček) ----------
let asking = null; // věc, u které čekáme na druhé klepnutí "koupit"

// Vrátí zprávu, nebo null, když se právě koupilo.
function tryBuy(id, cost) {
  const missing = cost - balance();
  if (missing > 0) {
    asking = null;
    sound.click();
    return `Ještě ti chybí ${missing} ${starWord(missing)}.`;
  }
  if (asking !== id) { // první klepnutí se jen zeptá
    asking = id;
    sound.click();
    return 'Klepni ještě jednou a je to tvoje.';
  }
  asking = null;
  spend(cost);
  sound.star();
  return null;
}

function offer({ id, name, pic, cost, mine, selected, onClick }) {
  const b = el('button', 'wear' + (selected ? ' selected' : '') + (mine ? '' : ' shop') + (asking === id ? ' asking' : ''),
    `<span class="pic"></span><span>${name}</span>${mine ? '' : `<span class="cost">${asking === id ? 'Koupit? ' : ''}${icon('star')} ${cost}</span>`}`);
  b.querySelector('.pic').append(pic);
  b.addEventListener('click', onClick);
  return b;
}

// ---------- Skříň ----------
export function openWardrobe(message = '') {
  const { pet } = game;
  const { owned } = data.wardrobe;
  const shop = forSale(pet.gender);
  const look = (wear) => portrait(pet.species, pet.gender, pet.color, 'happy', wear);
  $('wardrobeLook').replaceChildren(look(pet.wear));
  $('wardrobeStars').innerHTML = `Máš ${icon('star')} ${balance()}`;
  $('wardrobeNext').textContent = message;
  const list = $('wardrobeList');
  const top = list.scrollTop;
  list.replaceChildren();
  for (const [slot, title] of SLOTS) {
    const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].slot === slot && (owned.includes(id) || shop.includes(id)));
    ids.sort((x, y) => owned.includes(y) - owned.includes(x) || price(x) - price(y));
    const row = el('div', 'choice');
    const boy = pet.gender === 'm';
    const fallback = { head: boy ? 'cap' : 'bow', neck: boy ? 'collar' : 'none' }[slot] || 'none';
    for (const id of ['none', ...ids]) {
      const mine = id === 'none' || owned.includes(id);
      row.append(offer({
        id, mine, cost: price(id), name: id === 'none' ? 'nic' : ITEMS[id].name,
        pic: look({ ...pet.wear, [slot]: id }),
        selected: (pet.wear?.[slot] || fallback) === id,
        onClick() {
          if (mine) { asking = null; sound.click(); }
          else {
            const text = tryBuy(id, price(id));
            if (text) return openWardrobe(text);
            owned.push(id);
          }
          pet.wear = { ...pet.wear, [slot]: id };
          save();
          scene.setPet(pet);
          if (!mine) emit('bought');
          render();
          openWardrobe(mine ? '' : `Koupeno: ${ITEMS[id].name}!`);
        },
      }));
    }
    list.append(el('h3', '', title), row);
  }
  $('wardrobePanel').hidden = false;
  list.scrollTop = top;
}
const closeWardrobe = () => { $('wardrobePanel').hidden = true; asking = null; render(); };

// ---------- Okno se záložkami ----------
const TABS = { tasks: tasksTab, room: roomTab, diary: diaryTab };
let tab = 'tasks';

export function openHub(name = 'tasks', message = '') {
  if (limit.bedtime() && name !== 'tasks') {
    name = 'tasks';
    message = 'Večer a v noci už se jen spí. Ráno se sem můžeš vrátit.';
  }
  const same = tab === name && !$('hubPanel').hidden;
  tab = name;
  const body = $('hubBody');
  const top = same ? body.scrollTop : 0;
  for (const b of document.querySelectorAll('#hubTabs button')) b.classList.toggle('selected', b.dataset.tab === name);
  $('hubFoot').hidden = name !== 'tasks';
  $('hubNote').textContent = message;
  body.replaceChildren(...TABS[name]());
  $('hubPanel').hidden = false;
  body.scrollTop = top;
}
export function closePanels() {
  for (const id of ['hubPanel', 'wardrobePanel', 'resetPanel']) $(id).hidden = true;
  asking = null;
}

const starsLine = () => el('p', 'stars-line', `Máš ${icon('star')} ${balance()} ${pips()}`);

function row(cls, mark, text) {
  return el('li', cls, `<span class="mark">${mark}</span><span>${text}</span>`);
}

// Jen to, co se dá dělat teď, a pod tím to, co už je hotové.
function tasksTab() {
  const list = el('ol', 'tasks');
  const x = w();
  const main = newTask(data);
  const old = repeatTask(data);
  const wait = waitState();
  const day = dailyState();
  const xmas = xmasCount();
  if (main) list.append(row('current', icon('paw'), main.text(x) + progressText(main)));
  if (wait) list.append(row('current', icon('clock'), `${wait.task.text(x)}${progressText(wait.task)}<small>${wait.ready ? 'Už ho můžeš splnit!' : `Půjde splnit ${whenText(wait.at)}.`}</small>`));
  if (!main && TASKS.some((t) => !data.tasks.done.includes(t.id))) list.append(row('todo', icon('sun'), 'Další nové úkoly přijdou zítra.'));
  if (old) list.append(row('current', icon(old.icon), `${old.text(x)}${progressText(old, data.repeat)}<small>Úkol na zopakování</small>`));
  const out = [starsLine(), list];
  if (limit.isOn()) out.push(el('p', 'small', `Dílky za příklady, hry a výlety: dnes ${Math.min(PRACTICE_PER_DAY, today(data).practice)} z ${PRACTICE_PER_DAY}.`));
  if (day) {
    const today = el('ol', 'tasks');
    for (const t of day.tasks) {
      const done = day.done.includes(t.id);
      today.append(row(done ? 'done' : 'current', done ? '✓' : icon(t.icon), t.text(x) + progressText(t, data.daily)));
    }
    out.push(el('h3', '', 'Dnešní úkoly'), today, el('p', 'small', 'Za všechny tři je hvězdička navíc. Zítra budou jiné.'));
  }
  if (xmas !== null) {
    out.push(el('p', 'small', `Vánoční ozdoby: ${xmas} z ${XMAS_TEXTS.length}. ${xmas < XMAS_TEXTS.length ? 'Další přibude za úkol nebo příklad.' : 'Máš všechny!'}`));
  }
  const done = [...TASKS, ...WAIT_TASKS].filter((t) => data.tasks.done.includes(t.id)).reverse();
  if (done.length) {
    const old = el('ol', 'tasks');
    old.append(...done.map((t) => row('done', '✓', t.text(x))));
    out.push(el('h3', '', `Splněno: ${done.length}`), old);
  }
  return out;
}

function roomTab() {
  const { room } = data;
  const { species, gender } = game.pet;
  const out = [starsLine()];
  for (const [group, title] of GROUPS) {
    const ids = Object.keys(ROOM).filter((id) => ROOM[id].group === group).sort((a, b) => ROOM[a].price - ROOM[b].price);
    const line = el('div', 'choice');
    for (const id of ids) {
      const it = ROOM[id];
      const mine = !it.price || room.owned.includes(id);
      const name = itemName(id, species);
      line.append(offer({
        id, name, mine, cost: it.price, pic: thumbnail(id, species, gender),
        selected: group === 'thing' ? mine && !room.hidden.includes(id) : used(room, group) === id,
        onClick() {
          if (!mine) {
            const text = tryBuy(id, it.price);
            if (text) return openHub('room', text);
            room.owned.push(id);
          } else { asking = null; sound.click(); }
          // Věci se dají schovat a zase vrátit, z ostatního je vždycky vybrané jedno.
          if (group !== 'thing') room.use[group] = id;
          else if (mine) room.hidden = room.hidden.includes(id) ? room.hidden.filter((h) => h !== id) : [...room.hidden, id];
          save();
          scene.setRoom(room, mine ? null : id);
          if (!mine) emit('bought-room');
          render();
          openHub('room', mine ? '' : `Koupeno: ${name}!`);
        },
      }));
    }
    out.push(el('h3', '', title), line);
  }
  return out;
}

let onNewPet = () => {};
export const setOnNewPet = (fn) => { onNewPet = fn; };

const dateText = (t) => new Date(t).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long' });

function diaryTab() {
  const { pet } = game;
  const n = data.counts;
  const facts = [
    ['Kolikátý den jste spolu', `${daysTogether(pet)}.`], ['Narozeniny', dateText(pet.bornAt)],
    ['Příklady na první pokus', n.solved || 0], ['Správně z češtiny', n.cz || 0], ['Správně z prvouky', n.pr || 0],
    ['Výlety', n.trips || 0], ['Hry', n.games || 0], ['Brigády', n.jobs || 0],
  ];
  const finds = el('div', 'finds');
  for (const [id, f] of Object.entries(FINDS)) {
    const got = data.finds[id];
    finds.append(el('div', got ? 'got' : '', `${icon(id)}<span>${got ? f.name : { winter: 'v zimě', spring: 'na jaře', summer: 'v létě', autumn: 'na podzim' }[f.season]}</span>`));
  }
  const badges = el('div', 'badges');
  for (const b of BADGES) {
    const got = data.badges.includes(b.id);
    badges.append(el('div', got ? 'got' : '', `${icon(b.icon)}<span><b>${b.name}</b>${b.about}${got ? '' : ` (${Math.min(b.goal, badgeValue(b, data, pet))} z ${b.goal})`}</span>`));
  }
  const goal = completion(data, pet).rows.map(([a, have, need]) => `<div><span>${a}</span><b>${have} z ${need}</b></div>`).join('');
  const more = [];
  if (pet.complete) {
    const b = el('button', 'math-btn', 'Založit nové zvířátko');
    b.addEventListener('click', () => { sound.click(); onNewPet(); });
    more.push(b);
  }
  if (data.album.length) {
    const album = el('div', 'album');
    for (const { pet: p } of data.album) {
      const one = el('div', '', `<b></b><span>${dateText(p.bornAt)}</span>`);
      one.prepend(portrait(p.species, p.gender, p.color, 'happy', p.wear));
      one.querySelector('b').textContent = p.name;
      album.append(one);
    }
    more.push(el('h3', '', 'Kompletní zvířátka'), album);
  }
  return [
    el('h3', '', pet.complete ? 'Zvířátko je kompletní!' : 'Cesta ke kompletnímu zvířátku'), el('div', 'facts', goal), ...more,
    el('h3', '', 'O nás'), el('div', 'facts', facts.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')),
    el('h3', '', 'Nálezy z výletů'), finds, el('h3', '', 'Odznaky'), badges,
  ];
}

// ---------- Zapojení ----------
$('starsBtn').addEventListener('click', () => { if (game.pet) { sound.click(); openHub('tasks'); } });
for (const b of document.querySelectorAll('#hubTabs button')) b.addEventListener('click', () => { sound.click(); asking = null; openHub(b.dataset.tab); });
$('hubClose').addEventListener('click', () => { closePanels(); render(); });
scene.closetHit.addEventListener('click', () => {
  if (!game.pet || game.mode !== 'idle') return;
  sound.click();
  if (limit.bedtime()) { toast('Teď je čas na spaní. Skříň počká do rána.', 4000); return; }
  asking = null;
  openWardrobe();
});
$('wardrobeClose').addEventListener('click', closeWardrobe);
