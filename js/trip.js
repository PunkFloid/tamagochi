// Výlet ven: prvouka. Krajina odpovídá ročnímu období a denní době, za každou správnou
// odpověď dojde zvířátko o kus dál a na konci něco najde.

import * as Pet from './pet.js';
import * as limit from './limit.js';
import { P, rect, ellipse, shape, inEllipse, inPoly, icon, without } from './px.js';
import { drawAnimal } from './animals.js';
import { drawGirl, drawLeash } from './girl.js';
import { season } from './seasons.js';
import { skyAt } from './sun.js';
import { data, game, save, w } from './state.js';
import { el } from './ui.js';
import { screen, later, finish, remember } from './overlay.js';
import { addPoint, checkBadges, tally } from './rewards.js';
import { emit } from './progress.js';
import { question } from './question.js';
import { tripQuestions } from './quiz.js';
import { STICKERS, otherRiddles, pickSticker, riddle } from './stickers.js';

const W = 230, H = 190, GROUND = 128;
// Zastávky: otázky (o) a hádanky (h). Poslední hádanka je o samolepce, která se na výletě najde.
const PLAN = 'oohoohoh';
const STEP = 130, LONG = 180 + PLAN.length * STEP + 60;
const AHEAD = 128, GIRL = 58; // kde je zvířátko na obrázku a jak daleko za ním jde holčička
const FINE = 5, SMALL = 0.6;  // plátno je 5× jemnější, aby zvířátko zmenšené na 60 % mělo ostré hrany (5 × 0,6 = 3)
const LAND = {
  winter: { near: '#f4efe6', far: '#cfd9ea', path: '#d5d3df', leaf: null },
  spring: { near: '#7fbd62', far: '#a5d088', path: '#d9b98a', leaf: '#8cc96a' },
  summer: { near: '#6fae5a', far: '#96c46c', path: '#e0c08a', leaf: '#5a9a4c' },
  autumn: { near: '#b39a55', far: '#cdb46a', path: '#c79a6b', leaf: '#e0843a' },
};

function drawLand(c, cam, t) {
  const s = season(), land = LAND[s], sky = skyAt();
  rect(c, 0, 0, W, H, sky.night ? '#4a5590' : sky.phase === 'golden' ? '#ffd9a0' : '#a8dcf0');
  if (sky.night) shape(c, [179, 15, 201, 37], without(inEllipse(190, 26, 10, 10), inEllipse(195, 23, 9, 9)), P.yellow);
  else ellipse(c, 190, 26, 11, 11, sky.phase === 'golden' ? P.cat : P.yellow);
  // vzdálené kopce se posouvají pomaleji
  for (let x = 0; x < W; x++) {
    const h = 24 + Math.round(Math.sin((x + cam * 0.3) / 38) * 11);
    rect(c, x, GROUND - h, 1, h + 4, land.far);
  }
  rect(c, 0, GROUND, W, H - GROUND, land.near);
  rect(c, 0, GROUND, W, 1, P.ink);
  rect(c, 0, 158, W, 20, land.path);
  rect(c, 0, 158, W, 1, P.ink);
  rect(c, 0, 178, W, 1, P.ink);
  for (let k = 0; k * 82 < LONG; k++) { // stromy podél cesty
    const x = 40 + k * 82 - Math.round(cam);
    if (x < -30 || x > W + 30) continue;
    rect(c, x - 3, GROUND - 18, 7, 24, P.brown);
    if (s === 'winter' || k % 3 === 2) {
      for (const [top, half] of [[-66, 13], [-52, 17], [-36, 21]]) {
        shape(c, [x - half, GROUND + top, x + half, GROUND + top + 26], inPoly([[x, GROUND + top], [x + half, GROUND + top + 26], [x - half, GROUND + top + 26]]), '#4f8a56');
        if (s === 'winter') rect(c, x - half + 4, GROUND + top + 23, half * 2 - 7, 3, P.white);
      }
    } else {
      ellipse(c, x, GROUND - 38, 20, 22, land.leaf);
      const dot = { spring: P.pink, summer: P.red, autumn: P.yellow }[s];
      for (const [dx, dy] of [[-9, -44], [6, -50], [9, -32], [-5, -29]]) rect(c, x + dx, GROUND + dy, 3, 3, dot);
    }
  }
  for (let k = 0; k * 31 < LONG; k++) { // drobnosti v trávě
    const x = k * 31 - Math.round(cam) + 9;
    if (x < -5 || x > W) continue;
    const y = k % 2 ? 144 : 184;
    if (s === 'winter') rect(c, x, y, 6, 1, '#cfd9ea');
    else { rect(c, x, y, 1, 4, '#47705a'); rect(c, x - 1, y - 2, 3, 3, k % 3 ? P.yellow : P.pink); }
  }
  if (s === 'winter') for (let i = 0; i < 26; i++) rect(c, (i * i * 37 + i * 11 + Math.sin(t / 900 + i) * 4 + W) % W, (i * 53 + t / 60) % 150, 2, 2, P.white);
  if (s === 'autumn') for (let i = 0; i < 10; i++) rect(c, (i * i * 41 + i * 13 + t / 40) % W, (i * 47 + t / 70) % 150, 3, 2, i % 2 ? P.cat : P.yellow);
}

function signpost(c, x, done) {
  rect(c, x - 2, 122, 4, 40, P.brown);
  shape(c, [x - 15, 108, x + 19, 126], inPoly([[x - 15, 109], [x + 10, 109], [x + 18, 117], [x + 10, 125], [x - 15, 125]]), done ? P.green : P.yellow);
  rect(c, x - 9, 114, 14, 2, P.ink);
  rect(c, x - 9, 118, 9, 2, P.ink);
}

export function trip() {
  if (game.pet.stats.energy < 10) return false;
  const sticker = pickSticker(data.stickers);
  const asked = tripQuestions(data.quiz.seen, new Date(), PLAN.split('o').length - 1);
  remember(asked.map((q) => q.id));
  const riddles = [...otherRiddles(sticker, PLAN.split('h').length - 2), riddle(sticker)];
  const questions = [...PLAN].map((kind) => (kind === 'o' ? asked : riddles).shift());
  const stops = questions.map((_, k) => 180 + k * STEP);
  let running = true, x = 60, target = 60, k = -1, mistakes = 0, last = 0, arrived = null;
  const body = screen('Výlet', { cls: 'two trip', leave: () => { running = false; } });
  const view = el('div', 'half land'), side = el('div', 'half');
  const cv = document.createElement('canvas');
  cv.width = W * FINE;
  cv.height = H * FINE;
  view.append(cv);
  body.append(view, side);
  const c = cv.getContext('2d');
  c.scale(FINE, FINE);
  const { species, gender, color } = game.pet;
  // na vodítko je potřeba obojek
  const wear = { ...game.pet.wear };
  if (!wear.neck || wear.neck === 'none') wear.neck = 'collar';
  let face = 'happy';

  function draw(t) {
    if (!running) return;
    requestAnimationFrame(draw);
    if (t - last < (x < target ? 50 : 120)) return; // když se čeká na odpověď, stačí pomaleji
    const dt = Math.min(100, t - last);
    last = t;
    const walking = x < target;
    if (walking) x = Math.min(target, x + dt * 0.085);
    const cam = Math.max(0, Math.min(LONG - W, x - AHEAD));
    drawLand(c, cam, t);
    stops.forEach((s, i) => signpost(c, s + 72 - Math.round(cam), i < k));
    const hop = walking ? -Math.abs(Math.round(Math.sin(t / 110) * 4)) : 0;
    const px = Math.round(x - cam);
    const hand = drawGirl(c, px - GIRL, 171, { season: season(), walking }, t);
    c.save();
    c.translate(px, 172 + hop);
    c.scale(SMALL, SMALL);
    drawAnimal(c, 0, 0, { species, gender, colorKey: color, face, wear, dirt: 0 }, t);
    c.restore();
    drawLeash(c, hand, { x: px - 12 * SMALL, y: 172 + hop - 32 * SMALL });
    if (!walking && arrived) { const f = arrived; arrived = null; f(); }
  }

  function walk() {
    k++;
    face = 'happy';
    side.replaceChildren(el('p', 'math-say', k ? 'Jdeme dál.' : `${w().name} jde na výlet.`));
    if (k === questions.length) {
      target = LONG - 40;
      arrived = end;
      return;
    }
    target = stops[k];
    arrived = () => question(side, questions[k], {
      onWrong() { mistakes++; face = 'sad'; },
      onRight() { face = 'happy'; later(1300, walk); },
    });
  }

  function end() {
    const isNew = !data.stickers.includes(sticker);
    if (isNew) data.stickers.push(sticker);
    Pet.add(game.pet, 'fun', 25);
    if (!limit.isOn()) Pet.add(game.pet, 'energy', -10); // s limity se únava počítá podle času
    Pet.getMuddy(game.pet);
    Pet.add(game.pet, 'food', -6);
    if (!mistakes) addPoint();
    tally('trips');
    checkBadges();
    emit('trip');
    save();
    finish('Výlet', `${isNew ? 'Nová samolepka do alba' : 'Samolepka, kterou už v albu máte'}: ${STICKERS[sticker].name}!${!mistakes ? ' Za výlet bez chyby je 10 Kč.' : ''} Po výletě je ${w().g('celá špinavá', 'celý špinavý')} a potřebuje umýt.`,
      { picture: icon(sticker), note: `V albu je ${data.stickers.length} z ${Object.keys(STICKERS).length} samolepek.` });
  }

  walk();
  requestAnimationFrame(draw);
  return true;
}
