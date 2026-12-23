// Obrázkové sudoku 4 × 4: v žádném řádku ani sloupci se obrázek neopakuje. Tady je jen počítání,
// kreslí a ovládá se v game-sudoku.js. Mřížka je pole políček po řádcích, hodnoty 0 až strana − 1, prázdné je null.

import { shuffle } from './quiz.js';

export const SIZE = 4; // větší mřížky byly pro dítě moc těžké
// Kolik sudoku je v jednom kole podle těžkosti a kolik mají prázdných políček.
export const ROUNDS = [[8], [8, 9], [8, 9, 10]];
const ALL = Array.from({ length: SIZE }, (_, i) => i);
export const rowOf = (k) => Math.floor(k / SIZE);
export const colOf = (k) => k % SIZE;

export const sameRow = (grid, k, value) => ALL.some((x) => grid[rowOf(k) * SIZE + x] === value);
export const sameCol = (grid, k, value) => ALL.some((y) => grid[y * SIZE + colOf(k)] === value);
const fitting = (grid, k) => ALL.filter((v) => !sameRow(grid, k, v) && !sameCol(grid, k, v));

// Prázdné políčko, které jde doplnit bez hádání: buď se do něj hodí jen jeden obrázek,
// nebo je to v jeho řádku či sloupci jediné místo pro nějaký obrázek.
export function certain(grid) {
  const empty = grid.map((v, k) => (v === null ? k : -1)).filter((k) => k >= 0);
  return empty.find((k) => {
    const lines = [empty.filter((o) => rowOf(o) === rowOf(k)), empty.filter((o) => colOf(o) === colOf(k))];
    const may = fitting(grid, k);
    return may.length === 1 || may.some((v) => lines.some((line) => line.every((o) => o === k || !fitting(grid, o).includes(v))));
  });
}

function solvable(grid, solution) {
  const g = [...grid];
  while (g.includes(null)) {
    const k = certain(g);
    if (k === undefined) return false;
    g[k] = solution[k];
  }
  return true;
}

function filled(grid, k = 0) {
  if (k === grid.length) return grid;
  for (const v of shuffle(fitting(grid, k))) {
    grid[k] = v;
    if (filled(grid, k + 1)) return grid;
    grid[k] = null;
  }
  return null;
}

// Nové zadání: celé řešení a mřížka s "blanks" prázdnými políčky, která jde vyřešit bez hádání,
// takže má právě jedno řešení. Zadání, jejichž id jsou v "seen", se vynechají.
export function puzzle(seen = [], blanks = ROUNDS[0][0]) {
  for (;;) {
    const solution = filled(Array(SIZE * SIZE).fill(null));
    const grid = [...solution];
    let left = blanks;
    for (const k of shuffle(grid.map((_, i) => i))) {
      if (!left) break;
      grid[k] = null;
      if (solvable(grid, solution)) left--;
      else grid[k] = solution[k];
    }
    const id = grid.map((v) => v ?? '-').join('');
    if (!left && !seen.includes(id)) return { id, solution, grid };
  }
}
