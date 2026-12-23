// Nabídka her pod tlačítkem Hrát. Každá hra má svůj soubor game-….js.
// Čeština 2. třídy je přímo jejich součástí.

import * as sound from './sound.js';
import { icon } from './px.js';
import { data, w } from './state.js';
import { el } from './ui.js';
import { screen } from './overlay.js';
import { maze } from './game-maze.js';
import { catching } from './game-catch.js';
import { clouds } from './game-clouds.js';
import { choosePairs } from './game-pairs.js';
import { sudoku } from './game-sudoku.js';
import { detective } from './game-detective.js';
import { boredOf } from './pace.js';

// Název karty, ze které se hraje. Podle něj game-end.js pozná, že se hraje pořád totéž.
export let playing = null;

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
    const bored = boredOf(data, name);
    const b = el('button', 'game-card', `${icon(pic)}<b>${name}</b><span>${bored ? 'Tahle hra už mě nebaví. Vyber něco jiného!' : about}</span>`);
    b.disabled = bored;
    b.addEventListener('click', () => { sound.click(); playing = name; run(); });
    body.append(b);
  }
}
