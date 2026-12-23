// Věci do pokojíčku, které se kupují v obchodě. Ceny jsou v korunách. Každá má svoje pevné místo, takže se nic nepřekrývá.
// Souřadnice: (ox, oy) je střed podlahy u zdi, záporné y jde nahoru po zdi.
// e = { species, t, W, tall } (tall = obrazovka nastojato, volné místo je nahoře na zdi)

import { P, rect, box, shape, ellipse, sprite, inEllipse, inPoly, ICONS } from './px.js';
import { BIG } from './icons.js';
import { wallColors } from './seasons.js';

// Střed kartáče na podlaze, vlevo před pelíškem.
export const BRUSH = { x: -105, y: 40 };

export const GROUPS = [['thing', 'Věci'], ['rug', 'Koberec'], ['wall', 'Zeď'], ['curtain', 'Závěsy'], ['bed', 'Pelíšek'], ['floor', 'Podlaha']];

function big(c, name, x, y) {
  c.save();
  c.translate(x, y);
  BIG[name](c);
  c.restore();
}

const rug = (color, line) => (c, ox, oy) => {
  ellipse(c, ox, oy + 26, 52, 10, color);
  shape(c, [ox - 42, oy + 18, ox + 42, oy + 34], (x, y) => inEllipse(ox, oy + 26, 42, 8)(x, y) && !inEllipse(ox, oy + 26, 40, 6.6)(x, y), line, null);
};
const RUG = [-54, 14, 108, 25];

// Kde visí nové věci: naležato v krajích, nastojato v řadě nahoře.
const spot = (e, wide, tall) => (e.tall ? tall : wide);

// area = [x, y, šířka, výška] výřez pro obrázek v nabídce
export const ROOM = {
  // ---------- Věci ----------
  picture: { group: 'thing', name: 'obrázek', price: 25, area: [-119, -90, 41, 33], draw(c, ox, oy, e) {
    const x = ox - 117, y = oy - 88;
    box(c, x, y, 37, 29, P.purple);
    box(c, x + 3, y + 3, 31, 23, P.white);
    big(c, e.species === 'dog' ? 'bone' : 'fish', x + 6, y + 3);
  } },
  plant: { group: 'thing', name: 'kytička', price: 25, area: [79, -84, 34, 34], draw(c, ox, oy) {
    box(c, ox + 89, oy - 64, 15, 12, P.red);
    for (const [x, y] of [[85, -76], [96, -82], [103, -72]]) {
      rect(c, ox + 96, oy + y + 4, 1, -64 - (y + 4), P.ink);
      ellipse(c, ox + x + 4, oy + y + 3, 5, 4, P.green);
    }
  } },
  lights: { group: 'thing', name: 'světýlka', price: 50, area: [-30, -124, 60, 18], draw(c, ox, oy, e) {
    const colors = [P.yellow, P.pink, P.blue, P.purple];
    let prev = null;
    for (let x = 0; x <= e.W; x += 2) {
      const y = oy - 122 + Math.round(Math.abs(Math.sin((x - ox) / 38)) * 8);
      if (prev !== null) rect(c, x, Math.min(y, prev), 2, Math.abs(y - prev) + 1, P.green);
      prev = y;
      if (x % 18 === 0) box(c, x - 2, y + 1, 5, 5, colors[(x / 18 + Math.floor(e.t / 700)) % 4]);
    }
  } },
  pillow: { group: 'thing', name: 'polštářek', price: 25, area: [-72, 1, 17, 14], draw(c, ox, oy) {
    sprite(c, ox - 68, oy + 4, ICONS.heart[0], ICONS.heart[1]);
  } },
  mouse: { group: 'thing', name: 'myška', dog: 'kachnička', price: 25, area: [25, 33, 32, 20], draw(c, ox, oy, e) {
    const x = ox + 40, y = oy + 46;
    if (e.species === 'dog') { // gumová kachnička
      ellipse(c, x, y, 8, 5, P.yellow);
      ellipse(c, x - 5, y - 6, 4.5, 4.5, P.yellow);
      rect(c, x - 12, y - 6, 4, 2, P.cat);
      rect(c, x - 6, y - 7, 1, 1, P.ink);
      return;
    }
    ellipse(c, x, y, 7, 4, P.grey);
    ellipse(c, x - 5, y - 4, 2.5, 2.5, P.pink);
    rect(c, x - 4, y - 1, 1, 1, P.ink);
    sprite(c, x + 8, y - 3, ['...ii', '..i..', 'ii...'], { i: 'ink' });
  } },
  stars: { group: 'thing', name: 'hvězdičky na zeď', price: 50, area: [60, -103, 62, 42], draw(c, ox, oy) {
    for (const [x, y] of [[64, -100], [110, -98], [65, -72]]) sprite(c, ox + x, oy + y, ICONS.star[0], ICONS.star[1]);
  } },
  post: { group: 'thing', name: 'škrabadlo', dog: 'bouda', price: 100, area: [-128, -60, 46, 76], draw(c, ox, oy, e) {
    // Naležato stojí v rohu vedle pelíšku. Nastojato tam není místo, a tak se při spánku uklidí.
    if (e.tall && e.lying) return;
    const at = ox - spot(e, 60, 0);
    if (e.species === 'dog') {
      const x = at - 122;
      box(c, x, oy - 34, 33, 40, P.floor2);
      shape(c, [x - 4, oy - 56, x + 37, oy - 33], (px, py) => py < oy - 33 && Math.abs(px - x - 16.5) < (py - (oy - 57)) * 0.95, P.red);
      ellipse(c, x + 16.5, oy - 16, 9, 10, P.ink, null);
      rect(c, x + 8, oy - 16, 17, 22, P.ink);
      return;
    }
    const x = at - (e.tall ? 116 : 108);
    box(c, x, oy - 46, 11, 54, P.light);
    for (let y = oy - 40; y < oy + 4; y += 6) rect(c, x + 1, y, 9, 1, P.floor);
    box(c, x - 7, oy - 52, 25, 7, P.purple);
    box(c, x - 8, oy + 6, 27, 7, P.purple);
  } },
  balloons: { group: 'thing', name: 'balónky', price: 50, area: [-141, -110, 30, 50], draw(c, ox, oy) {
    for (const [dx, dy, col] of [[-133, -90, P.red], [-126, -101, P.yellow], [-124, -79, P.blue]]) {
      rect(c, ox + dx, oy + dy + 6, 1, -62 - (dy + 6), P.ink);
      ellipse(c, ox + dx, oy + dy, 5, 6, col);
    }
  } },
  clock: { group: 'thing', name: 'hodiny', price: 75, area: [75, -109, 25, 25], draw(c, ox, oy, e) {
    const x = ox + 87, y = oy - 97, now = e.now || new Date();
    ellipse(c, x, y, 10, 10, P.purple);
    ellipse(c, x, y, 7.5, 7.5, P.white);
    // ukazují opravdový čas
    const hand = (turn, r) => { for (let i = 0; i <= r; i++) rect(c, x + Math.sin(turn * 2 * Math.PI) * i, y - Math.cos(turn * 2 * Math.PI) * i, 1, 1, P.ink); };
    hand(now.getMinutes() / 60, 6);
    hand((now.getHours() % 12 + now.getMinutes() / 60) / 12, 3.5);
  } },
  cake: { group: 'thing', name: 'dort', price: 50, area: [-56, 30, 28, 22], draw(c, ox, oy) {
    const x = ox - 42, y = oy + 47;
    box(c, x - 10, y - 8, 21, 11, P.light);
    rect(c, x - 9, y - 7, 19, 3, P.pink);
    rect(c, x, y - 13, 1, 5, P.blue);
    rect(c, x, y - 15, 1, 2, P.yellow);
  } },
  map: { group: 'thing', name: 'mapa', price: 100, area: [-186, -152, 42, 30], draw(c, ox, oy, e) {
    const [dx, dy] = spot(e, [-184, -150], [-136, -166]);
    const x = ox + dx, y = oy + dy;
    box(c, x, y, 38, 26, P.brown);
    box(c, x + 2, y + 2, 34, 22, P.sky);
    ellipse(c, x + 12, y + 10, 6, 5, P.green, null);
    ellipse(c, x + 14, y + 17, 3, 4, P.green, null);
    ellipse(c, x + 26, y + 9, 7, 4, P.green, null);
    ellipse(c, x + 28, y + 17, 4, 3, P.green, null);
    rect(c, x + 25, y + 7, 2, 2, P.red);
  } },
  aqua: { group: 'thing', name: 'akvárium', price: 150, area: [-186, -103, 42, 33], draw(c, ox, oy, e) {
    const [dx, dy] = spot(e, [-184, -101], [-50, -166]);
    const x = ox + dx, y = oy + dy;
    box(c, x + 2, y, 34, 24, P.blue);
    rect(c, x + 3, y + 1, 32, 3, '#e6f6ff');
    rect(c, x + 3, y + 20, 32, 3, P.yellow);
    for (const [gx, h] of [[8, 9], [28, 12]]) rect(c, x + gx, y + 20 - h, 2, h, P.green);
    const swim = Math.round(Math.sin(e.t / 1100) * 7), back = Math.cos(e.t / 1100) < 0;
    const fx = x + 18 + swim;
    ellipse(c, fx, y + 11, 4, 2.6, P.cat, null);
    rect(c, fx + (back ? 4 : -6), y + 9, 2, 5, P.cat);
    rect(c, fx + (back ? -3 : 2), y + 10, 1, 1, P.ink);
    box(c, x, y + 24, 38, 5, P.floor2);
  } },
  books: { group: 'thing', name: 'polička s knihami', price: 125, area: [132, -112, 50, 26], draw(c, ox, oy, e) {
    const [dx, dy] = spot(e, [134, -110], [2, -160]);
    const x = ox + dx, y = oy + dy;
    [[2, 5, 15, P.red], [7, 6, 13, P.blue], [13, 5, 16, P.yellow], [18, 7, 12, P.green], [25, 5, 15, P.purple], [30, 6, 13, P.pink]]
      .forEach(([bx, bw, bh, col]) => box(c, x + bx, y + 18 - bh, bw + 1, bh, col));
    ellipse(c, x + 41, y + 13, 4, 4, P.sky);
    box(c, x, y + 18, 46, 5, P.floor2);
  } },
  rocket: { group: 'thing', name: 'plakát s raketou', price: 100, area: [142, -152, 32, 34], draw(c, ox, oy, e) {
    const [dx, dy] = spot(e, [144, -150], [66, -168]);
    const x = ox + dx, y = oy + dy;
    box(c, x, y, 28, 30, '#4a5590');
    for (const [sx, sy] of [[4, 5], [22, 8], [5, 19], [23, 22]]) rect(c, x + sx, y + sy, 1, 1, P.yellow);
    shape(c, [x + 9, y + 4, x + 19, y + 22], (px, py) => inEllipse(x + 14, y + 15, 4.5, 11)(px, py) && py < y + 22, P.white);
    shape(c, [x + 7, y + 17, x + 21, y + 24], inPoly([[x + 10, y + 17], [x + 7, y + 24], [x + 21, y + 24], [x + 18, y + 17]]), P.red);
    ellipse(c, x + 14, y + 12, 2, 2, P.blue);
    rect(c, x + 13, y + 25, 3, 3, P.cat);
  } },

  // Kartáč leží na podlaze. Klepnutím ho dítě vezme do ruky a zvířátko učeše (js/care.js).
  brush: { group: 'thing', name: 'kartáč', price: 50, about: 'Leží na zemi v pokojíčku. Klepni na něj a učeš zvířátko.', area: [-117, 30, 24, 19], draw(c, ox, oy) {
    const x = ox + BRUSH.x, y = oy + BRUSH.y;
    box(c, x + 3, y - 3, 8, 5, P.pink); // držadlo
    box(c, x - 11, y - 4, 16, 7, P.pink);
    rect(c, x - 9, y - 3, 8, 1, P.white);
    for (let i = -9; i <= 1; i += 3) rect(c, x + i, y + 3, 1, 4, P.ink); // štětiny
  } },

  // ---------- Koberec ----------
  'no-rug': { group: 'rug', name: 'bez koberce', price: 0, area: RUG, draw() {} },
  rug: { group: 'rug', name: 'modrý', price: 50, area: RUG, draw: rug(P.blue, P.white) },
  'rug-pink': { group: 'rug', name: 'růžový', price: 75, area: RUG, draw: rug(P.pink, P.yellow) },
  'rug-rainbow': { group: 'rug', name: 'duhový', price: 150, area: RUG, draw(c, ox, oy) {
    [P.red, P.cat, P.yellow, P.green, P.blue, P.purple].forEach((col, i) => ellipse(c, ox, oy + 26, 52 - i * 8, 10 - i * 1.5, col, i ? null : P.ink));
  } },

  // ---------- Zeď ----------
  'wall-season': { group: 'wall', name: 'podle ročního období', price: 0, colors: () => wallColors(), pattern: 'cross' },
  'wall-stripes': { group: 'wall', name: 'proužky', price: 100, colors: () => ['#cfe3f0', '#b4d0e4'], pattern: 'stripes' },
  'wall-dots': { group: 'wall', name: 'puntíky', price: 100, colors: () => ['#f6c9d2', '#eda6b5'], pattern: 'dots' },
  'wall-hearts': { group: 'wall', name: 'srdíčka', price: 125, colors: () => ['#dccdf0', '#c2abe0'], pattern: 'hearts' },
  'wall-night': { group: 'wall', name: 'hvězdná obloha', price: 175, colors: () => ['#66709f', '#ffd98a'], pattern: 'stars' },

  // ---------- Závěsy ----------
  'curtain-pink': { group: 'curtain', name: 'růžové', price: 0, colors: () => [P.pink, P.red] },
  'curtain-blue': { group: 'curtain', name: 'modré', price: 50, colors: () => [P.blue, '#4a8fc8'] },
  'curtain-green': { group: 'curtain', name: 'zelené', price: 50, colors: () => [P.green, '#4c8a46'] },
  'curtain-yellow': { group: 'curtain', name: 'žluté', price: 50, colors: () => [P.yellow, '#e8a530'] },

  // ---------- Pelíšek ----------
  'bed-home': { group: 'bed', name: 'původní', price: 0, colors: (g) => [g === 'm' ? P.blue : P.pink, P.white] },
  'bed-purple': { group: 'bed', name: 'fialový', price: 75, colors: () => [P.purple, '#e6d8f5'] },
  'bed-green': { group: 'bed', name: 'zelený', price: 75, colors: () => [P.green, '#e4f0c8'] },
  'bed-gold': { group: 'bed', name: 'zlatý', price: 150, colors: () => [P.yellow, P.pink] },

  // ---------- Podlaha ----------
  'floor-wood': { group: 'floor', name: 'dřevěná', price: 0, colors: () => [P.floor, P.floor2, P.light] },
  'floor-light': { group: 'floor', name: 'světlé dřevo', price: 100, colors: () => ['#dcb98a', '#c79a6b', P.white] },
  'floor-tiles': { group: 'floor', name: 'kostky', price: 125, colors: () => ['#e9d3ae', '#b9b6c9', P.white], tiles: true },
};

export const DEFAULTS = { rug: 'no-rug', wall: 'wall-season', curtain: 'curtain-pink', bed: 'bed-home', floor: 'floor-wood' };
export const itemName = (id, species) => (species === 'dog' && ROOM[id].dog) || ROOM[id].name;
export const used = (room, group) => room.use[group] || DEFAULTS[group];
export const inRoom = (room, id) => room.owned.includes(id) && !room.hidden.includes(id);

// ---------- Zeď a podlaha ----------
export function drawWall(c, W, oy, ox, id) {
  const { colors, pattern } = ROOM[id];
  const [wall, mark] = colors();
  rect(c, 0, 0, W, oy, wall);
  if (pattern === 'stripes') {
    for (let x = (ox % 16) - 16; x < W; x += 16) rect(c, x, 0, 8, oy, mark);
    return;
  }
  const dx = pattern === 'cross' ? 24 : 28, dy = pattern === 'cross' ? 12 : 14;
  for (let y = oy - 14, row = 0; y > -8; y -= dy, row++) {
    for (let x = (ox % dx) - dx + (row % 2) * (dx / 2); x < W; x += dx) {
      if (pattern === 'dots') { rect(c, x, y + 1, 4, 2, mark); rect(c, x + 1, y, 2, 4, mark); }
      else if (pattern === 'hearts') { rect(c, x, y, 2, 2, mark); rect(c, x + 3, y, 2, 2, mark); rect(c, x, y + 1, 5, 2, mark); rect(c, x + 1, y + 3, 3, 1, mark); rect(c, x + 2, y + 4, 1, 1, mark); }
      else { rect(c, x + 1, y, 1, 3, mark); rect(c, x, y + 1, 3, 1, mark); }
    }
  }
}

export function drawFloor(c, W, H, ox, oy, id) {
  const { colors, tiles } = ROOM[id];
  const [base, dark, edge] = colors();
  rect(c, 0, oy, W, H - oy, base);
  if (tiles) {
    for (let y = oy, row = 0; y < H; y += 13, row++) for (let x = (ox % 26) - 26 + (row % 2) * 13; x < W; x += 26) rect(c, x, y, 13, 13, dark);
  } else {
    for (let y = oy + 10, i = 0; y < H + 10; y += 10, i++) {
      rect(c, 0, y, W, 1, dark);
      for (let x = ((i * 37) % 60) - 60 + (ox % 60); x < W; x += 60) rect(c, x, y - 9, 1, 9, dark);
    }
  }
  rect(c, 0, oy - 1, W, 1, P.ink);
  rect(c, 0, oy, W, 1, edge);
}

// Obrázek věci do nabídky.
export function thumbnail(id, species, gender) {
  const it = ROOM[id];
  const cv = document.createElement('canvas');
  const c = cv.getContext('2d');
  cv.className = 'thumb';
  if (it.draw) {
    const [x, y, wide, high] = it.area;
    const s = Math.max(wide, high);
    cv.width = cv.height = s;
    c.translate(Math.floor((s - wide) / 2), Math.floor((s - high) / 2));
    if (id === 'post') c.translate(species === 'dog' ? 0 : -2, 0);
    if (id === 'no-rug') rug('#d9c6a4', '#d9c6a4')(c, -x, -y);
    else it.draw(c, -x, -y, { species, t: 0, W: 200, tall: id === 'post', now: new Date(2026, 0, 1, 10, 10) });
    return cv;
  }
  cv.width = cv.height = 40;
  const colors = it.colors(gender);
  if (it.group === 'wall') drawWall(c, 40, 40, 20, id);
  else if (it.group === 'floor') { c.translate(0, -30); drawFloor(c, 40, 70, 20, 30, id); }
  else if (it.group === 'curtain') {
    box(c, 6, 4, 28, 30, P.sky);
    for (const x of [3, 25]) { box(c, x, 4, 12, 33, colors[0]); for (const i of [3, 7]) rect(c, x + i, 5, 1, 31, colors[1]); }
    box(c, 1, 2, 38, 4, P.purple);
  } else {
    ellipse(c, 20, 21, 18, 10, colors[0]);
    ellipse(c, 20, 20, 13, 6, colors[1]);
  }
  return cv;
}
