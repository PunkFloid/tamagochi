// Velké ikony (24 × 24 pixelů) pro tlačítka, ukazatele, předměty a bublinu.
// Mají obrys, stín a odlesk. Malé obrázky do pokojíčku zůstávají v px.js.

import { P, rect, shape, ellipse, inEllipse, inPoly, inLine } from './px.js';

const all = (c, inside, color, outline) => shape(c, [1, 1, 23, 23], inside, color, outline);
const el = (...a) => inEllipse(...a);
const both = (a, b) => (x, y) => a(x, y) && b(x, y);
const any = (...f) => (x, y) => f.some((g) => g(x, y));
const not = (f) => (x, y) => !f(x, y);
// Tvar se stínem: spodní část (mimo posunutou kopii tvaru) je tmavší.
function solid(c, inside, color, shade, dx = 2, dy = 2) {
  all(c, inside, color);
  all(c, (x, y) => inside(x, y) && !inside(x + dx, y + dy), shade, null);
}
const glint = (c, x, y) => { rect(c, x, y, 3, 2, P.white); rect(c, x, y + 2, 2, 1, P.white); };
const line = (c, pts, r, color) => all(c, inLine(pts, r), color, null);

const heartShape = (cx, cy, s) => any(el(cx - 4.6 * s, cy, 5.6 * s, 5.6 * s), el(cx + 4.6 * s, cy, 5.6 * s, 5.6 * s),
  inPoly([[cx - 9.9 * s, cy + 1.8 * s], [cx, cy - 2 * s], [cx + 9.9 * s, cy + 1.8 * s], [cx, cy + 12 * s]]));
const dropShape = () => any(el(12, 15, 7.5, 7.5), inPoly([[12, 1.5], [19, 13], [5, 13]]));
const starShape = () => inPoly([[12, 1], [15, 8.5], [23, 9], [17, 14.5], [19, 22.5], [12, 18.2], [5, 22.5], [7, 14.5], [1, 9], [9, 8.5]]);

function speaker(c) {
  solid(c, any(both(el(5, 12, 8, 4.5), (x) => x >= 2 && x <= 8), inPoly([[6, 8], [13, 2], [13, 22], [6, 16]])), P.purple, '#6a4c96', 1, 2);
}

export const BIG = {
  fish(c) {
    const body = el(10, 12, 9, 7);
    solid(c, any(body, inPoly([[16, 12], [23, 5], [23, 19]])), P.blue, '#4a8fc8');
    all(c, both(body, (x, y) => y > 14 && x < 15), '#cfeaf8', null);
    ellipse(c, 6, 10, 2.5, 2.5, P.white, null);
    rect(c, 5, 9, 2, 3, P.ink);
    line(c, [[10, 8], [12, 12], [10, 16]], 0.6, '#4a8fc8');
    rect(c, 2, 14, 3, 1, P.ink);
  },
  bone(c) {
    const f = any(el(5, 8, 4, 4), el(5, 16, 4, 4), el(19, 8, 4, 4), el(19, 16, 4, 4), (x, y) => x > 5 && x < 19 && y > 8.5 && y < 15.5);
    solid(c, f, '#fff6e0', '#d9b98a', 1, 2);
  },
  ball(c) {
    const f = el(12, 12, 10.5, 10.5);
    solid(c, f, P.red, '#a82f42', 3, 3);
    all(c, both(f, (x, y) => Math.abs(y - 12 - (x - 12) * 0.35 - 2 * Math.sin((x - 2) / 6)) < 2.6), P.yellow, null);
    glint(c, 7, 5);
  },
  yarn(c) {
    const f = el(11, 11, 9.5, 9.5);
    solid(c, f, P.pink, '#b83f68', 3, 3);
    for (const pts of [[[3, 8], [10, 7], [18, 11]], [[3, 13], [10, 12], [16, 18]], [[7, 3], [10, 10], [7, 19]], [[13, 2], [17, 8], [17, 17]]]) line(c, pts, 0.7, '#ffb3c4');
    line(c, [[15, 18], [19, 21], [23, 20]], 0.9, '#b83f68');
  },
  heart(c) {
    solid(c, heartShape(12, 8.5, 1), P.red, '#a82f42', 2, 2);
    glint(c, 5, 5);
  },
  moon(c) {
    const f = both(el(12, 12, 10.5, 10.5), not(el(17.5, 8.5, 8.5, 8.5)));
    solid(c, f, P.yellow, '#e8a530', 2, 2);
    rect(c, 6, 13, 2, 2, '#e8a530');
    for (const [x, y] of [[17, 6], [20, 12]]) { rect(c, x, y - 1, 1, 3, P.purple); rect(c, x - 1, y, 3, 1, P.purple); }
  },
  sun(c) {
    for (let a = 0; a < 8; a++) {
      const dx = Math.cos(a * Math.PI / 4), dy = Math.sin(a * Math.PI / 4);
      line(c, [[12 + dx * 8, 12 + dy * 8], [12 + dx * 10.5, 12 + dy * 10.5]], 1.2, P.cat);
    }
    solid(c, el(12, 12, 6.5, 6.5), P.yellow, '#e8a530');
    rect(c, 9, 9, 2, 2, P.white);
  },
  sponge(c) {
    const f = inPoly([[2, 11], [20, 9], [22, 20], [4, 22]]);
    solid(c, f, P.yellow, '#d89a2c', 2, 3);
    for (const [x, y] of [[7, 14], [13, 16], [17, 13], [9, 18]]) ellipse(c, x, y, 1.6, 1.4, '#d89a2c', null);
    for (const [x, y, r] of [[6, 7, 3.6], [12, 5, 3], [18, 4, 2.4], [10, 9, 2.4]]) {
      ellipse(c, x, y, r, r, '#e6f6ff');
      rect(c, x - 1, y - 2, 2, 1, P.blue);
    }
  },
  drop(c) {
    solid(c, dropShape(), P.blue, '#4a8fc8', 3, 1);
    rect(c, 8, 13, 2, 4, P.white);
    rect(c, 9, 11, 1, 2, P.white);
  },
  zzz(c) {
    all(c, any(inLine([[3, 13.5], [11, 13.5], [3, 21], [11, 21]], 1.6), inLine([[14, 3], [21, 3], [14, 9], [21, 9]], 1.2)), P.purple);
  },
  star(c) {
    solid(c, starShape(), P.yellow, '#e8a530', 1, 2);
    rect(c, 10, 7, 2, 3, P.white);
    rect(c, 6, 11, 3, 2, P.white);
  },
  clock(c) {
    solid(c, el(12, 12, 10.5, 10.5), P.purple, '#6a4c96');
    ellipse(c, 12, 12, 7.5, 7.5, P.white);
    for (const [x, y] of [[11, 5], [11, 17], [5, 11], [17, 11]]) rect(c, x, y, 2, 2, P.grey);
    rect(c, 11, 7, 2, 6, P.ink);
    rect(c, 11, 11, 5, 2, P.ink);
  },
  bed(c) {
    solid(c, (x, y) => x > 1 && x < 5 && y > 4 && y < 21, P.brown, '#5c3322', 1, 1);
    solid(c, (x, y) => x > 20 && x < 23 && y > 10 && y < 21, P.brown, '#5c3322', 1, 1);
    ellipse(c, 9, 11, 4, 3, P.white);
    solid(c, (x, y) => x > 4 && x < 21 && y > 12 && y < 18, P.purple, '#6a4c96', 1, 2);
  },
  soundOn(c) {
    speaker(c);
    for (const r of [4.5, 8.5]) all(c, (x, y) => x > 15 && Math.abs(Math.hypot(x - 13, y - 12) - r) < 1 && Math.abs(y - 12) < (x - 13) * 1.2, P.ink, null);
  },
  soundOff(c) {
    speaker(c);
    all(c, any(inLine([[16, 9], [22, 15]], 1.2), inLine([[22, 9], [16, 15]], 1.2)), P.red);
  },
  note(c) {
    all(c, any(el(6.5, 18.5, 4, 3.2), el(17.5, 16.5, 4, 3.2), inPoly([[8.5, 5], [21.5, 2], [21.5, 7], [8.5, 10]]),
      (x, y) => y > 6 && y < 18.5 && x > 8.5 && x < 10.5, (x, y) => y > 4 && y < 16.5 && x > 19.5 && x < 21.5), P.purple);
  },
  paw(c) {
    solid(c, any(el(12, 16.5, 7, 5.5), el(8, 17.5, 4.5, 4.5), el(16, 17.5, 4.5, 4.5)), P.brown, '#5c3322');
    for (const [x, y] of [[4, 11], [8.5, 5], [15.5, 5], [20, 11]]) solid(c, el(x, y, 2.6, 3.2), P.brown, '#5c3322', 1, 1);
  },
  spark(c) {
    solid(c, inPoly([[12, 1], [14.5, 9.5], [23, 12], [14.5, 14.5], [12, 23], [9.5, 14.5], [1, 12], [9.5, 9.5]]), P.yellow, '#e8a530', 1, 1);
    rect(c, 11, 10, 2, 4, P.white);
  },
  bubble(c) {
    all(c, el(12, 12, 10, 10), 'rgba(168, 220, 240, 0.75)', P.blue);
    glint(c, 7, 6);
    rect(c, 15, 17, 3, 1, P.white);
  },
  kibble(c) {
    for (const [x, y] of [[8, 8], [16, 14], [7, 17]]) {
      solid(c, el(x, y, 5.5, 4.8), '#a8653f', P.brown);
      rect(c, x - 2, y - 2, 2, 1, P.light);
    }
  },
  bow(c) {
    solid(c, any(inPoly([[12, 12], [1.5, 4], [1.5, 20]]), inPoly([[12, 12], [22.5, 4], [22.5, 20]])), P.pink, '#b83f68');
    solid(c, el(12, 12, 3.8, 4.2), P.red, '#a82f42', 1, 1);
  },
  cushion(c) {
    solid(c, inPoly([[2, 4], [12, 7], [22, 4], [20, 12], [22, 20], [12, 17], [2, 20], [4, 12]]), P.purple, '#6a4c96');
    ellipse(c, 12, 12, 2.5, 2.5, P.yellow);
  },
  shampoo(c) {
    solid(c, (x, y) => x > 9 && x < 15 && y > 2 && y < 9, P.white, P.grey, 1, 1);
    rect(c, 14, 3, 5, 2, P.ink);
    solid(c, any(el(12, 12, 7, 5), (x, y) => x > 5 && x < 19 && y > 11 && y < 22), P.green, '#4c8a46');
    all(c, (x, y) => x > 7 && x < 17 && y > 13 && y < 19, P.white, null);
    all(c, any(el(12, 16.5, 2, 2), inPoly([[12, 13], [14, 16], [10, 16]])), P.blue, null);
  },
  basket(c) {
    all(c, both((x, y) => y < 11, (x, y) => el(12, 11, 8.5, 9)(x, y) && !el(12, 11, 6, 6.5)(x, y)), P.brown);
    const f = inPoly([[3, 11], [21, 11], [18, 22], [6, 22]]);
    solid(c, f, '#d89a5c', '#a8683c');
    all(c, both(f, (x, y) => y > 13 && y < 21 && Math.floor(x / 3) % 2 === Math.floor(y / 3) % 2), '#a8683c', null);
    solid(c, (x, y) => x > 2 && x < 22 && y > 9 && y < 13, '#d89a5c', '#a8683c', 1, 1);
  },
  // ručička s nataženým ukazováčkem (nápověda)
  hand(c) {
    const f = any(inLine([[8, 3.5], [8, 17]], 2.6), inLine([[13, 12], [13, 17]], 2.4), inLine([[17, 13], [17, 17]], 2.3),
      inLine([[3.5, 15], [8, 19]], 2.5), inPoly([[6, 13], [19.5, 13], [19.5, 19], [16, 23], [9, 23], [4, 17]]));
    shape(c, [1, 1, 21, 25], f, P.white);
    shape(c, [1, 1, 21, 25], (x, y) => f(x, y) && !f(x + 2, y), '#e9d3ae', null);
    for (const x of [11, 15]) rect(c, x, 12, 1, 5, P.ink);
  },
};

const SIZE = { hand: [22, 26] };
export const bigSize = (name) => SIZE[name] || [24, 24];
