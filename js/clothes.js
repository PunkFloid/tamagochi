// Oblečení pro zvířátko a šatník (skříň), který je sám odměnou.

import { P, rect, box, shape, ellipse, sprite, inEllipse, inPoly, both, above, without, tagged } from './px.js';

export const SLOTS = [['head', 'Na hlavu'], ['eyes', 'Na oči'], ['neck', 'Na krk'], ['body', 'Na tělo']];

export const ITEMS = {
  bow: { slot: 'head', name: 'mašle' },
  cap: { slot: 'head', name: 'kšiltovka' },
  santa: { slot: 'head', name: 'vánoční čepička' },
  crown: { slot: 'head', name: 'korunka' },
  flower: { slot: 'head', name: 'kytička' },
  beanie: { slot: 'head', name: 'kulich' },
  party: { slot: 'head', name: 'párty klobouček' },
  glasses: { slot: 'eyes', name: 'brýle' },
  sunglasses: { slot: 'eyes', name: 'sluneční brýle' },
  collar: { slot: 'neck', name: 'obojek' },
  neckbow: { slot: 'neck', name: 'mašlička na krk' },
  scarf: { slot: 'neck', name: 'šála' },
  bandana: { slot: 'neck', name: 'šátek' },
  tshirt: { slot: 'body', name: 'tričko' },
  sweater: { slot: 'body', name: 'pruhovaný svetr' },
  dress: { slot: 'body', name: 'šaty' },
  vest: { slot: 'body', name: 'vestička' },
};

// Po kolika odměnách (za úkol, hru, výlet nebo brigádu) se v pokojíčku objeví skříň.
export const STEP = 3;
// Tohle je ve skříni zadarmo. Vánoční čepička je odměna za vánoční úkoly.
export const FREE = ['bow', 'cap', 'collar'];
// Ostatní oblečení se kupuje (cena v korunách).
const PRICES = { neckbow: 50, scarf: 50, glasses: 50, flower: 75, bandana: 75, tshirt: 100, sunglasses: 100, beanie: 100, sweater: 125, party: 125, dress: 150, vest: 150, crown: 200 };
export const price = (id) => PRICES[id] || 0;
export const forSale = (gender) => Object.keys(PRICES).filter((id) => id !== (gender === 'm' ? 'dress' : 'vest'));

// ---------- Kreslení na zvířátku (x = střed, hy = spodek hlavy) ----------
export const HEAD = {
  crown(c, x, hy) {
    shape(c, [x - 13, hy - 99, x + 13, hy - 82],
      inPoly([[x - 13, hy - 82], [x - 13, hy - 98], [x - 6, hy - 89], [x, hy - 99], [x + 6, hy - 89], [x + 13, hy - 98], [x + 13, hy - 82]]), P.yellow);
    for (const [dx, color] of [[-8, P.red], [0, P.blue], [8, P.red]]) rect(c, x + dx - 1, hy - 86, 3, 3, color);
  },
  flower(c, x, hy) {
    for (const [dx, dy] of [[0, -6], [6, -1], [4, 6], [-4, 6], [-6, -1]]) ellipse(c, x - 18 + dx, hy - 80 + dy, 4, 4, P.purple);
    ellipse(c, x - 18, hy - 80, 3.5, 3.5, P.yellow);
  },
  beanie(c, x, hy) {
    shape(c, [x - 20, hy - 100, x + 20, hy - 81], both(above(hy - 80), inEllipse(x, hy - 80, 19, 18)), P.green);
    box(c, x - 20, hy - 84, 41, 7, P.white);
    for (let i = -16; i <= 16; i += 5) rect(c, x + i, hy - 82, 1, 4, P.grey);
    ellipse(c, x + 0.5, hy - 98, 4.5, 4, P.white);
  },
  party(c, x, hy) {
    const cone = inPoly([[x - 11, hy - 82], [x + 1, hy - 101], [x + 13, hy - 82]]);
    shape(c, [x - 11, hy - 101, x + 13, hy - 82], cone, P.pink);
    for (const [dx, dy] of [[-3, -86], [4, -89], [0, -94]]) rect(c, x + dx, hy + dy, 3, 3, P.yellow);
    ellipse(c, x + 1, hy - 100, 2.5, 2.5, P.sky);
  },
};

export function drawEyewear(c, x, hy, item) {
  const dark = item === 'sunglasses';
  for (const ex of [x - 13, x + 13]) {
    const lens = inEllipse(ex, hy - 64, 8, 7);
    const hole = inEllipse(ex, hy - 64, 6.2, 5.2);
    shape(c, [ex - 8, hy - 71, ex + 8, hy - 57], dark ? lens : without(lens, hole), P.ink, null);
    if (dark) rect(c, ex - 4, hy - 67, 3, 2, P.white);
  }
  rect(c, x - 5, hy - 66, 11, 2, P.ink);
}

export function drawNeck(c, x, hy, items, boy) {
  if (items.includes('collar')) {
    rect(c, x - 14, hy - 36, 29, 5, P.ink);
    rect(c, x - 13, hy - 35, 27, 3, boy ? P.blue : P.red);
    ellipse(c, x + 0.5, hy - 29, 3.5, 3.5, P.yellow);
  }
  if (items.includes('neckbow')) {
    sprite(c, x - 8, hy - (boy ? 24 : 29), ['ii.........ii', 'iaai.....iaai', 'iaaaiiiiiaaai', 'iaaaiaaaiaaai', 'iaaaiiiiiaaai', 'iaai.....iaai', 'ii.........ii'], { i: 'ink', a: boy ? 'blue' : 'pink' });
  }
  if (items.includes('scarf')) {
    box(c, x + 4, hy - 36, 10, 22, P.red);
    for (const dy of [-27, -20]) rect(c, x + 5, hy + dy, 8, 3, P.white);
    box(c, x - 17, hy - 39, 35, 8, P.red);
    for (let i = -12; i <= 12; i += 8) rect(c, x + i, hy - 38, 3, 6, P.white);
  }
  if (items.includes('bandana')) {
    shape(c, [x - 15, hy - 37, x + 15, hy - 20], inPoly([[x - 15, hy - 37], [x + 16, hy - 37], [x, hy - 20]]), P.blue);
    for (const [dx, dy] of [[-6, -33], [5, -33], [0, -28]]) rect(c, x + dx, hy + dy, 2, 2, P.white);
  }
}

// Oblečení na tělo. "inside" je tvar trupu, "from"/"to" výška, kde oblečení je.
export function drawBody(c, item, inside, [x0, y0, x1, y1]) {
  const skirt = item === 'dress';
  const cx = (x0 + x1) / 2;
  const flare = inPoly([[cx - 13, y0], [cx + 13, y0], [x1 + 6, y1 + 2], [x0 - 6, y1 + 2]]);
  const bottom = y1 + (skirt ? 2 : 0);
  const band = tagged((px, py) => py >= y0 && py <= bottom, (ax, ay) => `band${y0 - ay},${bottom - ay}`);
  const area = both(band, skirt ? flare : inside);
  const base = { tshirt: P.sky, sweater: P.red, dress: P.purple, vest: P.green }[item];
  shape(c, [x0 - 8, y0, x1 + 8, y1 + 2], area, base);
  if (item === 'sweater') shape(c, [x0, y0, x1, y1], both(area, tagged((px, py) => Math.floor((py - y0) / 4) % 2 === 1, (ax, ay) => `knit${y0 - ay}`)), P.yellow, null);
  if (item === 'tshirt') sprite(c, Math.round(cx) - 4, y0 + 7, ['....a....', '...aaa...', 'aaaaaaaaa', '..aaaaa..', '..aa.aa..'], { a: 'yellow' });
  if (item === 'dress') for (let i = x0; i <= x1; i += 7) rect(c, i, y1 - 3, 2, 2, P.white);
  if (item === 'vest') for (let y = y0 + 6; y < y1; y += 5) rect(c, Math.round(cx), y, 2, 2, P.yellow);
}

// ---------- Skříň vedle zvířátka ----------
export const CLOSET = { x: 60, y: -42, w: 28, h: 50 };

export function drawCloset(c, ox, oy) {
  const x = ox + CLOSET.x, y = oy + CLOSET.y, { w, h } = CLOSET;
  box(c, x, y, w, h - 3, P.purple);
  box(c, x - 1, y - 3, w + 2, 5, P.brown);
  box(c, x + 2, y + 4, 12, h - 11, P.pink);
  box(c, x + 14, y + 4, 12, h - 11, P.pink);
  for (const dx of [10, 16]) rect(c, x + dx, y + 24, 2, 4, P.yellow);
  sprite(c, x + 9, y + 9, ['....ii....', '...i..i...', '......i...', '....ii....', '..ii..ii..', 'iiiiiiiiii'], { i: 'white' });
  box(c, x + 2, y + h - 4, 5, 4, P.brown);
  box(c, x + w - 7, y + h - 4, 5, 4, P.brown);
}
