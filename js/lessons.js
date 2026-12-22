// Počítání jako součást péče (2. třída). Každý výsledek ve hře opravdu něco změní:
// na brigádě se nasypou korálky a přibudou koruny, v obchůdku koruny ubydou.
// Rozdělaná práce se pamatuje, takže odchodem se nic neztratí ani nejde získat dvakrát.

import { icon } from './px.js';
import { data, game, save, w } from './state.js';
import { el } from './ui.js';
import * as sound from './sound.js';
import { screen, later, close, petPicture, refreshMeter, finish } from './overlay.js';
import { addPractice, tally } from './rewards.js';
import { emit } from './progress.js';
import * as gen from './mathgen.js';

// Čísla, znaménka a koruny se na konci řádku nerozdělí.
const glue = (s) => s.replace(/(\d) (?=Kč|korál|[+−=])/g, '$1\u00a0').replace(/([+−=]) (?=[\d?])/g, '$1\u00a0');

const COINS = [50, 20, 10, 5, 2, 1];
const level = data.math; // obtížnost: feed = brigáda, shop = obchůdek

// Desítky jako tyčky, jednotky jako kostičky: je vidět, co číslo znamená.
function blocks(n) {
  const tens = '<i class="ten"></i>'.repeat(Math.floor(n / 10));
  const ones = '<i class="one"></i>'.repeat(n % 10);
  return `<span class="blocks"><span class="num">${n}</span><span class="rods">${tens}<span class="ones">${ones}</span></span></span>`;
}

// Jeden krok. "work" je uložená práce (nákup nebo brigáda) a pamatuje si i chybu.
function control(kind, work) {
  return {
    miss() {
      if (!work.wrong) { work.wrong = true; save(); }
      sound.boing();
      emit('miss');
    },
    // apply() se provede hned, ne až po pauze, aby o výsledek nešlo přijít.
    done(apply, next) {
      const first = !work.wrong;
      const a = gen.adapt(level[kind], level[kind + 'Streak'] || 0, first);
      level[kind] = a.level;
      level[kind + 'Streak'] = a.streak;
      work.wrong = false;
      apply();
      if (first) {
        addPractice();
        tally('solved');
        emit('solved');
      }
      save();
      refreshMeter();
      sound.star();
      later(1900, next);
    },
  };
}

// ---------- Příklad s číselnou klávesnicí ----------
function solve(body, { say, ex, top = null, ctl, right, apply, next, onWrong }) {
  const left = el('div', 'half');
  const pad = el('div', 'half pad');
  const who = petPicture();
  const help = el('div', 'math-help');
  const sum = el('div', 'math-big', `<span>${ex.a} ${ex.op} ${ex.b} =</span><span class="q">?</span>`);
  const row = el('div', 'with-pet');
  row.append(who);
  if (top) row.append(top);
  left.append(row, el('p', 'math-say', glue(say)), sum, help);
  body.append(left, pad);

  const q = sum.querySelector('.q');
  let typed = '';
  let misses = 0;
  let locked = false;
  const show = () => { q.textContent = typed || '?'; ok.disabled = !typed; };
  const key = (label, cls, run) => {
    const b = el('button', 'key ' + cls, label);
    b.addEventListener('click', () => { if (!locked) { sound.click(); run(); } });
    pad.append(b);
    return b;
  };
  const digit = (n) => key(String(n), '', () => { if (typed.length < 3) typed = typed === '0' ? String(n) : typed + n; show(); });
  for (let n = 1; n <= 9; n++) digit(n);
  const erase = key('⌫', 'soft', () => { typed = typed.slice(0, -1); show(); });
  erase.setAttribute('aria-label', 'Smazat číslici');
  digit(0);
  const ok = key('OK', 'primary', () => {
    if (Number(typed) === ex.result) {
      locked = true;
      sum.classList.add('right');
      help.innerHTML = `<p>${right}</p>`;
      who.react('happy');
      ctl.done(apply, next);
      return;
    }
    misses++;
    ctl.miss();
    who.react('sad');
    const near = Number(typed) > ex.result ? 'To je moc.' : 'To je málo.';
    help.innerHTML = misses < 3
      ? `<p>${near} ${glue(gen.hint(ex))}</p><div class="pair">${blocks(ex.a)}<span class="sign">${ex.op}</span>${blocks(ex.b)}</div>`
      : `<p>Výsledek je ${ex.result}. Napiš ho a jdeme dál.</p>`;
    onWrong?.();
    typed = '';
    show();
  });
  show();
}

// ---------- Obchůdek ----------
const WARES = {
  food: () => (w().species === 'dog' ? { ic: 'bone', name: 'kostičky', acc: 'kostičky', cost: 'stojí' } : { ic: 'fish', name: 'rybičky', acc: 'rybičky', cost: 'stojí' }),
  shampoo: () => ({ ic: 'shampoo', name: 'šampon', acc: 'šampon', cost: 'stojí' }),
};
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const wareCard = (t, price) => el('div', 'math-ware', `${icon(t.ic)}<b>${t.name}</b><span class="tag">${price} Kč</span>`);

// kind = 'food' nebo 'shampoo'. onBought() proběhne ve chvíli, kdy je nákup hotový.
export function shop(kind, onBought, done) {
  const job = data.shopping[kind] || (data.shopping[kind] = { price: gen.makePrice(kind, level.shop), step: 'pay', wrong: false });
  save();
  const t = WARES[kind]();
  if (job.step === 'pay' && data.money < job.price) return missing(job, t);
  if (job.step === 'pay') return pay(job, t, () => shop(kind, onBought, done));
  const ex = gen.restExample(data.money, job.price);
  solve(screen('Obchůdek', { step: 'Krok 2 ze 2', cls: 'two' }), {
    say: `V pokladničce bylo ${ex.a} Kč. ${capital(t.name)} ${t.cost} ${ex.b} Kč. Kolik korun zbylo?`,
    top: wareCard(t, job.price),
    ex,
    ctl: control('shop', job),
    right: `Správně! V pokladničce teď je ${ex.result} Kč.`,
    apply() {
      data.money = ex.result;
      delete data.shopping[kind];
      onBought();
    },
    next() { close(); done(); },
  });
}

function toWork(text) {
  finish('Obchůdek', text, { again: { label: 'Jít na brigádu', run: () => work() } });
}

function missing(job, t) {
  const ex = gen.missingExample(data.money, job.price);
  const text = `Do nákupu chybí ${ex.result} Kč. Vydělat se dá na brigádě.`;
  if (!data.money || job.askedAt === data.money) return toWork(text);
  solve(screen('Obchůdek', { cls: 'two' }), {
    say: `${capital(t.name)} ${t.cost} ${ex.a} Kč, ale v pokladničce je jen ${ex.b} Kč. Kolik korun chybí?`,
    top: wareCard(t, job.price),
    ex,
    ctl: control('shop', job),
    right: `Správně, chybí ${ex.result} Kč.`,
    apply() { job.askedAt = data.money; },
    next: () => toWork(text),
  });
}

function pay(job, t, next) {
  const body = screen('Obchůdek', { step: 'Krok 1 ze 2', cls: 'two' });
  const ctl = control('shop', job);
  const { price } = job;
  const paid = [];
  let locked = false;
  const sum = () => paid.reduce((a, b) => a + b, 0);
  const left = el('div', 'half'), right = el('div', 'half');
  const tray = el('div', 'math-tray'), total = el('div', 'math-total');
  const help = el('div', 'math-help'), purse = el('div', 'math-purse');
  const coin = (v) => `<span class="coin c${v}">${v}<small>Kč</small></span>`;
  const show = () => {
    tray.innerHTML = paid.length ? '' : '<em>Sem přijdou mince.</em>';
    paid.forEach((v, k) => {
      const b = el('button', 'coin-btn', coin(v));
      b.setAttribute('aria-label', `Vrátit ${v} korun`);
      b.addEventListener('click', () => { if (locked) return; paid.splice(k, 1); sound.click(); show(); });
      tray.appendChild(b);
    });
    total.textContent = `Na pultu je ${sum()} Kč.`;
  };
  for (const v of COINS) {
    const b = el('button', 'coin-btn', coin(v));
    b.addEventListener('click', () => {
      if (locked || paid.length >= 14) return;
      paid.push(v);
      sound.click();
      help.innerHTML = '';
      show();
    });
    purse.appendChild(b);
  }
  const ok = el('button', 'math-btn primary', 'Zaplatit');
  ok.addEventListener('click', () => {
    if (locked) return;
    const s = sum();
    if (s !== price) {
      ctl.miss();
      help.innerHTML = s < price
        ? `<p>Ještě to nestačí. Na pultu je ${s} Kč a potřebuješ ${price} Kč.</p>`
        : '<p>To je moc. Vezmi si nějakou minci z pultu zpátky.</p>';
      return;
    }
    locked = true;
    help.innerHTML = '<p>Přesně! Teď spočítej, kolik zbylo.</p>';
    body.querySelector('.math-ware').classList.add('bought');
    // Nejméně mincí: vždy vzít největší, která se ještě vejde.
    let rest = price, fewest = 0;
    for (const v of COINS) { fewest += Math.floor(rest / v); rest %= v; }
    ctl.done(() => { job.step = 'rest'; if (paid.length === fewest) emit('paid-min'); }, next);
  });
  left.append(petPicture(), wareCard(t, price), el('p', 'math-say', glue(`Kup ${t.acc}. Zaplať přesně ${price} Kč.`)), help);
  right.append(tray, total, purse, ok);
  body.append(left, right);
  show();
}

// ---------- Brigáda: dílna na korálky ----------
// Krabička 10 × 10. První skupina korálků je červená, druhá modrá.
function beadBox(first, second = 0) {
  const box = el('div', 'beads');
  box.fill = (a, b) => {
    box.innerHTML = Array.from({ length: 100 }, (_, k) => `<i class="${k < a ? 'a' : k < a + b ? 'b' : ''}"></i>`).join('');
  };
  box.fill(first, second);
  return box;
}
const beadWord = (n) => gen.plural(n, 'korálek', 'korálky', 'korálků');

const ORDER_TEXT = {
  add: (e) => `V krabičce je ${beadWord(e.a)}. Přisypeme ještě ${beadWord(e.b)}. Kolik jich bude dohromady?`,
  fill: (e) => `Do krabičky se má dát ${beadWord(e.a)}. Zatím je tam ${e.b}. Kolik jich ještě přidáme?`,
  take: (e) => `V krabičce je ${beadWord(e.a)}. Na náramky jich použijeme ${e.b}. Kolik jich zbude?`,
};

export function work() {
  const job = data.job || (data.job = {
    orders: Array.from({ length: gen.ORDERS }, () => gen.makeOrder(level.feed)), k: 0, wrong: false, pay: 0,
  });
  save();
  if (job.k >= job.orders.length) return payday(job);
  const ex = job.orders[job.k];
  const start = ex.kind === 'fill' ? ex.b : ex.a;
  const box = beadBox(start);
  solve(screen('Dílna na korálky', { step: `Objednávka ${job.k + 1} ze ${job.orders.length}`, cls: 'two' }), {
    say: ORDER_TEXT[ex.kind](ex),
    top: box,
    ex,
    ctl: control('feed', job),
    right: { add: 'Správně! Krabička je připravená.', fill: 'Správně! Krabička je akorát plná.', take: 'Správně! Náramky jsou hotové.' }[ex.kind],
    apply() {
      job.k++;
      if (ex.kind === 'add') box.fill(ex.a, ex.b);
      else if (ex.kind === 'fill') box.fill(ex.b, ex.result);
      else box.fill(ex.result, 0);
    },
    next: work,
  });
}

function jobDone(text) {
  finish('Hotová brigáda', text, { again: { label: 'Další brigáda', run: work } });
}
// Brigáda se uzavře hned s výplatou, ne až po pauze.
function closeJob() {
  data.job = null;
  tally('jobs');
  emit('job');
}

function payday(job) {
  if (!job.pay) job.pay = gen.makePay(data.money);
  const full = !job.pay;
  if (full || !data.money) { // není co sčítat
    data.money += job.pay;
    closeJob();
    save();
    return jobDone(full ? 'Děkujeme za pomoc! Pokladnička už je skoro plná, tak si rovnou zajděte nakoupit.' : `Výplata je ${data.money} Kč. Je v pokladničce.`);
  }
  save();
  const ex = gen.payExample(data.money, job.pay);
  solve(screen('Výplata', { cls: 'two' }), {
    say: `V pokladničce je ${ex.a} Kč. Výplata je ${ex.b} Kč. Kolik korun to bude dohromady?`,
    top: el('div', 'math-ware', `${icon('coin')}<b>výplata</b><span class="tag">${ex.b} Kč</span>`),
    ex,
    ctl: control('feed', job),
    right: `Správně! V pokladničce je teď ${ex.result} Kč.`,
    apply() { data.money = ex.result; closeJob(); },
    next: () => jobDone(`${game.pet.name} má radost. V pokladničce je ${data.money} Kč.`),
  });
}
