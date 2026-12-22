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
  return (x, y) => {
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
  return (x, y) => pts.slice(1).some(([bx, by], i) => {
    const [ax, ay] = pts[i];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - ax - t * dx, y - ay - t * dy) <= r;
  });
}

// Vyplní tvar (funkce "je bod uvnitř?") v oblasti a volitelně ho obtáhne 1px obrysem.
export function shape(c, area, inside, color, outline = P.ink) {
  const [x0, y0, x1, y1] = area;
  const has = (x, y) => inside(x + 0.5, y + 0.5);
  for (let y = y0 - 1; y <= y1 + 1; y++) {
    for (let x = x0 - 1; x <= x1 + 1; x++) {
      if (has(x, y)) rect(c, x, y, 1, 1, color);
      else if (outline && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1) ||
        has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1))) rect(c, x, y, 1, 1, outline);
    }
  }
}

export const ellipse = (c, cx, cy, rx, ry, color, outline) =>
  shape(c, [Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry)], inEllipse(cx, cy, rx, ry), color, outline);

// Obrázek zapsaný po řádcích: každé písmeno = barva, tečka = nic.
export function sprite(c, x, y, rows, colors, s = 1) {
  rows.forEach((row, j) => {
    [...row].forEach((ch, i) => {
      if (ch !== '.') rect(c, x + i * s, y + j * s, s, s, P[colors[ch]] || colors[ch]);
    });
  });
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
