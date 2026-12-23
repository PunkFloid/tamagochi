// Kresby ke zmrzlinovému stánku: zákazníci, kornout s kopečky a vaničky se zmrzlinou.

import { P, rect, box, shape, ellipse, inEllipse, inPoly, inLine } from './px.js';

// Jméno příchutě, tvar po slovech "kopeček …" a barvy (kopeček, stín, kousky).
export const FLAVOR = {
  vanilla: { name: 'vanilková', of: 'vanilkové', color: '#fff1b8', shade: '#e8c46a', bits: '#8a6a3a' },
  choco: { name: 'čokoládová', of: 'čokoládové', color: '#9a5a3a', shade: '#6e3b24', bits: '#4a2516' },
  strawberry: { name: 'jahodová', of: 'jahodové', color: '#ff9db0', shade: '#e8607a', bits: '#c23b56' },
  lemon: { name: 'citronová', of: 'citronové', color: '#ffe24a', shade: '#e8b81e', bits: '#fff6e0' },
  pistachio: { name: 'pistáciová', of: 'pistáciové', color: '#b9d97a', shade: '#86ab4c', bits: '#5c7a2e' },
  blueberry: { name: 'borůvková', of: 'borůvkové', color: '#a99be0', shade: '#7a68b8', bits: '#3f3478' },
};

export const PERSON = {
  boy: { name: 'Kluk', hair: '#7a4630', style: 'short', top: P.blue, legs: '#3f4a78', child: true },
  girl: { name: 'Holka', hair: '#c96a2a', style: 'tails', top: P.green, legs: P.purple, child: true },
  mum: { name: 'Maminka', hair: '#4a2516', style: 'long', top: P.red, legs: '#3f4a78' },
  dad: { name: 'Tatínek', hair: '#3a2c2a', style: 'short', top: P.green, legs: '#5a5466', beard: true },
  grandma: { name: 'Babička', hair: P.grey, style: 'bun', top: P.purple, legs: '#5a5466', glasses: true },
  grandpa: { name: 'Dědeček', hair: '#d8d5e4', style: 'bald', top: '#a8683c', legs: '#5a5466', glasses: true },
};
const SKIN = '#ffdcc0';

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

function drawPerson(c, who, mood) {
  const p = PERSON[who];
  const x = 30, y = 112, top = y - (p.child ? 92 : 106);
  const chin = top + 40, waist = y - (p.child ? 22 : 32);
  if (p.style === 'long') shape(c, [x - 25, top, x + 25, chin + 12], (px, py) => inEllipse(x, top + 22, 24, 23)(px, py) || (py > top + 22 && py < chin + 10 && Math.abs(px - x) < 23), p.hair);
  if (p.style === 'bun') ellipse(c, x, top + 5, 10, 8, p.hair);
  if (p.style === 'tails') for (const s of [-1, 1]) ellipse(c, x + s * 21, top + 28, 7, 11, p.hair);
  for (const s of [-1, 1]) {
    box(c, x + s * 7 - 4, waist - 2, 9, y - waist - 2, p.legs);
    ellipse(c, x + s * 7 + 1, y - 2, 6, 3.5, P.ink);
    shape(c, [x - 26, chin, x + 26, waist + 10], inLine([[x + s * 11, chin + 9], [x + s * 20, chin + 23]], 4), p.top);
    ellipse(c, x + s * 21, chin + 27, 3.5, 3.5, SKIN);
  }
  shape(c, [x - 18, chin, x + 18, waist + 4], inPoly([[x - 12, chin + 2], [x + 12, chin + 2], [x + 16, waist + 3], [x - 16, waist + 3]]), p.top);
  ellipse(c, x, top + 25, 19, 17, SKIN);
  if (p.style === 'bald') for (const s of [-1, 1]) ellipse(c, x + s * 18, top + 22, 5, 8, p.hair);
  else shape(c, [x - 22, top, x + 22, top + 20], (px, py) => inEllipse(x, top + 22, 22, 21)(px, py) && py < top + 16, p.hair);
  for (const ex of [x - 10, x + 7]) {
    rect(c, ex, top + 22, 4, 6, P.ink);
    rect(c, ex + 1, top + 23, 1, 2, P.white);
    if (p.glasses) for (const [gx, gy, gw, gh] of [[-3, 19, 10, 1], [-3, 30, 10, 1], [-3, 19, 1, 12], [6, 19, 1, 12]]) rect(c, ex + gx, top + gy, gw, gh, P.brown);
  }
  for (const px of [x - 16, x + 12]) rect(c, px, top + 31, 5, 2, '#f7a1a8');
  if (p.beard) shape(c, [x - 16, top + 31, x + 16, top + 45], (px, py) => inEllipse(x, top + 31, 14, 12)(px, py) && py > top + 32, p.hair);
  // pusa: úsměv, nebo se zákazník diví
  const lip = p.beard ? P.white : P.ink;
  if (mood === 'sad') box(c, x - 2, top + 34, 5, 5, lip);
  else { rect(c, x - 2, top + 36, 5, 1, lip); rect(c, x - 3, top + 35, 1, 1, lip); rect(c, x + 3, top + 35, 1, 1, lip); }
}

// Kornout s kopečky; (x, y) je špička.
function drawCone(c, x, y, scoops) {
  shape(c, [x - 16, y - 34, x + 16, y], inPoly([[x - 14, y - 32], [x + 14, y - 32], [x, y]]), '#d89a5c');
  for (const s of [-1, 1]) shape(c, [x - 16, y - 34, x + 16, y], inLine([[x - 9 * s, y - 31], [x + 5 * s, y - 11]], 0.7), '#a8683c', null);
  scoops.forEach((id, i) => drawScoop(c, x, y - 38 - i * 21, FLAVOR[id]));
}
function drawScoop(c, x, y, f) {
  const ball = inEllipse(x, y, 15, 12);
  const area = [x - 17, y - 14, x + 17, y + 14];
  shape(c, area, ball, f.color);
  shape(c, area, (px, py) => ball(px, py) && !ball(px + 3, py + 3), f.shade, null);
  for (const [dx, dy] of [[-6, -1], [3, 3], [5, -4]]) rect(c, x + dx, y + dy, 2, 2, f.bits);
  rect(c, x - 8, y - 7, 4, 2, P.white);
}

// Zákazník u stánku. Kornout dostane do ruky, jakmile v něm něco je.
export function guest(who, scoops = [], mood = 'ok') {
  return picture(96, 114, PERSON[who].name, 'guest', (c) => {
    drawPerson(c, who, mood);
    if (scoops.length) drawCone(c, 72, 108, scoops);
  });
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
