// Holčička, která chodí se zvířátkem na výlet a vede ho na vodítku. Má světlé mikádo.
// Bod (x, y) je střed mezi botami.

import { P, rect, box, shape, ellipse, inEllipse, inPoly, inLine } from './px.js';

const HAIR = '#f6d673', SHADE = '#d9a93f', SKIN = '#ffdcc0';
// Oblečení podle ročního období: horní díl, detail, nohavice, boty.
const CLOTHES = {
  winter: { top: P.pink, trim: P.white, legs: P.purple, shoes: P.brown },
  spring: { top: P.yellow, trim: P.white, legs: P.blue, shoes: P.pink },
  summer: { top: P.blue, trim: P.yellow, legs: SKIN, shoes: P.red },
  autumn: { top: P.red, trim: P.yellow, legs: P.blue, shoes: P.brown },
};
const LEASH = '#8d3b4a';

// a = { season, walking, happy }
export function drawGirl(c, x, y, a, t) {
  const o = CLOTHES[a.season];
  const step = a.walking ? Math.sin(t / 110) : 0;
  const bob = a.walking ? -Math.abs(Math.round(step * 2)) : 0;
  const top = y - 104 + bob; // výška temene
  const chin = top + 40, waist = y - 28 + bob;

  // vlasy za hlavou: rovně střižené mikádo k bradě
  const back = inEllipse(x, top + 22, 25, 23);
  shape(c, [x - 26, top - 2, x + 26, chin + 4], (px, py) => back(px, py) || (py > top + 20 && py < chin + 3 && Math.abs(px - x) < 25), HAIR);
  for (const s of [-1, 1]) rect(c, x + s * 22 - 1, top + 24, 2, chin - top - 24, SHADE);

  // nohy se při chůzi střídají
  for (const s of [-1, 1]) {
    const up = Math.max(0, Math.round(step * s * 5));
    box(c, x + s * 7 - 4, waist - 2, 9, 26 - up, o.legs);
    ellipse(c, x + s * 7 + 1, y - 2 - up, 6, 3.5, o.shoes);
  }

  // levá ruka se houpe
  const swing = Math.round(step * 4);
  shape(c, [x - 30, chin, x - 8, waist + 8], inLine([[x - 13, chin + 9], [x - 20 - swing / 2, chin + 24]], 4), o.top);
  ellipse(c, x - 21 - swing / 2, chin + 28, 3.5, 3.5, SKIN);

  // trup: bunda, v létě šaty
  const flare = a.season === 'summer' ? 20 : 16;
  shape(c, [x - 21, chin, x + 21, waist + 6], inPoly([[x - 12, chin + 2], [x + 12, chin + 2], [x + flare, waist + 5], [x - flare, waist + 5]]), o.top);
  if (a.season === 'summer') for (let i = -14; i <= 14; i += 7) rect(c, x + i, waist, 2, 2, o.trim);
  else {
    rect(c, x, chin + 6, 1, waist - chin - 2, P.ink);
    for (let i = chin + 10; i < waist + 2; i += 6) rect(c, x + 3, i, 2, 2, o.trim);
  }

  // hlava
  ellipse(c, x, top + 25, 19, 17, SKIN);
  // ofina
  shape(c, [x - 22, top, x + 22, top + 20], (px, py) => inEllipse(x, top + 22, 24, 22)(px, py) && py < top + 17, HAIR, null);
  rect(c, x - 18, top + 17, 37, 1, SHADE);
  for (const dx of [-10, -2, 7]) rect(c, x + dx, top + 11, 1, 6, SHADE);
  rect(c, x - 9, top + 4, 12, 2, '#ffeeb0');

  // obličej
  const blink = t % 3900 < 140;
  for (const ex of [x - 10, x + 7]) {
    if (blink) rect(c, ex, top + 26, 4, 1, P.ink);
    else { rect(c, ex, top + 22, 4, 7, P.ink); rect(c, ex + 1, top + 23, 1, 2, P.white); }
  }
  for (const px of [x - 16, x + 12]) rect(c, px, top + 31, 5, 2, '#f7a1a8');
  if (a.happy) { shape(c, [x - 4, top + 32, x + 5, top + 37], (px, py) => py > top + 32 && inEllipse(x + 0.5, top + 32, 4.5, 5)(px, py), P.red); }
  else { rect(c, x - 2, top + 34, 5, 1, P.ink); rect(c, x - 3, top + 33, 1, 1, P.ink); rect(c, x + 3, top + 33, 1, 1, P.ink); }

  if (a.season === 'winter') { // šála a klapky na uši, ať jsou vlasy vidět
    box(c, x - 15, chin - 1, 31, 8, P.blue);
    box(c, x - 13, chin + 5, 9, 16, P.blue);
    for (const dx of [-10, -2, 6]) rect(c, x + dx, chin, 3, 6, P.white);
    for (const s of [-1, 1]) ellipse(c, x + s * 23, top + 23, 6, 7, P.purple);
  } else { // sponka
    box(c, x + 11, top + 9, 8, 5, P.pink);
  }

  // pravá ruka drží vodítko
  const hand = { x: x + 25, y: chin + 21 };
  shape(c, [x + 6, chin, hand.x + 4, hand.y + 6], inLine([[x + 12, chin + 9], [hand.x - 3, hand.y - 1]], 4), o.top);
  return hand;
}

// Vodítko z ruky k obojku. Uprostřed je trochu prověšené.
export function drawLeash(c, hand, neck) {
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const p = i / 8;
    pts.push([hand.x + (neck.x - hand.x) * p, hand.y + (neck.y - hand.y) * p + Math.sin(p * Math.PI) * 9]);
  }
  shape(c, [hand.x - 2, Math.min(hand.y, neck.y) - 3, neck.x + 2, Math.max(hand.y, neck.y) + 13], inLine(pts, 1.1), LEASH, null);
  ellipse(c, hand.x, hand.y, 3.5, 3.5, SKIN);
  ellipse(c, neck.x, neck.y, 2, 2, P.yellow);
}
