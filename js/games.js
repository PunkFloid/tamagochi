// Nabídka her pod tlačítkem Hrát. Každá hra má svůj soubor game-….js.
// Čeština 2. třídy je přímo jejich součástí.

import * as sound from './sound.js';
import { icon } from './px.js';
import { w } from './state.js';
import { el } from './ui.js';
import { screen } from './overlay.js';
import { maze } from './game-maze.js';
import { catching } from './game-catch.js';
import { clouds } from './game-clouds.js';
import { choosePairs } from './game-pairs.js';
import { sudoku } from './game-sudoku.js';
import { detective } from './game-detective.js';

export function chooseGame() {
  const body = screen('Na co si zahrajeme?', { cls: 'pick games' });
  for (const [name, about, pic, run] of [
    ['Bludiště', `Najdi cestu. Dveře otevře správná odpověď.`, w().toyIcon, maze],
    ['Chytání písmen', 'Chytej do košíku správné souhlásky.', 'basket', catching],
    ['Pexeso', 'Hledej dvojice slov: opaky, nebo stejný význam.', 'letter', choosePairs],
    ['Skákání po obláčcích', 'Skákej po slovech napsaných správně.', 'cloud', clouds],
    ['Sudoku', 'V řádku ani ve sloupci se obrázek neopakuje.', 'bowl', sudoku],
    ['Detektiv', 'Přečti si stopy a najdi, kdo mlsal.', 'magnifier', () => detective()],
  ]) {
    const b = el('button', 'game-card', `${icon(pic)}<b>${name}</b><span>${about}</span>`);
    b.addEventListener('click', () => { sound.click(); run(); });
    body.append(b);
  }
}
