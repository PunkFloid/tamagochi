// Pomůcky pro pixelovou grafiku: barvy, tvary s obrysem a malé obrázky do pokojíčku.

import { BIG, bigSize } from './icons.js';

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

// Obdélník s tmavým obrysem.
export function box(c, x, y, w, h, color) {
  rect(c, x, y, w, h, P.ink);
  rect(c, x + 1, y + 1, w - 2, h - 2, color);
}

export const inEllipse = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

export function inPoly(pts) {
  // mimo obdélník kolem tvaru není potřeba nic počítat
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return (x, y) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
}

// Tlustá lomená čára (ocásek).
export function inLine(pts, r) {
  const parts = pts.slice(1).map(([bx, by], i) => {
    const [ax, ay] = pts[i];
    return [ax, ay, bx - ax, by - ay];
  });
  return (x, y) => {
    for (const [ax, ay, dx, dy] of parts) {
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      if (Math.hypot(x - ax - t * dx, y - ay - t * dy) <= r) return true;
    }
    return false;
  };
}

// Vyplní tvar (funkce "je bod uvnitř?") v oblasti a volitelně ho obtáhne 1px obrysem.
// Kreslí se to 15× za vteřinu, proto se každý bod zkouší jen jednou a sousední body
// stejné barvy se vybarví naráz jedním pruhem.
let cells = new Uint8Array(4096); // 1 = bod leží uvnitř tvaru

export function shape(c, area, inside, color, outline = P.ink) {
  const [x0, y0, x1, y1] = area;
  // mřížka má kolem oblasti dva body navíc, aby šlo vidět i na sousedy okraje
  const left = x0 - 2, top = y0 - 2;
  const w = Math.floor(x1 - x0) + 5, h = Math.floor(y1 - y0) + 5;
  if (cells.length < w * h) cells = new Uint8Array(w * h);
  for (let j = 0, k = 0; j < h; j++) {
    for (let i = 0; i < w; i++, k++) cells[k] = inside(left + i + 0.5, top + j + 0.5) ? 1 : 0;
  }
  // 1 = výplň, 2 = obrys (soused vyplněného bodu), 0 = nic
  const kind = (k) => {
    if (cells[k]) return 1;
    if (!outline) return 0;
    return cells[k - 1] | cells[k + 1] | cells[k - w - 1] | cells[k - w] | cells[k - w + 1] |
      cells[k + w - 1] | cells[k + w] | cells[k + w + 1] ? 2 : 0;
  };
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1, start = 1, run = 0; i < w; i++) {
      const next = i < w - 1 ? kind(j * w + i) : 0;
      if (next === run) continue;
      if (run) rect(c, left + start, top + j, i - start, 1, run === 1 ? color : outline);
      run = next;
      start = i;
    }
  }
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
    BIG[name](cv.getContext('2d'));
    urls[name] = { src: cv.toDataURL(), w: cv.width, h: cv.height };
  }
  const u = urls[name];
  return `<img class="${cls}" src="${u.src}" width="${u.w}" height="${u.h}" alt="" draggable="false">`;
}
