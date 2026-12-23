// Koupelna: pozadí s vanou, které přijede, když se zvířátko myje.
// Souřadnice jsou stejné jako v pokoji: (ox, oy) je střed podlahy u zdi.

import { P, rect, box, shape, ellipse, inEllipse, both, either, below, without } from './px.js';

const TILE = '#bfe4ee', GROUT = '#94c6d6', FLOOR_A = '#e9d3ae', FLOOR_B = '#cfae82', WATER = '#6cb4e8';

// Zeď, podlaha, věci kolem vany a zadní okraj vany s vodou (za zvířátkem).
export function drawBathroom(c, W, H, ox, oy) {
  rect(c, 0, 0, W, oy, TILE);
  for (let y = oy - 16; y > -16; y -= 16) rect(c, 0, y, W, 1, GROUT);
  for (let x = ox % 16; x < W; x += 16) rect(c, x, 0, 1, oy, GROUT);
  rect(c, 0, oy - 48, W, 4, P.blue);
  rect(c, 0, oy, W, H - oy, FLOOR_A);
  for (let y = oy, row = 0; y < H; y += 13, row++) {
    for (let x = (ox % 26) - 26 + (row % 2) * 13; x < W; x += 26) rect(c, x, y, 13, 13, FLOOR_B);
  }
  rect(c, 0, oy - 1, W, 1, P.ink);

  // zrcadlo
  ellipse(c, ox + 92, oy - 80, 17, 22, P.purple);
  ellipse(c, ox + 92, oy - 80, 13, 18, P.sky, null);
  for (let i = 0; i < 9; i++) rect(c, ox + 84 + i, oy - 84 - i, 2, 1, P.white);
  // polička se šamponem a mýdlem
  box(c, ox + 72, oy - 42, 44, 5, P.white);
  box(c, ox + 80, oy - 58, 11, 17, P.pink);
  box(c, ox + 82, oy - 62, 7, 5, P.purple);
  box(c, ox + 95, oy - 53, 9, 12, P.green);
  box(c, ox + 97, oy - 56, 5, 4, P.yellow);
  // ručník na háčku
  rect(c, ox - 108, oy - 72, 26, 3, P.ink);
  box(c, ox - 105, oy - 70, 20, 42, P.yellow);
  rect(c, ox - 104, oy - 40, 18, 3, P.red);
  rect(c, ox - 104, oy - 35, 18, 2, P.red);
  // sprcha
  rect(c, ox - 66, oy - 106, 4, 100, P.grey);
  rect(c, ox - 66, oy - 106, 30, 4, P.grey);
  shape(c, [ox - 46, oy - 102, ox - 28, oy - 94], (x, y) => Math.abs(x - (ox - 37)) < 3 + (y - (oy - 102)), P.grey);
  // zadní okraj vany a voda
  ellipse(c, ox, oy - 8, 66, 11, P.white);
  ellipse(c, ox, oy - 7, 59, 8, WATER);
}

const FOAM = [[-50, -7, 7], [-41, -10, 8], [-30, -5, 6], [-20, -3, 5], [21, -4, 5], [31, -7, 7], [42, -10, 8], [52, -6, 6], [-9, -1, 4], [10, -1, 4]];

// Přední stěna vany a pěna (před zvířátkem).
export function drawTubFront(c, ox, oy, t) {
  const rim = inEllipse(ox, oy - 8, 66, 11);
  const front = both(below(oy - 8), either(without(rim, inEllipse(ox, oy - 9, 59, 9)), without(inEllipse(ox, oy - 8, 63, 38), rim)));
  // nožičky
  for (const s of [-1, 1]) ellipse(c, ox + s * 42, oy + 30, 7, 5, P.yellow);
  shape(c, [ox - 66, oy - 8, ox + 66, oy + 30], front, P.white);
  rect(c, ox - 52, oy + 12, 104, 3, P.pink);
  FOAM.forEach(([x, y, r], i) => {
    ellipse(c, ox + x, oy + y + (Math.floor(t / 500 + i) % 2), r, r - 1, P.white, GROUT);
  });
  // kachnička na okraji
  ellipse(c, ox + 54, oy - 17, 8, 5, P.yellow);
  ellipse(c, ox + 49, oy - 24, 4.5, 4.5, P.yellow);
  rect(c, ox + 42, oy - 24, 4, 2, P.cat);
  rect(c, ox + 48, oy - 25, 1, 1, P.ink);
  // koupelnová předložka
  box(c, ox - 30, oy + 40, 61, 8, P.purple);
}

// Voda ze sprchy při oplachování.
export function drawShower(c, ox, oy, t) {
  for (let i = 0; i < 26; i++) {
    const fall = (t / 7 + i * 29) % 80;
    const x = ox - 37 + ((i * 17) % 44) - 10 + Math.round(fall * ((i * 17) % 44 - 10) / 90);
    rect(c, x, oy - 93 + fall, 1, 4, i % 3 ? WATER : P.white);
  }
}
