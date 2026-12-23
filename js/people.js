// Zákazníci zmrzlinárny: 24 různých vzhledů. Nového přidáš řádkem v PERSON.

import { P, rect, box, shape, ellipse, inEllipse, inPoly, inLine } from './px.js';

export const SKIN = '#ffdcc0';
const TAN = '#e8b48c', BROWN = '#a9704a', DARK = '#7d4f35';
const JEANS = '#3f4a78', GREY = '#5a5466';

// style = vlasy, hat = pokrývka hlavy, print = vzor na oblečení, skirt = sukně nebo šaty, child = menší postava
export const PERSON = {
  boy: { name: 'Kluk', hair: '#7a4630', style: 'short', top: P.blue, print: 'stripes', legs: JEANS, child: true },
  girl: { name: 'Holka s culíky', hair: '#c96a2a', style: 'tails', top: P.green, legs: P.purple, child: true, freckles: true },
  mum: { name: 'Maminka', hair: '#4a2516', style: 'long', top: P.red, legs: JEANS },
  dad: { name: 'Tatínek s plnovousem', hair: '#3a2c2a', style: 'short', top: P.green, print: 'check', legs: GREY, beard: true },
  grandma: { name: 'Babička', hair: P.grey, style: 'bun', top: P.purple, print: 'dots', skirt: P.purple, legs: SKIN, glasses: P.brown },
  grandpa: { name: 'Dědeček', hair: '#d8d5e4', style: 'bald', top: '#a8683c', print: 'buttons', legs: GREY, glasses: P.brown, moustache: true },
  capboy: { name: 'Kluk s kšiltovkou', skin: BROWN, hair: P.ink, style: 'short', hat: 'cap', hatColor: P.red, top: P.yellow, legs: P.blue, child: true },
  curly: { name: 'Holka s kudrnami', skin: DARK, hair: '#33211c', style: 'afro', top: P.pink, print: 'heart', skirt: P.yellow, legs: DARK, child: true },
  princess: { name: 'Holka s korunkou', hair: '#f6d673', style: 'long', hat: 'crown', top: P.pink, print: 'dots', skirt: P.pink, legs: P.white, child: true },
  spiky: { name: 'Kluk s ježkem', hair: '#f29a3f', style: 'spiky', top: P.purple, print: 'star', legs: GREY, child: true, freckles: true },
  schoolgirl: { name: 'Holka s copem a brýlemi', skin: TAN, hair: P.ink, style: 'pony', top: P.white, print: 'stripes', skirt: P.red, legs: P.white, child: true, glasses: P.purple },
  chef: { name: 'Kuchař', hair: '#7a4630', style: 'short', hat: 'chef', top: P.white, print: 'buttons', legs: GREY, moustache: true },
  police: { name: 'Policistka', hair: '#c98a2e', style: 'pony', hat: 'police', hatColor: '#3f4a78', top: '#4a6fa8', print: 'tie', legs: '#33395c' },
  fireman: { name: 'Hasič', skin: TAN, hair: P.ink, style: 'short', hat: 'helmet', hatColor: P.red, top: '#4a4458', print: 'band', legs: '#4a4458' },
  doctor: { name: 'Doktorka', skin: BROWN, hair: '#33211c', style: 'bob', top: P.white, print: 'coat', legs: P.blue },
  builder: { name: 'Stavař', skin: TAN, hair: '#4a2516', style: 'short', hat: 'helmet', hatColor: P.yellow, top: P.cat, print: 'band', legs: JEANS, beard: true },
  tourist: { name: 'Turista ve slunečních brýlích', hair: '#c98a2e', style: 'short', hat: 'straw', hatColor: P.red, top: P.blue, print: 'flowers', legs: '#d9b98a', shades: true },
  gardener: { name: 'Paní v klobouku', hair: '#c96a2a', style: 'bob', hat: 'straw', hatColor: P.green, top: P.yellow, print: 'flowers', skirt: P.green, legs: SKIN },
  punk: { name: 'Rocker s čírem', hair: P.pink, style: 'mohawk', top: P.ink, print: 'star', legs: GREY },
  painter: { name: 'Malířka v baretu', hair: P.ink, style: 'bob', hat: 'beret', hatColor: P.red, top: P.white, print: 'stripes', legs: P.ink },
  sailor: { name: 'Námořník', skin: TAN, hair: '#d8d5e4', style: 'short', hat: 'sailor', hatColor: P.blue, top: P.blue, print: 'stripes', legs: P.white, beard: true },
  runner: { name: 'Běžec s čelenkou', skin: DARK, hair: P.ink, style: 'short', hat: 'band', hatColor: P.yellow, top: P.red, print: 'number', legs: P.ink },
  scarf: { name: 'Paní v šátku', skin: TAN, hair: P.blue, style: 'scarf', top: '#4f9a94', skirt: '#4f9a94', legs: GREY },
  boss: { name: 'Pán v obleku', skin: BROWN, hair: P.ink, style: 'bald', top: '#4a5590', print: 'tie', legs: '#4a5590', glasses: P.ink },
};
export const skinOf = (who) => PERSON[who].skin || SKIN;

// Vlasy za hlavou.
function hairBehind(c, x, top, chin, p) {
  if (p.style === 'long') shape(c, [x - 25, top, x + 25, chin + 12], (px, py) => inEllipse(x, top + 22, 24, 23)(px, py) || (py > top + 22 && py < chin + 10 && Math.abs(px - x) < 23), p.hair);
  if (p.style === 'bob') shape(c, [x - 26, top, x + 26, chin], (px, py) => inEllipse(x, top + 22, 25, 23)(px, py) || (py > top + 22 && py < chin - 3 && Math.abs(px - x) < 25), p.hair);
  if (p.style === 'bun') ellipse(c, x, top + 5, 10, 8, p.hair);
  if (p.style === 'tails') for (const s of [-1, 1]) ellipse(c, x + s * 21, top + 28, 7, 11, p.hair);
  if (p.style === 'pony') shape(c, [x + 10, top + 8, x + 34, chin + 14], inLine([[x + 16, top + 14], [x + 26, top + 22], [x + 25, chin + 8]], 6), p.hair);
  if (p.style === 'scarf') shape(c, [x - 25, top, x + 25, chin + 14], (px, py) => inEllipse(x, top + 23, 24, 24)(px, py) || inEllipse(x, chin + 2, 17, 11)(px, py), p.hair);
  if (p.style === 'afro') {
    const puffs = [[-19, 24], [-20, 10], [-9, 0], [6, -1], [18, 8], [20, 23]].map(([dx, dy]) => inEllipse(x + dx, top + dy, 10, 10));
    shape(c, [x - 32, top - 12, x + 32, top + 36], (px, py) => puffs.some((f) => f(px, py)), p.hair);
  }
}

// Vlasy a ofina přes čelo.
function hairFront(c, x, top, p) {
  if (p.style === 'bald') { for (const s of [-1, 1]) ellipse(c, x + s * 18, top + 22, 5, 8, p.hair); return; }
  if (p.style === 'scarf') {
    const face = inEllipse(x, top + 28, 16, 15);
    shape(c, [x - 22, top, x + 22, top + 44], (px, py) => inEllipse(x, top + 24, 21, 20)(px, py) && !face(px, py), p.hair, null);
    return;
  }
  if (p.style === 'mohawk') {
    shape(c, [x - 7, top - 12, x + 7, top + 16], inPoly([[x - 6, top + 15], [x - 6, top - 5], [x - 2, top - 11], [x + 2, top - 6], [x + 6, top - 10], [x + 6, top + 15]]), p.hair);
    return;
  }
  if (p.style === 'spiky') {
    const pts = [[x - 21, top + 18]];
    for (let i = 0; i <= 5; i++) pts.push([x - 21 + i * 8, top + (i === 0 || i === 5 ? 4 : -5)], [x - 17 + i * 8, top + 7]);
    shape(c, [x - 23, top - 7, x + 24, top + 19], inPoly([...pts.slice(0, -1), [x + 21, top + 18], [x + 12, top + 14], [x - 12, top + 14]]), p.hair);
    return;
  }
  shape(c, [x - 22, top, x + 22, top + 20], (px, py) => inEllipse(x, top + 22, 22, 21)(px, py) && py < top + 16, p.hair);
}

const cap = (x, top, low) => (px, py) => inEllipse(x, top + 16, 23, 19)(px, py) && py < top + low;
const HATS = {
  cap(c, x, top, color) {
    shape(c, [x - 24, top - 4, x + 24, top + 13], cap(x, top, 12), color);
    box(c, x - 8, top + 10, 34, 5, color);
  },
  police(c, x, top, color) {
    shape(c, [x - 27, top - 8, x + 27, top + 8], inPoly([[x - 26, top - 3], [x - 12, top - 7], [x + 12, top - 7], [x + 26, top - 3], [x + 20, top + 7], [x - 20, top + 7]]), color);
    box(c, x - 21, top + 6, 43, 7, P.ink);
    ellipse(c, x, top + 1, 4, 4, P.yellow);
  },
  helmet(c, x, top, color) {
    shape(c, [x - 24, top - 5, x + 24, top + 13], cap(x, top - 1, 12), color);
    box(c, x - 27, top + 9, 55, 5, color);
    box(c, x - 3, top - 5, 7, 15, color);
  },
  chef(c, x, top) {
    const puffs = [[-13, -3], [0, -7], [13, -3]].map(([dx, dy]) => inEllipse(x + dx, top + dy, 11, 9));
    shape(c, [x - 26, top - 18, x + 26, top + 8], (px, py) => puffs.some((f) => f(px, py)), '#ffffff');
    box(c, x - 19, top + 2, 39, 11, '#ffffff');
  },
  straw(c, x, top, color) {
    shape(c, [x - 20, top - 8, x + 20, top + 10], (px, py) => inEllipse(x, top + 8, 18, 15)(px, py) && py < top + 9, '#f0cf82');
    rect(c, x - 17, top + 4, 35, 4, color);
    ellipse(c, x, top + 10, 32, 4.5, '#f0cf82');
  },
  beret(c, x, top, color) {
    ellipse(c, x - 5, top + 4, 24, 9, color);
    box(c, x - 6, top - 8, 3, 5, color);
  },
  sailor(c, x, top, color) {
    ellipse(c, x, top, 21, 7, '#ffffff');
    box(c, x - 20, top + 3, 41, 8, '#ffffff');
    rect(c, x - 19, top + 6, 39, 2, color);
  },
  crown(c, x, top) {
    shape(c, [x - 14, top - 9, x + 14, top + 7], inPoly([[x - 12, top + 6], [x - 13, top - 7], [x - 6, top], [x, top - 8], [x + 6, top], [x + 13, top - 7], [x + 12, top + 6]]), P.yellow);
    rect(c, x - 1, top + 1, 3, 3, P.red);
  },
  band(c, x, top, color) { box(c, x - 21, top + 9, 43, 7, color); },
};

// Vzor na triku; trup je mezi y0 a y1.
function drawPrint(c, x, y0, y1, p, body) {
  const inside = (color, f) => shape(c, [x - 18, y0, x + 18, y1], (px, py) => body(px, py) && f(px, py), color, null);
  const light = p.top === P.white ? P.blue : P.white;
  if (p.print === 'stripes') inside(light, (px, py) => Math.floor(py - y0) % 8 > 4);
  if (p.print === 'check') inside('#4c8a46', (px, py) => Math.floor(px - x + 40) % 9 < 3 || Math.floor(py - y0) % 9 < 3);
  if (p.print === 'band') { inside('#e8f06a', (px, py) => Math.abs(py - y0 - 20) < 3); inside(P.white, (px, py) => Math.abs(py - y0 - 20) < 1); }
  if (p.print === 'dots') for (const [dx, dy] of [[-7, 8], [5, 11], [-3, 17], [8, 21], [-9, 25]]) rect(c, x + dx, y0 + dy, 3, 3, P.white);
  if (p.print === 'flowers') for (const [dx, dy] of [[-7, 9], [6, 12], [-2, 20], [-9, 27], [8, 26]]) {
    rect(c, x + dx - 1, y0 + dy, 5, 3, P.white); rect(c, x + dx, y0 + dy - 1, 3, 5, P.white); rect(c, x + dx + 1, y0 + dy + 1, 1, 1, P.red);
  }
  if (p.print === 'buttons') { rect(c, x, y0 + 3, 1, y1 - y0 - 4, P.ink); for (let y = y0 + 9; y < y1 - 3; y += 7) rect(c, x + 3, y, 2, 2, P.ink); }
  if (p.print === 'tie' || p.print === 'coat') shape(c, [x - 8, y0 + 1, x + 8, y0 + 18], inPoly([[x - 7, y0 + 2], [x + 7, y0 + 2], [x, y0 + 17]]), p.print === 'tie' ? '#ffffff' : P.blue);
  if (p.print === 'tie') shape(c, [x - 3, y0 + 3, x + 3, y0 + 24], inPoly([[x - 1.5, y0 + 4], [x + 1.5, y0 + 4], [x + 3, y0 + 19], [x, y0 + 23], [x - 3, y0 + 19]]), P.red);
  if (p.print === 'coat') box(c, x + 5, y0 + 18, 6, 6, P.red);
  if (p.print === 'star') shape(c, [x - 7, y0 + 9, x + 7, y0 + 23], inPoly([[0, -7], [2, -2], [7, -2], [3, 1], [5, 6], [0, 3], [-5, 6], [-3, 1], [-7, -2], [-2, -2]].map(([a, b]) => [x + a, y0 + 16 + b])), P.yellow, null);
  if (p.print === 'heart') { for (const s of [-1, 1]) ellipse(c, x + s * 2.5, y0 + 13, 3, 3, P.red, null); shape(c, [x - 6, y0 + 13, x + 6, y0 + 21], inPoly([[x - 5.5, y0 + 14], [x + 5.5, y0 + 14], [x, y0 + 20]]), P.red, null); }
  if (p.print === 'number') { box(c, x - 7, y0 + 9, 15, 12, '#ffffff'); rect(c, x - 3, y0 + 12, 2, 6, P.ink); rect(c, x + 1, y0 + 12, 4, 6, P.ink); rect(c, x + 2, y0 + 14, 2, 2, P.white); }
}

// Bod (x, y) je střed mezi botami. Při chůzi se nohy střídají.
export function drawPerson(c, x, y, who, { mood = 'ok', step = 0 } = {}) {
  const p = PERSON[who], skin = skinOf(who);
  y -= Math.abs(Math.round(step * 2));
  const top = y - (p.child ? 92 : 106);
  const chin = top + 40, waist = y - (p.child ? 22 : 32);
  hairBehind(c, x, top, chin, p);
  for (const s of [-1, 1]) {
    const up = Math.max(0, Math.round(step * s * 5));
    box(c, x + s * 7 - 4, waist - 2, 9, y - waist - 2 - up, p.legs);
    ellipse(c, x + s * 7 + 1, y - 2 - up, 6, 3.5, p.legs === P.ink ? P.white : P.ink);
    shape(c, [x - 26, chin, x + 26, waist + 10], inLine([[x + s * 11, chin + 9], [x + s * 20, chin + 23]], 4), p.top);
    ellipse(c, x + s * 21, chin + 27, 3.5, 3.5, skin);
  }
  if (p.skirt) shape(c, [x - 24, waist - 8, x + 24, waist + 14], inPoly([[x - 14, waist - 6], [x + 14, waist - 6], [x + 21, waist + 11], [x - 21, waist + 11]]), p.skirt);
  const body = inPoly([[x - 12, chin + 2], [x + 12, chin + 2], [x + 16, waist + 3], [x - 16, waist + 3]]);
  shape(c, [x - 18, chin, x + 18, waist + 4], body, p.top);
  drawPrint(c, x, chin + 2, waist + 3, p, body);

  // hlava
  ellipse(c, x, top + 25, 19, 17, skin);
  hairFront(c, x, top, p);
  for (const ex of [x - 10, x + 7]) {
    rect(c, ex, top + 22, 4, 6, P.ink);
    rect(c, ex + 1, top + 23, 1, 2, P.white);
    if (p.glasses) for (const [gx, gy, gw, gh] of [[-3, 19, 10, 1], [-3, 30, 10, 1], [-3, 19, 1, 12], [6, 19, 1, 12]]) rect(c, ex + gx, top + gy, gw, gh, p.glasses);
    if (p.shades) { rect(c, ex - 4, top + 20, 12, 9, P.ink); rect(c, ex - 2, top + 22, 3, 2, P.blue); }
  }
  if (p.glasses || p.shades) rect(c, x - 3, top + 23, 7, 1, p.glasses || P.ink);
  for (const px of [x - 16, x + 12]) rect(c, px, top + 31, 5, 2, p.skin === BROWN || p.skin === DARK ? '#c9604f' : '#f7a1a8');
  if (p.freckles) for (const [dx, dy] of [[-13, 29], [-10, 30], [10, 30], [13, 29]]) rect(c, x + dx, top + dy, 1, 1, '#c96a2a');
  if (p.beard) shape(c, [x - 16, top + 31, x + 16, top + 45], (px, py) => inEllipse(x, top + 31, 14, 12)(px, py) && py > top + 32, p.hair);
  if (p.moustache) for (const s of [-1, 1]) ellipse(c, x + s * 4.5, top + 32.5, 5, 2, p.hair);
  if (p.hat) HATS[p.hat](c, x, top, p.hatColor);
  // pusa: úsměv, nebo se zákazník diví
  const lip = p.beard && p.hair !== '#d8d5e4' ? P.white : P.ink;
  if (mood === 'sad') box(c, x - 2, top + 34, 5, 5, lip);
  else { rect(c, x - 2, top + 37, 5, 1, lip); rect(c, x - 3, top + 36, 1, 1, lip); rect(c, x + 3, top + 36, 1, 1, lip); }
}
