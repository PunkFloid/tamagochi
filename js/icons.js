// Velké ikony (24 × 24 pixelů) pro tlačítka, ukazatele, předměty a bublinu.
// Mají obrys, stín a odlesk. Malé obrázky do pokojíčku zůstávají v px.js.

import { P, rect, shape, ellipse, inEllipse, inPoly, inLine } from './px.js';

export const all = (c, inside, color, outline) => shape(c, [1, 1, 23, 23], inside, color, outline);
export const el = (...a) => inEllipse(...a);
export const both = (a, b) => (x, y) => a(x, y) && b(x, y);
export const any = (...f) => (x, y) => f.some((g) => g(x, y));
export const not = (f) => (x, y) => !f(x, y);
// Tvar se stínem: spodní část (mimo posunutou kopii tvaru) je tmavší.
export function solid(c, inside, color, shade, dx = 2, dy = 2) {
  all(c, inside, color);
  all(c, (x, y) => inside(x, y) && !inside(x + dx, y + dy), shade, null);
}
export const glint = (c, x, y) => { rect(c, x, y, 3, 2, P.white); rect(c, x, y + 2, 2, 1, P.white); };
export const line = (c, pts, r, color) => all(c, inLine(pts, r), color, null);

export const heartShape = (cx, cy, s) => any(el(cx - 4.6 * s, cy, 5.6 * s, 5.6 * s), el(cx + 4.6 * s, cy, 5.6 * s, 5.6 * s),
  inPoly([[cx - 9.9 * s, cy + 1.8 * s], [cx, cy - 2 * s], [cx + 9.9 * s, cy + 1.8 * s], [cx, cy + 12 * s]]));
const dropShape = () => any(el(12, 15, 7.5, 7.5), inPoly([[12, 1.5], [19, 13], [5, 13]]));
const starShape = () => inPoly([[12, 1], [15, 8.5], [23, 9], [17, 14.5], [19, 22.5], [12, 18.2], [5, 22.5], [7, 14.5], [1, 9], [9, 8.5]]);

function speaker(c) {
  solid(c, any(both(el(5, 12, 8, 4.5), (x) => x >= 2 && x <= 8), inPoly([[6, 8], [13, 2], [13, 22], [6, 16]])), P.purple, '#6a4c96', 1, 2);
}

// Pohár s uchy na podstavci.
function cup(c, color, shade, edge = P.ink) {
  all(c, (x, y) => [5, 19].some((cx) => Math.abs(Math.hypot((x - cx) * 1.1, y - 7) - 3.6) < 1), shade, edge);
  all(c, any(both(el(12, 4, 7.5, 11), (x, y) => y > 2.5), (x, y) => x > 10.5 && x < 13.5 && y > 13 && y < 19), color, edge);
  all(c, both(both(el(12, 4, 7.5, 11), (x, y) => y > 2.5), not(el(10, 3, 7.5, 10.5))), shade, null);
  all(c, (x, y) => x > 6 && x < 18 && y > 18 && y < 22, shade, edge);
  if (edge === P.ink) rect(c, 8, 5, 2, 5, P.white);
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
  bowl(c) { // miska s granulemi
    solid(c, el(12, 11, 7.5, 4.5), '#d89a5c', '#a8683c', 1, 2);
    solid(c, both(el(12, 12, 10.5, 9.5), (x, y) => y > 12), P.green, '#4c8a3e', 2, 2);
    solid(c, (x, y) => x > 1 && x < 23 && y > 11 && y < 14, P.green, '#4c8a3e', 1, 1);
    glint(c, 6, 15);
  },
  cloud(c) {
    const f = any(el(7, 14, 6, 5.5), el(12.5, 10, 6.5, 7), el(18, 14.5, 5, 5), (x, y) => x > 7 && x < 18 && y > 14 && y < 19.5);
    solid(c, f, P.white, '#a8dcf0', 1, 3);
  },
  heart(c) {
    solid(c, heartShape(12, 8.5, 1), P.red, '#a82f42', 2, 2);
    glint(c, 5, 5);
  },
  smile(c) { // smajlík pro ukazatel Spokojenost
    solid(c, el(12, 12, 10.5, 10.5), P.yellow, '#e8a530', 2, 2);
    for (const x of [7, 14]) rect(c, x, 8, 3, 4, P.ink);
    line(c, [[7, 15.5], [9.5, 18], [14.5, 18], [17, 15.5]], 1.1, P.ink);
    for (const x of [3, 18]) rect(c, x, 13, 3, 2, P.pink);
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
  towel(c) {
    const f = inPoly([[4, 4], [20, 4], [21, 20], [3, 20]]);
    solid(c, f, P.pink, '#d9728c', 2, 3);
    rect(c, 5, 8, 14, 2, P.white);
    rect(c, 5, 15, 14, 2, P.white);
    for (let x = 5; x < 20; x += 3) rect(c, x, 20, 1, 3, P.ink);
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
  brush(c) { // kartáč na srst: oválná hlava se štětinami a držadlo
    solid(c, inLine([[14, 9], [21, 3]], 2.4), P.pink, '#b83f68', 1, 1);
    for (let x = 3; x <= 15; x += 3) rect(c, x, 15, 2, 6, P.ink);
    solid(c, el(10, 12, 8.5, 5), P.pink, '#b83f68', 1, 2);
    glint(c, 5, 8);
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
  shampoo(c) {
    solid(c, (x, y) => x > 9 && x < 15 && y > 2 && y < 9, P.white, P.grey, 1, 1);
    rect(c, 14, 3, 5, 2, P.ink);
    solid(c, any(el(12, 12, 7, 5), (x, y) => x > 5 && x < 19 && y > 11 && y < 22), P.green, '#4c8a46');
    all(c, (x, y) => x > 7 && x < 17 && y > 13 && y < 19, P.white, null);
    all(c, any(el(12, 16.5, 2, 2), inPoly([[12, 13], [14, 16], [10, 16]])), P.blue, null);
  },
  shop(c) { // krámek s pruhovanou stříškou
    solid(c, (x, y) => x > 3 && x < 21 && y > 9 && y < 22, '#fff6e0', '#d9b98a', 1, 1);
    rect(c, 6, 13, 5, 9, P.brown);
    rect(c, 9, 17, 1, 2, P.yellow);
    all(c, (x, y) => x > 12 && x < 19 && y > 12 && y < 18, P.sky);
    const roof = inPoly([[4, 2], [20, 2], [23, 10], [1, 10]]);
    all(c, any(roof, ...[4, 9, 15, 20].map((x) => both(el(x, 10, 2.9, 2.6), (px, y) => y >= 10))), P.red);
    for (const x of [6, 14]) all(c, both(roof, (px, y) => px > x && px < x + 4), P.white, null);
  },
  milk(c) { // krabice mléka
    solid(c, any((x, y) => x > 5 && x < 19 && y > 8 && y < 23, inPoly([[8, 3], [16, 3], [19, 9], [5, 9]])), P.white, P.grey, 2, 1);
    rect(c, 8, 1, 8, 3, P.blue);
    all(c, (x, y) => x > 6 && x < 18 && y > 11 && y < 19, P.blue, null);
    all(c, any(el(12, 16, 2.4, 2.4), inPoly([[12, 11.5], [14, 15], [10, 15]])), P.white, null);
  },
  treat(c) { // sáček s pamlsky
    solid(c, any((x, y) => x > 4 && x < 20 && y > 6 && y < 23, inPoly([[6, 1], [18, 1], [20, 7], [4, 7]])), P.cat, '#c96a2a', 2, 1);
    rect(c, 5, 6, 14, 2, P.brown);
    all(c, any(el(12, 17, 3.6, 2.8), el(8.3, 13, 1.4, 1.7), el(12, 11.5, 1.4, 1.7), el(15.7, 13, 1.4, 1.7)), '#fff6e0', null);
  },
  bow(c) {
    solid(c, any(inPoly([[2, 5], [12, 12], [2, 19]]), inPoly([[22, 5], [12, 12], [22, 19]])), P.pink, '#b83f68', 1, 2);
    solid(c, el(12, 12, 3.4, 3.8), P.pink, '#b83f68', 1, 1);
  },
  basket(c) {
    all(c, both((x, y) => y < 11, (x, y) => el(12, 11, 8.5, 9)(x, y) && !el(12, 11, 6, 6.5)(x, y)), P.brown);
    const f = inPoly([[3, 11], [21, 11], [18, 22], [6, 22]]);
    solid(c, f, '#d89a5c', '#a8683c');
    all(c, both(f, (x, y) => y > 13 && y < 21 && Math.floor(x / 3) % 2 === Math.floor(y / 3) % 2), '#a8683c', null);
    solid(c, (x, y) => x > 2 && x < 22 && y > 9 && y < 13, '#d89a5c', '#a8683c', 1, 1);
  },
  coin(c) {
    solid(c, el(12, 12, 10.5, 10.5), P.yellow, '#e8a530', 2, 3);
    all(c, (x, y) => Math.abs(Math.hypot(x - 12, y - 12) - 7.5) < 0.8, '#e8a530', null);
    all(c, any(inLine([[9.5, 7], [9.5, 17]], 1), inLine([[14.5, 7.5], [10, 12], [14.5, 17]], 1)), P.brown, null);
  },
  key(c) {
    solid(c, any((x, y) => Math.abs(Math.hypot(x - 12, y - 7) - 4) < 2, (x, y) => x > 10.5 && x < 13.5 && y > 11 && y < 23,
      (x, y) => x > 12 && x < 18 && ((y > 15 && y < 18) || (y > 19.5 && y < 22.5))), P.yellow, '#e8a530', 1, 1);
  },
  icecream(c) {
    solid(c, inPoly([[6, 12], [18, 12], [12, 23]]), '#d89a5c', '#a8683c');
    line(c, [[8, 14], [14, 19]], 0.5, '#a8683c');
    line(c, [[16, 14], [10, 19]], 0.5, '#a8683c');
    solid(c, el(12, 11, 7, 4), P.pink, '#b83f68', 1, 2);
    solid(c, el(12, 6, 5.5, 4.8), '#fff1b8', '#e8c46a', 2, 2);
    glint(c, 9, 3);
  },
  magnifier(c) {
    line(c, [[14, 14], [20.5, 20.5]], 2.6, P.ink);
    line(c, [[15, 15], [20, 20]], 1.2, P.cat);
    solid(c, el(10, 10, 8.5, 8.5), P.purple, '#6a4c96', 2, 2);
    all(c, el(10, 10, 5.5, 5.5), '#cfeaf8');
    glint(c, 7, 7);
  },
  letter(c) {
    solid(c, (x, y) => x > 2 && x < 22 && y > 2 && y < 22, P.white, P.panel, 2, 2);
    all(c, any(inLine([[7, 17], [12, 6], [17, 17]], 1.3), inLine([[9, 14], [15, 14]], 1.1)), P.purple, null);
  },
  boot(c) {
    solid(c, any((x, y) => x > 6 && x < 14 && y > 2 && y < 18, el(14.5, 16, 7, 4.5), (x, y) => x > 6 && x < 16 && y > 11 && y < 20), '#b8734f', P.brown);
    rect(c, 6, 20, 16, 3, P.ink);
    rect(c, 6, 3, 8, 3, P.light);
    for (const y of [8, 11, 14]) rect(c, 10, y, 4, 1, P.light);
  },
  cupEmpty: (c) => cup(c, '#e6e0d6', '#cfc8bb', '#a9a2b5'),
  cupBronze: (c) => cup(c, '#d98a4e', '#a85f2e'),
  cupSilver: (c) => cup(c, '#d9dbe8', '#9fa3bb'),
  cupGold: (c) => cup(c, P.yellow, '#e8a530'),
  // ---------- Samolepky z výletů (další jsou v icons-album.js) ----------
  cone(c) {
    const f = any(el(12, 13, 7, 9), inPoly([[6, 14], [18, 14], [12, 23]]));
    solid(c, f, '#a8683c', P.brown);
    all(c, both(f, (x, y) => (Math.floor(y) % 4 === 0) || (Math.floor(x + (Math.floor(y / 4) % 2) * 3) % 6 === 0)), P.brown, null);
    rect(c, 11, 1, 2, 4, P.brown);
  },
  feather(c) {
    solid(c, both(el(13, 10, 6, 11), (x, y) => x + y > 8), P.blue, '#4a8fc8');
    line(c, [[15, 3], [10, 16], [7, 23]], 0.8, P.white);
  },
  stone(c) {
    solid(c, any(el(12, 14, 10, 7), el(9, 11, 6, 5)), P.grey, '#8c88a3');
    glint(c, 7, 9);
  },
  snowdrop(c) {
    line(c, [[8, 23], [9, 10], [14, 5]], 1, '#47705a');
    line(c, [[8, 22], [3, 13]], 1.2, P.green);
    solid(c, any(inPoly([[14, 5], [10, 14], [14, 16]]), inPoly([[15, 5], [19.5, 14], [15, 17]]), el(14.7, 10, 3, 5)), P.white, P.grey, 1, 2);
    rect(c, 13, 14, 3, 2, P.green);
  },
  dandelion(c) {
    line(c, [[12, 10], [12, 23]], 1, P.green);
    line(c, [[12, 22], [5, 17]], 1.3, P.green);
    solid(c, el(12, 8, 7, 6.5), P.yellow, '#e8a530');
    for (const [x, y] of [[9, 6], [14, 5], [11, 9], [15, 9]]) rect(c, x, y, 2, 1, P.cat);
  },
  clover(c) {
    line(c, [[12, 12], [15, 23]], 1, '#4c8a46');
    solid(c, any(el(7.5, 7.5, 4.7, 4.7), el(16.5, 7.5, 4.7, 4.7), el(7.5, 15, 4.7, 4.7), el(16.5, 15, 4.7, 4.7)), P.green, '#4c8a46');
  },
  shell(c) {
    const f = any(both(el(12, 14, 10.5, 12), (x, y) => y < 17), inPoly([[2, 16], [22, 16], [14, 22], [10, 22]]));
    solid(c, f, '#ffcfb8', '#e8a08a');
    for (const x of [5, 9, 15, 19]) all(c, both(f, inLine([[12, 21], [x, 4]], 0.5)), '#d8807a', null);
  },
  strawberry(c) {
    solid(c, any(el(12, 11, 8.5, 6), inPoly([[4, 13], [20, 13], [12, 23]])), P.red, '#a82f42');
    for (const [x, y] of [[8, 11], [14, 12], [11, 15], [15, 16], [12, 19]]) rect(c, x, y, 1, 2, P.yellow);
    all(c, inPoly([[5, 5], [12, 7], [19, 5], [15, 9], [9, 9]]), P.green);
  },
  wheat(c) {
    line(c, [[12, 6], [12, 23]], 0.8, '#c98a2e');
    for (const y of [5, 9, 13]) for (const s of [-1, 1]) solid(c, el(12 + s * 3.6, y + 1, 2.6, 3), P.yellow, '#e8a530', 1, 1);
    solid(c, el(12, 3.5, 2, 2.6), P.yellow, '#e8a530', 1, 1);
  },
  chestnut(c) {
    solid(c, any(el(12, 13, 10, 8.5), inPoly([[8, 6], [12, 2], [16, 6]])), '#8f4a2c', '#5c3322');
    ellipse(c, 12, 19, 5.5, 2.5, P.light, null);
    glint(c, 7, 8);
  },
  acorn(c) {
    solid(c, any(el(12, 13, 6.5, 8), inPoly([[8, 19], [16, 19], [12, 23.5]])), '#d89a5c', '#a8683c');
    solid(c, both(el(12, 9, 9, 6.5), (x, y) => y < 11), P.brown, '#5c3322', 1, 1);
    rect(c, 11, 0, 2, 4, P.ink);
  },
  leaf(c) {
    solid(c, inPoly([[12, 1], [15, 7], [21, 6], [18, 12], [22, 16], [14, 17], [12, 20], [10, 17], [2, 16], [6, 12], [3, 6], [9, 7]]), P.cat, '#c96a2a');
    line(c, [[12, 5], [12, 23]], 0.6, '#c96a2a');
  },
};

export const bigSize = () => [24, 24];
