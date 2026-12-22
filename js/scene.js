// Kreslení domečku a kočičky v pixelovém stylu (na <canvas>).
// Jeden "pixel hry" je několik pixelů displeje. Střed podlahy je bod (0, 0):
// záporné y jde nahoru po zdi, kladné y dolů po podlaze.

import { P, rect, box, shape, ellipse, sprite, inEllipse, inPoly, inLine, ICONS } from './px.js';

export const FUR_COLORS = {
  orange: { fur: '#f29a3f', light: '#ffe3b0', stripe: '#c96a2a', name: 'zrzavá' },
  grey:   { fur: '#aaa6bd', light: '#e8e5f0', stripe: '#807a99', name: 'šedá' },
  cream:  { fur: '#fff1dc', light: '#ffffff', stripe: '#e8c492', name: 'bílá' },
  black:  { fur: '#5e5270', light: '#968aa8', stripe: '#443a55', name: 'černá' },
};

// Ozdoby, které dítě získá za splněné úkoly (pořadí = pořadí hvězdiček).
export const DECORATIONS = [
  'Na zeď přibyl obrázek rybičky.',
  'Do domečku přibyla kytička.',
  'Na krk přibyla mašlička.',
  'Na zem přibyl kobereček.',
  'Rozsvítila se světýlka.',
  'Do pelíšku přibyl polštářek.',
  'Přibyla myška na hraní.',
  'Na zeď přibyly hvězdičky.',
  'Přibylo škrabadlo.',
];

// Kde sedí kočička (střed spodku).
const SPOTS = { center: { x: 0, y: 24 }, bed: { x: -82, y: 18 } };
const BOWL = { x: 74, y: 16 };
const YARN = { x: 106, y: 27 };
// Nejmenší kus pokoje, který musí být vidět (v pixelech hry).
const MIN_W = 250, MIN_H = 158, FLOOR_H = 42;

export function createScene(holder) {
  holder.innerHTML = '';
  const canvas = document.createElement('canvas');
  const catHit = document.createElement('div');
  catHit.id = 'catHit';
  holder.append(canvas, catHit);
  const c = canvas.getContext('2d');

  let size = 4;               // kolik CSS pixelů má jeden pixel hry
  let W = 278, H = 170;       // velikost scény v pixelech hry
  let ox = 139, oy = 128;     // kde je na plátně bod (0, 0)
  let color = FUR_COLORS.orange;
  let face = 'ok';
  let flags = { sad: false, sleeping: false, night: false };
  let bubble = null;
  let dirt = 0;
  let decoCount = 0;
  let newDeco = { index: -1, at: 0 };
  let yarnOn = true;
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
    rect(c, 0, 0, W, oy, P.wall);
    for (let y = oy - 14, row = 0; y > -4; y -= 12, row++) {
      for (let x = (ox % 24) - 24 + (row % 2) * 12; x < W; x += 24) {
        rect(c, x + 1, y, 1, 3, P.wall2);
        rect(c, x, y + 1, 3, 1, P.wall2);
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

  function drawWindow() {
    const x = ox, y = oy - 98;
    box(c, x - 40, y, 81, 63, P.white);
    box(c, x - 36, y + 4, 73, 55, flags.night ? P.night : P.sky);
    if (flags.night) {
      ellipse(c, x + 23, y + 18, 6, 6, P.yellow);
      ellipse(c, x + 26, y + 16, 5, 5, P.night, null);
      for (const [sx, sy] of [[-26, 14], [-12, 38], [24, 44], [-28, 48]]) rect(c, x + sx, y + sy, 1, 1, P.white);
    } else {
      ellipse(c, x + 23, y + 18, 6, 6, P.yellow);
      for (const [sx, sy] of [[-30, 16], [8, 40]]) sprite(c, x + sx, y + sy, ['....aaaa....', '..aaaaaaaa..', 'aaaaaaaaaaaa'], { a: 'white' });
    }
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
      sprite(c, x + 8, y + 9, ICONS.fish[0], ICONS.fish[1], 2);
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
    9() { // škrabadlo
      const x = ox - 116;
      box(c, x, oy - 46, 11, 54, P.light);
      for (let y = oy - 40; y < oy + 4; y += 6) rect(c, x + 1, y, 9, 1, P.floor);
      box(c, x - 7, oy - 52, 25, 7, P.purple);
      box(c, x - 8, oy + 6, 27, 7, P.purple);
    },
  };
  const has = (n) => decoCount >= n;

  function deco(n, t) {
    if (!has(n)) return;
    // nová ozdoba chvíli blikne
    if (n === newDeco.index && t - newDeco.at < 1500 && Math.floor((t - newDeco.at) / 180) % 2) return;
    DECO[n](t);
  }

  function drawBed() {
    ellipse(c, ox - 82, oy + 11, 39, 17, P.purple);
    ellipse(c, ox - 82, oy + 9, 30, 10, P.white);
    if (has(6)) sprite(c, ox - 68, oy + 4, ICONS.heart[0], ICONS.heart[1]);
  }

  // přední okraj pelíšku se kreslí přes kočičku
  function drawBedFront() {
    shape(c, [ox - 122, oy + 10, ox - 42, oy + 29],
      (x, y) => y > oy + 11 && inEllipse(ox - 82, oy + 11, 39, 17)(x, y) && !inEllipse(ox - 82, oy + 9, 33, 12)(x, y), P.purple);
  }

  function drawBowl() {
    const x = ox + BOWL.x, y = oy + BOWL.y;
    shape(c, [x - 21, y - 6, x + 21, y + 17],
      (px, py) => inEllipse(x, y, 21, 6)(px, py) || (py > y && inEllipse(x, y, 21, 17)(px, py)), P.red);
    ellipse(c, x, y, 18, 4, P.floor2);
    for (let i = -12; i <= 12; i += 6) rect(c, x + i, y, 2, 1, P.yellow);
  }

  function drawYarn() {
    const x = ox + YARN.x, y = oy + YARN.y;
    ellipse(c, x, y, 9, 8, P.pink);
    sprite(c, x - 6, y - 5, ['...iiiii....', '.ii.....ii..', 'i..iiiii..i.', '..i.....i..i', '........i..i', '.........i..', '.........i..'], { i: 'ink' });
    sprite(c, x + 7, y + 6, ['ii.....', '..iiii.', '......i'], { i: 'ink' });
  }

  function drawMouse() {
    if (!has(7)) return;
    const x = ox + 40, y = oy + 34;
    ellipse(c, x, y, 7, 4, P.grey);
    ellipse(c, x - 5, y - 4, 2.5, 2.5, P.pink);
    rect(c, x - 4, y - 1, 1, 1, P.ink);
    sprite(c, x + 8, y - 3, ['...ii', '..i..', 'ii...'], { i: 'ink' });
  }

  // ---------- Kočička ----------
  function drawCat(x, y, t) {
    const asleep = flags.sleeping;
    const dark = color === FUR_COLORS.black;
    const breathe = Math.floor(t / (asleep ? 1600 : 900)) % 2;
    const wag = asleep ? 0 : Math.round(Math.sin(t / (flags.sad ? 900 : 420)) * 3);
    const hy = y + breathe; // hlava se při dýchání o pixel pohne

    const tail = [[x + 18, y - 10], [x + 33, y - 13], [x + 37, y - 25], [x + 32 + wag, y - 36]];
    shape(c, [x + 12, y - 42, x + 44, y - 4], inLine(tail, 3.6), color.fur);
    ellipse(c, x, y - 23, 24, 23, color.fur);
    ellipse(c, x, y - 19, 13, 15, color.light, null);
    for (const px of [x - 14, x + 14]) ellipse(c, px, y - 3, 7, 4.5, color.light);
    if (has(3)) sprite(c, x - 8, y - 29, ['ii.........ii', 'iaai.....iaai', 'iaaaiiiiiaaai', 'iaaaiaaaiaaai', 'iaaaiiiiiaaai', 'iaai.....iaai', 'ii.........ii'], { i: 'ink', a: 'pink' });

    const head = [x - 29, hy - 95, x + 29, hy - 36];
    const ears = [inPoly([[x - 27, hy - 66], [x - 22, hy - 95], [x - 5, hy - 79]]), inPoly([[x + 27, hy - 66], [x + 22, hy - 95], [x + 5, hy - 79]])];
    const skull = inEllipse(x, hy - 60, 28, 24);
    shape(c, head, (px, py) => skull(px, py) || ears[0](px, py) || ears[1](px, py), color.fur);
    for (const s of [-1, 1]) {
      shape(c, head, inPoly([[x + s * 23, hy - 77], [x + s * 20, hy - 89], [x + s * 11, hy - 79]]), P.pink, null);
    }
    for (const sx of [-7, -1, 5]) rect(c, x + sx, hy - 83, 2, 8, color.stripe);
    ellipse(c, x, hy - 50, 13, 9, color.light, null);

    // očička
    const line = dark ? P.white : P.ink;
    const open = face === 'ok' || face === 'sad' || face === 'meow';
    const blink = open && t % 4200 < 140;
    for (const ex of [x - 17, x + 9]) {
      if (open && !blink) {
        sprite(c, ex, hy - 68, ['..iiii..', '.iiiiii.', 'iiwwiiii', 'iiwwiiii', 'iiiiiiii', 'iiiiiwii', '.iiiiii.', '..iiii..'], { i: 'ink', w: 'white' });
        if (dark) sprite(c, ex, hy - 69, ['..wwww..', '.w....w.', 'w......w'], { w: 'white' });
      } else if (blink) {
        rect(c, ex + 1, hy - 64, 6, 2, line);
      } else if (face === 'sleep') {
        sprite(c, ex, hy - 65, ['i......i', '.i....i.', '..iiii..'], { i: line });
      } else { // šťastné oblouky
        sprite(c, ex, hy - 66, ['..iiii..', '.ii..ii.', 'ii....ii', 'i......i'], { i: line });
      }
    }
    if (face === 'sad') {
      sprite(c, x - 18, hy - 74, ['.......ii', '....iii..', '.iii.....', 'ii.......'], { i: line });
      sprite(c, x + 9, hy - 74, ['ii.......', '..iii....', '.....iii.', '.......ii'], { i: line });
      sprite(c, x - 16, hy - 58, ICONS.tear[0], ICONS.tear[1]);
    }
    if (face === 'happy' || face === 'eat' || face === 'sleep') {
      for (const px of [x - 24, x + 18]) rect(c, px, hy - 55, 7, 2, P.pink);
    }
    sprite(c, x - 3, hy - 53, ['aaaaaaa', '.aaaaa.', '..aaa..'], { a: 'pink' });
    if (face === 'eat' || face === 'meow') ellipse(c, x + 0.5, hy - 46, 3.5, 3, P.red);
    else if (face === 'sad') sprite(c, x - 4, hy - 48, ['..iiiii..', '.i.....i.', 'i.......i'], { i: 'ink' });
    else sprite(c, x - 6, hy - 49, ['......i......', 'i.....i.....i', '.i...i.i...i.', '..iii...iii..'], { i: 'ink' });

    const wl = dark ? P.white : P.ink;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 16; i++) {
        rect(c, x + s * (18 + i), hy - 51 - Math.floor(i / 6), 1, 1, wl);
        rect(c, x + s * (18 + i), hy - 46 + Math.floor(i / 7), 1, 1, wl);
      }
    }

    // špína: čím déle neumytá, tím víc fleků
    const spots = [[-17, -22, 3], [13, -13, 3], [18, -68, 2], [-8, -6, 2], [-21, -64, 2], [6, -30, 2]];
    spots.slice(0, Math.ceil(dirt * spots.length)).forEach(([dx, dy, r]) => ellipse(c, x + dx, y + dy, r, r, P.brown, null));

    if (asleep) {
      for (let i = 0; i < 3; i++) {
        const k = ((t / 900) + i) % 3;
        sprite(c, x + 24 + Math.round(k * 7), y - 84 - Math.round(k * 10), ICONS.zzz[0], ICONS.zzz[1], 1 + (k > 1.5 ? 1 : 0));
      }
    }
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
    drawWindow();
    drawShelf();
    for (const n of [1, 2, 8, 9]) deco(n, t);
    deco(4, t);
    drawBed();
    drawBowl();
    if (yarnOn) drawYarn();
    drawMouse();

    const [dx, dy] = catOffset(t);
    const x = ox + Math.round(pos.x) + dx;
    const y = oy + Math.round(pos.y) + dy;
    drawCat(x, y, t);
    if (spot === 'bed') drawBedFront();

    if (flags.night) {
      c.fillStyle = 'rgba(43, 47, 92, 0.38)';
      c.fillRect(0, 0, W, H);
    }
    if (bubble) drawBubble(x, y, t);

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
    setColor(key) { color = FUR_COLORS[key] || FUR_COLORS.orange; },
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
