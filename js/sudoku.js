// Obrázkové sudoku 4 × 4 až 6 × 6: v žádném řádku ani sloupci se obrázek neopakuje. Tady je jen počítání,
// kreslí a ovládá se v game-sudoku.js. Mřížka je pole políček po řádcích, hodnoty 0 až strana − 1, prázdné je null.

import { shuffle } from './quiz.js';

// Strana mřížky a počet prázdných políček podle těžkosti.
export const SIZES = [{ size: 4, blanks: 8 }, { size: 5, blanks: 13 }, { size: 6, blanks: 20 }];
const side = (grid) => Math.sqrt(grid.length);
const all = (grid) => Array.from({ length: side(grid) }, (_, i) => i);
export const rowOf = (grid, k) => Math.floor(k / side(grid));
export const colOf = (grid, k) => k % side(grid);

export const sameRow = (grid, k, value) => all(grid).some((x) => grid[rowOf(grid, k) * side(grid) + x] === value);
export const sameCol = (grid, k, value) => all(grid).some((y) => grid[y * side(grid) + colOf(grid, k)] === value);
const fitting = (grid, k) => all(grid).filter((v) => !sameRow(grid, k, v) && !sameCol(grid, k, v));

// Prázdné políčko, které jde doplnit bez hádání: buď se do něj hodí jen jeden obrázek,
// nebo je to v jeho řádku či sloupci jediné místo pro nějaký obrázek.
export function certain(grid) {
  const empty = grid.map((v, k) => (v === null ? k : -1)).filter((k) => k >= 0);
  return empty.find((k) => {
    const lines = [empty.filter((o) => rowOf(grid, o) === rowOf(grid, k)), empty.filter((o) => colOf(grid, o) === colOf(grid, k))];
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
export function puzzle(seen = [], { size, blanks } = SIZES[0]) {
  for (;;) {
    const solution = filled(Array(size * size).fill(null));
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
