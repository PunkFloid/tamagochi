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

// Tři nabízené výsledky: správný a dva z typických chyb.
export function choices(e) {
  const r = e.result;
  const other = e.op === '+' ? e.a - e.b : e.a + e.b;
  const pool = [r + 1, r - 1, r + 10, r - 10, r + 2, r - 2, other]
    .filter((n) => n !== r && n >= 0 && n <= 100);
  const set = new Set([r]);
  while (set.size < 3) set.add(pool[rnd(0, pool.length - 1)]);
  return [...set].sort((x, y) => x - y);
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
  if (Math.random() < TENS) return rnd(Math.ceil(lo / 10), Math.floor(hi / 10)) * 10;
  do { n = rnd(lo, hi); } while (n % 10 === 0);
  return n;
}

// Obchůdek: cena a kolik peněz zákazník dá. Vrací se rozdíl.
export function makeShop(level) {
  const paid = level <= 1 ? 50 : level === 2 ? 100 : [70, 80, 90, 100][rnd(0, 3)];
  const price = level <= 1 ? odd(12, 38) : odd(23, paid - 12);
  return { a: paid, b: price, op: '−', result: paid - price };
}

// Obchůdek, placení: cena, kterou dítě poskládá z mincí.
export function makePrice(level) {
  if (level <= 1) return odd(23, 49);
  if (level === 2) return odd(36, 79);
  return odd(57, 98);
}
