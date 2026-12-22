// Hry, které se skrývají pod tlačítkem Hrát: bludiště, chytání písmen a pexeso.
// Čeština 2. třídy je přímo jejich součástí.

import * as Pet from './pet.js';
import * as limit from './limit.js';
import * as sound from './sound.js';
import { icon } from './px.js';
import { portrait } from './animals.js';
import { data, game, save, w } from './state.js';
import { el } from './ui.js';
import { screen, later, petPicture, finish, remember } from './overlay.js';
import { addPractice, tally } from './rewards.js';
import { emit } from './progress.js';
import { mazeQuestions, catchRound, kindOf, kindPlural, LISTS, pairs, shuffle } from './quiz.js';
import { makeMaze, open, wayTo } from './maze.js';

// Konec hry: zvířátko má radost, ale také se unaví, ušpiní a vyhládne mu.
function won({ clean, event, title, text, again }) {
  Pet.add(game.pet, 'fun', 35);
  if (!limit.isOn()) Pet.add(game.pet, 'energy', -6); // s limity se únava počítá podle času
  Pet.add(game.pet, 'clean', -6);
  Pet.add(game.pet, 'food', -4);
  const point = clean && addPractice();
  tally('games');
  emit('played');
  emit(event);
  save();
  finish(title, `${text}${point ? ' Máš dílek do hvězdičky.' : ''}`, { again: { label: 'Hrát znovu', run: again } });
}

export function chooseGame() {
  const body = screen('Na co si zahrajeme?', { cls: 'pick' });
  for (const [name, about, pic, run] of [
    ['Bludiště', `Najdi cestu. Dveře otevře správná odpověď.`, w().toyIcon, maze],
    ['Chytání písmen', 'Chytej jen ty souhlásky, které zrovna patří do koše.', 'basket', catching],
    ['Pexeso', 'Najdi dvojice slov, která znamenají opak.', 'letter', memory],
  ]) {
    const b = el('button', 'game-card', `${icon(pic)}<b>${name}</b><span>${about}</span>`);
    b.addEventListener('click', () => { sound.click(); run(); });
    body.append(b);
  }
}

// Otázka s tlačítky. done(firstTry) po správné odpovědi.
export function question(box, q, { onWrong, onRight }) {
  const help = el('div', 'math-help');
  const row = el('div', 'math-answers words');
  box.replaceChildren(el('p', 'math-say', q.say));
  if (q.big) box.append(el('div', 'math-big', q.big));
  box.append(row, help);
  let wrong = false;
  let locked = false;
  for (const text of q.options) {
    const b = el('button', 'math-answer', text);
    b.addEventListener('click', () => {
      if (locked) return;
      if (text !== q.right) {
        b.disabled = true;
        sound.boing();
        if (!wrong) emit(`miss-${q.subject}`);
        wrong = true;
        help.innerHTML = `<p>${q.hint}</p>`;
        onWrong?.();
        return;
      }
      locked = true;
      b.classList.add('right');
      if (q.full) box.querySelector('.math-big').textContent = q.full;
      help.innerHTML = `<p>Správně!</p>`;
      sound.star();
      if (!wrong) { tally(q.subject); emit(q.subject); }
      save();
      onRight(!wrong);
    });
    row.append(b);
  }
}

// ---------- Bludiště ----------
export function maze() {
  const COLS = 8, ROWS = 6;
  const m = makeMaze(COLS, ROWS, 3);
  const questions = mazeQuestions(data.quiz.seen);
  remember(questions.map((q) => q.id));
  const body = screen('Bludiště', { cls: 'two maze', leave: () => observer.disconnect() });
  const left = el('div', 'half board'), side = el('div', 'half');
  const cv = document.createElement('canvas');
  left.append(cv);
  body.append(left, side);
  const c = cv.getContext('2d');
  const { species, gender, color, wear } = game.pet;
  const picture = portrait(species, gender, color, 'happy', wear);
  const toy = new Image();
  toy.onload = () => draw();
  toy.src = icon(w().toyIcon).match(/src="([^"]+)"/)[1];
  let at = 0, size = 60, mistakes = 0, asking = false, over = false, held = false;

  const guide = () => side.replaceChildren(petPicture(), el('p', 'math-say', `Doveď ${w().acc} prstem ${w().species === 'dog' ? 'k míčku' : 'ke klubíčku'}.`));

  function draw() {
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.round((COLS * size + 8) * dpr);
    cv.height = Math.round((ROWS * size + 8) * dpr);
    cv.style.width = COLS * size + 8 + 'px';
    cv.style.height = ROWS * size + 8 + 'px';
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
    const door = (x, y, wide, tall) => {
      c.fillStyle = '#2b2137'; c.fillRect(x, y, wide, tall);
      c.fillStyle = '#8d6bb8'; c.fillRect(x + 3, y + 3, wide - 6, tall - 6);
      c.fillStyle = '#ffd04a'; c.fillRect(x + wide / 2 - 5, y + tall / 2 - 5, 10, 10);
    };
    m.gates.forEach((g) => { // dveře
      if (g.open) return;
      const a = Math.min(g.a, g.b), x = a % COLS, y = Math.floor(a / COLS);
      if (Math.abs(g.a - g.b) === 1) { door((x + 1) * size - 9, y * size + 4, 18, size - 8); }
      else { door(x * size + 4, (y + 1) * size - 9, size - 8, 18); }
    });
    const goal = COLS * ROWS - 1;
    const t = size * 0.6;
    if (toy.complete) c.drawImage(toy, (goal % COLS + 0.5) * size - t / 2, (ROWS - 0.5) * size - t / 2, t, t);
    const ph = size * 0.92, pw = ph * 84 / 104;
    c.imageSmoothingEnabled = true;
    c.drawImage(picture, (at % COLS + 0.5) * size - pw / 2, (Math.floor(at / COLS) + 0.5) * size - ph / 2, pw, ph);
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
    asking = true;
    held = false;
    question(side, questions[m.gates.indexOf(gate)], {
      onWrong() { mistakes++; },
      onRight() { later(1200, () => { gate.open = true; asking = false; guide(); draw(); }); },
    });
  }

  // Jde rovnou chodbou k místu, kde je prst. Za roh ani přes zavřené dveře nedojde.
  function go(e) {
    if (asking || over) return;
    const r = cv.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left - 4) / size), y = Math.floor((e.clientY - r.top - 4) / size);
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
    const { path, gate } = wayTo(m, at, y * COLS + x);
    if (path.length) { at = path[path.length - 1]; draw(); }
    if (gate) return ask(gate);
    if (at === COLS * ROWS - 1) {
      over = true;
      sound.star();
      later(700, () => won({
        clean: mistakes === 0, event: 'maze', title: 'Bludiště', again: maze,
        text: `${w().name} ${w().g('našla', 'našel')} ${w().toy}!`,
      }));
    }
  }
  cv.addEventListener('pointerdown', (e) => { held = true; cv.setPointerCapture(e.pointerId); go(e); });
  cv.addEventListener('pointermove', (e) => { if (held) go(e); });
  for (const type of ['pointerup', 'pointercancel']) cv.addEventListener(type, () => { held = false; });
  guide();
}

// ---------- Chytání písmen ----------
export function catching() {
  const GOAL = 10;
  const round = catchRound();
  let running = true;
  const body = screen('Chytání písmen', { cls: 'catch', leave: () => { running = false; } });
  const say = el('p', 'math-say', `Chytej ${kindPlural[round.kind]} souhlásky.`);
  const count = el('div', 'math-total');
  const field = el('div', 'field');
  const catcher = el('div', 'catcher');
  const { species, gender, color, wear } = game.pet;
  const show = (face) => catcher.replaceChildren(portrait(species, gender, color, face, wear));
  const help = el('div', 'math-help');
  field.append(catcher);
  const top = el('div', 'catch-top');
  top.append(say, count);
  body.append(top, field, help);
  show('ok');

  let got = 0, mistakes = 0, x = 0.5, wait = 0.4, last = 0, sinceGood = 0;
  let tiles = [];
  const update = () => { count.textContent = `Chyceno ${got} z ${GOAL}`; };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function spawn() {
    const good = sinceGood >= 2 || Math.random() < 0.5;
    sinceGood = good ? 0 : sinceGood + 1;
    const letter = pick(good ? round.good : round.bad);
    const e = el('div', 'tile', letter);
    field.append(e);
    tiles.push({ e, letter, good, x: 0.08 + Math.random() * 0.84, y: -0.1 });
  }

  function frame(t) {
    if (!running) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0);
    last = t;
    const W = field.clientWidth, H = field.clientHeight;
    const cw = catcher.offsetWidth, ch = catcher.offsetHeight;
    wait -= dt;
    if (wait <= 0) { spawn(); wait = 1.15; }
    for (const tile of tiles) {
      tile.y += dt / 4.6;
      const py = tile.y * H, px = tile.x * W;
      tile.e.style.transform = `translate(${px - 34}px, ${py - 34}px)`;
      if (py > H - ch * 0.85 && py < H - ch * 0.2 && Math.abs(px - x * W) < cw * 0.5 + 14) {
        tile.gone = true;
        if (tile.good) {
          got++;
          sound.bubble();
          show('eat');
          help.textContent = '';
        } else {
          mistakes++;
          sound.boing();
          show('sad');
          help.textContent = `${tile.letter} je ${kindOf(tile.letter)}. ${LISTS}`;
        }
        update();
        const shown = got + mistakes;
        later(700, () => { if (shown === got + mistakes) show('ok'); });
      } else if (py > H + 40) tile.gone = true;
    }
    tiles = tiles.filter((tile) => { if (tile.gone) tile.e.remove(); return !tile.gone; });
    catcher.style.transform = `translateX(${x * W - cw / 2}px)`;
    if (got >= GOAL) {
      running = false;
      return won({
        clean: mistakes <= 1, event: 'catch', title: 'Chytání písmen', again: catching,
        text: mistakes ? `Všech ${GOAL} písmen je v koši.` : `Všech ${GOAL} písmen a žádná chyba!`,
      });
    }
    requestAnimationFrame(frame);
  }
  const move = (e) => {
    const r = field.getBoundingClientRect();
    x = Math.max(0.05, Math.min(0.95, (e.clientX - r.left) / r.width));
  };
  field.addEventListener('pointerdown', (e) => { field.setPointerCapture(e.pointerId); move(e); });
  field.addEventListener('pointermove', move);
  update();
  requestAnimationFrame(frame);
}

// ---------- Pexeso s opačnými slovy ----------
export function memory() {
  const N = 6;
  const body = screen('Pexeso', { cls: 'memory' });
  const say = el('p', 'math-say', 'Najdi dvojice slov, která znamenají opak.');
  const grid = el('div', 'cards');
  body.append(say, grid);
  const cards = shuffle(pairs(N).flatMap((p, k) => p.map((word) => ({ word, k }))));
  let first = null, busy = false, found = 0, turns = 0;
  for (const card of cards) {
    const b = el('button', 'mem', icon('paw'));
    b.setAttribute('aria-label', 'Otočit kartu');
    card.b = b;
    const flip = (up) => { b.classList.toggle('up', up); b.innerHTML = up ? card.word : icon('paw'); };
    card.flip = flip;
    b.addEventListener('click', () => {
      if (busy || b.classList.contains('up')) return;
      sound.click();
      flip(true);
      if (!first) { first = card; return; }
      const other = first;
      first = null;
      turns++;
      if (other.k === card.k) {
        found++;
        for (const x of [other, card]) x.b.classList.add('match');
        sound.star();
        say.textContent = `${other.word} a ${card.word} jsou opačná slova.`;
        if (found === N) {
          later(1500, () => won({ clean: true, event: 'pairs', title: 'Pexeso', again: memory, text: `Všechny dvojice jsou nalezené. Počet tahů: ${turns}.` }));
        }
        return;
      }
      busy = true;
      later(1300, () => { other.flip(false); flip(false); busy = false; });
    });
    grid.append(b);
  }
}
