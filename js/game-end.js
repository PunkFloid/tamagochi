// Společný konec všech her: co hra udělá se zvířátkem a kolik za ni je.

import * as Pet from './pet.js';
import * as limit from './limit.js';
import { game, save } from './state.js';
import { finish } from './overlay.js';
import { addEarned, tally } from './rewards.js';
import { emit } from './progress.js';

// Konec hry: zvířátko má radost, ale také se unaví, ušpiní a vyhládne mu.
export function won({ clean, event, title, text, again }) {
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
