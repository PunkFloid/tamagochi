// Kreslení domečku a kočičky v pixelovém stylu (na <canvas>).
// Jeden "pixel hry" je několik pixelů displeje. Střed podlahy je bod (0, 0):
// záporné y jde nahoru po zdi, kladné y dolů po podlaze.

import { P, rect, box, shape, ellipse, sprite, inEllipse, ICONS } from './px.js';
import { drawAnimal } from './animals.js';
import { drawWreathAndSnowman, drawStockings, drawTree, drawCookies } from './xmas.js';
import { wallColors, drawOutside, drawHoliday, raining } from './seasons.js';
import { CLOSET, drawCloset } from './clothes.js';

// Ozdoby, které dítě získá za splněné úkoly (pořadí = pořadí hvězdiček).
export function decorationText(n, pet) {
  const dog = pet.species === 'dog';
  return [
    dog ? 'Na zeď přibyl obrázek kostičky.' : 'Na zeď přibyl obrázek rybičky.',
    'Do domečku přibyla kytička.',
    pet.gender === 'm' ? 'Na krk přibyl motýlek.' : 'Na krk přibyla mašlička.',
    'Na zem přibyl kobereček.',
    'Rozsvítila se světýlka.',
    'Do pelíšku přibyl polštářek.',
    dog ? 'Přibyla kachnička na hraní.' : 'Přibyla myška na hraní.',
    'Na zeď přibyly hvězdičky.',
    dog ? 'Přibyla bouda.' : 'Přibylo škrabadlo.',
    'Přibyly balónky.',
    'Na zeď přibyly hodiny.',
    'Přibyl dort na oslavu!',
  ][n - 1] || '';
}

// Pelíšek a miska mají jinou barvu pro holku a pro kluka.
const HOME = { f: { bed: P.pink, bowl: P.purple }, m: { bed: P.blue, bowl: P.green } };

// Kde sedí kočička (střed spodku).
const SPOTS = { center: { x: 0, y: 24 }, bed: { x: -82, y: 18 } };
const BOWL = { x: 74, y: 16 };
const YARN = { x: 106, y: 27 };
// Nejmenší kus pokoje, který musí být vidět (v pixelech hry).
const MIN_W = 250, MIN_H = 166, FLOOR_H = 52;

export function createScene(holder) {
  holder.innerHTML = '';
  const canvas = document.createElement('canvas');
  const catHit = document.createElement('div');
  catHit.id = 'catHit';
  const closetHit = document.createElement('button');
  closetHit.id = 'closetHit';
  closetHit.setAttribute('aria-label', 'Šatník');
  closetHit.hidden = true;
  holder.append(canvas, closetHit, catHit);
  const c = canvas.getContext('2d');

  let size = 4;               // kolik CSS pixelů má jeden pixel hry
  let W = 278, H = 170;       // velikost scény v pixelech hry
  let ox = 139, oy = 128;     // kde je na plátně bod (0, 0)
  let colorKey = 'orange';
  let species = 'cat';
  let gender = 'f';
  let face = 'ok';
  let flags = { sad: false, sleeping: false, night: false };
  let bubble = null;
  let dirt = 0;
  let decoCount = 0;
  let newDeco = { index: -1, at: 0 };
  let yarnOn = true;
  let wear = {};
  let closet = false;
  let newCloset = -1e9;
  let xmas = null;            // počet vánočních ozdob, null = nejsou Vánoce
  let newXmas = { index: -1, at: 0 };
  let spot = 'center';
  const pos = { ...SPOTS.center };
  let anim = null;

  function fit() {
    const r = holder.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = window.devicePixelRatio || 1;
    // celý počet pixelů displeje na jeden pixel hry, aby hrany zůstaly ostré
    size = Math.max(1, Math.floor(Math.min(r.width / MIN_W, r.height / MIN_H) * dpr)) / dpr;
    W = Math.ceil(r.width / size);
    H = Math.ceil(r.height / size);
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = W * size + 'px';
    canvas.style.height = H * size + 'px';
    ox = Math.round(W / 2);
    oy = H - FLOOR_H;
    draw(performance.now());
  }

  // ---------- Pokoj ----------
  function drawRoom() {
    const [wall, pattern] = wallColors();
    rect(c, 0, 0, W, oy, wall);
    for (let y = oy - 14, row = 0; y > -4; y -= 12, row++) {
      for (let x = (ox % 24) - 24 + (row % 2) * 12; x < W; x += 24) {
        rect(c, x + 1, y, 1, 3, pattern);
        rect(c, x, y + 1, 3, 1, pattern);
      }
    }
    rect(c, 0, oy, W, H - oy, P.floor);
    rect(c, 0, oy - 1, W, 1, P.ink);
    rect(c, 0, oy, W, 1, P.light);
    for (let y = oy + 10, i = 0; y < H + 10; y += 10, i++) {
      rect(c, 0, y, W, 1, P.floor2);
      for (let x = ((i * 37) % 60) - 60 + (ox % 60); x < W; x += 60) rect(c, x, y - 9, 1, 9, P.floor2);
    }
  }

  function drawWindow(t) {
    const x = ox, y = oy - 98;
    box(c, x - 40, y, 81, 63, P.white);
    box(c, x - 36, y + 4, 73, 55, flags.night ? P.night : P.sky);
    if (flags.night) {
      ellipse(c, x + 23, y + 18, 6, 6, P.yellow);
      ellipse(c, x + 26, y + 16, 5, 5, P.night, null);
      for (const [sx, sy] of [[-26, 14], [-12, 24], [24, 36], [-30, 8]]) rect(c, x + sx, y + sy, 1, 1, P.white);
    } else if (!raining()) {
      ellipse(c, x + 23, y + 18, 6, 6, P.yellow);
    }
    if (!flags.night) {
      for (const [sx, sy] of [[-30, 10], [2, 16]]) sprite(c, x + sx, y + sy, ['....aaaa....', '..aaaaaaaa..', 'aaaaaaaaaaaa'], { a: 'white' });
    }
    drawOutside(c, ox, oy, flags.night, t);
    rect(c, x, y + 4, 1, 55, P.ink);
    rect(c, x - 36, y + 31, 73, 1, P.ink);
    for (const x0 of [x - 50, x + 37]) {
      box(c, x0, y - 2, 14, 69, P.pink);
      for (let i = 4; i < 13; i += 5) rect(c, x0 + i, y, 1, 65, P.red);
    }
    box(c, x - 54, y - 5, 109, 5, P.purple);
    box(c, x - 44, y + 63, 89, 5, P.panel);
  }

  function drawShelf() {
    box(c, ox + 76, oy - 52, 45, 5, P.floor2);
  }

  const DECO = {
    1() { // obrázek rybičky
      const x = ox - 104, y = oy - 88;
      box(c, x, y, 37, 29, P.purple);
      box(c, x + 3, y + 3, 31, 23, P.white);
      const [rows, colors] = ICONS[species === 'dog' ? 'bone' : 'fish'];
      sprite(c, x + 8, y + 9, rows, colors, 2);
    },
    2() { // kytička na poličce
      box(c, ox + 89, oy - 64, 15, 12, P.red);
      for (const [x, y] of [[85, -76], [96, -82], [103, -72]]) {
        rect(c, ox + 96, oy + y + 4, 1, -64 - (y + 4), P.ink);
        ellipse(c, ox + x + 4, oy + y + 3, 5, 4, P.green);
      }
    },
    4() { // kobereček
      ellipse(c, ox, oy + 26, 52, 10, P.blue);
      shape(c, [ox - 42, oy + 18, ox + 42, oy + 34],
        (x, y) => inEllipse(ox, oy + 26, 42, 8)(x, y) && !inEllipse(ox, oy + 26, 40, 6.6)(x, y), P.white, null);
    },
    5(t) { // světýlka
      const colors = [P.yellow, P.pink, P.blue, P.purple];
      const y0 = oy - 122;
      let prev = null;
      for (let x = 0; x <= W; x += 2) {
        const y = y0 + Math.round(Math.abs(Math.sin((x - ox) / 38)) * 8);
        if (prev !== null) rect(c, x, Math.min(y, prev), 2, Math.abs(y - prev) + 1, P.green);
        prev = y;
        if (x % 18 === 0) box(c, x - 2, y + 1, 5, 5, colors[(x / 18 + Math.floor(t / 700)) % 4]);
      }
    },
    8() { // hvězdičky na zdi
      for (const [x, y] of [[58, -104], [110, -98], [64, -72]]) sprite(c, ox + x, oy + y, ICONS.star[0], ICONS.star[1]);
    },
    9() { // škrabadlo nebo bouda
      if (species === 'dog') {
        const x = ox - 122;
        box(c, x, oy - 34, 33, 40, P.floor2);
        shape(c, [x - 4, oy - 56, x + 37, oy - 33], (px, py) => py < oy - 33 && Math.abs(px - x - 16.5) < (py - (oy - 57)) * 0.95, P.red);
        ellipse(c, x + 16.5, oy - 16, 9, 10, P.ink, null);
        rect(c, x + 8, oy - 16, 17, 22, P.ink);
        return;
      }
      const x = ox - 116;
      box(c, x, oy - 46, 11, 54, P.light);
      for (let y = oy - 40; y < oy + 4; y += 6) rect(c, x + 1, y, 9, 1, P.floor);
      box(c, x - 7, oy - 52, 25, 7, P.purple);
      box(c, x - 8, oy + 6, 27, 7, P.purple);
    },
    10() { // balónky
      for (const [dx, dy, col] of [[-126, -90, P.red], [-115, -98, P.yellow], [-113, -80, P.blue]]) {
        rect(c, ox + dx, oy + dy + 6, 1, -62 - (dy + 6), P.ink);
        ellipse(c, ox + dx, oy + dy, 5, 6, col);
      }
    },
    11() { // hodiny
      const x = ox + 87, y = oy - 97;
      ellipse(c, x, y, 10, 10, P.purple);
      ellipse(c, x, y, 7.5, 7.5, P.white);
      rect(c, x, y - 5, 1, 6, P.ink);
      rect(c, x, y, 5, 1, P.ink);
    },
    12() { // dort
      const x = ox - 42, y = oy + 47;
      box(c, x - 10, y - 8, 21, 11, P.light);
      rect(c, x - 9, y - 7, 19, 3, P.pink);
      rect(c, x, y - 13, 1, 5, P.blue);
      rect(c, x, y - 15, 1, 2, P.yellow);
    },
  };
  const has = (n) => decoCount >= n;

  function deco(n, t) {
    if (!has(n)) return;
    // nová ozdoba chvíli blikne
    if (n === newDeco.index && t - newDeco.at < 1500 && Math.floor((t - newDeco.at) / 180) % 2) return;
    DECO[n](t);
  }

  // nová vánoční ozdoba taky chvíli blikne
  const hasXmas = (t) => (n) => xmas >= n &&
    !(n === newXmas.index && t - newXmas.at < 1500 && Math.floor((t - newXmas.at) / 180) % 2);

  function drawBed() {
    ellipse(c, ox - 82, oy + 11, 39, 17, HOME[gender].bed);
    ellipse(c, ox - 82, oy + 9, 30, 10, P.white);
    if (has(6)) sprite(c, ox - 68, oy + 4, ICONS.heart[0], ICONS.heart[1]);
  }

  // přední okraj pelíšku se kreslí přes kočičku
  function drawBedFront() {
    shape(c, [ox - 122, oy + 10, ox - 42, oy + 29],
      (x, y) => y > oy + 11 && inEllipse(ox - 82, oy + 11, 39, 17)(x, y) && !inEllipse(ox - 82, oy + 9, 33, 12)(x, y), HOME[gender].bed);
  }

  function drawBowl() {
    const x = ox + BOWL.x, y = oy + BOWL.y;
    shape(c, [x - 21, y - 6, x + 21, y + 17],
      (px, py) => inEllipse(x, y, 21, 6)(px, py) || (py > y && inEllipse(x, y, 21, 17)(px, py)), HOME[gender].bowl);
    ellipse(c, x, y, 18, 4, P.floor2);
    if (species === 'dog') { // granule
      for (const [dx, dy] of [[-12, 0], [-8, -2], [-4, 1], [0, -2], [4, 0], [8, -1], [12, 0], [-2, -4], [5, -3]]) {
        box(c, x + dx - 1, y + dy - 1, 4, 4, P.cat);
      }
    } else {
      for (let i = -12; i <= 12; i += 6) rect(c, x + i, y, 2, 1, P.yellow);
    }
  }

  function drawYarn() {
    const x = ox + YARN.x, y = oy + YARN.y;
    if (species === 'dog') {
      ellipse(c, x, y, 9, 9, P.red);
      shape(c, [x - 9, y - 3, x + 9, y + 4], (px, py) => inEllipse(x, y, 9, 9)(px, py) && Math.abs(py - y - (px - x) * 0.25) < 2, P.yellow, null);
      rect(c, x - 4, y - 5, 2, 2, P.white);
      return;
    }
    ellipse(c, x, y, 9, 8, P.pink);
    sprite(c, x - 6, y - 5, ['...iiiii....', '.ii.....ii..', 'i..iiiii..i.', '..i.....i..i', '........i..i', '.........i..', '.........i..'], { i: 'ink' });
    sprite(c, x + 7, y + 6, ['ii.....', '..iiii.', '......i'], { i: 'ink' });
  }

  function drawMouse() {
    if (!has(7)) return;
    const x = ox + 40, y = oy + 46;
    if (species === 'dog') { // gumová kachnička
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
  }

  function drawBubble(x, y, t) {
    const bob = Math.round(Math.sin(t / 500) * 1.5);
    const [rows, colors] = ICONS[bubble];
    const bx = x + 34, by = y - 107 + bob;
    ellipse(c, x + 31, by + 31, 2, 2, P.white);
    ellipse(c, x + 36, by + 27, 3, 3, P.white);
    box(c, bx, by, 32, 24, P.white);
    const w = Math.max(...rows.map((r) => r.length));
    sprite(c, bx + 16 - w, by + 12 - rows.length, rows, colors, 2);
  }

  // ---------- Snímek ----------
  function catOffset(t) {
    if (!anim) return [0, 0];
    const p = (t - anim.start) / anim.ms;
    if (p >= 1) { anim = null; return [0, 0]; }
    if (anim.type === 'jump') return [0, -Math.round(Math.sin(p * Math.PI) * 24)];
    if (anim.type === 'hop') return [0, -Math.round(Math.abs(Math.sin(p * Math.PI * 2)) * 8)];
    return [Math.round(Math.sin(p * Math.PI * 8) * 4), 0]; // oklepání
  }

  let last = performance.now();
  function draw(t) {
    const step = Math.min(1, (t - last) / 300);
    last = t;
    const target = SPOTS[spot];
    pos.x += (target.x - pos.x) * step;
    pos.y += (target.y - pos.y) * step;

    drawRoom();
    deco(5, t);
    drawWindow(t);
    drawShelf();
    for (const n of [1, 2, 8, 9]) deco(n, t);
    deco(4, t);
    if (xmas !== null) {
      drawStockings(c, ox, oy, hasXmas(t));
      drawTree(c, W, ox, oy, hasXmas(t), t);
    }
    if (closet && !(t - newCloset < 2400 && Math.floor((t - newCloset) / 180) % 2)) drawCloset(c, ox, oy);
    drawBed();
    drawBowl();
    if (yarnOn) drawYarn();
    drawMouse();
    if (xmas !== null) drawWreathAndSnowman(c, ox, oy, hasXmas(t), wallColors()[0]);
    for (const n of [10, 11, 12]) deco(n, t);
    if (xmas !== null) drawCookies(c, ox, oy, hasXmas(t));
    drawHoliday(c, ox, oy);

    const [dx, dy] = catOffset(t);
    const x = ox + Math.round(pos.x) + dx;
    const y = oy + Math.round(pos.y) + dy;
    drawAnimal(c, x, y, {
      species, gender, colorKey, face, dirt,
      sad: flags.sad, asleep: flags.sleeping, neckBow: has(3), wear,
    }, t);
    // Ležící zvířátko je celé nad okrajem pelíšku, aby mu nic nezakrylo tlapky.
    if (spot === 'bed' && !flags.sleeping) drawBedFront();

    if (flags.night) {
      c.fillStyle = 'rgba(43, 47, 92, 0.38)';
      c.fillRect(0, 0, W, H);
    }
    if (bubble) drawBubble(x, y, t);

    Object.assign(closetHit.style, {
      left: (ox + CLOSET.x) * size + 'px', top: (oy + CLOSET.y - 4) * size + 'px',
      width: CLOSET.w * size + 'px', height: (CLOSET.h + 4) * size + 'px',
    });
    // neviditelná plocha pro dotyk se hýbe s kočičkou
    Object.assign(catHit.style, {
      left: (x - 32) * size + 'px', top: (y - 94) * size + 'px',
      width: 64 * size + 'px', height: 96 * size + 'px',
    });
  }

  let prevFrame = 0;
  function frame(t) {
    if (t - prevFrame > 60) { prevFrame = t; draw(t); } // cca 15 snímků za vteřinu stačí
    requestAnimationFrame(frame);
  }

  function animate(type, ms) { anim = { type, ms, start: performance.now() }; }

  // bod ve hře -> bod na obrazovce
  function screen(x, y) {
    const r = canvas.getBoundingClientRect();
    return { x: r.left + x * size, y: r.top + y * size };
  }
  const catPoint = (dy) => screen(ox + pos.x, oy + pos.y + dy);

  const api = {
    catHit,
    closetHit,
    showCloset(on, isNew = false) {
      closet = on;
      closetHit.hidden = !on;
      if (isNew) newCloset = performance.now();
    },
    setPet(p) {
      wear = p.wear || {};
      species = p.species === 'dog' ? 'dog' : 'cat';
      gender = p.gender === 'm' ? 'm' : 'f';
      colorKey = p.color || 'orange';
    },
    setFace(f) { face = f; },
    getFace() { return face; },
    setFlags(f) { flags = { ...flags, ...f }; },
    setBubble(name) { bubble = name; },
    setDirt(level) { dirt = Math.max(0, Math.min(1, level)); },
    moveCat(where) { spot = where; },
    get spot() { return spot; },
    jump() { animate('jump', 600); },
    shake() { animate('shake', 600); },
    hop() { animate('hop', 1000); },
    showDecorations(count, highlight = -1) {
      decoCount = count;
      newDeco = { index: highlight, at: performance.now() };
    },
    showXmas(count) {
      if (count !== null && xmas !== null && count > xmas) newXmas = { index: count, at: performance.now() };
      xmas = count;
    },
    showStaticYarn(on) { yarnOn = on; },
    mouthPoint: () => catPoint(-48),
    catCenter: () => catPoint(-30),
    catRect: () => catHit.getBoundingClientRect(),
    headPoint: () => catPoint(-66),
    bowlPoint: () => screen(ox + BOWL.x, oy + BOWL.y),
    yarnPoint: () => screen(ox + YARN.x, oy + YARN.y),
  };

  if (window.ResizeObserver) new ResizeObserver(fit).observe(holder);
  window.addEventListener('resize', fit);
  fit();
  requestAnimationFrame(frame);
  return api;
}
