// Kreslení domečku a kočičky v pixelovém stylu (na <canvas>).
// Jeden "pixel hry" je několik pixelů displeje. Střed podlahy je bod (0, 0):
// záporné y jde nahoru po zdi, kladné y dolů po podlaze.

import { P, rect, box, shape, ellipse, sprite, inEllipse, either, both, below, without } from './px.js';
import { drawAnimal } from './animals.js';
import { drawWreathAndSnowman, drawStockings, drawTree, drawCookies, giftSpots, drawGifts } from './xmas.js';
import { drawOutside, drawHoliday, raining, season } from './seasons.js';
import { CLOSET, drawCloset } from './clothes.js';
import { ROOM, BRUSH, drawWall, drawFloor, inRoom, used } from './room.js';
import { BIG } from './icons.js';
import { skyAt, sun, roomShade } from './sun.js';
import { drawBathroom, drawTubFront, drawShower } from './bath.js';
import { ticker } from './ticker.js';

// Miska má jinou barvu pro holku a pro kluka.
const BOWL_COLOR = { f: P.purple, m: P.green };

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
  const curtainHit = document.createElement('button');
  curtainHit.id = 'curtainHit';
  const brushHit = document.createElement('button');
  brushHit.id = 'brushHit';
  brushHit.hidden = true;
  const giftHits = {};
  for (const id of ['big', 'small', 'sock']) {
    const b = giftHits[id] = document.createElement('button');
    b.className = 'gift-hit';
    b.dataset.gift = id;
    b.setAttribute('aria-label', 'Rozbalit dárek');
    b.hidden = true;
  }
  holder.append(canvas, closetHit, curtainHit, lampHit, catHit, brushHit, ...Object.values(giftHits));
  let c = canvas.getContext('2d');

  let size = 4;               // kolik CSS pixelů má jeden pixel hry
  let W = 278, H = 170;       // velikost scény v pixelech hry
  let ox = 139, oy = 128;     // kde je na plátně bod (0, 0)
  let colorKey = 'orange';
  let species = 'cat';
  let gender = 'f';
  let face = 'ok';
  let flags = { sad: false, sleeping: false, dark: false, curtains: false, wet: false };
  let closed = 0;             // 0 = závěsy roztažené, 1 = zatažené
  let bubble = null;
  let speaking = false;       // zvířátko právě mluví, obrázek potřeby počká
  let dirt = 0;
  let room = { owned: [], use: {}, hidden: [] }; // co je v pokojíčku
  let newThing = { id: null, at: 0 };
  let birthday = false;
  let wear = {};
  let closet = false;
  let brushHeld = false;      // kartáč má dítě v ruce, na podlaze není
  let newCloset = -1e9;
  let xmas = null;            // počet vánočních ozdob, null = nejsou Vánoce
  let newXmas = { index: -1, at: 0 };
  let gifts = [];             // nerozbalené dárky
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
    drawWall(c, W, oy, ox, used(room, 'wall'));
    drawFloor(c, W, H, ox, oy, used(room, 'floor'));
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
        shape(c, [x + 18, y + 9, x + 34, y + 25], without(full, bite), P.yellow);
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
    const wide = 14 + Math.round(45 * closed);
    for (const x0 of [x - 58, x + 59 - wide]) {
      const [cloth, fold] = ROOM[used(room, 'curtain')].colors();
      box(c, x0, y - 2, wide, 82, cloth);
      for (let i = 4; i < wide - 1; i += 5) rect(c, x0 + i, y, 1, 78, fold);
    }
    box(c, x - 62, y - 5, 125, 5, P.purple);
    box(c, x - 52, y + 76, 105, 5, P.panel);
  }

  function drawShelf() {
    box(c, ox + 76, oy - 52, 45, 5, P.floor2);
  }

  // Nastojato je volné místo nahoře na zdi, naležato po stranách.
  const env = (t) => ({ species, t, W, tall: W < 330, lying: flags.sleeping || spot === 'bed' });

  // Je novinka při blikání zrovna schovaná? Než blikání začne (at je v budoucnu), je vidět.
  const blinking = (t, at, ms) => t >= at && t - at < ms;
  const blink = (t, at, ms) => blinking(t, at, ms) && Math.floor((t - at) / 180) % 2 === 1;

  function thing(id, t) {
    if (!inRoom(room, id) && !(id === 'cake' && birthday)) return;
    if (id === 'brush' && brushHeld) return;
    // nová věc chvíli bliká
    if (id === newThing.id && blink(t, newThing.at, 1500)) return;
    ROOM[id].draw(c, ox, oy, env(t));
  }

  // nová vánoční ozdoba taky chvíli blikne
  const hasXmas = (t) => (n) => xmas >= n && !(n === newXmas.index && blink(t, newXmas.at, 1500));

  function drawBed(t) {
    const [edge, inside] = ROOM[used(room, 'bed')].colors(gender);
    ellipse(c, ox - 82, oy + 11, 39, 17, edge);
    ellipse(c, ox - 82, oy + 9, 30, 10, inside);
    thing('pillow', t);
  }

  // přední okraj pelíšku se kreslí přes kočičku
  function drawBedFront() {
    shape(c, [ox - 122, oy + 10, ox - 42, oy + 29],
      both(below(oy + 11), without(inEllipse(ox - 82, oy + 11, 39, 17), inEllipse(ox - 82, oy + 9, 33, 12))), ROOM[used(room, 'bed')].colors(gender)[0]);
  }

  function drawBowl() {
    const x = ox + BOWL.x, y = oy + BOWL.y;
    shape(c, [x - 21, y - 6, x + 21, y + 17],
      either(inEllipse(x, y, 21, 6), both(below(y), inEllipse(x, y, 21, 17))), BOWL_COLOR[gender]);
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

  // Pokoj bez zvířátka má tři vrstvy: zeď s podlahou, okno a věci před nimi. Pořád se hýbe jen okno a rybička
  // v akváriu. Ostatní se nakreslí do paměti a znovu, až když se v nich něco změní (asi polovina kreslení).
  function drawHome(t) {
    const place = [W, H, species, gender, JSON.stringify(room), Math.floor(Date.now() / 60000)];
    layer('back', [...place, Math.floor(t / 700), blink(t, newThing.at, 1500)], () => { drawRoom(); thing('lights', t); });
    drawWindow(t);
    layer('front', [...place, xmas, gifts.includes('sock'), closet, birthday, brushHeld, env(t).lying, Math.floor(t / 600),
      blink(t, newThing.at, 1500), blink(t, newXmas.at, 1500), blink(t, newCloset, 2400)], () => drawThings(t));
    thing('aqua', t);
  }

  const layers = {};
  function layer(name, now, paint) {
    const one = layers[name] ||= { cv: document.createElement('canvas'), key: '' };
    const key = now.join('|');
    if (one.key !== key) {
      one.key = key;
      if (one.cv.width !== W || one.cv.height !== H) { one.cv.width = W; one.cv.height = H; }
      const main = c;
      c = one.cv.getContext('2d');
      c.clearRect(0, 0, W, H);
      paint();
      c = main;
    }
    c.drawImage(one.cv, 0, 0);
  }

  function drawThings(t) {
    drawShelf();
    for (const id of ['map', 'books', 'rocket', 'picture', 'plant', 'stars', 'clock', 'post']) thing(id, t);
    ROOM[used(room, 'rug')].draw(c, ox, oy, env(t));
    if (gifts.includes('sock')) drawStockings(c, ox, oy, () => true, W < 330); // s dárkem punčochy visí vždycky
    if (xmas !== null) {
      if (!gifts.includes('sock')) drawStockings(c, ox, oy, hasXmas(t), W < 330);
      drawTree(c, W, ox, oy, hasXmas(t), t);
    }
    if (closet && !blink(t, newCloset, 2400)) drawCloset(c, ox, oy);
    drawBed(t);
    drawBowl();
    drawYarn();
    thing('mouse', t);
    thing('brush', t);
    if (xmas !== null) drawWreathAndSnowman(c, ox, oy, hasXmas(t), ROOM[used(room, 'wall')].colors()[0]);
    for (const id of ['balloons', 'cake']) thing(id, t);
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
    closed = Math.max(0, Math.min(1, closed + (flags.curtains ? dt : -dt) / 500));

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
      sad: flags.sad, asleep: flags.sleeping, wear,
    }, t);
    if (flags.wet) { // z mokrého zvířátka kape
      for (let i = 0; i < 9; i++) {
        const dx = ((i * 23) % 49) - 24, fall = (t / 14 + i * 31) % 66;
        rect(c, x + dx, y - 70 + Math.round(fall), 2, 4, P.blue);
        rect(c, x + dx, y - 70 + Math.round(fall), 1, 1, P.white);
      }
    }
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
    // Dárky se kreslí až po setmění, takže září i potmě.
    const spots = giftSpots(W, ox, oy);
    if (gifts.length && !off) drawGifts(c, spots, gifts, t);
    for (const [id, b] of Object.entries(giftHits)) {
      b.hidden = off > 0 || !gifts.includes(id);
      const [gx, gy, gw, gh] = spots[id];
      place(b, gx - 2, gy - 5, gw + 4, gh + 7);
    }
    if (bubble && !speaking) drawBubble(x, y, t);

    closetHit.hidden = !closet || off > 0;
    lampHit.hidden = off > 0;
    brushHit.hidden = off > 0 || !inRoom(room, 'brush');
    const brushText = brushHeld ? 'Odložit kartáč' : 'Vzít kartáč';
    if (brushHit.getAttribute('aria-label') !== brushText) brushHit.setAttribute('aria-label', brushText);
    const lampText = flags.dark ? 'Rozsvítit' : 'Zhasnout';
    if (lampHit.getAttribute('aria-label') !== lampText) lampHit.setAttribute('aria-label', lampText);
    curtainHit.hidden = off > 0;
    const curtainText = flags.curtains ? 'Roztáhnout závěsy' : 'Zatáhnout závěsy';
    if (curtainHit.getAttribute('aria-label') !== curtainText) curtainHit.setAttribute('aria-label', curtainText);
    place(curtainHit, ox - 58, oy - 106, 117, 82);
    place(lampHit, ox + LAMP.x - 12, oy + LAMP.y - 6, 24, 36);
    place(closetHit, ox + CLOSET.x, oy + CLOSET.y - 4, CLOSET.w, CLOSET.h + 4);
    place(brushHit, ox + BRUSH.x - 14, oy + BRUSH.y - 10, 28, 21);
    // Neviditelná plocha pro dotyk se hýbe s kočičkou. Ležící je nízká, aby nezakrývala lampu.
    const [hx, hy, hw, hh] = flags.sleeping ? [-52, -46, 110, 56] : [-32, -94, 64, 96];
    place(catHit, x + hx, y + hy, hw, hh);
  }

  // Dotykové plochy se přepisují jen při změně, jinak by prohlížeč 15× za vteřinu přepočítával stránku.
  const placed = new Map();
  function place(node, x, y, w, h) {
    const key = `${x} ${y} ${w} ${h} ${size}`;
    if (placed.get(node) === key) return;
    placed.set(node, key);
    Object.assign(node.style, { left: x * size + 'px', top: y * size + 'px', width: w * size + 'px', height: h * size + 'px' });
  }

  function frame(t) {
    // Když se nic nehýbe, stačí 8 snímků za vteřinu (šetří baterii). Při skoku, chůzi do pelíšku
    // a podobně jich je 15 a posun pozadí je úplně plynulý.
    const sliding = bathing ? slide < 1 : slide > 0;
    const lively = anim || closed !== (flags.curtains ? 1 : 0) || t < rinseUntil || blinking(t, newThing.at, 1500) ||
      blinking(t, newXmas.at, 1500) || blinking(t, newCloset, 2400) || Math.abs(SPOTS[spot].x - pos.x) > 1;
    draw(t);
    return sliding ? 0 : lively ? 60 : 120;
  }

  let clock = null;           // až bude plátno připravené
  let paused = false;         // pokojíček je zakrytý hrou, nákupem nebo výletem, nekreslí se
  const soon = () => { if (!paused) clock?.now(); };

  function animate(type, ms) { anim = { type, ms, start: performance.now() }; soon(); }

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
    curtainHit,
    brushHit,
    giftHits,
    setGifts(list) { gifts = list; },
    holdBrush(on) { brushHeld = on; },
    brushPoint: () => screen(ox + BRUSH.x, oy + BRUSH.y),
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
    setFlags(f) { flags = { ...flags, ...f }; },
    setBubble(name) { bubble = name; },
    speaking(on) { speaking = on; },
    setDirt(level) { dirt = Math.max(0, Math.min(1, level)); },
    moveCat(where) { spot = where; soon(); },
    jump() { animate('jump', 600); },
    shake() { animate('shake', 600); },
    hop() { if (!flags.sleeping) animate('hop', 1000); },
    // co je v pokojíčku; "fresh" je věc, která má zablikat
    setRoom(next, fresh = null) {
      room = next;
      if (fresh) newThing = { id: fresh, at: seenAt() };
    },
    // obrázek pokojíčku, jak by vypadal s jiným vybavením (ukázka v obchodě)
    picture(other) {
      const cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      const before = [c, room, closed];
      c = cv.getContext('2d');
      room = other;
      closed = 0; // v ukázce jsou závěsy vždy roztažené
      drawHome(500);
      drawAnimal(c, ox + SPOTS.center.x, oy + SPOTS.center.y, { species, gender, colorKey, face: 'happy', dirt: 0, wear }, 500);
      [c, room, closed] = before;
      return cv;
    },
    setBirthday(on) { birthday = on; },
    showXmas(count) {
      if (count !== null && xmas !== null && count > xmas) newXmas = { index: count, at: seenAt() };
      xmas = count;
    },
    pause(on) {
      if (paused === on) return;
      paused = on;
      if (on) clock.stop(); else clock.now();
    },
    bath(on) { bathing = on; if (!on) rinseUntil = 0; soon(); },
    rinse(ms) { rinseUntil = performance.now() + ms; },
    mouthPoint: () => catPoint(-48),
    catCenter: () => catPoint(-30),
    catRect: () => catHit.getBoundingClientRect(),
    headPoint: () => catPoint(-66),
    bowlPoint: () => screen(ox + BOWL.x, oy + BOWL.y),
  };

  if (window.ResizeObserver) new ResizeObserver(fit).observe(holder);
  window.addEventListener('resize', fit);
  fit();
  clock = ticker(frame);
  return api;
}
