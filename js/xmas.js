// Vánoce: od 1. prosince do 6. ledna je v domečku stromeček
// a za každou odměnu (za úkol, hru, výlet nebo brigádu) přibude jedna vánoční ozdoba.

import { P, rect, box, shape, ellipse, sprite, ICONS, tagged } from './px.js';

export const XMAS_TEXTS = [
  'Na stromeček přibyly červené baňky.',
  'Na hlavu přibyla vánoční čepička!',
  'Na špičce stromečku svítí hvězda.',
  'Na stromeček přibyly další baňky.',
  'Na stromečku se rozsvítila světýlka.',
  'Pod stromečkem je dárek!',
  'Na zdi visí vánoční punčochy.',
  'Pod stromečkem přibyly další dárky.',
  'Přibyl malý sněhulák.',
  'Na stromeček přibyl řetěz.',
  'Na zeď přibyl věnec.',
  'Na talířku je vánoční cukroví!',
];

// Které Vánoce právě jsou (rok), nebo null mimo vánoční čas.
export function xmasSeason(now = new Date()) {
  if (now.getMonth() === 11) return now.getFullYear();
  if (now.getMonth() === 0 && now.getDate() <= 6) return now.getFullYear() - 1;
  return null;
}

// Věnec visí na zdi nad obrázkem a sněhulák stojí vpředu na zemi, aby je zvířátko nezakrylo.
export function drawWreathAndSnowman(c, ox, oy, has, wall) {
  if (has(9)) {
    const x = ox + 66, y = oy + 50;
    ellipse(c, x, y - 5, 6, 5, P.white);
    ellipse(c, x, y - 13, 4.5, 4, P.white);
    box(c, x - 4, y - 21, 9, 5, P.red);
    rect(c, x - 2, y - 14, 1, 1, P.ink);
    rect(c, x + 2, y - 14, 1, 1, P.ink);
    rect(c, x, y - 12, 3, 1, P.cat);
  }
  if (has(11)) {
    const x = ox - 93, y = oy - 99;
    ellipse(c, x, y, 9, 9, P.green);
    ellipse(c, x, y, 3.5, 3.5, wall);
    for (const [dx, dy] of [[-6, -2], [5, -4], [3, 5], [-4, 5]]) rect(c, x + dx, y + dy, 2, 2, P.red);
    box(c, x - 4, y - 10, 9, 4, P.red);
  }
}

// Naležato visí vlevo pod obrázkem, nastojato nahoře na zdi. Skříň ani police je tak nezakryjí.
const stockingsAt = (ox, oy, tall) => [ox + (tall ? -92 : -114), oy - (tall ? 164 : 47)];
export function drawStockings(c, ox, oy, has, tall) {
  if (!has(7)) return;
  const [left, top] = stockingsAt(ox, oy, tall);
  rect(c, left, top, 30, 1, P.ink);
  [[2, P.red], [15, P.green]].forEach(([dx, color]) => {
    const x = left + dx, y = top + 1;
    box(c, x, y + 2, 8, 13, color);
    box(c, x, y + 11, 13, 7, color);
    rect(c, x + 1, y + 12, 6, 2, color);
    box(c, x - 1, y, 10, 5, P.white);
  });
}

// Stromeček stojí vpravo. Na užší obrazovce (nastojato) je menší, aby nic nezakryl.
export function drawTree(c, W, ox, oy, has, t) {
  const small = W < 330;
  const h = small ? 50 : 84;
  const half = small ? 17 : 27;
  const x = small ? W - 19 : Math.min(W - 30, ox + 154);
  const by = oy + 9;            // spodek květináče
  const foot = by - 10;         // spodek větví
  const top = by - h;
  const tall = foot - top;
  const at = (fx, fy) => [Math.round(x + fx * half), Math.round(foot - fy * tall)];

  box(c, x - 4, foot - 1, 9, 5, P.brown);
  box(c, x - 8, by - 7, 17, 9, P.red);
  for (const [from, to, w] of [[0, 0.5, 1], [0.27, 0.76, 0.78], [0.54, 1, 0.56]]) {
    const y0 = Math.round(foot - to * tall), y1 = Math.round(foot - from * tall);
    shape(c, [Math.floor(x - w * half), y0, Math.ceil(x + w * half), y1],
      tagged((px, py) => py >= y0 && py <= y1 && Math.abs(px - x - 0.5) <= 1 + ((py - y0) / (y1 - y0)) * w * half,
        (ax, ay) => `tree${x - ax},${y0 - ay},${y1 - ay},${w},${half}`), P.green);
  }

  if (has(10)) {
    for (const [fy, w] of [[0.2, 0.62], [0.47, 0.46], [0.72, 0.3]]) {
      for (let i = -10; i <= 10; i++) {
        const [px, py] = at((i / 10) * w, fy - 0.07 * (1 - (i / 10) ** 2));
        rect(c, px, py, 2, 2, i % 2 ? P.yellow : P.white);
      }
    }
  }
  const bauble = (fx, fy, color) => {
    const [px, py] = at(fx, fy);
    ellipse(c, px, py, small ? 2 : 3, small ? 2 : 3, color);
  };
  if (has(1)) for (const [fx, fy] of [[-0.55, 0.08], [0.4, 0.2], [-0.15, 0.42], [0.2, 0.66]]) bauble(fx, fy, P.red);
  if (has(4)) {
    for (const [fx, fy] of [[0.65, 0.07], [-0.3, 0.24], [0.33, 0.45]]) bauble(fx, fy, P.blue);
    for (const [fx, fy] of [[0.05, 0.12], [-0.22, 0.6], [0.02, 0.83]]) bauble(fx, fy, P.purple);
  }
  if (has(5)) {
    const colors = [P.yellow, P.pink, P.white, P.sky];
    [[-0.75, 0.04], [-0.2, 0.08], [0.45, 0.05], [-0.45, 0.33], [0.1, 0.3], [0.55, 0.3], [0, 0.55], [-0.28, 0.73], [0.25, 0.79], [0, 0.93]]
      .forEach(([fx, fy], i) => {
        const [px, py] = at(fx, fy);
        rect(c, px, py, 2, 2, colors[(i + Math.floor(t / 600)) % colors.length]);
      });
  }
  if (has(3)) {
    const s = small ? 1 : 2;
    sprite(c, x - Math.floor(4.5 * s), top - 6 * s, ICONS.star[0], ICONS.star[1], s);
  }

  const gift = (dx, w, hh, color, ribbon) => {
    const gx = x + dx, gy = by + 4 - hh;
    box(c, gx, gy, w, hh, color);
    rect(c, gx + Math.floor(w / 2), gy + 1, 2, hh - 2, ribbon);
    rect(c, gx + Math.floor(w / 2) - 2, gy - 2, 6, 2, ribbon);
  };
  if (has(6)) gift(small ? -18 : -28, 14, 11, P.blue, P.yellow);
  if (has(8)) {
    gift(small ? 4 : 10, 13, 9, P.pink, P.white);
    gift(small ? -6 : -12, 11, 8, P.yellow, P.red);
  }
}

// ---------- Dárky na rozbalení ----------
// Jsou větší než ozdobné dárky, svítí a jiskří, aby bylo vidět, že jsou extra.
// Vrátí jejich místa: [x, y, šířka, výška].
export function giftSpots(W, ox, oy) {
  const tall = W < 330;
  const x = tall ? W - 19 : Math.min(W - 30, ox + 154); // střed stromečku
  const [left, top] = stockingsAt(ox, oy, tall);
  return {
    big: [x - (tall ? 27 : 24), oy + 30, 22, 19],
    small: [x - (tall ? 2 : -1), oy + 33, 17, 16],
    sock: [left + 1, top - 6, 11, 10],
  };
}

const WRAP = { big: [P.red, P.yellow], small: [P.purple, P.white], sock: [P.blue, P.yellow] };

export function drawGifts(c, spots, waiting, t) {
  for (const [i, id] of waiting.entries()) {
    const [x, y, w, h] = spots[id];
    const cx = x + w / 2, cy = y + h / 2;
    const pulse = (Math.sin(t / 320 + i * 2) + 1) / 2;
    for (const [grow, alpha] of [[9, 0.14], [6, 0.18], [3, 0.26]]) { // záře okolo
      c.fillStyle = `rgba(255, 224, 80, ${alpha + pulse * 0.14})`;
      c.beginPath();
      c.ellipse(cx, cy, w / 2 + grow + pulse * 2, h / 2 + grow + pulse * 2, 0, 0, Math.PI * 2);
      c.fill();
    }
    const [color, ribbon] = WRAP[id];
    const mid = x + Math.floor(w / 2);
    box(c, x, y, w, h, color);
    box(c, x - 1, y, w + 2, 5, color);
    rect(c, mid - 1, y + 1, 3, h - 2, ribbon);
    box(c, mid - 5, y - 4, 5, 4, ribbon);
    box(c, mid + 1, y - 4, 5, 4, ribbon);
    // jiskřičky kolem dárku
    [[-5, -3], [w + 4, 2], [w / 2 + 3, -10], [-4, h - 3], [w + 3, h - 6]].forEach(([dx, dy], k) => {
      const phase = (Math.floor(t / 180) + k * 2 + i) % 6;
      if (phase > 2) return;
      const sx = Math.round(x + dx), sy = Math.round(y + dy), r = phase === 1 ? 3 : 1;
      rect(c, sx - r, sy, r * 2 + 1, 1, P.white);
      rect(c, sx, sy - r, 1, r * 2 + 1, P.white);
      rect(c, sx, sy, 1, 1, P.yellow);
    });
  }
}

export function drawCookies(c, ox, oy, has) {
  if (!has(12)) return;
  const x = ox - 72, y = oy + 44;
  ellipse(c, x, y, 16, 5, P.white);
  for (const [dx, dy] of [[-9, -1], [-2, -3], [6, -2], [1, 1]]) {
    ellipse(c, x + dx, y + dy, 3.5, 3, P.cat);
    rect(c, x + dx - 1, y + dy - 1, 2, 2, P.white);
  }
}
