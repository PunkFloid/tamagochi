// Společný konec všech her: co hra udělá se zvířátkem a kolik za ni je.

import * as Pet from './pet.js';
import * as limit from './limit.js';
import { data, game, save, w } from './state.js';
import { finish } from './overlay.js';
import { addPoint, tally } from './rewards.js';
import { emit } from './progress.js';
import { boredOf, gamePlayed } from './pace.js';
import { chooseGame, playing } from './games.js';
import { CUP_NAMES, cupOf, toNextCup } from './goals.js';
import { plural } from './mathgen.js';
import { icon } from './px.js';

// Kolik chyb smí mít kolo, aby se počítalo do poháru, podle těžkosti kola (1 až 3).
export const ALLOWED = [1, 2, 2];
export const cupIcon = (n) => icon(['cupEmpty', 'cupBronze', 'cupSilver', 'cupGold'][n]);

// Výhra se připíše k poháru. Vrátí, co o tom na konci hry napsat.
function countWin(id, win) {
  const before = cupOf(data, id);
  if (win) data.wins = { ...data.wins, [id]: (data.wins?.[id] || 0) + 1 };
  const cup = cupOf(data, id), left = toNextCup(data, id);
  if (cup > before) {
    return { picture: cupIcon(cup), note: `${w().name} má ${CUP_NAMES[cup]} pohár! ${left ? 'Další kola budou těžší.' : 'Vyšší už není.'}` };
  }
  if (!left) return {};
  const goal = `Na ${CUP_NAMES[cup + 1]} pohár chybí ještě ${plural(left, 'výhra', 'výhry', 'výher')}.`;
  return { note: win ? goal : `Bylo tam víc chyb, tak se tohle kolo do poháru nepočítá. ${goal}` };
}

// Konec hry: zvířátko má radost, ale také se unaví, ušpiní a vyhládne mu.
// clean = bez chyby, za to jsou peníze. win = kolo se počítá do poháru.
export function won({ clean, win = clean, event, title, text, again }) {
  Pet.add(game.pet, 'fun', 35);
  if (!limit.isOn()) Pet.add(game.pet, 'energy', -6); // s limity se únava počítá podle času
  Pet.add(game.pet, 'clean', -6);
  Pet.add(game.pet, 'food', -4);
  if (clean) addPoint();
  tally('games');
  const cup = countWin(event, win);
  emit('played');
  emit(event);
  gamePlayed(data, playing);
  const bored = boredOf(data, playing);
  save();
  const tired = bored ? ` ${w().name}: „Tahle hra už mě nebaví. Pojďme na jinou!“` : '';
  finish(title, `${text}${clean ? ' Za to je 10 Kč.' : ''}${tired}`, {
    ...cup, again: bored ? { label: 'Jiná hra', run: chooseGame } : { label: 'Hrát znovu', run: again },
  });
}
