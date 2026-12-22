// Hry, které se skrývají pod tlačítkem Hrát: bludiště, chytání písmen a pexeso.
// Čeština 2. třídy je přímo jejich součástí.

import * as Pet from './pet.js';
import * as limit from './limit.js';
import * as sound from './sound.js';
import { icon } from './px.js';
import { portrait } from './animals.js';
import { data, game, save, w } from './state.js';
import { el, noLoupe } from './ui.js';
import { screen, later, petPicture, finish, remember } from './overlay.js';
import { addEarned, tally } from './rewards.js';
import { emit } from './progress.js';
import { mazeQuestions, catchRound, kindOf, kindPlural, LISTS, shuffle } from './quiz.js';
import { pairs } from './words.js';
import { makeMaze, open, follow, solution } from './maze.js';

// Konec hry: zvířátko má radost, ale také se unaví, ušpiní a vyhládne mu.
function won({ clean, event, title, text, again }) {
  Pet.add(game.pet, 'fun', 35);
  if (!limit.isOn()) Pet.add(game.pet, 'energy', -6); // s limity se únava počítá podle času
  Pet.add(game.pet, 'clean', -6);
  Pet.add(game.pet, 'food', -4);
  const point = clean && addEarned();
  tally('games');
  emit('played');
  emit(event);
  save();
  finish(title, `${text}${point ? ' Za to je 10 Kč.' : ''}`, { again: { label: 'Hrát znovu', run: again } });
}

export function chooseGame() {
  const body = screen('Na co si zahrajeme?', { cls: 'pick' });
  for (const [name, about, pic, run] of [
    ['Bludiště', `Najdi cestu. Dveře otevře správná odpověď.`, w().toyIcon, maze],
    ['Chytání písmen', 'Chytej do košíku správné souhlásky.', 'basket', catching],
    ['Pexeso', 'Hledej dvojice slov: opaky, nebo stejný význam.', 'letter', choosePairs],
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
        sound.wrong();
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
      sound.ok();
      if (!wrong) { tally(q.subject); emit(q.subject); }
      save();
      onRight(!wrong);
    });
    row.append(b);
  }
}

// ---------- Bludiště ----------
export function maze() {
  const COLS = 9, ROWS = 7;
  const m = makeMaze(COLS, ROWS, 3);
  const questions = mazeQuestions(data.quiz.seen);
  remember(questions.map((q) => q.id));
  const body = screen('Bludiště', { cls: 'two maze', leave: () => { running = false; observer.disconnect(); } });
  const left = el('div', 'half board'), side = el('div', 'half');
  const cv = document.createElement('canvas');
  cv.dataset.way = solution(m).join(' '); // pro zkoušky
  left.append(cv);
  body.append(left, side);
  const c = cv.getContext('2d');
  const { species, gender, color, wear } = game.pet;
  const picture = portrait(species, gender, color, 'happy', wear);
  const toy = new Image();
  toy.onload = () => draw();
  toy.src = icon(w().toyIcon).match(/src="([^"]+)"/)[1];
  let at = 0, size = 60, mistakes = 0, asking = false, over = false, held = false;
  // "at" je políčko, kam zvířátko míří. "pos" je místo, kde je právě vidět, a "steps" cesta k cíli.
  let pos = { x: 0, y: 0 }, steps = [], finger = null, waiting = null, running = true, last = 0, moving = false;
  const visited = new Set([0]);

  const guide = () => side.replaceChildren(petPicture(), el('p', 'math-say', `Táhni prstem a ${w().acc} dovedeš ${w().species === 'dog' ? 'k míčku' : 'ke klubíčku'}.`));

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
    // prošlá políčka
    c.fillStyle = 'rgba(141, 107, 184, .45)';
    for (const k of visited) c.fillRect((k % COLS + 0.5) * size - 5, (Math.floor(k / COLS) + 0.5) * size - 5, 10, 10);
    const cx = (pos.x + 0.5) * size, cy = (pos.y + 0.5) * size;
    if (held) { // kroužek pod zvířátkem ukazuje, že prst drží
      c.fillStyle = 'rgba(255, 208, 74, .75)';
      c.beginPath(); c.arc(cx, cy, size * 0.48, 0, Math.PI * 2); c.fill();
    }
    const goal = COLS * ROWS - 1;
    const t = size * 0.6;
    if (toy.complete) c.drawImage(toy, (goal % COLS + 0.5) * size - t / 2, (ROWS - 0.5) * size - t / 2, t, t);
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
        visited.add(steps.shift());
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
      later(700, () => won({
        clean: mistakes === 0, event: 'maze', title: 'Bludiště', again: maze,
        text: `${w().name} ${w().g('našla', 'našel')} ${w().toy}!`,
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

// ---------- Chytání písmen ----------
// Zvířátko má na hlavě košík a chytá do něj bublinky se souhláskami jednoho druhu.
export function catching() {
  const GOAL = 6;
  const SIZE = 88;          // průměr bublinky
  const round = catchRound();
  let running = true;
  const body = screen('Chytání písmen', { cls: 'catch', leave: () => { running = false; } });

  const say = el('p', 'math-say', `Chytej ${kindPlural[round.kind]} souhlásky:`);
  // Tahák s písmeny je vidět po celou hru.
  const task = el('div', 'catch-task');
  task.append(say, el('div', 'catch-legend', round.good.map((l) => `<b>${l}</b>`).join('')));
  const basket = el('div', 'catch-slots');
  const slots = Array.from({ length: GOAL }, () => el('i'));
  basket.append(...slots);
  const top = el('div', 'catch-top');
  top.append(task, basket);

  const field = el('div', 'field');
  const catcher = el('div', 'catcher');
  const who = el('div', 'catcher-pet');
  catcher.append(who, el('div', 'catcher-basket', icon('basket')));
  const note = el('div', 'catch-note');
  note.hidden = true;
  field.append(catcher, note);
  body.append(top, field);

  const { species, gender, color, wear } = game.pet;
  const show = (face) => who.replaceChildren(portrait(species, gender, color, face, wear));
  show('ok');

  let got = 0, mistakes = 0, x = 0.5, target = 0.5, freeze = 0, last = 0, sinceGood = 0, lastX = 0.5, previous = '';
  let tiles = [];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  // Klidné tempo, s plnějším košíkem o trochu rychlejší.
  const fallTime = () => 4.6 - got * 0.12;

  function tell(text, ms) {
    note.textContent = text;
    note.hidden = false;
    const shown = text + got + mistakes;
    note.dataset.shown = shown;
    later(ms, () => { if (note.dataset.shown === shown) note.hidden = true; });
  }

  function spawn() {
    const good = sinceGood >= 1 || Math.random() < 0.75;
    sinceGood = good ? 0 : sinceGood + 1;
    let letter;
    do letter = pick(good ? round.good : round.bad); while (letter === previous);
    previous = letter;
    // Další bublinka se objeví jinde, ale ne tak daleko, aby se nedala stihnout.
    let at;
    do at = 0.1 + Math.random() * 0.8; while (Math.abs(at - lastX) < 0.3 || Math.abs(at - lastX) > 0.55);
    lastX = at;
    const e = el('div', 'tile c' + Math.floor(Math.random() * 4), letter);
    field.append(e);
    tiles.push({ e, letter, good, x: at, y: -SIZE });
  }

  function caught(tile) {
    tile.gone = true;
    if (tile.good) {
      slots[got].textContent = tile.letter;
      slots[got].className = 'full';
      got++;
      sound.ok();
      show('happy');
      note.hidden = true;
    } else {
      mistakes++;
      sound.wrong();
      show('sad');
      // Bublinky se na chvíli zastaví, ať je čas si vysvětlení přečíst.
      freeze = 2.2;
      tell(`${tile.letter} je ${kindOf(tile.letter)} souhláska. Chytáme ${kindPlural[round.kind]}.`, 2200);
    }
    const shown = got + mistakes;
    later(900, () => { if (shown === got + mistakes) show('ok'); });
  }

  function frame(t) {
    if (!running) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0);
    last = t;
    const W = field.clientWidth, H = field.clientHeight;
    x += (target - x) * Math.min(1, dt * 18);
    catcher.style.transform = `translateX(${x * W - catcher.offsetWidth / 2}px)`;
    if (freeze > 0) freeze -= dt;
    else {
      // Nová bublinka až když je ta předchozí kus pod horním okrajem, takže nepadají bok po boku.
      if (!tiles.length || tiles[tiles.length - 1].y > H * 0.3) spawn();
      const rim = H - catcher.offsetHeight + 56; // horní okraj košíku
      for (const tile of tiles) {
        const before = tile.y;
        tile.y += (dt / fallTime()) * H;
        const px = tile.x * W;
        tile.e.style.transform = `translate(${px - SIZE / 2}px, ${tile.y - SIZE / 2}px)`;
        if (before < rim + 26 && tile.y >= rim - 20 && Math.abs(px - x * W) < 64) caught(tile);
        else if (tile.y > H + SIZE) tile.gone = true;
        if (freeze > 0 || got >= GOAL) break;
      }
      tiles = tiles.filter((tile) => { if (tile.gone) tile.e.remove(); return !tile.gone; });
    }
    if (got >= GOAL) {
      running = false;
      const list = [...new Set(slots.map((s) => s.textContent))].join(', ');
      return later(600, () => won({
        clean: mistakes <= 1, event: 'catch', title: 'Chytání písmen', again: catching,
        text: `${mistakes ? 'Košík je plný.' : 'Košík je plný a bez jediné chyby!'} ${kindPlural[round.kind][0].toUpperCase() + kindPlural[round.kind].slice(1)} souhlásky v košíku: ${list}.`,
      }));
    }
    requestAnimationFrame(frame);
  }

  const move = (e) => {
    const r = field.getBoundingClientRect();
    target = Math.max(0.08, Math.min(0.92, (e.clientX - r.left) / r.width));
  };
  field.addEventListener('pointerdown', (e) => { field.setPointerCapture(e.pointerId); move(e); });
  field.addEventListener('pointermove', move);
  noLoupe(field);

  // Nejdřív zadání: co chytat a která písmena to jsou. Hra začne až tlačítkem.
  const start = el('div', 'catch-start');
  const go = el('button', 'math-btn primary', 'Začít');
  start.append(
    el('p', 'math-say', `Do košíku patří jen ${kindPlural[round.kind]} souhlásky:`),
    el('div', 'catch-letters', round.good.map((l) => `<b>${l}</b>`).join('')),
    el('p', 'math-say', 'Posouvej prstem a chytej. Ostatní nech spadnout. Písmena uvidíš i nahoře.'),
    go,
  );
  field.append(start);
  go.addEventListener('pointerdown', (e) => e.stopPropagation());
  go.addEventListener('click', () => {
    sound.click();
    start.remove();
    requestAnimationFrame(frame);
  });
  // postaví zvířátko doprostřed ještě před začátkem
  requestAnimationFrame(() => { catcher.style.transform = `translateX(${field.clientWidth / 2 - catcher.offsetWidth / 2}px)`; });
}

// ---------- Pexeso se slovy ----------
const PAIR_KINDS = {
  opposites: { name: 'Opaky', sub: 'antonyma', example: 'den a noc', ask: 'Najdi dvojice slov, která znamenají opak.', tell: 'jsou opačná slova' },
  same: { name: 'Stejný význam', sub: 'synonyma', example: 'kluk a chlapec', ask: 'Najdi dvojice slov, která znamenají skoro totéž.', tell: 'znamenají skoro totéž' },
};

export function choosePairs() {
  const body = screen('Jaké pexeso?', { cls: 'pick' });
  for (const [kind, k] of Object.entries(PAIR_KINDS)) {
    const b = el('button', 'game-card', `${icon('letter')}<b>${k.name}</b><span>${k.sub}<br>třeba ${k.example}</span>`);
    b.addEventListener('click', () => { sound.click(); memory(kind); });
    body.append(b);
  }
}

export function memory(kind) {
  const N = 6;
  const { ask, tell } = PAIR_KINDS[kind];
  const round = pairs(kind, N, data.quiz.pairs);
  data.quiz.pairs = [...(data.quiz.pairs || []), ...round.map((p) => p.id)].slice(-160);
  save();
  const body = screen('Pexeso', { cls: 'memory' });
  const say = el('p', 'math-say', ask);
  const grid = el('div', 'cards');
  body.append(say, grid);
  const cards = shuffle(round.flatMap((p, k) => p.words.map((word) => ({ word, k }))));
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
        sound.ok();
        say.textContent = `${other.word} a ${card.word} ${tell}.`;
        if (found === N) {
          later(1500, () => won({ clean: true, event: 'pairs', title: 'Pexeso', again: () => memory(kind), text: `Všechny dvojice jsou nalezené. Počet tahů: ${turns}.` }));
        }
        return;
      }
      busy = true;
      later(1300, () => { other.flip(false); flip(false); busy = false; });
    });
    grid.append(b);
  }
}
