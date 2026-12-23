// Brigáda: Emča prodává zmrzlinu. Zvenku je vidět, jak zákazník přijde a objedná si.
// Potom se hra dívá Emčinýma očima: zeptá se na kornoutek nebo kelímek, nabere příchutě, řekne cenu, dostane peníze a vrátí.
// Po třech zákaznících je výplata.

import { icon } from './px.js';
import { data, game, save } from './state.js';
import { el } from './ui.js';
import * as sound from './sound.js';
import { screen, later, finish } from './overlay.js';
import { addPoint, balance, tally, tell } from './rewards.js';
import { REGULAR, completion, visitsOf } from './goals.js';
import { PERSON } from './people.js';
import { emit } from './progress.js';
import * as limit from './limit.js';
import { shampooPrice, shop } from './shop.js';
import { control, coinTray, glue, solve } from './lessons.js';
import { ARRIVED, FLAVOR, HOLDER, beside, holderPicture, outside, overGuest, overSeller, pov, tub } from './stand.js';
import * as gen from './mathgen.js';

const TITLE = 'Zmrzlinárna';

function newJob() {
  const old = data.job;
  // Dřív byla brigáda dílna na korálky. Kdo tam měl hotovo, tomu zůstane výplata.
  const done = old?.orders && old.k >= old.orders.length;
  const stand = done ? { prices: {}, customers: [] } : gen.makeStand(data.math.feed, data.guests, data.visits);
  // než se někdo vrátí, vystřídá se většina ostatních
  data.guests = [...data.guests, ...stand.customers.map((c) => c.who)].slice(-(gen.PEOPLE.length - 6));
  return {
    ...stand,
    k: 0, scoops: [], stage: 'order', wrong: false, pay: done ? old.pay : null,
  };
}

export function work() {
  if (!data.job?.customers) data.job = newJob();
  const job = data.job;
  save();
  if (job.k >= job.customers.length) return payday(job);
  const cust = job.customers[job.k];
  const times = visitsOf(data, cust.who) + 1;
  const step = `Zákazník ${job.k + 1} ze ${job.customers.length}: ${PERSON[cust.who].name}, ${times}. návštěva`;
  if (job.stage === 'order') return arrival(job, cust, step);
  if (job.stage === 'holder') return holder(job, cust, step);
  if (job.stage === 'pick') return pick(job, cust, step);
  if (job.stage === 'sum' || job.stage === 'sum2') return price(job, cust, step);
  return change(job, cust, step);
}

function order({ flavors }) {
  if (flavors.length === 1) return `Prosím jeden kopeček ${FLAVOR[flavors[0]].of}.`;
  const parts = [...new Set(flavors)].map((id) => {
    const n = flavors.filter((f) => f === id).length;
    return `${['', 'kopeček', 'dva kopečky', 'tři kopečky'][n]} ${FLAVOR[id].of}`;
  });
  const last = parts.pop();
  return `Prosím ${parts.length ? `${parts.join(', ')} a ` : ''}${last}.`;
}

// Obslouženo: další zákazník.
function served(job) {
  const { who } = job.customers[job.k];
  data.visits = { ...data.visits, [who]: visitsOf(data, who) + 1 };
  if (data.visits[who] === REGULAR) tell(`Nový stálý host zmrzlinárny: ${PERSON[who].name}!`, true, 'icecream');
  Object.assign(job, { k: job.k + 1, scoops: [], stage: 'order' });
}

// ---------- Zvenku: zákazník přijde a objedná si ----------
function arrival(job, cust, step) {
  const body = screen(TITLE, { step, cls: 'stall' });
  const prev = job.customers[job.k - 1];
  const view = outside({ who: cust.who, before: prev && { who: prev.who, scoops: prev.flavors, holder: prev.holder }, pet: game.pet });
  const go = el('button', 'math-btn primary', 'Nabrat zmrzlinu');
  go.style.visibility = 'hidden';
  go.addEventListener('click', () => { sound.click(); job.stage = 'holder'; work(); });
  const counter = el('div', 'counter');
  counter.append(go);
  body.append(view, counter);
  later(ARRIVED, () => view.speak('Dobrý den, co si dáte?', overSeller, true));
  later(ARRIVED + 1300, () => {
    view.speak(order(cust), overGuest);
    go.style.visibility = '';
  });
}

// ---------- Emčinýma očima: kornoutek, nebo kelímek ----------
function holder(job, cust, step) {
  const body = screen(TITLE, { step, cls: 'stall' });
  const view = pov(cust.who, { holder: null, scoops: [], mood: 'ok' });
  const counter = el('div', 'counter'), row = el('div', 'tubs holders');
  const { into } = HOLDER[cust.holder];
  let locked = false;
  for (const id of gen.HOLDERS) {
    const b = el('button', 'tub', `<b>${HOLDER[id].name}</b>`);
    b.prepend(holderPicture(id));
    b.dataset.holder = id;
    b.addEventListener('click', () => {
      if (locked) return;
      if (id !== cust.holder) {
        sound.wrong();
        view.react('sad');
        return view.speak(`Já chci radši ${into}.`, beside);
      }
      locked = true;
      sound.click();
      job.stage = 'pick';
      work();
    });
    row.append(b);
  }
  row.style.visibility = 'hidden';
  counter.append(row);
  body.append(view, counter);
  view.speak('Do kornoutku, nebo do kelímku?', beside, true);
  later(1600, () => {
    view.speak(`${into[0].toUpperCase()}${into.slice(1)}, prosím.`, beside);
    row.style.visibility = '';
  });
}

// ---------- Emčinýma očima: výběr příchutě ----------
function pick(job, cust, step) {
  const body = screen(TITLE, { step, cls: 'stall' });
  const view = pov(cust.who, { holder: cust.holder, scoops: job.scoops, mood: 'ok' });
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
  const [a, b, c] = cust.flavors;
  const pa = job.prices[a], pb = job.prices[b], pc = job.prices[c];
  const third = job.stage === 'sum2'; // tři kopečky se sčítají na dvakrát
  const view = pov(cust.who, { holder: cust.holder, scoops: job.scoops, mood: 'ok' });
  view.speak('Kolik to bude stát?', beside);
  solve(screen(TITLE, { step, cls: 'two till' }), {
    say: third ? `Dva kopečky jsou za ${pa + pb} Kč a třetí stojí ${pc} Kč. Kolik korun stojí celá zmrzlina?` : c ? `První kopeček stojí ${pa} Kč a druhý ${pb} Kč. Kolik korun stojí tyhle dva?` : a === b
      ? `Jeden kopeček ${FLAVOR[a].of} stojí ${pa} Kč. Kolik korun stojí dva?`
      : `Kopeček ${FLAVOR[a].of} stojí ${pa} Kč a kopeček ${FLAVOR[b].of} ${pb} Kč. Kolik korun stojí zmrzlina dohromady?`,
    view,
    ex: third ? gen.plus(pa + pb, pc) : gen.plus(pa, pb),
    ctl: control('feed', job),
    right: 'Správně!',
    apply() { job.stage = c && !third ? 'sum2' : 'change'; },
    next: work,
  });
}

// ---------- Emčinýma očima: zákazník platí a Emča vrací ----------
function change(job, cust, step) {
  const body = screen(TITLE, { step, cls: 'stall' });
  const ctl = control('feed', job);
  const back = cust.paid - cust.total;
  const view = pov(cust.who, { holder: cust.holder, scoops: job.scoops, given: true, mood: 'ok' });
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
  const [, have, all] = completion(data).rows[2];
  finish('Hotová brigáda', text, { ...afterJob(), note: `Stálí hosté: ${have} z ${all}. Stálým hostem je, kdo přijde ${REGULAR}krát.` });
}
// Brigáda se uzavře hned s výplatou, ne až po pauze.
function closeJob() {
  data.job = null;
  tally('jobs');
  emit('job');
}

// Výplata: za práci a spropitné. Vždycky v penězích, aby bylo na jídlo a šampon.
function payday(job) {
  job.pay ||= gen.makePay();
  const { work: a, tip: b } = job.pay;
  save();
  const ex = gen.plus(a, b);
  solve(screen('Výplata', { cls: 'two' }), {
    say: `Za práci je ${a} Kč a spropitné je ${b} Kč. Kolik korun dostaneš dohromady?`,
    top: el('div', 'math-ware', `${icon('coin')}<b>výplata</b>`),
    ex,
    ctl: control('feed', job),
    right: `Správně! Výplata je ${ex.result} Kč.`,
    apply() { addPoint(ex.result); closeJob(); },
    next: () => jobDone(`Výplata je ${ex.result} Kč. V peněžence máš ${balance()} Kč.`),
  });
}
