// Brigáda: Emča prodává zmrzlinu. Zákazník si objedná, ona mu dá správné příchutě
// a spočítá peníze. Po třech zákaznících je výplata.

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
import { FLAVOR, PERSON, guest, tub } from './stand.js';
import * as gen from './mathgen.js';

const TITLE = 'Zmrzlinárna';

function newJob() {
  const old = data.job;
  // Dřív byla brigáda dílna na korálky. Kdo tam měl hotovo, tomu zůstane výplata.
  const done = old?.orders && old.k >= old.orders.length;
  return {
    ...(done ? { prices: {}, customers: [] } : gen.makeStand(data.math.feed)),
    k: 0, scoops: [], stage: 'pick', wrong: false, pay: done ? old.pay : null,
  };
}

export function work() {
  if (!data.job?.customers) data.job = newJob();
  const job = data.job;
  save();
  if (job.k >= job.customers.length) return payday(job);
  const cust = job.customers[job.k];
  const step = `Zákazník ${job.k + 1} ze ${job.customers.length}`;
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
  Object.assign(job, { k: job.k + 1, scoops: [], stage: 'pick' });
}

// ---------- Výběr příchutě ----------
function pick(job, cust, step) {
  const body = screen(TITLE, { step, cls: 'two' });
  const left = el('div', 'half'), right = el('div', 'half');
  const picture = el('div');
  const help = el('div', 'math-help');
  const tubs = el('div', 'tubs');
  let locked = false;
  const show = (mood) => picture.replaceChildren(guest(cust.who, job.scoops, mood));
  for (const id of gen.FLAVORS) {
    const b = el('button', 'tub', `<b>${FLAVOR[id].name}</b><span class="tag">${job.prices[id]}&nbsp;Kč</span>`);
    b.prepend(tub(id));
    b.dataset.flavor = id;
    b.addEventListener('click', () => {
      if (locked) return;
      // kopečky jde nabírat v libovolném pořadí
      const left = [...cust.flavors];
      for (const s of job.scoops) left.splice(left.indexOf(s), 1);
      if (!left.includes(id)) {
        sound.wrong();
        help.innerHTML = `<p>Tuhle ne. Přečti si ještě jednou, co si ${PERSON[cust.who].name.toLowerCase()} přeje.</p>`;
        return show('sad');
      }
      job.scoops.push(id);
      save();
      sound.click();
      help.innerHTML = '';
      show();
      if (left.length > 1) return;
      locked = true;
      help.innerHTML = '<p>Výborně! Teď peníze.</p>';
      job.stage = cust.kind === 'change' ? 'change' : 'sum';
      save();
      sound.ok();
      later(1200, work);
    });
    tubs.append(b);
  }
  show();
  left.append(picture, el('p', 'math-say bubble', order(cust)), help);
  right.append(tubs);
  body.append(left, right);
}

// ---------- Kolik to stojí ----------
function price(job, cust, step) {
  const [a, b] = cust.flavors;
  const pa = job.prices[a], pb = job.prices[b];
  solve(screen(TITLE, { step, cls: 'two' }), {
    say: a === b
      ? `Jeden kopeček ${FLAVOR[a].of} stojí ${pa} Kč. Kolik korun stojí dva?`
      : `Kopeček ${FLAVOR[a].of} stojí ${pa} Kč a kopeček ${FLAVOR[b].of} ${pb} Kč. Kolik korun stojí zmrzlina dohromady?`,
    top: guest(cust.who, job.scoops),
    ex: gen.plus(pa, pb),
    ctl: control('feed', job),
    right: cust.kind === 'sum' ? `Správně! Zmrzlina stojí ${cust.total} Kč a je prodaná.` : `Správně! Zmrzlina stojí ${cust.total} Kč.`,
    apply() {
      if (cust.kind === 'sum') served(job);
      else job.stage = 'change';
    },
    next: work,
  });
}

// ---------- Vrácení peněz mincemi ----------
function change(job, cust, step) {
  const body = screen(TITLE, { step, cls: 'two' });
  const ctl = control('feed', job);
  const back = cust.paid - cust.total;
  const left = el('div', 'half'), right = el('div', 'half');
  const picture = el('div', '');
  const help = el('div', 'math-help');
  let locked = false, misses = 0;
  const show = (mood) => picture.replaceChildren(guest(cust.who, job.scoops, mood));
  const { tray, total, purse, sum } = coinTray({
    empty: 'Sem dej peníze na vrácení.', total: 'Vracíš', locked: () => locked, onAdd: () => { help.innerHTML = ''; show(); },
  });
  const ok = el('button', 'math-btn primary', 'Vrátit');
  ok.addEventListener('click', () => {
    if (locked) return;
    const s = sum();
    if (s !== back) {
      misses++;
      ctl.miss();
      show('sad');
      const near = s > back ? 'To je moc.' : 'To je málo.';
      help.innerHTML = `<p>${near} ${misses < 3 ? glue(`Spočítej ${cust.paid} − ${cust.total}.`) : `Vrátit máš ${back} Kč.`}</p>`;
      return;
    }
    locked = true;
    help.innerHTML = '<p>Přesně! Zákazník děkuje.</p>';
    ctl.done(() => served(job), work);
  });
  show();
  left.append(picture, el('p', 'math-say', glue(`Zmrzlina stojí ${cust.total} Kč. ${PERSON[cust.who].name} ti dává ${cust.paid} Kč. Kolik korun vrátíš?`)), help);
  right.append(tray, total, purse, ok);
  body.append(left, right);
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
