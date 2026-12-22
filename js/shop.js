// Obchod: nákup jídla, pití a šamponu do zásoby. Odtud se jde i na brigádu a pro věci a oblečení.
// Košík i rozdělané placení se pamatují, odchodem se nic neztratí.

import * as sound from './sound.js';
import * as gen from './mathgen.js';
import { icon } from './px.js';
import * as limit from './limit.js';
import { data, game, save, w } from './state.js';
import { el } from './ui.js';
import { screen, close, petPicture, finish } from './overlay.js';
import { hasCloset, spend, balance } from './rewards.js';
import { emit, shopTask } from './progress.js';
import { control, glue, solve, work } from './lessons.js';
import { openHub, openWardrobe } from './panels.js';
import { WARES, wareIcon, wareName } from './wares.js';

const MOST = 2; // kolik balíčků se vejde do košíku
const name = (id) => wareName(id, w().species);
const pic = (id) => icon(wareIcon(id, w().species));
const priceOf = (id) => (data.prices[id] ??= gen.makePrice(id, data.math.shop));
const totalOf = (items) => items.reduce((sum, id) => sum + priceOf(id), 0);

// Večer před koupelí se smí koupit jen šampon, a jen když došel.
const bathTime = () => limit.stage(game.pet) === 'bath';
export const shampooPrice = () => priceOf('shampoo');

export function shop() {
  const cart = data.basket || (data.basket = { items: [], step: null, wrong: false });
  if (bathTime()) eveningCart(cart);
  if (cart.step && balance() >= totalOf(cart.items)) return checkout();
  cart.step = null; // peníze mezitím ubyly, košík zůstává
  shelf();
}

// Ostatní zboží se večer z košíku vrátí. Zaplacené ještě není, takže se nic neztratí.
function eveningCart(cart) {
  game.errand = true;
  if (cart.items.length === 1 && cart.items[0] === 'shampoo') return;
  cart.items = cart.items.includes('shampoo') ? ['shampoo'] : [];
  cart.step = null;
}

// ---------- Regál a košík ----------
function shelf(message = '') {
  const cart = data.basket;
  const evening = bathTime();
  if (evening) eveningCart(cart);
  const body = screen('Obchod', { cls: 'shop' });
  const goods = el('div', 'goods');
  for (const id of evening ? ['shampoo'] : Object.keys(WARES)) {
    const home = data.stock[id];
    const b = el('button', 'good', `${pic(id)}<b>${name(id)}</b><span>${WARES[id].unit}</span><span class="tag">${priceOf(id)}&nbsp;Kč</span><small>doma: ${home}</small>`);
    b.addEventListener('click', () => {
      sound.click();
      if (evening && cart.items.length) return shelf('Na dnešní koupel stačí jeden šampon.');
      if (cart.items.length >= MOST) return shelf('Do košíku se vejdou jen dva balíčky.');
      if (totalOf([...cart.items, id]) > gen.MAX_BASKET) return shelf(`Do košíku se vejde nákup nejvýš za ${gen.MAX_BASKET} Kč.`);
      cart.items.push(id);
      save();
      shelf();
    });
    goods.append(b);
  }
  const row = el('div', 'cart', icon('basket'));
  if (!cart.items.length) row.append(el('span', 'hint', evening ? 'Večer se kupuje jen šampon.' : 'Vyber, co chceš koupit.'));
  cart.items.forEach((id, k) => {
    const b = el('button', 'in-cart', `${pic(id)}<span>${priceOf(id)}&nbsp;Kč</span>`);
    b.setAttribute('aria-label', `Vrátit ${name(id)}`);
    b.addEventListener('click', () => { sound.click(); cart.items.splice(k, 1); save(); shelf(); });
    row.append(b);
  });
  const pay = el('button', 'math-btn primary', 'Zaplatit');
  pay.disabled = !cart.items.length;
  pay.addEventListener('click', () => { sound.click(); toCounter(); });
  row.append(pay);

  const more = el('div', 'shop-more');
  const door = (ic, label, about, run) => {
    const b = el('button', 'door', `${icon(ic)}<span><b>${label}</b>${about}</span>`);
    b.addEventListener('click', () => { sound.click(); run(); });
    more.append(b);
  };
  if (!evening || balance() < shampooPrice()) door('beads', 'Brigáda', evening ? 'Vydělej si na šampon.' : 'Vydělej si peníze.', work);
  if (!evening) door('bed', 'Pokojíček', 'Věci, koberce, tapety.', () => { close(); openHub('room'); });
  if (!evening && hasCloset()) door('bow', 'Oblečení', 'Šatník pro parádu.', () => { close(); openWardrobe(); });
  body.append(goods, row, el('div', 'math-help', message ? `<p>${message}</p>` : ''), more);
}

// ---------- Placení ----------
function toCounter() {
  const cart = data.basket;
  const total = totalOf(cart.items);
  const missing = total - balance();
  if (missing > 0) {
    const asked = `${total}/${balance()}`;
    if (!balance() || cart.asked === asked) return toWork(missing);
    return solve(screen('Obchod', { cls: 'two' }), {
      say: `Nákup stojí ${total} Kč, ale máš jen ${balance()} Kč. Kolik korun chybí?`,
      top: receipt(cart.items),
      ex: gen.minus(total, balance()),
      ctl: control('shop', cart),
      right: `Správně, chybí ${missing} Kč.`,
      apply() { cart.asked = asked; },
      next: () => toWork(missing),
    });
  }
  cart.step = cart.items.length > 1 ? 'sum' : 'pay';
  // Jednou se platí mincemi, podruhé se počítá, kolik peněz zbude. Úkol o mincích má přednost.
  data.payTurn = !data.payTurn;
  const paper = balance() >= 100 ? 100 : balance();
  cart.coins = data.payTurn || shopTask() || paper === total;
  save();
  checkout();
}

function toWork(missing) {
  finish('Obchod', `Do nákupu chybí ${missing} Kč. Vydělat si je můžeš na brigádě.`, { again: { label: 'Jít na brigádu', run: work }, home: { label: 'Zpátky do obchodu', run: shop }, glad: false });
}

function receipt(items) {
  return el('div', 'math-ware', items.map((id) => `<span class="line">${pic(id)}<span class="tag">${priceOf(id)}&nbsp;Kč</span></span>`).join(''));
}

function checkout() {
  const cart = data.basket;
  const { items } = cart;
  const total = totalOf(items);
  const step = items.length > 1 ? (cart.step === 'sum' ? 'Krok 1 ze 2' : 'Krok 2 ze 2') : '';
  if (cart.step === 'sum') {
    const [a, b] = items;
    return solve(screen('Obchod', { step, cls: 'two' }), {
      say: a === b ? `V košíku jsou dva stejné balíčky, každý za ${priceOf(a)} Kč. Kolik stojí dohromady?`
        : `V košíku jsou dva balíčky: ${name(a)} za ${priceOf(a)} Kč a ${name(b)} za ${priceOf(b)} Kč. Kolik stojí dohromady?`,
      top: receipt(items),
      ex: gen.plus(priceOf(a), priceOf(b)),
      ctl: control('shop', cart),
      right: `Správně! Nákup stojí ${total} Kč.`,
      apply() { cart.step = 'pay'; },
      next: checkout,
    });
  }
  const paper = balance() >= 100 ? 100 : balance();
  if (cart.coins || paper === total) return payCoins(step, total);
  const ex = gen.minus(paper, total);
  solve(screen('Obchod', { step, cls: 'two' }), {
    say: paper === 100 ? `Nákup stojí ${total} Kč. Zaplatíš stokorunou. Kolik korun ti prodavač vrátí?`
      : `Máš ${paper} Kč. Nákup stojí ${total} Kč. Kolik korun ti zbude?`,
    top: receipt(items),
    ex,
    ctl: control('shop', cart),
    right: 'Správně! Nákup je tvůj.',
    apply: bought,
    next: atHome,
  });
}

// Nákup se uloží domů hned, ne až po pauze.
let last = [];
function bought() {
  const { items } = data.basket;
  spend(totalOf(items));
  last = items;
  for (const id of items) data.stock[id] += WARES[id].pack;
  for (const id of items) delete data.prices[id]; // příště bude jiná cena
  data.basket = null;
}

function atHome() {
  const what = last[0] === last[1] ? `${name(last[0])} (dva balíčky)` : last.map(name).join(' a ');
  finish('Obchod', `Nákup je doma: ${what}. V peněžence máš ${balance()} Kč.`, bathTime() ? {} : { again: { label: 'Nakupovat dál', run: shop } });
}

// ---------- Placení mincemi ----------
const COINS = [50, 20, 10, 5, 2, 1];

function payCoins(step, price) {
  const cart = data.basket;
  const body = screen('Obchod', { step, cls: 'two' });
  const ctl = control('shop', cart);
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
    help.innerHTML = '<p>Přesně! Nákup je tvůj.</p>';
    body.querySelector('.math-ware').classList.add('bought');
    // Nejméně mincí: vždy vzít největší, která se ještě vejde.
    let rest = price, fewest = 0;
    for (const v of COINS) { fewest += Math.floor(rest / v); rest %= v; }
    ctl.done(() => { bought(); if (paid.length === fewest) emit('paid-min'); }, atHome);
  });
  left.append(petPicture(), receipt(cart.items), el('p', 'math-say', glue(`Zaplať přesně ${price} Kč.`)), help);
  right.append(tray, total, purse, ok);
  body.append(left, right);
  show();
}
