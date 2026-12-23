// Okno nad pokojíčkem: úkoly a deník.

import * as sound from './sound.js';
import * as limit from './limit.js';
import * as emca from './emca.js';
import { icon } from './px.js';
import { data, game, w } from './state.js';
import { $, el } from './ui.js';
import { TASKS, WAIT_TASKS, whenText } from './tasks.js';
import { portrait } from './animals.js';
import { BADGES, FINDS, badgeValue, daysTogether } from './diary.js';
import { XMAS_TEXTS } from './xmas.js';
import { balance, xmasCount } from './rewards.js';
import { dailyState, progressText, waitState } from './progress.js';
import { EARN_PER_DAY, completion, newTask, repeatTask, today } from './pace.js';
import { render } from './view.js';

// Kolik má dítě peněz. Je v hlavičce okna, takže při posouvání nabídky nezmizí.
const purse = () => `${icon('coin')}<span>${balance()}&nbsp;Kč</span>`;

// ---------- Okno se záložkami ----------
const TABS = { tasks: tasksTab, diary: diaryTab };
let tab = 'tasks';

export function openHub(name = 'tasks', message = '') {
  if (limit.bedtime() && name !== 'tasks') {
    name = 'tasks';
    message = 'Večer a v noci už se jen spí. Ráno se sem můžeš vrátit.';
  }
  if (limit.stage(game.pet) === 'tasks' && name !== 'tasks') {
    name = 'tasks';
    message = 'Nejdřív splň úkoly v Emčině dni.';
  }
  const same = tab === name && !$('hubPanel').hidden;
  tab = name;
  const body = $('hubBody');
  const top = same ? body.scrollTop : 0;
  for (const b of document.querySelectorAll('#hubTabs button')) b.classList.toggle('selected', b.dataset.tab === name);
  $('hubFoot').hidden = name !== 'tasks';
  $('hubMoney').innerHTML = purse();
  $('hubNote').textContent = message;
  body.replaceChildren(...TABS[name]());
  $('hubPanel').hidden = false;
  body.scrollTop = top;
}
export function closePanels() {
  for (const id of ['hubPanel', 'resetPanel']) $(id).hidden = true;
}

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
  const out = [list];
  if (limit.isOn()) out.push(el('p', 'small', `Dnes vyděláno na brigádách, hrách a výletech: ${today(data).earned} Kč. Nejvýš to může být ${EARN_PER_DAY} Kč.`));
  if (limit.isOn() && emca.isOn()) out.push(el('p', 'small', emca.summary()));
  if (day) {
    const today = el('ol', 'tasks');
    for (const t of day.tasks) {
      const done = day.done.includes(t.id);
      today.append(row(done ? 'done' : 'current', done ? '✓' : icon(t.icon), t.text(x) + progressText(t, data.daily)));
    }
    out.push(el('h3', '', 'Dnešní úkoly'), today, el('p', 'small', 'Za všechny tři je 20 Kč navíc. Zítra budou jiné.'));
  }
  if (xmas !== null) {
    out.push(el('p', 'small', `Vánoční ozdoby: ${xmas} z ${XMAS_TEXTS.length}. ${xmas < XMAS_TEXTS.length ? 'Další přibude za úkol, hru, výlet nebo brigádu.' : 'Máš všechny!'}`));
  }
  const done = [...TASKS, ...WAIT_TASKS].filter((t) => data.tasks.done.includes(t.id)).reverse();
  if (done.length) {
    const old = el('ol', 'tasks');
    old.append(...done.map((t) => row('done', '✓', t.text(x))));
    out.push(el('h3', '', `Splněno: ${done.length}`), old);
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
for (const b of document.querySelectorAll('#hubTabs button')) b.addEventListener('click', () => { sound.click(); openHub(b.dataset.tab); });
$('hubClose').addEventListener('click', () => { closePanels(); render(); });
