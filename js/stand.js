// Kresby ke zmrzlinovému stánku: pohled zvenku, pohled Emčinýma očima, kornoutek, kelímek a zmrzlina.

import { P, rect, box, shape, ellipse, inEllipse, inPoly, inLine, without } from './px.js';
import { drawAnimal } from './animals.js';
import { drawGirl } from './girl.js';
import { PERSON, SKIN, drawPerson, skinOf } from './people.js';

// Jméno příchutě, tvar po slovech "kopeček …" a barvy (kopeček, stín, kousky).
export const FLAVOR = {
  vanilla: { name: 'vanilková', of: 'vanilkové', color: '#fff1b8', shade: '#e8c46a', bits: '#8a6a3a' },
  choco: { name: 'čokoládová', of: 'čokoládové', color: '#9a5a3a', shade: '#6e3b24', bits: '#4a2516' },
  strawberry: { name: 'jahodová', of: 'jahodové', color: '#ff9db0', shade: '#e8607a', bits: '#c23b56' },
  lemon: { name: 'citronová', of: 'citronové', color: '#ffe24a', shade: '#e8b81e', bits: '#fff6e0' },
  pistachio: { name: 'pistáciová', of: 'pistáciové', color: '#b9d97a', shade: '#86ab4c', bits: '#5c7a2e' },
  blueberry: { name: 'borůvková', of: 'borůvkové', color: '#a99be0', shade: '#7a68b8', bits: '#3f3478' },
};

// Plátno se zvětší přes CSS, takže pixely zůstanou ostré.
function picture(w, h, label, cls, draw) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  cv.className = 'stand-pic ' + cls;
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', label);
  draw(cv.getContext('2d'));
  return cv;
}

// Kornoutek nebo kelímek s kopečky; (x, y) je spodek.
// size zmenší celý obrázek (čtvrtiny, ať má ostré hrany), lift posune horní kopeček (padá z naběračky).
function drawIce(c, holder, x, y, scoops, size = 1, lift = 0) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  x = 0;
  y = 0;
  const balls = () => scoops.forEach((id, i) => drawScoop(c, x, y - 38 - i * 21 + (i === scoops.length - 1 ? lift : 0), FLAVOR[id]));
  if (holder === 'cup') { // kelímek je vpředu, kopečky z něj koukají
    balls();
    shape(c, [x - 20, y - 36, x + 20, y], inPoly([[x - 17, y - 34], [x + 17, y - 34], [x + 12, y - 1], [x - 12, y - 1]]), '#cfeaf8');
    shape(c, [x - 20, y - 36, x + 20, y], inPoly([[x - 15, y - 24], [x + 15, y - 24], [x + 14, y - 14], [x - 14, y - 14]]), P.pink, null);
    box(c, x - 18, y - 36, 37, 5, P.white);
  } else {
    shape(c, [x - 16, y - 34, x + 16, y], inPoly([[x - 14, y - 32], [x + 14, y - 32], [x, y]]), '#d89a5c');
    for (const s of [-1, 1]) shape(c, [x - 16, y - 34, x + 16, y], inLine([[x - 9 * s, y - 31], [x + 5 * s, y - 11]], 0.7), '#a8683c', null);
    balls();
  }
  c.restore();
}
function drawScoop(c, x, y, f) {
  const ball = inEllipse(x, y, 15, 12);
  const area = [x - 17, y - 14, x + 17, y + 14];
  shape(c, area, ball, f.color);
  shape(c, area, without(ball, inEllipse(x - 3, y - 3, 15, 12)), f.shade, null);
  for (const [dx, dy] of [[-6, -1], [3, 3], [5, -4]]) rect(c, x + dx, y + dy, 2, 2, f.bits);
  rect(c, x - 8, y - 7, 4, 2, P.white);
}

// Vanička ve stánku.
export function tub(id) {
  const f = FLAVOR[id];
  return picture(44, 30, f.name, '', (c) => {
    drawScoop(c, 22, 13, f);
    shape(c, [1, 13, 43, 29], inPoly([[3, 15], [41, 15], [37, 28], [7, 28]]), '#cfeaf8');
    rect(c, 6, 20, 32, 2, P.blue);
  });
}

// Do čeho se zmrzlina dává.
export const HOLDER = {
  cone: { name: 'kornoutek', into: 'do kornoutku' },
  cup: { name: 'kelímek', into: 'do kelímku' },
};
export const holderPicture = (id) => picture(44, 42, HOLDER[id].name, '', (c) => drawIce(c, id, 22, 40, []));

// ---------- Živý obrázek ----------
// Plátno vyplní celé místo. Do W × H se vždycky vejde aspoň minW × minH, zbytek je pozadí navíc.
const FINE = 4;
function liveView(cls, label, minW, minH, draw) {
  const box = document.createElement('div');
  box.className = 'live ' + cls;
  const cv = document.createElement('canvas');
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', label);
  const bubble = document.createElement('p');
  bubble.hidden = true;
  box.append(cv, bubble);
  const c = cv.getContext('2d');
  let W = 0, H = 0, last = 0, start = 0, spot = null, calm = false;
  const place = () => {
    if (!spot || !W) return;
    const { x, y, side } = spot(W, H);
    bubble.style.bottom = `${(1 - y / H) * 100}%`;
    bubble.style.left = side === 'left' ? 'auto' : `${(x / W) * 100}%`;
    bubble.style.right = side === 'left' ? `${(1 - x / W) * 100}%` : 'auto';
  };
  // Bublina: spodní okraj je ve výšce y, od bodu x se táhne doprava, nebo doleva.
  box.speak = (text, where, mine = false) => {
    bubble.hidden = !text;
    bubble.textContent = text;
    bubble.className = `bubble${mine ? ' mine' : ''}`;
    spot = where;
    place();
  };
  function frame(t) {
    if (!cv.isConnected) return; // obrazovka se zavřela
    requestAnimationFrame(frame);
    if (t - last < (calm ? 120 : 50)) return;
    last = t;
    start ||= t;
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    const k = Math.min(w / minW, h / minH);
    const nw = Math.ceil(w / k), nh = Math.ceil(h / k);
    if (nw !== W || nh !== H) {
      W = nw; H = nh;
      cv.width = W * FINE;
      cv.height = H * FINE;
      c.scale(FINE, FINE);
      place();
    }
    calm = draw(c, W, H, t, t - start); // true = nic rychlého se neděje, stačí pomaleji
  }
  requestAnimationFrame(frame);
  return box;
}

// U stánku je pořád léto.
function park(c, W, ground, H, t) {
  rect(c, 0, 0, W, H, P.sky);
  ellipse(c, W - 24, 22, 11, 11, P.yellow);
  for (let i = 0; i < 3; i++) {
    const x = ((i * 130 + t / 160) % (W + 80)) - 40, y = 20 + i * 13;
    for (const [dx, r] of [[-11, 7], [0, 10], [12, 7]]) ellipse(c, x + dx, y, r, r * 0.6, P.white, null);
  }
  for (let x = 0; x < W; x++) {
    const h = 26 + Math.round(Math.sin(x / 34) * 10);
    rect(c, x, ground - h, 1, h, '#96c46c');
  }
  for (let x = 14; x < W; x += 74) {
    rect(c, x - 3, ground - 30, 6, 30, P.brown);
    ellipse(c, x, ground - 44, 18, 20, '#5a9a4c');
  }
  rect(c, 0, ground, W, H - ground, P.green);
  rect(c, 0, ground, W, 1, P.ink);
}

// Pruhovaná stříška s oblouky.
function awning(c, x0, x1, y, h) {
  const stripes = (draw) => { for (let x = x0, i = 0; x < x1; x += 12, i++) draw(x, Math.min(12, x1 - x), i % 2 ? P.white : P.pink); };
  stripes((x, w, color) => ellipse(c, x + w / 2, y + h, w / 2, 5, color));
  stripes((x, w, color) => rect(c, x, y, w, h + 1, color));
  rect(c, x0, y, x1 - x0, 1, P.ink);
}

// ---------- Pohled zvenku ----------
const WALK = 1500; // jak dlouho jde zákazník ke stánku
const groundOf = (H) => Math.min(H - 30, Math.max(178, Math.round(H * 0.72)));

// Emča stojí ve stánku, zákazník přichází zprava a předchozí odchází se zmrzlinou.
export function outside({ who, before = null, pet }) {
  return liveView('outside', 'Emča ve zmrzlinovém stánku', 270, 210, (c, W, H, t, age) => {
    const ground = groundOf(H), cx = Math.round(W / 2);
    const x0 = cx - 85, x1 = cx + 23, top = ground - 42;
    park(c, W, ground - 14, H, t);
    rect(c, 0, ground + 2, W, 22, '#e0c08a');
    // vnitřek stánku a Emča v zástěře a čepici
    box(c, x0 + 3, ground - 120, x1 - x0 - 6, 118, '#ffe3b0');
    drawGirl(c, cx - 31, ground - 2, { season: 'summer', walking: false }, t);
    box(c, cx - 42, ground - 64, 23, 26, P.white);
    box(c, cx - 45, ground - 113, 29, 8, P.white);
    rect(c, cx - 45, ground - 108, 29, 2, P.pink);
    for (const x of [x0, x1 - 6]) box(c, x, ground - 122, 6, 124, P.brown);
    // pult s vaničkami
    box(c, x0 - 4, top, x1 - x0 + 8, 7, P.white);
    box(c, x0, top + 6, x1 - x0, 42, P.pink);
    for (let x = x0 + 12; x < x1 - 4; x += 24) rect(c, x, top + 7, 12, 40, P.white);
    Object.values(FLAVOR).slice(0, 4).forEach((f, i) => {
      const x = [x0 + 12, x0 + 26, x1 - 26, x1 - 12][i];
      ellipse(c, x, top - 3, 6, 5, f.color);
    });
    awning(c, x0 - 8, x1 + 8, ground - 136, 16);
    // kornout na střeše
    drawIce(c, 'cone', cx - 31, ground - 128, ['strawberry'], 0.75);
    c.save();
    c.translate(x0 - 22, ground + 12);
    c.scale(0.5, 0.5);
    drawAnimal(c, 0, 0, { species: pet.species, gender: pet.gender, colorKey: pet.color, face: 'happy', wear: pet.wear, dirt: 0 }, t);
    c.restore();
    const step = Math.sin(t / 110);
    const p = Math.min(1, age / WALK);
    drawPerson(c, Math.round(W + 30 + (cx + 58 - W - 30) * p), ground + 14, who, { step: p < 1 ? step : 0 });
    if (before) {
      const x = Math.round(cx + 58 - age * 0.09);
      if (x > -50) { drawPerson(c, x, ground + 20, before.who, { step }); drawIce(c, before.holder, x - 21, ground + (PERSON[before.who].child ? 4 : -10), before.scoops, 0.75); }
      if (x > -50) return false;
    }
    return p === 1;
  });
}
export const ARRIVED = WALK + 100;
export const overGuest = (W, H) => ({ x: W - 6, y: groundOf(H) - 112, side: 'left' });
export const overSeller = (W, H) => ({ x: W / 2 - 80, y: groundOf(H) - 116 });

// ---------- Pohled Emčinýma očima ----------
// Zákazník stojí za pultem, vpředu jsou Emčiny ruce. state = { holder, scoops, given, mood }, bez holder je ruka prázdná
export function pov(who, state) {
  let dropped = state.scoops.length, since = -1e9;
  const view = liveView('pov', `${PERSON[who].name} u pultu`, 170, 122, (c, W, H, t) => {
    const cx = Math.round(W / 2), top = H - 26;
    park(c, W, top - 18, H, t);
    drawPerson(c, cx + 22, top + 40, who, { mood: state.mood });
    if (state.given) {
      drawIce(c, state.holder, cx + 62, top + 4, state.scoops, 0.75);
      ellipse(c, cx + 62, top - 7, 5, 4, skinOf(who));
    }
    // rám okénka a pult
    for (const x of [-2, W - 8]) box(c, x, 0, 10, H, P.brown);
    awning(c, 0, W, 0, 7);
    rect(c, 0, top, W, H - top, '#d89a5c');
    rect(c, 0, top, W, 1, P.ink);
    rect(c, 0, top + 1, W, 3, '#f0bd80');
    for (let y = top + 11; y < H; y += 9) rect(c, 0, y, W, 1, '#a8683c');
    if (state.given || !state.holder) return true;
    if (state.scoops.length !== dropped) { dropped = state.scoops.length; since = t; }
    // nový kopeček spadne z naběračky
    const x = cx - 40, tip = H + 6;
    const fall = Math.min(1, (t - since) / 300);
    drawIce(c, state.holder, x, tip, state.scoops, 1, fall < 1 ? -Math.round((1 - fall) * 18) : 0);
    if (t - since < 600) {
      const y = tip - 38 - (dropped - 1) * 21 - 22;
      shape(c, [x, y - 8, x + 72, H + 4], inLine([[x + 38, y + 20], [x + 64, H + 2]], 6), SKIN);
      shape(c, [x, y - 8, x + 50, y + 30], inLine([[x + 12, y], [x + 34, y + 16]], 2), P.grey);
      ellipse(c, x + 6, y - 2, 10, 7, P.grey);
      ellipse(c, x + 36, y + 18, 7, 7, SKIN);
    }
    // levá ruka drží kornoutek nebo kelímek
    shape(c, [x - 34, H - 22, x + 14, H + 4], inLine([[x - 28, H + 4], [x - 8, H - 8]], 7), SKIN);
    for (let i = 0; i < 3; i++) ellipse(c, x + 3, H - 14 + i * 6, 8, 3, SKIN);
    return t - since > 700; // nový kopeček už dopadl
  });
  // Po chybě se zákazník na chvíli podiví (volá i příklad v lessons.js).
  let timer = 0;
  view.react = (face) => {
    clearTimeout(timer);
    state.mood = face === 'sad' ? 'sad' : 'ok';
    if (face === 'sad') timer = setTimeout(() => { state.mood = 'ok'; }, 1500);
  };
  return view;
}
export const beside = (W, H) => ({ x: W / 2 - 7, y: H - 68, side: 'left' });
