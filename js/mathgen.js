// Příklady na sčítání a odčítání do 100 (2. třída). Čisté funkce, bez stránky.

export const MAX_LEVEL = 5;
export const ROUND = 5; // příkladů v jednom kole

const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

// Úrovně: 1 celé desítky, 2 bez přechodu (jednotky nebo desítky),
// 3 dvojciferná bez přechodu, 4 jednotky s přechodem, 5 dvojciferná s přechodem.
export function makeExample(level, plus = Math.random() < 0.5) {
  let a, b;
  if (level <= 1) {
    a = rnd(1, 8) * 10;
    b = rnd(1, (100 - a) / 10) * 10;
  } else if (level === 2) {
    a = rnd(1, 7) * 10 + rnd(1, 8);
    b = Math.random() < 0.5 ? rnd(1, 9 - (a % 10)) : rnd(1, 9 - Math.floor(a / 10)) * 10;
  } else if (level === 3) {
    const t1 = rnd(1, 7), o1 = rnd(1, 8);
    a = t1 * 10 + o1;
    b = rnd(1, 9 - t1) * 10 + rnd(1, 9 - o1);
  } else if (level === 4) {
    const o1 = rnd(2, 9);
    a = rnd(1, 8) * 10 + o1;
    b = rnd(10 - o1 + 1, 9);
  } else {
    const o1 = rnd(2, 9);
    const t1 = rnd(1, 7);
    a = t1 * 10 + o1;
    b = rnd(1, 8 - t1) * 10 + rnd(10 - o1 + 1, 9);
  }
  // Odčítání je "pozpátku" stejný příklad, takže obtížnost zůstane.
  return plus ? { a, b, op: '+', result: a + b } : { a: a + b, b, op: '−', result: a };
}

// Kolo: střídá sčítání a odčítání a neopakuje příklady.
export function makeRound(level) {
  const list = [];
  const seen = new Set();
  let plus = Math.random() < 0.5;
  while (list.length < ROUND) {
    const e = makeExample(level, plus);
    const key = `${e.a}${e.op}${e.b}`;
    if (seen.has(key)) continue;
    seen.add(key);
    list.push(e);
    plus = !plus;
  }
  return list;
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
    return `Počítej po desítkách: ${e.a / 10} ${sign} ${tens / 10} a přidej nulu.`;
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
  return 'Zkus to po krocích: ' + steps.join(', potom ');
}

// Po kole: bez chyb (nebo s jednou) těžší úroveň, po třech a více lehčí.
export function nextLevel(level, mistakes) {
  if (mistakes <= 1) return Math.min(MAX_LEVEL, level + 1);
  if (mistakes >= 3) return Math.max(1, level - 1);
  return level;
}

// Obchůdek: cena a kolik peněz zákazník dá. Vrací se rozdíl.
export function makeShop(level) {
  let price, paid;
  if (level <= 1) {
    paid = rnd(5, 10) * 10;
    price = rnd(1, paid / 10 - 1) * 10;
  } else if (level === 2) {
    paid = rnd(2, 5) * 10;
    price = paid - rnd(1, 9);
  } else if (level === 3) {
    paid = 50;
    price = rnd(11, 39);
  } else {
    paid = level === 4 && Math.random() < 0.5 ? 50 : 100;
    price = paid === 50 ? rnd(11, 39) : rnd(21, 89);
  }
  if (price % 10 === 0 && level > 1) price += 3;
  return { a: paid, b: price, op: '−', result: paid - price };
}

// Obchůdek, placení: cena, kterou dítě poskládá z mincí.
export function makePrice(level) {
  if (level <= 1) return rnd(2, 9) * 5;
  if (level === 2) return rnd(12, 39);
  if (level === 3) return rnd(23, 69);
  return rnd(34, 98);
}
