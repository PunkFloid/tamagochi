// Hra Obrázkové sudoku: klepnout na prázdné políčko a potom na obrázek, který do něj patří.

import * as sound from './sound.js';
import { icon } from './px.js';
import { data, save, w } from './state.js';
import { el } from './ui.js';
import { screen, later, laterEnd, petPicture } from './overlay.js';
import { ROUNDS, puzzle, rowOf, colOf, sameRow, sameCol } from './sudoku.js';
import { ALLOWED, won } from './game-end.js';
import { gameLevel } from './goals.js';

const PICTURES = [
  { icon: 'fish', name: 'Rybička' },
  { icon: 'yarn', name: 'Klubíčko' },
  { icon: 'bone', name: 'Kost' },
  { icon: 'bowl', name: 'Miska' },
];

// S vyšším pohárem je v kole víc malých sudoku za sebou. n = kolikáté to je, chyby se sčítají.
export function sudoku(n = 0, mistakes = 0, level = gameLevel(data, 'sudoku')) {
  const round = ROUNDS[level - 1];
  const { id, solution, grid } = puzzle(data.quiz.sudoku, round[n]);
  data.quiz.sudoku = [...(data.quiz.sudoku || []), id].slice(-100); // posledních sto se neopakuje
  save();
  const body = screen('Sudoku', { step: round.length > 1 ? `${n + 1}. ze ${round.length}` : '', cls: 'two sudoku' });
  const left = el('div', 'half'), side = el('div', 'half');
  const board = el('div', 'sudoku-board');
  const help = el('div', 'math-help');
  const picks = el('div', 'sudoku-picks');
  left.append(board);
  side.append(petPicture(), el('p', 'math-say', 'Klepni na prázdné políčko a vyber obrázek. V řádku ani ve sloupci se nic neopakuje.'), picks, help);
  body.append(left, side);
  const say = (text) => { help.innerHTML = `<p>${text}</p>`; };
  let at = null;

  const cells = grid.map((v, k) => {
    const b = el('button', 'sudoku-cell', v === null ? '' : icon(PICTURES[v].icon));
    if (v !== null) b.classList.add('given');
    b.dataset.value = solution[k]; // pro zkoušky
    b.setAttribute('aria-label', v === null ? 'Prázdné políčko' : PICTURES[v].name);
    b.addEventListener('click', () => {
      if (grid[k] !== null) return;
      sound.click();
      select(k);
      help.innerHTML = '';
    });
    board.append(b);
    return b;
  });

  // Vybrané políčko a zvýrazněný řádek se sloupcem, kam je potřeba se podívat.
  function select(k) {
    at = k;
    cells.forEach((b, o) => {
      b.classList.toggle('picked', o === k);
      b.classList.toggle('line', k !== null && (colOf(o) === colOf(k) || rowOf(o) === rowOf(k)));
    });
  }

  PICTURES.forEach((p, v) => {
    const b = el('button', 'sudoku-pick', `${icon(p.icon)}<span>${p.name}</span>`);
    b.addEventListener('click', () => {
      if (!grid.includes(null)) return;
      if (at === null) { sound.click(); say('Nejdřív klepni na prázdné políčko.'); return; }
      if (v !== solution[at]) {
        mistakes++;
        sound.wrong();
        say(sameRow(grid, at, v) ? `${p.name} už v tomhle řádku je.`
          : sameCol(grid, at, v) ? `${p.name} už v tomhle sloupci je.`
          : 'Sem patří něco jiného. Zkus nejdřív políčko, kde chybí jen jeden obrázek.');
        return;
      }
      grid[at] = v;
      const cell = cells[at];
      cell.innerHTML = icon(p.icon);
      cell.classList.add('filled');
      cell.setAttribute('aria-label', p.name);
      select(null);
      sound.ok();
      const last = !grid.includes(null), more = last && n + 1 < round.length;
      say(more ? 'Hotovo! Teď další.' : 'Správně!');
      if (more) later(1500, () => sudoku(n + 1, mistakes, level));
      else if (last) {
        laterEnd(1500, () => won({
          clean: mistakes === 0, win: mistakes <= ALLOWED[level - 1], event: 'sudoku', title: 'Sudoku', again: () => sudoku(),
          text: `${w().name} má radost, všechno je na svém místě!`,
        }));
      }
    });
    picks.append(b);
  });
}
