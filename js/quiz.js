// Otázky z češtiny a prvouky (2. třída). Čisté funkce a texty, bez stránky.
// V každé otázce je první odpověď ta správná, před zobrazením se zamíchají.

// Čeština je v bludišti a v chytání písmen, prvouka na výletě (otázky jsou ve world.js).

import { SEASONS, holidayQuestions } from './world.js';
import { season } from './seasons.js';

const HARD = ['H', 'CH', 'K', 'R', 'D', 'T', 'N'];
const SOFT = ['Ž', 'Š', 'Č', 'Ř', 'C', 'J', 'Ď', 'Ť', 'Ň'];
const BOTH = ['B', 'F', 'L', 'M', 'P', 'S', 'V', 'Z'];
export const KINDS = [['tvrdá', HARD], ['měkká', SOFT], ['obojetná', BOTH]];
export const LISTS = 'Tvrdé: h, ch, k, r, d, t, n. Měkké: ž, š, č, ř, c, j, ď, ť, ň. Obojetné: b, f, l, m, p, s, v, z.';

// Chybějící písmeno je v hranatých závorkách. Jen slova po tvrdých a měkkých souhláskách.
const WORDS = [
  'ch[y]ba', 'k[y]tka', 'r[y]ba', 'r[y]bník', 'hor[y]', 'ruk[y]', 'noh[y]', 'mouch[y]', 'rohlík[y]', 'knoflík[y]',
  'h[ý]bat', 'ch[y]trý', 'k[ý]bl', 'r[ý]ma', 'k[y]selý', 't[y]gr', 'mot[ý]l', 'd[ý]ně', 'd[ý]m', 't[ý]den', 'schod[y]',
  'ž[i]rafa', 'š[i]ška', 'č[i]stý', 'ř[í]zek', 'c[i]bule', 'c[i]trón', 'š[í]pek', 'ž[í]žala', 'č[í]slo', 'ř[í]jen',
  'hr[y]', 'jahod[y]', 'hrušk[y]', 'ořech[y]', 'kor[y]to',
  'koš[í]k', 'nož[í]k', 'kuř[í]tko', 'č[i]nka', 'š[i]roký',
  'j[i]skra', 'c[i]hla', 'ř[i]dič', 'ž[i]dle', 'c[i]rkus', 'hod[i]ny', 'd[i]vadlo', 't[i]cho', 'n[i]tka', 't[i]síc',
];

const rnd = (n) => Math.floor(Math.random() * n);
const pick = (list) => list[rnd(list.length)];
export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Vybere otázku, která v poslední době nebyla. Když už byly všechny, vezme jednu z nejdávnějších.
function fresh(list, key, seen) {
  const unseen = list.filter((x) => !seen.includes(key(x)));
  if (unseen.length) return pick(unseen);
  return pick([...list].sort((a, b) => seen.lastIndexOf(key(a)) - seen.lastIndexOf(key(b))).slice(0, Math.ceil(list.length / 4)));
}

// Rozdělí slovo se závorkami na správný tvar, tvar s chybou a vysvětlení.
function spelling(raw) {
  const [, before, letter, after] = raw.match(/^(.*)\[(.)\](.*)$/);
  const long = letter === 'í' || letter === 'ý';
  const soft = letter === 'i' || letter === 'í';
  const cons = (before.endsWith('ch') ? 'ch' : before.slice(-1)).toUpperCase();
  const i = long ? 'í' : 'i', y = long ? 'ý' : 'y';
  const hint = 'DTN'.includes(cons)
    ? `Řekni si to slovo nahlas. ${soft ? `Slyšíš měkké ${{ D: 'Ď', T: 'Ť', N: 'Ň' }[cons]}, proto píšeme ${i}.` : `Slyšíš tvrdé ${cons}, proto píšeme ${y}.`}`
    : `${cons} je ${soft ? 'měkká' : 'tvrdá'} souhláska. Po ní píšeme ${soft ? i : y}.`;
  const other = soft ? y : i;
  return { id: raw, before, letter, after, soft, i, y, hint, right: before + letter + after, wrong: before + other + after };
}

function wordQuestion(seen) {
  const s = spelling(fresh(WORDS, (w) => w, seen));
  return {
    id: s.id,
    subject: 'cz',
    say: 'Které písmeno ve slově chybí?',
    big: `${s.before}_${s.after}`,
    full: s.right,
    right: s.letter,
    options: [s.i, s.y],
    hint: s.hint,
  };
}

// Skákání po obláčcích: dcera ještě neumí vyjmenovaná slova, takže tu nesmí být
// žádné i/y po obojetné souhlásce, ani jinde ve slově (třeba "rohlíky" nebo "tisíc").
const AFTER_BOTH = /[bflmpsvz][\[\]]*[iíyý]/i;
export const CLOUD_WORDS = WORDS.filter((w) => !AFTER_BOTH.test(w) && w !== 'd[ý]m'); // "dím" je také slovo

// Zásoba dvojic obláčků: jedno slovo správně a jiné s chybou. Správné i chybné tvary
// se střídají mezi i a y, takže nejde hádat podle písmene. Dlouho neviděná jdou první.
export function cloudDeck(seen = []) {
  const order = (soft) => shuffle(CLOUD_WORDS.map(spelling).filter((s) => s.soft === soft))
    .sort((a, b) => seen.lastIndexOf(a.id) - seen.lastIndexOf(b.id));
  const piles = [order(false), order(true)];
  const take = (k) => { const s = piles[k].shift(); piles[k].push(s); return s; };
  let kinds = [];
  return () => {
    // čtyři kombinace (správné y/i, chybné y/i) v zamíchaném pořadí
    if (!kinds.length) kinds = shuffle([[0, 0], [0, 1], [1, 0], [1, 1]]);
    const [good, bad] = kinds.pop();
    return { good: take(good), bad: take(bad) };
  };
}

function consonantQuestion() {
  const [kind, list] = pick(KINDS);
  const letter = pick(list);
  if (Math.random() < 0.5) {
    return { id: 'kind-' + letter, subject: 'cz', say: `Jaká je souhláska ${letter}?`, right: kind, options: KINDS.map((k) => k[0]), hint: LISTS };
  }
  const others = KINDS.filter((k) => k[0] !== kind).map((k) => pick(k[1]));
  return { id: 'which-' + letter, subject: 'cz', say: `Která souhláska je ${kind}?`, right: letter, options: shuffle([letter, ...others]), hint: LISTS };
}

const OTHER = 0.1;   // kolik otázek na výletě je z jiného ročního období
const HOLIDAY = 0.4; // jak často se ptát na blízký svátek, když nějaký je

// Dveře v bludišti: jednou tvrdé, měkké a obojetné souhlásky, jinak i/y ve slově.
export function mazeQuestions(seen = [], count = 3) {
  const words = [];
  while (words.length < count - 1) words.push(wordQuestion([...seen, ...words.map((q) => q.id)]));
  return shuffle([...words, consonantQuestion()]);
}

// Otázky na výlet: z tohoto ročního období a o blízkých svátcích, jen občas odjinud.
export function tripQuestions(seen = [], now = new Date(), count = 3) {
  const here = season(now);
  const near = holidayQuestions(now);
  const others = Object.keys(SEASONS).filter((s) => s !== here).flatMap((s) => SEASONS[s]);
  const out = [];
  while (out.length < count) {
    const used = out.map((q) => q.id);
    const from = Math.random() < OTHER ? others : Math.random() < HOLIDAY && near.length ? near : SEASONS[here];
    let list = from.filter((q) => !used.includes(q[0]));
    if (!list.length) list = SEASONS[here].filter((q) => !used.includes(q[0]));
    const [say, right, ...wrong] = fresh(list, (q) => q[0], seen);
    out.push({ id: say, subject: 'pr', say, right, options: shuffle([right, ...wrong]), hint: 'Přečti si otázku ještě jednou.' });
  }
  return out;
}

// Chytání písmen: jaké souhlásky se chytají a které padají mezi nimi.
export function catchRound() {
  const [kind, good] = pick(KINDS);
  return { kind, good, bad: KINDS.filter((k) => k[0] !== kind).flatMap((k) => k[1]) };
}
export const kindOf = (letter) => KINDS.find((k) => k[1].includes(letter))[0];
// "Chytej tvrdé souhlásky"
export const kindPlural = { tvrdá: 'tvrdé', měkká: 'měkké', obojetná: 'obojetné' };
