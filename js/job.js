// Brigáda: Emča prodává zmrzlinu. Zvenku je vidět, jak zákazník přijde a objedná si.
// Potom se hra dívá Emčinýma očima: nabere příchutě, řekne cenu, dostane peníze a vrátí.
// Po třech zákaznících je výplata.

import { icon } from './px.js';
import { data, game, save } from './state.js';
import { el } from './ui.js';
import * as sound from './sound.js';
import { screen, later, finish } from './overlay.js';
import { addEarned, balance, tally } from './rewards.js';
import { emit } from './progress.js';
import * as limit from './limit.js';
import { canEarn } from './pace.js';
import { shampooPrice, shop } from './shop.js';
import { WARES, wareIcon, wareName } from './wares.js';
import { control, coinTray, glue, solve } from './lessons.js';
import { ARRIVED, FLAVOR, beside, outside, overGuest, overSeller, pov, tub } from './stand.js';
import * as gen from './mathgen.js';

const TITLE = 'Zmrzlinárna';

function newJob() {
  const old = data.job;
  // Dřív byla brigáda dílna na korálky. Kdo tam měl hotovo, tomu zůstane výplata.
  const done = old?.orders && old.k >= old.orders.length;
  return {
    ...(done ? { prices: {}, customers: [] } : gen.makeStand(data.math.feed)),
    k: 0, scoops: [], stage: 'order', wrong: false, pay: done ? old.pay : null,
  };
}

export function work() {
  if (!data.job?.customers) data.job = newJob();
  const job = data.job;
  save();
  if (job.k >= job.customers.length) return payday(job);
  const cust = job.customers[job.k];
  const step = `Zákazník ${job.k + 1} ze ${job.customers.length}`;
  if (job.stage === 'order') return arrival(job, cust, step);
  if (job.stage === 'pick') return pick(job, cust, step);
  if (job.stage === 'sum') return price(job, cust, step);
  return change(job, cust, step);
}

function order({ flavors: [a, b] }) {
  if (!b) return `Prosím jeden kopeček ${FLAVOR[a].of}.`;
  if (a === b) return `Prosím dva kopečky ${FLAVOR[a].of}.`;
  return `Prosím kopeček ${FLAVOR[a].of} a kopeček ${FLAVOR[b].of}.`;
}

// Obslouženo: další zákazník.
function served(job) {
  Object.assign(job, { k: job.k + 1, scoops: [], stage: 'order' });
}

// ---------- Zvenku: zákazník přijde a objedná si ----------
function arrival(job, cust, step) {
  const body = screen(TITLE, { step, cls: 'stall' });
  const prev = job.customers[job.k - 1];
  const view = outside({ who: cust.who, before: prev && { who: prev.who, scoops: prev.flavors }, pet: game.pet });
  const go = el('button', 'math-btn primary', 'Nabrat zmrzlinu');
  go.style.visibility = 'hidden';
  go.addEventListener('click', () => { sound.click(); job.stage = 'pick'; work(); });
  const counter = el('div', 'counter');
  counter.append(go);
  body.append(view, counter);
  later(ARRIVED, () => view.speak('Dobrý den, co si dáte?', overSeller, true));
  later(ARRIVED + 1300, () => {
    view.speak(order(cust), overGuest);
    go.style.visibility = '';
  });
}

// ---------- Emčinýma očima: výběr příchutě ----------
function pick(job, cust, step) {
  const body = screen(TITLE, { step, cls: 'stall' });
  const view = pov(cust.who, { scoops: job.scoops, mood: 'ok' });
  const counter = el('div', 'counter'), tubs = el('div', 'tubs');
  let locked = false;
  for (const id of gen.FLAVORS) {
    const b = el('button', 'tub', `<b>${FLAVOR[id].name}</b><span class="tag">${job.prices[id]}&nbsp;Kč</span>`);
    b.prepend(tub(id));
    b.dataset.flavor = id;
    b.addEventListener('click', () => {
      if (locked) return;
      // kopečky jde nabírat v libovolném pořadí
      const wanted = [...cust.flavors];
      for (const s of job.scoops) wanted.splice(wanted.indexOf(s), 1);
      if (!wanted.includes(id)) {
        sound.wrong();
        view.react('sad');
        return view.speak(`Tuhle ne. ${order(cust)}`, beside);
      }
      job.scoops.push(id);
      sound.click();
      view.react('ok');
      view.speak(order(cust), beside);
      if (wanted.length === 1) {
        view.speak('');
        locked = true;
        job.stage = cust.flavors.length > 1 ? 'sum' : 'change'; // cena jednoho kopečku je na cedulce
        sound.ok();
        later(1300, work);
      }
      save();
    });
    tubs.append(b);
  }
  view.speak(order(cust), beside);
  counter.append(tubs);
  body.append(view, counter);
}

// ---------- Emčinýma očima: kolik to stojí ----------
function price(job, cust, step) {
  const [a, b] = cust.flavors;
  const pa = job.prices[a], pb = job.prices[b];
  const view = pov(cust.who, { scoops: job.scoops, mood: 'ok' });
  view.speak('Kolik to bude stát?', beside);
  solve(screen(TITLE, { step, cls: 'two till' }), {
    say: a === b
      ? `Jeden kopeček ${FLAVOR[a].of} stojí ${pa} Kč. Kolik korun stojí dva?`
      : `Kopeček ${FLAVOR[a].of} stojí ${pa} Kč a kopeček ${FLAVOR[b].of} ${pb} Kč. Kolik korun stojí zmrzlina dohromady?`,
    view,
    ex: gen.plus(pa, pb),
    ctl: control('feed', job),
    right: 'Správně!',
    apply() { job.stage = 'change'; },
    next: work,
  });
}

// ---------- Emčinýma očima: zákazník platí a Emča vrací ----------
function change(job, cust, step) {
  const body = screen(TITLE, { step, cls: 'stall' });
  const ctl = control('feed', job);
  const back = cust.paid - cust.total;
  const view = pov(cust.who, { scoops: job.scoops, given: true, mood: 'ok' });
  const counter = el('div', 'counter paying');
  const left = el('div', 'half'), right = el('div', 'half');
  const help = el('div', 'math-help');
  let locked = true, misses = 0;
  const { tray, total, purse, sum } = coinTray({
    empty: 'Sem dej peníze na vrácení.', total: 'Vracíš', locked: () => locked, onAdd: () => { help.innerHTML = ''; },
  });
  const ok = el('button', 'math-btn primary', 'Vrátit');
  ok.addEventListener('click', () => {
    if (locked) return;
    const s = sum();
    if (s !== back) {
      misses++;
      ctl.miss();
      view.react('sad');
      const near = s > back ? 'To je moc.' : 'To je málo.';
      help.innerHTML = `<p>${near} ${misses < 3 ? glue(`Spočítej ${cust.paid} − ${cust.total}.`) : `Vrátit máš ${back} Kč.`}</p>`;
      return;
    }
    locked = true;
    help.innerHTML = '<p>Přesně!</p>';
    view.speak('Děkuju, na shledanou!', beside);
    ctl.done(() => served(job), work);
  });
  left.append(el('p', 'math-say', glue(`Zmrzlina stojí ${cust.total} Kč a dostáváš ${cust.paid} Kč. Kolik korun vrátíš?`)), help);
  right.append(tray, total, purse, ok);
  counter.append(left, right);
  left.style.visibility = right.style.visibility = 'hidden';
  body.append(view, counter);
  // Emča řekne cenu, zákazník položí peníze na pult a teprve potom se vrací.
  view.speak(`Bude to ${cust.total} Kč, prosím.`, beside, true);
  later(1700, () => {
    locked = false;
    left.style.visibility = right.style.visibility = '';
    view.append(el('span', `paid ${cust.paid === 100 ? 'note' : `coin c${cust.paid}`}`, `${cust.paid}<small>Kč</small>`));
    view.speak(`Tady je ${cust.paid} Kč.`, beside);
    sound.click();
  });
}

// ---------- Výplata ----------
// Večer se vydělává jen na šampon: jakmile na něj peníze stačí, jde se do obchodu.
const bathTime = () => limit.stage(game.pet) === 'bath';
function afterJob() {
  if (bathTime() && data.stock.shampoo) return {};
  if (bathTime() && balance() >= shampooPrice()) return { again: { label: 'Koupit šampon', run: shop } };
  return { again: { label: 'Další brigáda', run: work } };
}

function jobDone(text) {
  finish('Hotová brigáda', text, afterJob());
}
// Brigáda se uzavře hned s výplatou, ne až po pauze.
function closeJob() {
  data.job = null;
  tally('jobs');
  emit('job');
}

// Výplata: za práci a spropitné. S limity jsou peníze jen do denního stropu, potom se platí jídlem.
function payday(job) {
  job.pay ||= gen.makePay();
  const { work: a, tip: b } = job.pay;
  if (!canEarn(data, a + b)) {
    const id = bathTime() && !data.stock.shampoo ? 'shampoo' : 'food'; // ať se večer dá umýt i bez peněz
    data.stock[id] += WARES[id].pack;
    if (id === 'shampoo') data.basket = null; // šampon v košíku už není potřeba
    closeJob();
    save();
    const { species } = game.pet;
    return finish('Hotová brigáda', `Peníze už jsou dnes rozdané. Výplata je balíček: ${wareName(id, species)}. Je doma v zásobách.`,
      { ...afterJob(), picture: icon(wareIcon(id, species)) });
  }
  save();
  const ex = gen.plus(a, b);
  solve(screen('Výplata', { cls: 'two' }), {
    say: `Za práci je ${a} Kč a spropitné je ${b} Kč. Kolik korun dostaneš dohromady?`,
    top: el('div', 'math-ware', `${icon('coin')}<b>výplata</b>`),
    ex,
    ctl: control('feed', job),
    right: `Správně! Výplata je ${ex.result} Kč.`,
    apply() { addEarned(ex.result); closeJob(); },
    next: () => jobDone(`Výplata je ${ex.result} Kč. V peněžence máš ${balance()} Kč.`),
  });
}
