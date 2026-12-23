// Hra Bludiště: kreslení a tažení prstem. Chodby a hledání cesty jsou v maze.js.

import * as sound from './sound.js';
import { icon } from './px.js';
import { portrait } from './animals.js';
import { data, game, w } from './state.js';
import { el, noLoupe } from './ui.js';
import { screen, later, laterEnd, petPicture, remember } from './overlay.js';
import { mazeQuestions } from './quiz.js';
import { mazeFor, open, follow, wholeWay } from './maze.js';
import { question } from './question.js';
import { won } from './game-end.js';
import { gameLevel } from './goals.js';

const COIN = 5; // koruny za minci nalezenou v bludišti

export function maze() {
  const COLS = 9, ROWS = 7;
  const m = mazeFor(data.mazes, COLS, ROWS, gameLevel(data, 'maze'));
  const questions = mazeQuestions(data.quiz.seen, m.gates.filter((g) => !g.lock).length); // východ odemyká klíč, ne otázka
  remember(questions.map((q) => q.id));
  const body = screen('Bludiště', { cls: 'two maze', leave: () => { running = false; observer.disconnect(); } });
  const left = el('div', 'half board'), side = el('div', 'half');
  const cv = document.createElement('canvas');
  // pro zkoušky: cesta přes všechny odměny a klíč až do cíle
  cv.dataset.way = wholeWay(m, [...m.treats.map((t) => t.at), ...(m.key === null ? [] : [m.key])]).join(' ');
  left.append(cv);
  body.append(left, side);
  const c = cv.getContext('2d');
  const { species, gender, color, wear } = game.pet;
  const picture = portrait(species, gender, color, 'happy', wear);
  const image = (name) => {
    const i = new Image();
    i.onload = () => draw();
    i.src = icon(name).match(/src="([^"]+)"/)[1];
    return i;
  };
  const toy = image(w().toyIcon), things = { key: image('key'), coin: image('coin'), treat: image('treat') };
  let hasKey = false;
  let at = 0, size = 60, mistakes = 0, asking = false, over = false, held = false;
  // "at" je políčko, kam zvířátko míří. "pos" je místo, kde je právě vidět, a "steps" cesta k cíli.
  let pos = { x: 0, y: 0 }, steps = [], finger = null, waiting = null, running = true, last = 0, moving = false;
  const visited = new Set([0]);

  const toToy = w().species === 'dog' ? 'k míčku' : 'ke klubíčku';
  const advice = () => {
    if (m.key === null) return `Táhni prstem a ${w().acc} dovedeš ${toToy}.`;
    return hasKey ? `Máš klíč! Teď hurá ${toToy}.` : 'Východ je zamčený. Najdi klíč, je schovaný v některé odbočce.';
  };
  const guide = (text = advice()) => {
    if (side.querySelector('.math-pet + .math-say')?.textContent === text) return; // už to tam je
    side.replaceChildren(petPicture(), el('p', 'math-say', `${hasKey ? icon('key', 'px maze-key') : ''}${text}`));
  };

  // Co leží na políčku, to zvířátko sebere.
  function collect(k) {
    if (k === m.key && !hasKey) { hasKey = true; sound.star(); guide(); }
    const found = m.treats.find((t) => t.at === k && !t.taken);
    if (!found) return;
    found.taken = true;
    sound.ok();
    guide(found.what === 'coin' ? 'Našli jste minci!' : 'Našli jste pamlsek!');
  }

  // Nalezené věci: mince jde do peněženky, pamlsek do zásob. Uloží je won().
  function pocket() {
    data.mazes++;
    const has = (what) => m.treats.some((t) => t.taken && t.what === what);
    if (has('coin')) data.money += COIN;
    if (has('treat')) data.stock.treat++;
    const names = [has('coin') && `${COIN} Kč`, has('treat') && 'pamlsek'].filter(Boolean);
    return names.length ? `Cestou jste našli ${names.join(' a ')}. ` : '';
  }

  function draw() {
    if (!running) return;
    const dpr = window.devicePixelRatio || 1;
    // Nastavení velikosti vyrobí celé plátno znovu, proto jen když se opravdu změnila (kreslí se 60krát za vteřinu).
    const wide = Math.round((COLS * size + 8) * dpr), high = Math.round((ROWS * size + 8) * dpr);
    if (cv.width !== wide || cv.height !== high) {
      cv.width = wide;
      cv.height = high;
      cv.style.width = COLS * size + 8 + 'px';
      cv.style.height = ROWS * size + 8 + 'px';
    }
    c.setTransform(dpr, 0, 0, dpr, 4 * dpr, 4 * dpr);
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#e9d3ae';
    c.fillRect(-4, -4, cv.width, cv.height);
    const wall = (x, y, wide, tall) => { c.fillStyle = '#2b2137'; c.fillRect(x - 4, y - 4, wide + 8, tall + 8); };
    for (let k = 0; k < COLS * ROWS; k++) {
      const x = k % COLS, y = Math.floor(k / COLS);
      if ((x + y) % 2) { c.fillStyle = '#e2c99f'; c.fillRect(x * size, y * size, size, size); }
    }
    for (let k = 0; k < COLS * ROWS; k++) {
      const x = k % COLS, y = Math.floor(k / COLS);
      if (x === COLS - 1 || !open(m, k, k + 1)) wall((x + 1) * size, y * size, 0, size);
      if (y === ROWS - 1 || !open(m, k, k + COLS)) wall(x * size, (y + 1) * size, size, 0);
      if (x === 0) wall(0, y * size, 0, size);
      if (y === 0) wall(x * size, 0, size, 0);
    }
    const door = (x, y, wide, tall, color) => {
      c.fillStyle = '#2b2137'; c.fillRect(x, y, wide, tall);
      c.fillStyle = color; c.fillRect(x + 3, y + 3, wide - 6, tall - 6);
      c.fillStyle = '#ffd04a'; c.fillRect(x + wide / 2 - 5, y + tall / 2 - 5, 10, 10);
    };
    const padlock = (x, y) => {
      const u = size / 34;
      const part = (color, dx, dy, wide, tall) => { c.fillStyle = color; c.fillRect(x + dx * u, y + dy * u, wide * u, tall * u); };
      part('#2b2137', -5, -8, 10, 8); part('#b9b6c9', -4, -7, 8, 7); part('#2b2137', -2, -5, 4, 5);
      part('#2b2137', -7, -2, 14, 11); part('#ffd04a', -6, -1, 12, 9);
      part('#2b2137', -1, 1, 2, 5);
    };
    m.gates.forEach((g) => { // dveře
      if (g.open) return;
      const a = Math.min(g.a, g.b), x = a % COLS, y = Math.floor(a / COLS);
      const color = g.lock ? '#d8434e' : '#8d6bb8';
      const upright = Math.abs(g.a - g.b) === 1;
      if (upright) door((x + 1) * size - 9, y * size + 4, 18, size - 8, color);
      else door(x * size + 4, (y + 1) * size - 9, size - 8, 18, color);
      if (g.lock) padlock((x + (upright ? 1 : 0.5)) * size, (y + (upright ? 0.5 : 1)) * size);
    });
    // prošlá políčka
    c.fillStyle = 'rgba(141, 107, 184, .45)';
    for (const k of visited) c.fillRect((k % COLS + 0.5) * size - 5, (Math.floor(k / COLS) + 0.5) * size - 5, 10, 10);
    const thing = (name, k, part) => {
      const t = Math.round(size * part);
      if (things[name].complete) c.drawImage(things[name], (k % COLS + 0.5) * size - t / 2, (Math.floor(k / COLS) + 0.5) * size - t / 2, t, t);
    };
    if (m.key !== null && !hasKey) thing('key', m.key, 0.7);
    for (const t of m.treats) if (!t.taken) thing(t.what, t.at, 0.52);
    const cx = (pos.x + 0.5) * size, cy = (pos.y + 0.5) * size;
    if (held) { // kroužek pod zvířátkem ukazuje, že prst drží
      c.fillStyle = 'rgba(255, 208, 74, .75)';
      c.beginPath(); c.arc(cx, cy, size * 0.48, 0, Math.PI * 2); c.fill();
    }
    const goal = COLS * ROWS - 1;
    const t = size * 0.6;
    // hračka je kousek dál od zámku, ať se nepřekrývají
    const exit = m.gates.find((g) => g.lock);
    const aside = !exit || exit.open ? { x: 0, y: 0 } : exit.b - exit.a === 1 ? { x: 0.12, y: 0 } : { x: 0, y: 0.12 };
    if (toy.complete) c.drawImage(toy, (goal % COLS + 0.5 + aside.x) * size - t / 2, (ROWS - 0.5 + aside.y) * size - t / 2, t, t);
    const ph = size * 0.92, pw = ph * 84 / 104;
    c.imageSmoothingEnabled = true;
    c.drawImage(picture, cx - pw / 2, cy - ph / 2, pw, ph);
  }

  const observer = new ResizeObserver(() => {
    const r = left.getBoundingClientRect();
    const next = Math.max(30, Math.floor(Math.min((r.width - 10) / COLS, (r.height - 10) / ROWS)));
    if (next === size && cv.width > 300) return;
    size = next;
    draw();
  });
  observer.observe(left);

  function ask(gate) {
    if (gate.lock) {
      if (!hasKey) { guide('Je zamčeno. Nejdřív najdi klíč.'); return; }
      gate.open = true;
      sound.ok();
      draw();
      if (held) go(); // prst drží dál, tak se jde rovnou dovnitř
      return;
    }
    asking = true;
    held = false;
    draw();
    question(side, questions[m.gates.indexOf(gate)], {
      onWrong() { mistakes++; },
      onRight() { later(1200, () => { gate.open = true; asking = false; guide(); draw(); }); },
    });
  }

  // Vydá se za prstem. Další kus cesty si vybere, až když dochází ten předchozí.
  function go() {
    if (asking || over || !finger || steps.length > 1) return;
    const r = cv.getBoundingClientRect();
    const fx = Math.max(0, Math.min(COLS - 0.01, (finger.x - r.left - 4) / size));
    const fy = Math.max(0, Math.min(ROWS - 0.01, (finger.y - r.top - 4) / size));
    const { path, gate } = follow(m, at, fx, fy);
    if (path.length) {
      at = path[path.length - 1];
      steps.push(...path);
      start();
    }
    if (gate) waiting = gate;
    if (!steps.length && waiting) { const g = waiting; waiting = null; ask(g); }
  }

  function start() {
    if (moving) return;
    moving = true;
    last = 0;
    requestAnimationFrame(frame);
  }

  function frame(t) {
    if (!running) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
    last = t;
    let left = dt * 9; // políček za vteřinu
    while (left > 0 && steps.length) {
      const k = steps[0], x = k % COLS, y = Math.floor(k / COLS);
      const d = Math.abs(x - pos.x) + Math.abs(y - pos.y);
      if (d <= left) {
        pos = { x, y };
        left -= d;
        visited.add(k);
        steps.shift();
        collect(k);
      } else {
        pos = { x: pos.x + Math.sign(x - pos.x) * left, y: pos.y + Math.sign(y - pos.y) * left };
        left = 0;
      }
    }
    draw();
    if (held) go();
    if (steps.length) return requestAnimationFrame(frame);
    moving = false;
    if (waiting) { const g = waiting; waiting = null; ask(g); }
    else if (at === COLS * ROWS - 1 && !over) {
      over = true;
      sound.star();
      laterEnd(700, () => won({ // odměny z odboček se připíšou až v cíli
        clean: mistakes === 0, win: mistakes <= (m.gates.length > 3 ? 2 : 1), event: 'maze', title: 'Bludiště', again: maze,
        text: `${pocket()}${w().name} ${w().g('našla', 'našel')} ${w().toy}!`,
      }));
    }
  }

  noLoupe(cv);
  const point = (e) => { finger = { x: e.clientX, y: e.clientY }; };
  cv.addEventListener('pointerdown', (e) => { held = true; cv.setPointerCapture(e.pointerId); point(e); draw(); go(); });
  cv.addEventListener('pointermove', (e) => { if (held) { point(e); go(); } });
  for (const type of ['pointerup', 'pointercancel']) cv.addEventListener(type, () => { held = false; draw(); });
  guide();
}
