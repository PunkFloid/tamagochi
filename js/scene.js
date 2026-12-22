// Kreslení domečku a kočičky v pixelovém stylu (na <canvas>).
// Jeden "pixel hry" je několik pixelů displeje. Střed podlahy je bod (0, 0):
// záporné y jde nahoru po zdi, kladné y dolů po podlaze.

import { P, rect, box, shape, ellipse, sprite, inEllipse, ICONS } from './px.js';
import { drawAnimal } from './animals.js';
import { drawWreathAndSnowman, drawStockings, drawTree, drawCookies } from './xmas.js';
import { wallColors, drawOutside, drawHoliday, raining, season } from './seasons.js';
import { CLOSET, drawCloset } from './clothes.js';
import { BIG } from './icons.js';
import { skyAt, sun, roomShade } from './sun.js';
import { drawBathroom, drawTubFront, drawShower } from './bath.js';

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
const LAMP = { x: -70, y: -86 };
const YARN = { x: 106, y: 27 };
// Nejmenší kus pokoje, který musí být vidět (v pixelech hry).
const MIN_W = 250, MIN_H = 166, FLOOR_H = 52;
// Nahoře je karta s úkolem (CARD bodů displeje). Okno a lampička (TOP pixelů nad podlahou) musí zůstat pod ní.
const CARD = 86, TOP = 110;
// Jak dlouho se posouvá pozadí do koupelny a ve vaně se zvířátko usadí o kousek výš.
const SLIDE_MS = 700, TUB_Y = 16;

export function createScene(holder) {
  holder.innerHTML = '';
  const canvas = document.createElement('canvas');
  const catHit = document.createElement('div');
  catHit.id = 'catHit';
  const closetHit = document.createElement('button');
  closetHit.id = 'closetHit';
  closetHit.setAttribute('aria-label', 'Šatník');
  closetHit.hidden = true;
  const lampHit = document.createElement('button');
  lampHit.id = 'lampHit';
  holder.append(canvas, closetHit, lampHit, catHit);
  const c = canvas.getContext('2d');

  let size = 4;               // kolik CSS pixelů má jeden pixel hry
  let W = 278, H = 170;       // velikost scény v pixelech hry
  let ox = 139, oy = 128;     // kde je na plátně bod (0, 0)
  let colorKey = 'orange';
  let species = 'cat';
  let gender = 'f';
  let face = 'ok';
  let flags = { sad: false, sleeping: false, dark: false };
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
  let bathing = false;
  let slide = 0;              // 0 = pokoj, 1 = koupelna
  let rinseUntil = 0;

  function fit() {
    const r = holder.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = window.devicePixelRatio || 1;
    // celý počet pixelů displeje na jeden pixel hry, aby hrany zůstaly ostré
    size = Math.max(1, Math.floor(Math.min(r.width / MIN_W, r.height / MIN_H, (r.height - CARD) / (TOP + FLOOR_H)) * dpr)) / dpr;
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

  // barva mezi několika barvami, p = 0 až 1
  function blend(colors, p) {
    if (colors.length === 1) return colors[0];
    const k = Math.min(colors.length - 2, Math.floor(p * (colors.length - 1)));
    const q = p * (colors.length - 1) - k;
    const part = (color, i) => parseInt(color.slice(1 + 2 * i, 3 + 2 * i), 16);
    return `rgb(${[0, 1, 2].map((i) => Math.round(part(colors[k], i) * (1 - q) + part(colors[k + 1], i) * q)).join(',')})`;
  }

  function drawWindow(t) {
    const x = ox, y = oy - 104;
    const sky = skyAt();
    box(c, x - 48, y, 97, 76, P.white);
    // barvy přecházejí plynule odshora dolů
    for (let i = 0; i < 68; i++) rect(c, x - 44, y + 4 + i, 89, 1, blend(sky.colors, i / 67));
    rect(c, x - 44, y + 3, 89, 1, P.ink);
    rect(c, x - 45, y + 4, 1, 68, P.ink);
    rect(c, x + 45, y + 4, 1, 68, P.ink);
    rect(c, x - 44, y + 72, 89, 1, P.ink);
    // Slunce a měsíc jsou jen v horní části okna, aby je zvířátko nezakrylo.
    if (sky.night) {
      // v zimě sněží pořád, hvězdy by se s vločkami pletly
      if (season() !== 'winter' && !raining()) {
        for (const [sx, sy] of [[-34, 10], [-17, 18], [8, 9], [37, 30], [-39, 28]]) rect(c, x + sx, y + sy, 1, 1, P.white);
      }
      if (!raining()) { // srpek měsíce jedním tvarem, bez tmavého kolečka vedle
        const full = inEllipse(x + 26, y + 17, 8, 8), bite = inEllipse(x + 30.5, y + 14.5, 7, 7);
        shape(c, [x + 18, y + 9, x + 34, y + 25], (px, py) => full(px, py) && !bite(px, py), P.yellow);
      }
    } else {
      if (!raining()) {
        // slunce vychází vlevo, v poledne je nejvýš a zapadá vpravo
        const sx = x - 30 + Math.round(sky.path * 60);
        const sy = y + 21 - Math.round(Math.max(0, Math.sin(sky.path * Math.PI)) * 8);
        ellipse(c, sx, sy, 7, 7, sky.phase === 'day' ? P.yellow : P.cat);
      }
      // dva mráčky pomalu plují po obloze
      for (const [start, cy] of [[10, 9], [55, 27]]) {
        const cx = x - 44 + ((start + Math.floor(t / 1500)) % 74);
        sprite(c, cx, y + cy, ['....aaaa.....', '..aaaaaaaa...', '.aaaaaaaaaaa.', 'aaaaaaaaaaaaa'], { a: 'white' });
      }
    }
    drawOutside(c, ox, oy, sky.night, t);
    rect(c, x, y + 4, 1, 68, P.ink);
    rect(c, x - 44, y + 38, 89, 1, P.ink);
    for (const x0 of [x - 58, x + 45]) {
      box(c, x0, y - 2, 14, 82, P.pink);
      for (let i = 4; i < 13; i += 5) rect(c, x0 + i, y, 1, 78, P.red);
    }
    box(c, x - 62, y - 5, 125, 5, P.purple);
    box(c, x - 52, y + 76, 105, 5, P.panel);
  }

  function drawShelf() {
    box(c, ox + 76, oy - 52, 45, 5, P.floor2);
  }

  const DECO = {
    1() { // obrázek rybičky
      const x = ox - 117, y = oy - 88;
      box(c, x, y, 37, 29, P.purple);
      box(c, x + 3, y + 3, 31, 23, P.white);
      bigIcon(species === 'dog' ? 'bone' : 'fish', x + 6, y + 3);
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
      for (const [x, y] of [[64, -100], [110, -98], [65, -72]]) sprite(c, ox + x, oy + y, ICONS.star[0], ICONS.star[1]);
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
      for (const [dx, dy, col] of [[-133, -90, P.red], [-126, -101, P.yellow], [-124, -79, P.blue]]) {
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

  function bigIcon(name, x, y) {
    c.save();
    c.translate(x, y);
    BIG[name](c);
    c.restore();
  }

  function drawBubble(x, y, t) {
    const bob = Math.round(Math.sin(t / 500) * 1.5);
    const bx = x + 33, by = y - 111 + bob;
    ellipse(c, x + 31, by + 37, 2, 2, P.white);
    ellipse(c, x + 36, by + 33, 3, 3, P.white);
    box(c, bx, by, 34, 30, P.white);
    bigIcon(bubble, bx + 5, by + 3);
  }

  // ---------- Lampička na zdi vedle okna ----------
  // Je mimo zvířátko i kartu s úkolem, aby byla vždycky vidět. Klepnutím se zhasíná.
  function drawLamp() {
    const x = ox + LAMP.x, y = oy + LAMP.y;
    if (!flags.dark) { // teplé světlo okolo, za tmy výraznější
      c.fillStyle = `rgba(255, 208, 74, ${sun().elevation < -1 ? 0.3 : 0.16})`;
      c.beginPath();
      c.arc(x + 0.5, y + 10, 11, 0, Math.PI * 2);
      c.fill();
    }
    rect(c, x, y + 14, 1, 11, P.ink); // provázek k zatáhnutí
    ellipse(c, x + 0.5, y + 26, 2, 2, P.red);
    ellipse(c, x + 0.5, y + 14, 4, 4, flags.dark ? P.grey : P.white);
    shape(c, [x - 8, y, x + 9, y + 13],
      (px, py) => py < y + 13 && Math.abs(px - x - 0.5) < 4 + (py - y) * 0.33, flags.dark ? P.purple : P.yellow);
    rect(c, x - 6, y + 10, 13, 1, P.white);
    box(c, x - 3, y - 4, 7, 4, P.brown);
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

  // Pokoj bez zvířátka.
  function drawHome(t) {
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
  }

  // o kolik pixelů je pokoj odsunutý doleva (koupelna přijíždí zprava)
  const shift = () => Math.round(W * slide * slide * (3 - 2 * slide));

  let last = performance.now();
  function draw(t) {
    const dt = Math.max(0, t - last);
    last = t;
    const step = Math.min(1, dt / 300);
    const target = SPOTS[spot];
    pos.x += (target.x - pos.x) * step;
    pos.y += (target.y - pos.y) * step;
    slide = Math.max(0, Math.min(1, slide + (bathing ? dt : -dt) / SLIDE_MS));
    const off = shift();

    if (off < W) {
      c.save();
      c.translate(-off, 0);
      drawHome(t);
      c.restore();
    }
    if (off > 0) {
      c.save();
      c.translate(W - off, 0);
      drawBathroom(c, W, H, ox, oy);
      c.restore();
    }

    const [dx, dy] = catOffset(t);
    const x = ox + Math.round(pos.x) + dx;
    const y = oy + Math.round(pos.y - (pos.y - TUB_Y) * (off / W)) + dy;
    drawAnimal(c, x, y, {
      species, gender, colorKey, face, dirt,
      sad: flags.sad, asleep: flags.sleeping, neckBow: has(3), wear,
    }, t);
    // Ležící zvířátko je celé nad okrajem pelíšku, aby mu nic nezakrylo tlapky.
    if (spot === 'bed' && !flags.sleeping && !off) drawBedFront();
    if (off > 0) {
      c.save();
      c.translate(W - off, 0);
      drawTubFront(c, ox, oy, t);
      if (t < rinseUntil) drawShower(c, ox, oy, t);
      c.restore();
    }

    // šero je jen při zhasnuté lampě, v noci větší než ve dne
    if (flags.dark) {
      c.fillStyle = `rgba(43, 47, 92, ${(0.28 + roomShade(sun().elevation)) * (1 - off / W)})`;
      c.fillRect(0, 0, W, H);
    }
    if (off < W) { // lampa odjíždí spolu s pokojem
      c.save();
      c.translate(-off, 0);
      drawLamp();
      c.restore();
    }
    if (bubble) drawBubble(x, y, t);

    closetHit.hidden = !closet || off > 0;
    lampHit.hidden = off > 0;
    lampHit.setAttribute('aria-label', flags.dark ? 'Rozsvítit' : 'Zhasnout');
    Object.assign(lampHit.style, {
      left: (ox + LAMP.x - 12) * size + 'px', top: (oy + LAMP.y - 6) * size + 'px',
      width: 24 * size + 'px', height: 36 * size + 'px',
    });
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
    // cca 15 snímků za vteřinu stačí, jen posun pozadí je plynulý
    const sliding = bathing ? slide < 1 : slide > 0;
    if (sliding || t - prevFrame > 60) { prevFrame = t; draw(t); }
    requestAnimationFrame(frame);
  }

  function animate(type, ms) { anim = { type, ms, start: performance.now() }; }

  // bod ve hře -> bod na obrazovce
  function screen(x, y) {
    const r = canvas.getBoundingClientRect();
    return { x: r.left + x * size, y: r.top + y * size };
  }
  const catPoint = (dy) => screen(ox + pos.x, oy + pos.y + dy);

  // Když je zvířátko ve vaně, blikání novinek v pokoji počká, až bude pokoj zase vidět.
  const seenAt = () => performance.now() + (bathing ? 2200 : 0);

  const api = {
    catHit,
    closetHit,
    lampHit,
    showCloset(on, isNew = false) {
      closet = on;
      closetHit.hidden = !on;
      if (isNew) newCloset = seenAt();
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
      newDeco = { index: highlight, at: seenAt() };
    },
    showXmas(count) {
      if (count !== null && xmas !== null && count > xmas) newXmas = { index: count, at: seenAt() };
      xmas = count;
    },
    showStaticYarn(on) { yarnOn = on; },
    bath(on) { bathing = on; if (!on) rinseUntil = 0; },
    rinse(ms) { rinseUntil = performance.now() + ms; },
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
