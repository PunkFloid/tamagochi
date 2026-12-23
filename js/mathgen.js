// Příklady na sčítání a odčítání do 100 (2. třída). Čisté funkce, bez stránky.

const TENS = 0.15;
export const MAX_LEVEL = 3;
export const START_LEVEL = 2;

const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

// Většinou libovolná čísla, občas (TENS) i celé desítky.
// Úrovně:
// 1 přes desítku s jednotkami (48+7), nebo dvojciferná bez přechodu (43+25),
// 2 dvojciferná přes desítku (46+27), 3 totéž s většími čísly (57+38).
export function makeExample(level, plus = Math.random() < 0.5) {
  let a, b;
  if (Math.random() < TENS) {
    a = rnd(2, 7) * 10;
    b = rnd(1, 9 - a / 10) * 10;
  } else if (level <= 1) {
    if (Math.random() < 0.5) {
      const o = rnd(2, 9);
      a = rnd(1, 8) * 10 + o;
      b = rnd(11 - o, 9);
    } else {
      const t = rnd(1, 7), o = rnd(1, 8);
      a = t * 10 + o;
      b = rnd(1, 8 - t) * 10 + rnd(1, 9 - o);
    }
  } else {
    const o = rnd(2, 9);
    const t = level === 2 ? rnd(1, 7) : rnd(2, 6);
    const tb = level === 2 ? rnd(1, 8 - t) : rnd(Math.max(2, 5 - t), 8 - t);
    a = t * 10 + o;
    b = tb * 10 + rnd(11 - o, 9);
  }
  // Odčítání je "pozpátku" stejný příklad, takže obtížnost zůstane.
  return plus ? { a, b, op: '+', result: a + b } : { a: a + b, b, op: '−', result: a };
}

// Nápověda po chybě: rozklad na kroky.
export function hint(e) {
  const s = e.op === '+' ? 1 : -1;
  const sign = e.op;
  const tens = Math.floor(e.b / 10) * 10;
  const ones = e.b % 10;
  if (e.a % 10 === 0 && !ones) {
    return `Spočítej jen desítky: ${e.a / 10} ${sign} ${tens / 10} = ? K výsledku pak připiš nulu.`;
  }
  const steps = [];
  let at = e.a;
  if (tens) { steps.push(`${at} ${sign} ${tens} = ${at + s * tens}`); at += s * tens; }
  if (ones) {
    const room = e.op === '+' ? 10 - (at % 10) : at % 10;
    if (room > 0 && ones > room) {
      steps.push(`${at} ${sign} ${room} = ${at + s * room}`);
      at += s * room;
      steps.push(`${at} ${sign} ${ones - room} = ?`);
    } else {
      steps.push(`${at} ${sign} ${ones} = ?`);
    }
  } else {
    steps[steps.length - 1] = `${e.a} ${sign} ${tens} = ?`;
  }
  if (steps.length === 1) return `Pomůžou ti kostičky pod příkladem: ${steps[0]}`;
  return 'Zkus to po krocích: ' + steps.join(', pak ');
}

// Obtížnost: tři příklady po sobě napoprvé = těžší, dva po sobě s chybou = lehčí.
export function adapt(level, streak, firstTry) {
  streak = firstTry ? Math.max(0, streak) + 1 : Math.min(0, streak) - 1;
  if (streak >= 3) return { level: Math.min(MAX_LEVEL, level + 1), streak: 0 };
  if (streak <= -2) return { level: Math.max(1, level - 1), streak: 0 };
  return { level, streak };
}

// Číslo z rozsahu, které není celá desítka.
function odd(lo, hi) {
  let n;
  if (Math.random() < TENS && Math.ceil(lo / 10) <= Math.floor(hi / 10)) return rnd(Math.ceil(lo / 10), Math.floor(hi / 10)) * 10;
  do { n = rnd(lo, hi); } while (n % 10 === 0);
  return n;
}

// ---------- Obchod ----------
// Ceny balíčků podle úrovně. Do košíku se vejde nákup nejvýš za 100 Kč, takže se počítá do 100.
export const MAX_BASKET = 100;
const PRICES = {
  food: [[14, 29], [17, 38], [24, 46]],
  milk: [[11, 19], [13, 28], [16, 37]],
  treat: [[11, 18], [12, 24], [14, 29]],
  shampoo: [[19, 34], [26, 45], [34, 52]],
};
export const makePrice = (kind, level) => odd(...PRICES[kind][level - 1]);
export const plus = (a, b) => ({ a, b, op: '+', result: a + b });
export const minus = (a, b) => ({ a, b, op: '−', result: a - b });

// ---------- Brigáda u zmrzlinového stánku ----------
// Tři zákazníci a výplata. Ceny kopečků platí pro celou brigádu.
export const FLAVORS = ['vanilla', 'choco', 'strawberry', 'lemon', 'pistachio', 'blueberry'];
export const HOLDERS = ['cone', 'cup'];
// Vzhled zákazníků je v people.js.
export const PEOPLE = ['boy', 'girl', 'mum', 'dad', 'grandma', 'grandpa', 'capboy', 'curly', 'princess', 'spiky', 'schoolgirl', 'chef',
  'police', 'fireman', 'doctor', 'builder', 'tourist', 'gardener', 'punk', 'painter', 'sailor', 'runner', 'scarf', 'boss'];
const SCOOP = [[6, 14], [12, 24], [18, 34]]; // cena kopečku podle úrovně
const NOTES = [20, 50, 100];

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export const THREE_FROM = 2; // kdo už u stánku byl tolikrát, chce tři kopečky
// Jeden zákazník chce jeden kopeček, dva chtějí dva, a kdo chodí často, chce tři.
// Každý platí mincí nebo bankovkou větší než cena. seen = kdo u stánku byl naposledy, ten teď nepřijde.
// visits = kolikrát kdo přišel. Přednost má ten, kdo byl nejméněkrát.
export function makeStand(level, seen = [], visits = {}) {
  const prices = Object.fromEntries(FLAVORS.map((f) => [f, odd(...SCOOP[level - 1])]));
  const been = (p) => visits[p] || 0;
  const who = shuffle(PEOPLE.filter((p) => !seen.includes(p))).sort((a, b) => been(a) - been(b));
  const sum = (flavors) => flavors.reduce((all, f) => all + prices[f], 0);
  const customers = shuffle([1, 2, 2]).map((few, i) => {
    const scoops = been(who[i]) >= THREE_FROM ? 3 : few;
    let flavors = Array.from({ length: scoops }, () => FLAVORS[rnd(0, FLAVORS.length - 1)]);
    // pořád se počítá do sta: když je to moc, vezme si nejlevnější, a kdyby ani to nestačilo, jen dva
    if (sum(flavors) >= 100) flavors = Array(3).fill([...FLAVORS].sort((a, b) => prices[a] - prices[b])[0]);
    if (sum(flavors) >= 100) flavors.pop();
    const total = sum(flavors);
    return { who: who[i], holder: HOLDERS[rnd(0, 1)], flavors, total, paid: NOTES.find((n) => n > total) };
  });
  return { prices, customers };
}

// Výplata má dvě části, které se sečtou: za práci a spropitné.
export const makePay = () => ({ work: odd(17, 27), tip: odd(11, 18) });

// Tvary slova podle počtu: 1 korálek, 3 korálky, 27 korálků.
export const plural = (n, one, few, many) => `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
