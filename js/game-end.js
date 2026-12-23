// Společný konec všech her: co hra udělá se zvířátkem a kolik za ni je.

import * as Pet from './pet.js';
import * as limit from './limit.js';
import { data, game, save, w } from './state.js';
import { finish } from './overlay.js';
import { addPoint, tally } from './rewards.js';
import { emit } from './progress.js';
import { boredOf, gamePlayed } from './pace.js';
import { chooseGame, playing } from './games.js';

// Konec hry: zvířátko má radost, ale také se unaví, ušpiní a vyhládne mu.
export function won({ clean, event, title, text, again }) {
  Pet.add(game.pet, 'fun', 35);
  if (!limit.isOn()) Pet.add(game.pet, 'energy', -6); // s limity se únava počítá podle času
  Pet.add(game.pet, 'clean', -6);
  Pet.add(game.pet, 'food', -4);
  if (clean) addPoint();
  tally('games');
  emit('played');
  emit(event);
  gamePlayed(data, playing);
  const bored = boredOf(data, playing);
  save();
  const tired = bored ? ` ${w().name}: „Tahle hra už mě nebaví. Pojďme na jinou!“` : '';
  finish(title, `${text}${clean ? ' Za to je 10 Kč.' : ''}${tired}`, {
    again: bored ? { label: 'Jiná hra', run: chooseGame } : { label: 'Hrát znovu', run: again },
  });
}
