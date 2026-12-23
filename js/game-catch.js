// Hra Chytání písmen.

import * as sound from './sound.js';
import { icon } from './px.js';
import { portrait } from './animals.js';
import { data, game } from './state.js';
import { el, noLoupe } from './ui.js';
import { screen, later, laterEnd } from './overlay.js';
import { catchRound, kindOf, kindPlural } from './quiz.js';
import { ALLOWED, won } from './game-end.js';
import { gameLevel } from './goals.js';

// Zvířátko má na hlavě košík a chytá do něj bublinky se souhláskami jednoho druhu.
export function catching() {
  const level = gameLevel(data, 'catch');
  const GOAL = [6, 12, 18][level - 1];
  const SIZE = 88;          // průměr bublinky
  let round = catchRound();
  const caughtList = [];     // co už v košíku je
  let running = true;
  const body = screen('Chytání písmen', { cls: 'catch', leave: () => { running = false; } });

  const say = el('p', 'math-say');
  // Tahák s písmeny je vidět po celou hru.
  const task = el('div', 'catch-task');
  const legend = el('div', 'catch-legend');
  const showTask = () => {
    say.textContent = `Chytej ${kindPlural[round.kind]} souhlásky:`;
    legend.innerHTML = round.good.map((l) => `<b>${l}</b>`).join('');
  };
  showTask();
  task.append(say, legend);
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
  const fallTime = () => 4.6 - Math.min(got, 8) * 0.12;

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

  // Nejtěžší kola: v půlce se začne chytat jiný druh.
  function change() {
    const { kind } = round;
    while (round.kind === kind) round = catchRound();
    showTask();
    for (const t of tiles) t.gone = true;
    freeze = 3;
    tell(`Změna! Teď chytej ${kindPlural[round.kind]} souhlásky.`, 3000);
  }

  function caught(tile) {
    tile.gone = true;
    if (tile.good) {
      slots[got].textContent = tile.letter;
      slots[got].className = 'full';
      got++;
      caughtList.push(tile.letter);
      sound.ok();
      show('happy');
      note.hidden = true;
      if (level === 3 && got === GOAL / 2) change();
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
      const list = [...new Set(caughtList)].join(', ');
      return laterEnd(600, () => won({
        clean: mistakes <= 1, win: mistakes <= ALLOWED[level - 1], event: 'catch', title: 'Chytání písmen', again: catching,
        text: `${mistakes ? 'Košík je plný.' : 'Košík je plný a bez jediné chyby!'} Souhlásky v košíku: ${list}.`,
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
    el('p', 'math-say', `Posouvej prstem a chytej. Ostatní nech spadnout. ${level === 3 ? 'V půlce se to změní!' : 'Písmena uvidíš i nahoře.'}`),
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
