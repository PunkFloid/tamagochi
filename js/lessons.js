// Příklady a brigáda (2. třída). Každý výsledek ve hře opravdu něco změní.
// Rozdělaná práce se pamatuje, takže odchodem se nic neztratí ani nejde získat dvakrát.

import { icon } from './px.js';
import { data, game, save, w } from './state.js';
import { el } from './ui.js';
import * as sound from './sound.js';
import { screen, later, close, petPicture, refreshMeter, finish } from './overlay.js';
import { addEarned, balance, tally } from './rewards.js';
import { emit } from './progress.js';
import * as limit from './limit.js';
import { canEarn } from './pace.js';
import { shampooPrice, shop } from './shop.js';
import { WARES, wareIcon, wareName } from './wares.js';
import * as gen from './mathgen.js';

// Čísla, znaménka a koruny se na konci řádku nerozdělí.
export const glue = (s) => s.replace(/(\d) (?=Kč|korál|[+−=])/g, '$1\u00a0').replace(/([+−=]) (?=[\d?])/g, '$1\u00a0');

const level = data.math; // obtížnost: feed = brigáda, shop = obchod

// Desítky jako tyčky, jednotky jako kostičky: je vidět, co číslo znamená.
function blocks(n) {
  const tens = '<i class="ten"></i>'.repeat(Math.floor(n / 10));
  const ones = '<i class="one"></i>'.repeat(n % 10);
  return `<span class="blocks"><span class="num">${n}</span><span class="rods">${tens}<span class="ones">${ones}</span></span></span>`;
}

// Jeden krok. "work" je uložená práce (nákup nebo brigáda) a pamatuje si i chybu.
export function control(kind, work) {
  return {
    miss() {
      if (!work.wrong) { work.wrong = true; save(); }
      sound.wrong();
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
        tally('solved');
        emit('solved');
      }
      save();
      refreshMeter();
      sound.ok();
      later(1900, next);
    },
  };
}

// ---------- Příklad s číselnou klávesnicí ----------
export function solve(body, { say, ex, top = null, ctl, right, apply, next, onWrong }) {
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
    orders: Array.from({ length: gen.ORDERS }, () => gen.makeOrder(level.feed)), k: 0, wrong: false, pay: null,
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
