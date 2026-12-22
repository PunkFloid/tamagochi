// Proměny během roku: počasí za oknem, barva zdi a výzdoba k svátkům.
// Všechno se pozná jen z data v iPadu, internet není potřeba.

import { P, rect, box, shape, ellipse, sprite, inEllipse, ICONS } from './px.js';

export function season(now = new Date()) {
  return ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][now.getMonth()];
}

const WALLS = {
  winter: ['#f2c6a0', '#e8b08c'],
  spring: ['#d9e6a8', '#c6d98c'],
  summer: ['#ffdc92', '#f6c978'],
  autumn: ['#ecb184', '#dd9a6c'],
};
export const wallColors = (now) => WALLS[season(now)];

// Velikonoční neděle (gregoriánský výpočet).
function easter(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

// Svátek, který je právě blízko, nebo null. Vánoce řeší xmas.js.
export function holiday(now = new Date()) {
  const m = now.getMonth() + 1, d = now.getDate();
  const day = new Date(now.getFullYear(), now.getMonth(), d);
  const fromEaster = Math.round((day - easter(now.getFullYear())) / 86400000);
  if ((m === 12 && d === 31) || (m === 1 && d === 1)) return 'newyear';
  if (m === 2 && d >= 10 && d <= 14) return 'valentine';
  if (fromEaster >= -7 && fromEaster <= 1) return 'easter';
  if (m === 4 && d === 30) return 'witches';
  if (m === 6 && d === 1) return 'children';
  if (m === 9 && d <= 7) return 'school';
  if (m === 10 && d >= 25) return 'halloween';
  return null;
}

export const GREETINGS = {
  newyear: 'Šťastný nový rok!',
  valentine: 'Blíží se Valentýn. Posílám ti pusu!',
  easter: 'Veselé Velikonoce!',
  witches: 'Dnes jsou čarodějnice!',
  children: 'Všechno nejlepší ke Dni dětí!',
  school: 'Začíná škola. Hodně štěstí!',
  halloween: 'Halloween! Koukni na ty dýně.',
};

// Na jaře a na podzim některé dny prší (stejně po celý den).
export function raining(now = new Date()) {
  const s = season(now);
  const n = now.getDate() + now.getMonth() * 7;
  return (s === 'spring' && n % 3 === 0) || (s === 'autumn' && n % 2 === 0);
}

// ---------- Výhled z okna (vnitřek okna je 89 × 68 pixelů od ox-44, oy-100) ----------
export function drawOutside(c, ox, oy, night, t, now = new Date()) {
  const s = season(now), rain = raining(now), h = holiday(now);
  const left = ox - 43, top = oy - 99, bottom = oy - 33;

  // vnitřek okna je ox-44 až ox+44, oy-100 až oy-33
  if (rain && !night) rect(c, ox - 44, oy - 100, 89, 68, P.grey);

  // zem sahá od rámu k rámu a je lehce zvlněná; v noci je všechno tmavší
  const ground = {
    winter: ['#fff6e0', '#aab0d8'], spring: [P.green, '#47705a'],
    summer: [P.green, '#47705a'], autumn: [P.brown, '#4f3242'],
  }[s][night ? 1 : 0];
  for (let i = 0; i <= 88; i++) {
    const hill = 5 + Math.round(Math.sin(i / 13));
    rect(c, ox - 44 + i, oy - 32 - hill, 1, hill, ground);
  }

  // strom za oknem vlevo, nižší než slunce
  const x = ox - 32, y = oy - 36;
  const trunk = night ? '#4a3350' : P.brown;
  rect(c, x - 2, y - 9, 5, 10, trunk);
  if (s === 'winter') { // zasněžený smrček jako jeden tvar
    const tier = (tip, base, half) => (px, py) =>
      py >= y + tip && py <= y + base && Math.abs(px - x - 0.5) <= 1 + ((py - y - tip) / (base - tip)) * half;
    const tiers = [tier(-43, -29, 7), tier(-35, -19, 9), tier(-26, -8, 11)];
    const inside = (px, py) => tiers.some((f) => f(px, py));
    shape(c, [x - 13, y - 43, x + 14, y - 8], inside, night ? '#3f6a5e' : P.green);
    const snow = night ? '#aab0d8' : '#fff6e0';
    // sníh na špičce a jen na koncích větví
    for (const [dy, half] of [[-42, 1], [-41, 2], [-40, 2]]) rect(c, x - half, y + dy, half * 2 + 1, 1, snow);
    for (const [dy, end] of [[-30, 6], [-20, 8], [-9, 10]]) {
      rect(c, x - end, y + dy, 3, 1, snow);
      rect(c, x + end - 2, y + dy, 3, 1, snow);
    }
  } else {
    const leaves = night ? '#47705a' : { spring: P.green, summer: P.green, autumn: P.cat }[s];
    ellipse(c, x, y - 20, 11, 12, leaves);
    const dots = { spring: P.pink, summer: P.red, autumn: P.yellow }[s];
    for (const [dx, dy] of [[-6, -22], [3, -28], [5, -17], [-2, -14], [0, -21]]) rect(c, x + dx, y + dy, 2, 2, dots);
  }
  if (!night && (s === 'spring' || s === 'summer')) {
    for (let i = 4; i < 86; i += 9) rect(c, ox - 44 + i, oy - 36 + (i % 2), 2, 2, i % 3 ? P.yellow : P.pink);
  }

  if (h === 'witches') { // ohýnek
    const fx = ox + 30, fy = bottom - 4, k = Math.floor(t / 200) % 2;
    rect(c, fx - 8, fy, 17, 3, P.brown);
    ellipse(c, fx, fy - 6, 6, 7 + k, P.cat);
    ellipse(c, fx + k, fy - 4, 3, 4, P.yellow, null);
  }
  if (h === 'children') { // drak
    const kx = ox + 28, ky = top + 30 + (Math.floor(t / 500) % 2);
    shape(c, [kx - 7, ky - 9, kx + 7, ky + 9], (px, py) => Math.abs(px - kx) / 7 + Math.abs(py - ky) / 9 <= 1, P.red);
    for (let i = 0; i < 12; i++) rect(c, kx - i, ky + 10 + Math.round(Math.sin(i / 2) * 2) + i / 2, 1, 1, P.ink);
  }

  if (s === 'winter') { // vločky ve tvaru křížku pomalu padají
    for (let i = 0; i < 14; i++) {
      const sx = ox - 42 + ((i * 31) % 83) + Math.round(Math.sin(t / 900 + i) * 2);
      const sy = oy - 98 + ((i * 23 + Math.floor(t / 130)) % 62);
      rect(c, sx - 1, sy, 3, 1, P.white);
      rect(c, sx, sy - 1, 1, 3, P.white);
    }
  } else if (rain) {
    for (let i = 0; i < 24; i++) {
      const sx = left + ((i * 31) % 86);
      const sy = top + ((i * 19 + Math.floor(t / 60) * 4) % 63);
      rect(c, sx, sy, 1, 3, P.blue);
    }
  } else if (s === 'autumn') {
    for (let i = 0; i < 9; i++) {
      const sx = left + ((i * 23 + Math.floor(t / 300 + i) % 4) % 85);
      const sy = top + ((i * 13 + Math.floor(t / 240)) % 63);
      rect(c, sx, sy, 3, 2, i % 2 ? P.cat : P.yellow);
    }
  } else if (!night) { // motýlci létají jen ve dne, po stranách okna
    for (const [bx, by, color] of [[34, -60, P.yellow], [-34, -76, P.pink]]) {
      const wx = ox + bx + Math.round(Math.sin(t / 700 + by) * 6), wy = oy + by + Math.round(Math.cos(t / 500 + bx) * 3);
      const w = Math.floor(t / 250) % 2 ? 3 : 2;
      rect(c, wx - w, wy - 1, w, 3, color);
      rect(c, wx + 1, wy - 1, w, 3, color);
      rect(c, wx, wy - 2, 1, 5, P.ink);
    }
  }

  if (h === 'newyear') { // ohňostroj
    [[-24, -82, P.yellow], [26, -86, P.pink], [8, -66, P.sky]].forEach(([dx, dy, color], i) => {
      const k = (t / 500 + i * 1.3) % 4;
      if (k > 2.6) return;
      const r = 3 + k * 3;
      for (let a = 0; a < 8; a++) rect(c, ox + dx + Math.cos(a * Math.PI / 4) * r, oy + dy + Math.sin(a * Math.PI / 4) * r, 2, 2, color);
    });
  }
}

// ---------- Svátky v pokoji ----------
export function drawHoliday(c, ox, oy, now = new Date()) {
  const h = holiday(now);
  if (h === 'valentine') {
    for (let i = -3; i <= 3; i++) {
      const x = ox + i * 14, y = oy - 126 + Math.abs(i % 2) * 3 + (9 - i * i);
      sprite(c, x - 4, y, ICONS.heart[0], ICONS.heart[1]);
    }
    return;
  }
  const x = ox - 70, y = oy + 44;
  if (h === 'easter') { // košík s vajíčky
    [[-7, P.red], [0, P.yellow], [7, P.blue]].forEach(([dx, color]) => {
      ellipse(c, x + dx, y - 5, 4, 5, color);
      rect(c, x + dx - 3, y - 5, 7, 1, P.white);
    });
    shape(c, [x - 14, y - 4, x + 14, y + 6], (px, py) => py > y - 4 && inEllipse(x, y - 4, 14, 10)(px, py), P.cat);
  } else if (h === 'halloween') {
    for (const [dx, r] of [[-9, 9], [9, 7]]) {
      ellipse(c, x + dx, y - r + 6, r, r - 1, P.cat);
      rect(c, x + dx, y - 2 * r + 5, 2, 3, P.green);
      for (const e of [-3, 2]) rect(c, x + dx + e, y - r + 3, 2, 2, P.ink);
      rect(c, x + dx - 3, y - r + 8, 7, 1, P.ink);
    }
  } else if (h === 'school') { // aktovka
    box(c, x - 6, y - 20, 12, 6, P.ink);
    box(c, x - 12, y - 16, 25, 22, P.red);
    box(c, x - 8, y - 6, 17, 10, P.yellow);
  } else if (h === 'children') { // lízátka
    for (const [dx, color] of [[-7, P.pink], [6, P.purple]]) {
      rect(c, x + dx, y - 8, 1, 14, P.ink);
      ellipse(c, x + dx, y - 12, 5, 5, color);
      rect(c, x + dx - 1, y - 13, 3, 2, P.white);
    }
  }
}
