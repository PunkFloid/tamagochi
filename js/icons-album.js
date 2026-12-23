// Samolepky do alba (24 × 24 pixelů). Šiška, pírko a další starší nálezy jsou v icons.js.

import { P, rect, ellipse, inEllipse, inPoly, inLine } from './px.js';
import { all, any, both, not, solid, line, glint, heartShape } from './icons.js';

const el = (...a) => inEllipse(...a);
const eye = (c, x, y) => { rect(c, x, y, 2, 3, P.ink); rect(c, x, y, 1, 1, P.white); };
const low = (limit) => (x, y) => y > limit;
const high = (limit) => (x, y) => y < limit;
const GOLD = '#e8a530', DARK = '#5c3322', WOOD = '#a8683c', LEAF = '#4c8a46';

export const ALBUM = {
  // ---------- Zvířata ----------
  hedgehog(c) {
    const spikes = [];
    for (let a = 0; a <= 8; a++) {
      const t = Math.PI * (0.95 + a * 0.13);
      spikes.push(inLine([[14, 14], [14 + Math.cos(t) * 10, 14 + Math.sin(t) * 10]], 1.4));
    }
    solid(c, both(any(el(14, 14, 8.5, 8), ...spikes), high(20)), P.brown, DARK);
    for (const [x, y] of [[13, 9], [17, 11], [14, 14], [19, 15]]) rect(c, x, y, 1, 3, '#d89a5c');
    solid(c, both(any(el(7, 16, 5, 4), inPoly([[1, 17], [7, 13], [7, 20]])), high(20)), P.light, '#e0b98a', 1, 1);
    rect(c, 1, 16, 2, 2, P.ink); eye(c, 6, 14);
    for (const x of [8, 16]) rect(c, x, 20, 3, 2, P.ink);
  },
  squirrel(c) {
    solid(c, any(el(17, 9, 5, 7), el(18, 16, 4, 5)), '#c96a2a', '#96481a');
    solid(c, any(el(10, 17, 5.5, 5.5), el(8, 9, 5, 4.5), inPoly([[8, 6], [10, 1], [12, 7]])), P.cat, '#c96a2a');
    ellipse(c, 9, 18, 2.6, 3.2, P.light, null);
    eye(c, 6, 8); rect(c, 3, 10, 1, 1, P.ink);
    ellipse(c, 4.5, 16, 2, 2.2, WOOD);
  },
  ladybug(c) {
    solid(c, el(12, 6, 5, 4), P.ink, P.ink);
    for (const s of [-1, 1]) line(c, [[12 + s * 2, 4], [12 + s * 5, 1]], 0.6, P.ink);
    solid(c, el(12, 14, 9, 8.5), P.red, '#a82f42');
    rect(c, 11, 6, 2, 16, P.ink);
    for (const [x, y] of [[7, 11], [17, 11], [6.5, 16], [17.5, 16], [9, 19.5], [15, 19.5]]) ellipse(c, x, y, 1.5, 1.5, P.ink, null);
    rect(c, 9, 5, 1, 2, P.white); rect(c, 14, 5, 1, 2, P.white);
  },
  butterfly(c) {
    for (const s of [-1, 1]) {
      solid(c, el(12 + s * 5.5, 8.5, 5, 6), P.purple, '#6a4c96', 1, 2);
      solid(c, el(12 + s * 4.5, 17, 4, 4.5), P.pink, '#b83f68', 1, 1);
      ellipse(c, 12 + s * 6, 8, 2, 2.4, P.yellow, null);
      ellipse(c, 12 + s * 5, 17, 1.3, 1.5, P.white, null);
      line(c, [[12, 6], [12 + s * 3, 1.5]], 0.5, P.ink);
    }
    all(c, el(12, 13, 1.5, 7.5), P.brown);
  },
  bee(c) {
    for (const x of [10, 15]) all(c, el(x, 6.5, 3.2, 5), '#cfeaf8');
    const f = el(12, 14, 9, 6.5);
    solid(c, f, P.yellow, GOLD);
    all(c, both(f, (x) => (x > 11 && x < 13.5) || (x > 16 && x < 18.5)), P.ink, null);
    eye(c, 5, 11); rect(c, 21, 13, 3, 2, P.ink);
    line(c, [[6, 8], [4, 4]], 0.5, P.ink);
  },
  snail(c) {
    solid(c, any(both(el(12, 21, 11, 4), high(22)), inLine([[4, 19], [4, 11]], 2.2)), P.light, '#e0b98a', 1, 1);
    for (const x of [2, 6]) { line(c, [[x + 0.5, 10], [x + 0.5, 6]], 0.5, P.ink); rect(c, x, 5, 2, 2, P.ink); }
    solid(c, el(14.5, 12.5, 7.5, 7.5), P.cat, '#c96a2a');
    line(c, [[20, 13], [17, 17.5], [11, 16], [11, 10], [16, 9], [17, 13], [14.5, 13.5]], 0.7, P.brown);
  },
  frog(c) {
    for (const s of [-1, 1]) solid(c, el(12 + s * 7, 18, 4, 4), LEAF, '#3a6e36', 1, 1);
    solid(c, any(el(12, 14, 9, 7.5), el(7, 6, 3.6, 3.6), el(17, 6, 3.6, 3.6)), P.green, LEAF);
    for (const x of [7, 17]) { ellipse(c, x, 6, 2, 2, P.white, null); rect(c, x - 1, 5, 2, 2, P.ink); }
    line(c, [[6.5, 13], [9, 15.5], [15, 15.5], [17.5, 13]], 0.6, P.ink);
    for (const x of [5, 17]) rect(c, x, 15, 2, 1, P.pink);
  },
  fox(c) {
    const f = any(inPoly([[2, 1], [9, 6], [3, 12]]), inPoly([[22, 1], [15, 6], [21, 12]]), inPoly([[2, 9], [12, 4], [22, 9], [15, 20], [12, 23], [9, 20]]));
    solid(c, f, P.cat, '#c96a2a', 1, 1);
    all(c, both(f, any(inPoly([[1, 11], [9, 14], [11, 23], [6, 19]]), inPoly([[23, 11], [15, 14], [13, 23], [18, 19]]))), P.white, null);
    for (const x of [7, 15]) eye(c, x, 10);
    rect(c, 11, 20, 2, 2, P.ink);
  },
  owl(c) {
    solid(c, any(el(12, 13, 9, 10), inPoly([[3, 1], [10, 5], [4, 12]]), inPoly([[21, 1], [14, 5], [20, 12]])), WOOD, P.brown);
    ellipse(c, 12, 18, 4.5, 4, P.light, null);
    for (const [x, y] of [[10, 16], [13, 16], [11, 19], [14, 19]]) rect(c, x, y, 1, 2, WOOD);
    for (const x of [7.5, 16.5]) { ellipse(c, x, 9, 3.6, 3.6, P.yellow); ellipse(c, x, 9, 1.5, 1.5, P.ink, null); }
    all(c, inPoly([[10.5, 11], [13.5, 11], [12, 14.5]]), P.cat, null);
  },
  hare(c) {
    solid(c, any(el(8, 6, 2.4, 6), el(15, 6, 2.4, 6), el(11.5, 15, 7, 7)), '#c9a27c', '#96704a');
    for (const x of [8, 15]) ellipse(c, x, 6, 0.9, 4, P.pink, null);
    ellipse(c, 11.5, 18.5, 3.4, 2.6, P.white, null);
    for (const x of [7, 14]) eye(c, x, 12);
    rect(c, 11, 16, 2, 1, P.pink); rect(c, 11, 19, 2, 3, P.white); rect(c, 12, 19, 1, 3, P.ink);
  },
  deer(c) {
    for (const s of [-1, 1]) for (const pts of [[[12 + s * 2, 10], [12 + s * 6, 6], [12 + s * 7, 1]], [[12 + s * 5, 7], [12 + s * 10, 4]]]) line(c, pts, 0.9, P.brown);
    solid(c, any(el(12, 13, 5, 5), inPoly([[8, 13], [16, 13], [14.5, 22], [9.5, 22]]), el(5.5, 11.5, 2.8, 1.8), el(18.5, 11.5, 2.8, 1.8)), WOOD, P.brown, 1, 1);
    ellipse(c, 12, 20, 2.6, 2.4, P.light, null);
    for (const x of [8, 14]) eye(c, x, 12);
    rect(c, 11, 19, 2, 2, P.ink);
  },
  tit(c) {
    line(c, [[17, 14], [22, 20]], 1.4, '#4a5590');
    solid(c, el(12, 14, 7.5, 7), P.yellow, GOLD);
    all(c, both(el(12, 14, 7.5, 7), (x, y) => x + y > 28), '#4a8fc8', null);
    solid(c, el(9, 7, 5, 4.8), P.ink, P.ink);
    ellipse(c, 9, 8.5, 2.6, 1.8, P.white, null);
    rect(c, 7, 5, 1, 1, P.white); rect(c, 2, 7, 3, 2, P.cat); rect(c, 11, 11, 1, 8, P.ink);
    for (const x of [10, 14]) rect(c, x, 20, 1, 3, P.ink);
  },
  swallow(c) {
    const f = any(inPoly([[1, 6], [12, 7], [23, 1], [16, 12], [11, 14]]), el(9, 10, 5, 3.6), inPoly([[12, 10], [16, 13], [21, 22], [14, 16], [13, 23], [10, 13]]));
    solid(c, f, '#4a5590', '#33395c', 1, 1);
    ellipse(c, 8, 12, 3, 1.6, P.white, null);
    rect(c, 3, 10, 2, 2, P.red); rect(c, 6, 8, 1, 2, P.white);
  },
  stork(c) {
    for (const x of [13, 16]) rect(c, x, 16, 1, 7, P.red);
    solid(c, any(el(15, 13, 6, 4), inLine([[11, 12], [9, 5]], 1.8), el(9, 5, 3, 2.8)), P.white, P.grey, 1, 1);
    all(c, both(el(17, 13.5, 6, 3.4), (x) => x > 15), P.ink, null);
    all(c, inPoly([[7, 4], [7, 7], [0, 9]]), P.red, null);
    rect(c, 9, 4, 1, 2, P.ink);
  },
  duck(c) {
    solid(c, any(both(el(13, 14, 9.5, 7), low(12)), el(7.5, 8, 4.5, 4.5), inPoly([[18, 13], [23, 9], [22, 16]])), P.yellow, GOLD);
    all(c, inPoly([[4, 8], [0.5, 10], [4, 11.5]]), P.cat);
    line(c, [[11, 15], [15, 18], [18, 15]], 0.6, GOLD);
    eye(c, 7, 6);
    rect(c, 2, 21, 20, 2, P.blue);
  },
  mole(c) {
    solid(c, any(el(12, 11, 6.5, 8), el(12, 16, 7.5, 6)), '#4a4458', P.ink);
    ellipse(c, 12, 11, 2.2, 1.6, P.pink);
    for (const x of [8, 14]) rect(c, x, 7, 2, 2, P.white);
    for (const s of [-1, 1]) ellipse(c, 12 + s * 7, 15, 2.4, 2, P.pink);
    solid(c, both(el(12, 23, 11, 6), high(23)), P.brown, DARK, 1, 1);
  },
  bat(c) {
    const wing = (s) => inPoly([[12, 9], [12 + s * 6, 5], [12 + s * 11, 9], [12 + s * 10.5, 16], [12 + s * 8, 13.5], [12 + s * 5.5, 17], [12 + s * 3, 14.5], [12, 18]]);
    solid(c, any(wing(-1), wing(1)), P.purple, '#6a4c96', 1, 1);
    solid(c, any(el(12, 12, 3.8, 5.5), inPoly([[8.5, 10], [9, 4], [12, 7]]), inPoly([[15.5, 10], [15, 4], [12, 7]])), '#4a4458', P.ink, 1, 1);
    for (const x of [10, 13]) rect(c, x, 9, 1, 2, P.yellow);
    rect(c, 11, 13, 1, 2, P.white); rect(c, 13, 13, 1, 2, P.white);
  },
  spider(c) {
    rect(c, 12, 0, 1, 8, P.grey);
    for (const s of [-1, 1]) for (const [a, b] of [[7, 5], [10, 11], [15, 17], [19, 23]]) line(c, [[12, 13], [12 + s * 7, a], [12 + s * 10, b]], 0.6, P.ink);
    solid(c, el(12.5, 14, 5.5, 5.5), '#4a4458', P.ink);
    for (const x of [9, 13]) { rect(c, x, 12, 3, 3, P.white); rect(c, x + 1, 13, 1, 2, P.ink); }
    rect(c, 11, 17, 3, 1, P.pink);
  },
  // ---------- Příroda ----------
  tulip(c) {
    line(c, [[12, 11], [12, 23]], 1, LEAF);
    solid(c, any(inLine([[12, 22], [6, 14]], 1.5), inLine([[12, 22], [18, 16]], 1.5)), P.green, LEAF, 1, 1);
    solid(c, any(both(el(12, 7, 6.5, 7), low(6)), inPoly([[5.5, 7], [6, 1], [10, 5], [12, 1], [14, 5], [18, 1], [18.5, 7]])), P.red, '#a82f42');
    rect(c, 8, 6, 1, 4, '#ff9db0');
  },
  cherries(c) {
    line(c, [[7, 14], [12, 3], [17, 14]], 0.7, LEAF);
    solid(c, inPoly([[12, 3], [18, 1], [22, 5], [17, 7]]), P.green, LEAF, 1, 1);
    for (const x of [6.5, 17]) { solid(c, el(x, 17, 5, 5), P.red, '#a82f42'); rect(c, x - 3, 14, 2, 2, P.white); }
  },
  sunflower(c) {
    line(c, [[12, 14], [12, 23]], 1, LEAF);
    all(c, el(7, 20, 4, 1.8), P.green);
    const petals = [];
    for (let a = 0; a < 10; a++) petals.push(el(12 + Math.cos(a * Math.PI / 5) * 6, 9 + Math.sin(a * Math.PI / 5) * 6, 2.4, 2.4));
    solid(c, any(...petals), P.yellow, GOLD, 1, 1);
    solid(c, el(12, 9, 4.6, 4.6), P.brown, DARK);
    for (const [x, y] of [[10, 7], [13, 7], [11, 10], [14, 10]]) rect(c, x, y, 1, 1, GOLD);
  },
  toadstool(c) {
    solid(c, (x, y) => x > 9 && x < 15 && y > 11 && y < 23, P.white, P.grey, 1, 1);
    solid(c, both(el(12, 13, 10.5, 11), high(14)), P.red, '#a82f42');
    for (const [x, y] of [[6, 10], [11, 5], [13, 11], [18, 9]]) ellipse(c, x, y, 1.7, 1.5, P.white, null);
  },
  boletus(c) {
    solid(c, any(el(12, 18, 5, 5.5), (x, y) => x > 9 && x < 15 && y > 11 && y < 20), P.light, '#d9b98a');
    solid(c, both(el(12, 13, 10.5, 10), high(14)), P.brown, DARK);
    glint(c, 6, 7);
  },
  apple(c) {
    solid(c, any(el(8.5, 14, 6.5, 8), el(15.5, 14, 6.5, 8)), P.red, '#a82f42');
    line(c, [[12, 8], [13, 2]], 0.8, P.brown);
    all(c, el(17, 4, 3.6, 1.9), P.green);
    glint(c, 5, 10);
  },
  // ---------- Svátky ----------
  stocking(c) {
    solid(c, any((x, y) => x > 8 && x < 18 && y > 5 && y < 17, el(9.5, 17.5, 7, 4.5)), P.red, '#a82f42');
    solid(c, (x, y) => x > 6 && x < 20 && y > 1 && y < 7, P.white, P.grey, 1, 1);
    all(c, el(4.8, 18, 2.4, 3), P.green, null);
  },
  candle(c) {
    solid(c, (x, y) => x > 8 && x < 16 && y > 9 && y < 20, P.red, '#a82f42', 1, 1);
    all(c, any(el(12, 5.5, 2.4, 3), inPoly([[12, 0.5], [14, 5], [10, 5]])), P.yellow, P.cat);
    rect(c, 12, 8, 1, 2, P.ink);
    solid(c, any(...[4, 8, 12, 16, 20].map((x) => el(x, 20, 3, 2.8))), P.green, LEAF, 1, 1);
    for (const x of [6, 13, 18]) rect(c, x, 19, 2, 2, P.red);
  },
  gingerbread(c) {
    solid(c, heartShape(12, 8.5, 1), '#b8734f', P.brown);
    for (const pts of [[[5, 6], [4, 10], [8, 14], [12, 18], [16, 14], [20, 10], [19, 6]]]) line(c, pts, 0.7, P.white);
    ellipse(c, 12, 10, 1.6, 1.6, P.white, null);
    for (const [x, y] of [[8, 9], [15, 9], [11, 13]]) rect(c, x, y, 1, 1, P.white);
  },
  xmastree(c) {
    rect(c, 10, 19, 4, 4, P.brown);
    solid(c, any(inPoly([[12, 2], [18, 10], [6, 10]]), inPoly([[12, 6], [20, 15], [4, 15]]), inPoly([[12, 10], [22, 20], [2, 20]])), P.green, LEAF);
    rect(c, 11, 1, 3, 3, P.yellow);
    for (const [x, y, k] of [[11, 8, 0], [8, 13, 1], [14, 12, 2], [6, 17, 2], [12, 17, 0], [17, 17, 1]]) rect(c, x, y, 2, 2, [P.red, P.yellow, P.pink][k]);
  },
  carp(c) {
    const body = el(10.5, 12, 9.5, 6.5);
    solid(c, any(body, inPoly([[17, 12], [23, 5], [23, 19]]), inPoly([[7, 7], [12, 2], [15, 8]])), GOLD, '#b87420');
    for (const [x, y] of [[9, 9], [13, 9], [11, 12], [15, 12], [9, 15], [13, 15]]) line(c, [[x, y - 1], [x + 1, y], [x, y + 1]], 0.5, '#8a5414');
    eye(c, 4, 9); rect(c, 1, 14, 3, 1, P.ink);
  },
  comet(c) {
    for (const [pts, r, color] of [[[[9, 10], [23, 21]], 2.2, GOLD], [[[9, 9], [23, 14]], 1.4, P.cat], [[[9, 11], [17, 23]], 1.4, P.cat]]) line(c, pts, r, color);
    solid(c, inPoly([[8, 0], [10.2, 5.5], [16, 6], [11.6, 9.6], [13, 15.5], [8, 12], [3, 15.5], [4.4, 9.6], [0.5, 6], [5.8, 5.5]]), P.yellow, GOLD, 1, 1);
    rect(c, 7, 5, 2, 3, P.white);
  },
  firework(c) {
    for (let a = 0; a < 8; a++) {
      const dx = Math.cos(a * Math.PI / 4), dy = Math.sin(a * Math.PI / 4), color = [P.pink, P.yellow, P.blue, P.cat][a % 4];
      line(c, [[12 + dx * 3.5, 12 + dy * 3.5], [12 + dx * 8, 12 + dy * 8]], 0.8, color);
      ellipse(c, 12 + dx * 10, 12 + dy * 10, 1.3, 1.3, color, null);
    }
    ellipse(c, 12, 12, 1.8, 1.8, P.white, null);
  },
  kings(c) {
    solid(c, inPoly([[3, 20], [1.5, 6], [7.5, 11], [12, 3], [16.5, 11], [22.5, 6], [21, 20]]), P.yellow, GOLD);
    rect(c, 4, 17, 16, 2, GOLD);
    for (const [x, k] of [[6, 0], [11, 1], [16, 0]]) rect(c, x, 13, 2, 3, [P.red, P.blue][k]);
  },
  valentine(c) {
    solid(c, (x, y) => x > 1 && x < 23 && y > 4 && y < 21, P.white, P.grey, 1, 1);
    line(c, [[2, 5], [12, 14], [22, 5]], 0.6, P.grey);
    solid(c, heartShape(12, 10.5, 0.55), P.red, '#a82f42', 1, 1);
  },
  egg(c) {
    const f = any(el(12, 14, 8, 8.5), el(12, 10, 6.2, 9));
    solid(c, f, P.pink, '#b83f68');
    all(c, both(f, (x, y) => Math.abs(y - 12 - Math.abs((x % 6) - 3)) < 1.2), P.yellow, null);
    all(c, both(f, (x, y) => y > 17.5 && y < 19), P.white, null);
    for (const x of [9, 12, 15]) rect(c, x, 6, 1, 2, P.white);
  },
  whip(c) {
    line(c, [[4, 21], [19, 5]], 2.4, P.ink);
    line(c, [[4, 21], [19, 5]], 1.5, '#d9a93f');
    for (let k = 0; k < 6; k++) line(c, [[4.5 + k * 2.5, 18.5 - k * 2.6], [7 + k * 2.5, 19 - k * 2.6]], 0.5, WOOD);
    for (const [pts, color] of [[[[19, 5], [22, 9], [20, 13]], P.red], [[[19, 5], [23, 4]], P.yellow], [[[19, 5], [15, 2]], P.blue]]) line(c, pts, 1.2, color);
  },
  lamb(c) {
    for (const x of [9, 16]) rect(c, x, 18, 2, 4, P.ink);
    solid(c, any(el(13, 10, 4, 4), el(18, 11, 4, 4), el(19, 15, 3.6, 3.6), el(14, 16, 5, 4), el(10, 14, 4, 4)), P.white, P.grey);
    solid(c, el(6.5, 9.5, 4, 4.5), P.light, '#e0b98a', 1, 1);
    ellipse(c, 7, 5.5, 3.4, 2.2, P.white);
    eye(c, 5, 8); rect(c, 10, 13, 3, 2, P.red);
  },
  witchhat(c) {
    solid(c, any(inPoly([[6, 18], [11, 3], [18, 1], [15, 6], [18, 18]]), el(12, 18.5, 11, 3)), '#4a4458', P.ink, 1, 1);
    all(c, inPoly([[6.5, 14], [17, 14], [18, 17.5], [5.5, 17.5]]), P.purple, null);
    rect(c, 10, 14, 4, 4, P.yellow); rect(c, 11, 15, 2, 2, P.purple);
  },
  pumpkin(c) {
    rect(c, 11, 1, 3, 6, LEAF);
    solid(c, any(el(6.5, 14, 5.5, 7.5), el(17.5, 14, 5.5, 7.5), el(12, 14, 6, 8.5)), P.cat, '#c96a2a');
    for (const x of [8, 16]) all(c, inPoly([[x - 2, 13], [x, 9], [x + 2, 13]]), P.ink, null);
    all(c, both(el(12, 15, 6, 4.5), both(low(15.5), not((x, y) => x > 11 && x < 13 && y < 17.5))), P.ink, null);
  },
};
