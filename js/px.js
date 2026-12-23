// Pomůcky pro pixelovou grafiku: barvy, tvary s obrysem a malé obrázky do pokojíčku.

import { BIG, bigSize } from './icons.js';
import { ALBUM } from './icons-album.js';

export const P = {
  ink: '#2b2137', white: '#fff6e0', wall: '#f2c6a0', wall2: '#e8b08c', floor: '#b8734f', floor2: '#98583f',
  panel: '#e9d3ae', cat: '#f29a3f', light: '#ffe3b0', pink: '#e8607a', blue: '#6cb4e8', sky: '#a8dcf0',
  green: '#6fae5a', purple: '#8d6bb8', yellow: '#ffd04a', red: '#d8434e', grey: '#b9b6c9', brown: '#7a4630',
  night: '#4a5590',
};

export function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}

// Zvlněné kopce: height(x) je výška sloupce. Stejně vysoké sloupce vedle sebe se vybarví naráz.
export function hills(c, W, bottom, height, color, extra = 0) {
  for (let x = 0; x < W;) {
    const h = height(x);
    let end = x + 1;
    while (end < W && height(end) === h) end++;
    rect(c, x, bottom - h, end - x, h + extra, color);
    x = end;
  }
}

// Obdélník s tmavým obrysem.
export function box(c, x, y, w, h, color) {
  rect(c, x, y, w, h, P.ink);
  rect(c, x + 1, y + 1, w - 2, h - 2, color);
}

// ---------- Tvary ----------
// Tvar je funkce "je bod uvnitř?". Tvary složené z funkcí níže navíc umí popsat samy sebe
// (sig), takže je shape() spočítá jen jednou a příště už jen vybarví uložené pruhy.
// Vlastnímu tvaru jde popis dát ručně: sig(x0, y0) musí obsahovat všechno, na čem tvar závisí, vztažené k x0, y0.
export const tagged = (inside, sig) => { inside.sig = sig; return inside; };
// popis složeného tvaru; když některá část popis nemá, nemá ho ani celek
const joined = (name, parts) => (parts.every((f) => f.sig)
  ? (x, y) => `${name}(${parts.map((f) => f.sig(x, y)).join(';')})`
  : undefined);

export const inEllipse = (cx, cy, rx, ry) => tagged(
  (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1,
  (x0, y0) => `e${cx - x0},${cy - y0},${rx},${ry}`,
);

export function inPoly(pts) {
  // mimo obdélník kolem tvaru není potřeba nic počítat
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return tagged((x, y) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }, (ax, ay) => `p${pts.map(([x, y]) => `${x - ax},${y - ay}`)}`);
}

// Tlustá lomená čára (ocásek).
export function inLine(pts, r) {
  const parts = pts.slice(1).map(([bx, by], i) => {
    const [ax, ay] = pts[i];
    return [ax, ay, bx - ax, by - ay];
  });
  return tagged((x, y) => {
    for (const [ax, ay, dx, dy] of parts) {
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      if (Math.hypot(x - ax - t * dx, y - ay - t * dy) <= r) return true;
    }
    return false;
  }, (ax, ay) => `l${r}:${pts.map(([x, y]) => `${x - ax},${y - ay}`)}`);
}

// Poloroviny a pás, na ořezávání ostatních tvarů.
export const above = (limit) => tagged((x, y) => y < limit, (x0, y0) => `a${limit - y0}`);
export const below = (limit) => tagged((x, y) => y > limit, (x0, y0) => `b${limit - y0}`);
export const within = (cx, half) => tagged((x) => Math.abs(x - cx) < half, (x0) => `w${cx - x0},${half}`);

// Skládání: aspoň jeden z tvarů, všechny najednou, první bez druhého.
export const either = (...parts) => tagged((x, y) => {
  for (const f of parts) if (f(x, y)) return true;
  return false;
}, joined('or', parts));
export const both = (...parts) => tagged((x, y) => {
  for (const f of parts) if (!f(x, y)) return false;
  return true;
}, joined('and', parts));
export const without = (a, b) => tagged((x, y) => a(x, y) && !b(x, y), joined('not', [a, b]));

// Vyplní tvar v oblasti a volitelně ho obtáhne 1px obrysem.
// Kreslí se to mnohokrát za vteřinu, proto se sousední body stejné barvy vybarví naráz jedním pruhem.
let cells = new Uint8Array(4096); // 1 = bod leží uvnitř tvaru
const known = new Map();          // popis tvaru -> pruhy [x, y, délka, 1 výplň / 2 obrys]

// Pruhy jednoho tvaru, počítáno od levého horního rohu mřížky.
function stripes(left, top, w, h, inside, outlined) {
  if (cells.length < w * h) cells = new Uint8Array(w * h);
  for (let j = 0, k = 0; j < h; j++) {
    for (let i = 0; i < w; i++, k++) cells[k] = inside(left + i + 0.5, top + j + 0.5) ? 1 : 0;
  }
  // 1 = výplň, 2 = obrys (soused vyplněného bodu), 0 = nic
  const kind = (k) => {
    if (cells[k]) return 1;
    if (!outlined) return 0;
    return cells[k - 1] | cells[k + 1] | cells[k - w - 1] | cells[k - w] | cells[k - w + 1] |
      cells[k + w - 1] | cells[k + w] | cells[k + w + 1] ? 2 : 0;
  };
  const out = [];
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1, start = 1, run = 0; i < w; i++) {
      const next = i < w - 1 ? kind(j * w + i) : 0;
      if (next === run) continue;
      if (run) out.push(start, j, i - start, run);
      run = next;
      start = i;
    }
  }
  return out;
}

export function shape(c, area, inside, color, outline = P.ink) {
  const [x0, y0, x1, y1] = area;
  // mřížka má kolem oblasti dva body navíc, aby šlo vidět i na sousedy okraje
  const left = x0 - 2, top = y0 - 2;
  const w = Math.floor(x1 - x0) + 5, h = Math.floor(y1 - y0) + 5;
  const key = inside.sig && `${w},${h},${outline ? 1 : 0},${inside.sig(left, top)}`;
  let runs = key && known.get(key);
  if (!runs) {
    runs = stripes(left, top, w, h, inside, !!outline);
    if (key) {
      if (known.size >= 1500) known.clear(); // ať paměť neroste donekonečna
      known.set(key, runs);
    }
  }
  for (let i = 0; i < runs.length; i += 4) rect(c, left + runs[i], top + runs[i + 1], runs[i + 2], 1, runs[i + 3] === 1 ? color : outline);
}

export const ellipse = (c, cx, cy, rx, ry, color, outline) =>
  shape(c, [Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry)], inEllipse(cx, cy, rx, ry), color, outline);

// Obrázek zapsaný po řádcích: každé písmeno = barva, tečka = nic.
export function sprite(c, x, y, rows, colors, s = 1) {
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length;) { // stejná písmena vedle sebe = jeden pruh
      const ch = row[i];
      let end = i + 1;
      while (row[end] === ch) end++;
      if (ch !== '.') rect(c, x + i * s, y + j * s, (end - i) * s, s, P[colors[ch]] || colors[ch]);
      i = end;
    }
  }
}

// ---------- Malé obrázky do pokojíčku (ikony tlačítek jsou v icons.js) ----------
export const ICONS = {
  heart: [['.aa...aa.', 'awaa.aaaa', 'aaaaaaaaa', 'aaaaaaaaa', '.aaaaaaa.', '..aaaaa..', '...aaa...', '....a....'], { a: 'red', w: 'white' }],
  zzz: [['aaaaaa', '....a.', '...a..', '..a...', '.a....', 'aaaaaa'], { a: 'purple' }],
  star: [['....i....', '...iai...', 'iiiiaiiii', 'iaaaaaaai', '.iaaaaai.', '..iaaai..', '.iaaiaai.', '.iaiiiai.', '.ii...ii.'], { a: 'yellow', i: 'ink' }],
  tear: [['..a..', '..a..', '.aaa.', 'aaaaa', '.aaa.'], { a: 'blue' }],
};

const urls = {};

// Vrátí ikonu jako <img> (ostré pixely díky CSS "image-rendering: pixelated").
export function icon(name, cls = 'px') {
  if (!urls[name]) {
    const cv = document.createElement('canvas');
    [cv.width, cv.height] = bigSize(name);
    (BIG[name] || ALBUM[name])(cv.getContext('2d'));
    urls[name] = { src: cv.toDataURL(), w: cv.width, h: cv.height };
  }
  const u = urls[name];
  return `<img class="${cls}" src="${u.src}" width="${u.w}" height="${u.h}" alt="" draggable="false">`;
}
