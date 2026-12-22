// Kreslení zvířátka (kočky nebo psa) do pixelové scény. Bod (x, y) je střed spodku zvířátka.
// Holka má mašli na hlavě a řasy, kluk kšiltovku a obojek se známkou.

import { P, rect, shape, ellipse, sprite, inEllipse, inPoly, inLine, ICONS } from './px.js';
import { HEAD, drawEyewear, drawNeck, drawBody } from './clothes.js';

// Barvy jsou pro kočky i psy stejné, aby políčko při výběru znamenalo u všech totéž.
// stripe = pruhy kočky, uši a flek psa.
const COLORS = {
  orange: { fur: '#f29a3f', light: '#ffe3b0', stripe: '#c96a2a', name: 'zrzavá' },
  brown:  { fur: '#c98a52', light: '#f6dcb4', stripe: '#8f5730', name: 'hnědá' },
  gold:   { fur: '#f2bc55', light: '#ffe9bd', stripe: '#c98a2e', name: 'zlatá' },
  grey:   { fur: '#aaa6bd', light: '#e8e5f0', stripe: '#807a99', name: 'šedá' },
  cream:  { fur: '#fff1dc', light: '#ffffff', stripe: '#e8c492', name: 'bílá' },
  black:  { fur: '#5e5270', light: '#968aa8', stripe: '#443a55', name: 'černá' },
};
export const FUR = {
  cat: COLORS,
  dog: {
    ...COLORS,
    cream: { ...COLORS.cream, stripe: '#c99a70' },
    black: { ...COLORS.black, light: '#b3a8c2', stripe: '#3f354f' },
  },
};

export const furFor = (species, key) => (FUR[species] || FUR.cat)[key] || FUR.cat.orange;

const EYE = ['..iiii..', '.iiiiii.', 'iiwwiiii', 'iiwwiiii', 'iiiiiiii', 'iiiiiwii', '.iiiiii.', '..iiii..'];

function eyes(c, x, hy, t, a, line) {
  const { face, gender } = a;
  const dark = a.colorKey === 'black';
  const open = face === 'ok' || face === 'sad' || face === 'meow';
  const blink = open && t % 4200 < 140;
  for (const [ex, side] of [[x - 17, -1], [x + 9, 1]]) {
    if (open && !blink) {
      sprite(c, ex, hy - 68, EYE, { i: 'ink', w: 'white' });
      if (dark) sprite(c, ex, hy - 69, ['..wwww..', '.w....w.', 'w......w'], { w: 'white' });
    } else if (blink) {
      rect(c, ex + 1, hy - 64, 6, 2, line);
    } else if (face === 'sleep') {
      sprite(c, ex, hy - 65, ['i......i', '.i....i.', '..iiii..'], { i: line });
    } else { // šťastné oblouky
      sprite(c, ex, hy - 66, ['..iiii..', '.ii..ii.', 'ii....ii', 'i......i'], { i: line });
    }
    if (gender === 'f') { // řasy
      const edge = side < 0 ? ex : ex + 7;
      for (const [dx, dy] of [[1, -67], [2, -68], [3, -69], [1, -64], [2, -64], [3, -65]]) rect(c, edge + side * dx, hy + dy, 1, 1, line);
    }
  }
  if (face === 'sad') {
    sprite(c, x - 18, hy - 74, ['.......ii', '....iii..', '.iii.....', 'ii.......'], { i: line });
    sprite(c, x + 9, hy - 74, ['ii.......', '..iii....', '.....iii.', '.......ii'], { i: line });
    sprite(c, x - 16, hy - 58, ICONS.tear[0], ICONS.tear[1]);
  }
}

function cheeks(c, x, hy, face) {
  if (face === 'happy' || face === 'eat' || face === 'sleep') {
    for (const px of [x - 24, x + 18]) rect(c, px, hy - 55, 7, 2, P.pink);
  }
}

function catHead(c, x, hy, t, a) {
  const color = a.color;
  const dark = a.colorKey === 'black';
  const area = [x - 29, hy - 95, x + 29, hy - 36];
  const ears = [inPoly([[x - 27, hy - 66], [x - 22, hy - 95], [x - 5, hy - 79]]), inPoly([[x + 27, hy - 66], [x + 22, hy - 95], [x + 5, hy - 79]])];
  const skull = inEllipse(x, hy - 60, 28, 24);
  shape(c, area, (px, py) => skull(px, py) || ears[0](px, py) || ears[1](px, py), color.fur);
  for (const s of [-1, 1]) {
    shape(c, area, inPoly([[x + s * 23, hy - 77], [x + s * 20, hy - 89], [x + s * 11, hy - 79]]), P.pink, null);
  }
  for (const sx of [-7, -1, 5]) rect(c, x + sx, hy - 83, 2, 8, color.stripe);
  ellipse(c, x, hy - 50, 13, 9, color.light, null);

  const line = dark ? P.white : P.ink;
  eyes(c, x, hy, t, a, line);
  cheeks(c, x, hy, a.face);
  sprite(c, x - 3, hy - 53, ['aaaaaaa', '.aaaaa.', '..aaa..'], { a: 'pink' });
  if (a.face === 'eat' || a.face === 'meow') ellipse(c, x + 0.5, hy - 46, 3.5, 3, P.red);
  else if (a.face === 'sad') sprite(c, x - 4, hy - 48, ['..iiiii..', '.i.....i.', 'i.......i'], { i: 'ink' });
  else sprite(c, x - 6, hy - 49, ['......i......', 'i.....i.....i', '.i...i.i...i.', '..iii...iii..'], { i: 'ink' });

  for (const s of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      rect(c, x + s * (18 + i), hy - 51 - Math.floor(i / 6), 1, 1, line);
      rect(c, x + s * (18 + i), hy - 46 + Math.floor(i / 7), 1, 1, line);
    }
  }
}

function dogHead(c, x, hy, t, a) {
  const color = a.color;
  const dark = a.colorKey === 'black';
  ellipse(c, x, hy - 61, 27, 24, color.fur);
  // flek kolem oka
  ellipse(c, x + 13, hy - 64, 10, 11, color.stripe, null);
  const line = dark ? P.white : P.ink;
  eyes(c, x, hy, t, a, line);
  // čumák
  ellipse(c, x, hy - 48, 15, 10, color.light);
  cheeks(c, x, hy, a.face);
  ellipse(c, x + 0.5, hy - 53, 6, 4, P.ink, null);
  rect(c, x - 3, hy - 55, 2, 1, P.white);
  rect(c, x, hy - 49, 1, 4, P.ink);
  if (a.face === 'sad') sprite(c, x - 4, hy - 45, ['..iiiii..', '.i.....i.', 'i.......i'], { i: 'ink' });
  else {
    sprite(c, x - 6, hy - 46, ['i...........i', '.ii...i...ii.', '...iii.iii...'], { i: 'ink' });
    if (a.face === 'happy' || a.face === 'eat' || a.face === 'meow') { // vyplazený jazyk
      shape(c, [x - 4, hy - 43, x + 5, hy - 34], (px, py) => py > hy - 43 && inEllipse(x + 0.5, hy - 42, 4, 8)(px, py), P.pink);
      rect(c, x, hy - 42, 1, 4, P.red);
    }
  }
  // svěšené uši
  for (const s of [-1, 1]) {
    ellipse(c, x + s * 27, hy - 62, 9, 19, color.stripe);
  }
}

function girlBow(c, x, hy) {
  const area = [x + 5, hy - 93, x + 33, hy - 71];
  const left = inPoly([[x + 19, hy - 81], [x + 6, hy - 91], [x + 6, hy - 72]]);
  const right = inPoly([[x + 19, hy - 81], [x + 32, hy - 91], [x + 32, hy - 72]]);
  shape(c, area, (px, py) => left(px, py) || right(px, py), P.pink);
  ellipse(c, x + 19, hy - 81, 4, 4, P.red);
}

function boyCap(c, x, hy) {
  // kšilt trčí doprava
  shape(c, [x + 8, hy - 84, x + 34, hy - 77], inEllipse(x + 19, hy - 80, 15, 3.6), P.blue);
  shape(c, [x - 19, hy - 98, x + 19, hy - 79],
    (px, py) => py < hy - 79 && inEllipse(x, hy - 79, 18, 16)(px, py), P.blue);
  rect(c, x - 17, hy - 82, 34, 3, P.purple);
  ellipse(c, x + 0.5, hy - 96, 2.5, 2, P.yellow);
}

// Vánoční čepička. Nosí se místo mašle nebo kšiltovky, aby se nepřekrývaly.
function santaHat(c, x, hy, gender) {
  const body = inPoly([[x - 17, hy - 83], [x - 5, hy - 98], [x + 6, hy - 102], [x + 19, hy - 97], [x + 29, hy - 86], [x + 22, hy - 84], [x + 15, hy - 90], [x + 17, hy - 83]]);
  shape(c, [x - 17, hy - 102, x + 29, hy - 83], body, P.red);
  shape(c, [x - 19, hy - 85, x + 19, hy - 78], (px, py) => py > hy - 85 && py < hy - 78, P.white);
  ellipse(c, x + 27, hy - 83, 4.5, 4.5, P.white);
  if (gender === 'm') rect(c, x - 18, hy - 82, 37, 2, P.blue);
  else { // holka má na lemu mašličku
    sprite(c, x - 16, hy - 85, ['ii...ii', 'iaiiiai', 'iaaaaai', 'iaiiiai', 'ii...ii'], { i: 'ink', a: 'pink' });
  }
}

// Co má zvířátko na sobě. Co si dítě nevybralo, je jako dřív (mašle, kšiltovka, obojek).
function outfit(a) {
  const boy = a.gender === 'm';
  const wear = a.wear || {};
  const neck = wear.neck ? [wear.neck] : boy ? ['collar'] : [];
  return { head: wear.head || (boy ? 'cap' : 'bow'), eyes: wear.eyes, neck, body: wear.body };
}

function headwear(c, x, hy, a) {
  const { head, eyes: glasses } = outfit(a);
  if (glasses && glasses !== 'none') drawEyewear(c, x, hy, glasses);
  if (head === 'santa') santaHat(c, x, hy, a.gender);
  else if (head === 'bow') girlBow(c, x, hy);
  else if (head === 'cap') boyCap(c, x, hy);
  else HEAD[head]?.(c, x, hy);
}

// Spící zvířátko leží: tělo natažené do strany, hlava položená na tlapkách, ocásek stočený dopředu.
function drawLying(c, x, y, a, t) {
  const dog = a.species === 'dog';
  const color = a.color;
  const breathe = Math.floor(t / 1600) % 2; // při dýchání se o pixel zvedá bříško
  y -= 4; // ať ho neschová okraj pelíšku

  // dlouhé tělo natažené doprava
  ellipse(c, x + 16, y - 18 - breathe / 2, 34, 18 + breathe / 2, color.fur);
  const { body } = outfit(a);
  if (body && body !== 'none') drawBody(c, body, inEllipse(x + 16, y - 18, 34, 18), [x - 6, y - 36, x + 38, y - 4]);
  ellipse(c, x + 34, y - 11, 13, 11, color.fur); // zadní nožka
  ellipse(c, x + 35, y - 2, 9, 3.5, color.light);

  const hx = x - 19;
  const hy = y + 40; // hlava leží nízko na tlapkách
  if (dog) dogHead(c, hx, hy, t, a);
  else catHead(c, hx, hy, t, a);
  headwear(c, hx, hy, a);

  for (const px of [hx - 11, hx + 11]) ellipse(c, px, y + 3, 8, 3.5, color.light);
  const tail = dog ? [[x + 48, y - 22], [x + 53, y - 10], [x + 46, y - 3]] : [[x + 48, y - 18], [x + 50, y - 4], [x + 38, y + 3], [x + 18, y + 2]];
  shape(c, [x + 14, y - 28, x + 58, y + 8], inLine(tail, dog ? 4.4 : 3.6), color.fur);

  const spots = [[20, -28, 3], [34, -20, 2], [-21, -38, 2], [12, -16, 2], [-36, -22, 2], [26, -10, 2]];
  spots.slice(0, Math.ceil((a.dirt || 0) * spots.length)).forEach(([dx, dy, r]) => ellipse(c, x + dx, y + dy, r, r, P.brown, null));
}

function drawZzz(c, x, y, t) {
  for (let i = 0; i < 3; i++) {
    const k = ((t / 900) + i) % 3;
    sprite(c, x + Math.round(k * 7), y - Math.round(k * 10), ICONS.zzz[0], ICONS.zzz[1], 1 + (k > 1.5 ? 1 : 0));
  }
}

// a = { species, gender, colorKey, face, sad, asleep, dirt (0–1), wear }
export function drawAnimal(c, x, y, a, t = 0) {
  const dog = a.species === 'dog';
  const color = furFor(a.species, a.colorKey);
  const o = { ...a, color };
  if (a.asleep) {
    drawLying(c, x, y, o, t);
    drawZzz(c, x + 8, y - 54, t);
    return;
  }
  const girl = a.gender !== 'm';
  const breathe = Math.floor(t / 900) % 2;
  const speed = a.sad ? 900 : dog ? 170 : 420;
  const wag = Math.round(Math.sin(t / speed) * (dog ? 6 : 3));
  const hy = y + breathe; // hlava se při dýchání o pixel pohne

  const tail = dog
    ? [[x + 18, y - 14], [x + 31, y - 21], [x + 34 + wag, y - 34]]
    : [[x + 18, y - 10], [x + 33, y - 13], [x + 37, y - 25], [x + 32 + wag, y - 36]];
  shape(c, [x + 12, y - 44, x + 46, y - 4], inLine(tail, dog ? 4.6 : 3.6), color.fur);
  ellipse(c, x, y - 23, 24, 23, color.fur);
  ellipse(c, x, y - 19, 13, 15, color.light, null);
  const { body, neck } = outfit(a);
  if (body && body !== 'none') drawBody(c, body, inEllipse(x, y - 23, 24, 23), [x - 24, y - 37, x + 24, y - 7]);
  for (const px of [x - 14, x + 14]) ellipse(c, px, y - 3, 7, 4.5, color.light);

  if (dog) dogHead(c, x, hy, t, o);
  else catHead(c, x, hy, t, o);
  // nejdřív krk, pak hlava
  drawNeck(c, x, hy, neck, !girl);
  headwear(c, x, hy, a);

  // špína: čím déle neumytá, tím víc fleků
  const spots = [[-17, -22, 3], [13, -13, 3], [18, -68, 2], [-8, -6, 2], [-21, -64, 2], [6, -30, 2]];
  spots.slice(0, Math.ceil((a.dirt || 0) * spots.length)).forEach(([dx, dy, r]) => ellipse(c, x + dx, y + dy, r, r, P.brown, null));
}

// Malý obrázek zvířátka do tlačítka při výběru.
export function portrait(species, gender, colorKey, face = 'ok', wear = {}) {
  const cv = document.createElement('canvas');
  cv.width = 84;
  cv.height = 104;
  drawAnimal(cv.getContext('2d'), 40, 102, { species, gender, colorKey, face, wear }, 500);
  cv.className = 'portrait';
  return cv;
}
