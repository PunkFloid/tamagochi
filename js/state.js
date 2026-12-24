// Stav hry na jednom místě: uložená data, zvířátko a to, co se zrovna děje.

import * as storage from './storage.js';
import { words } from './kinds.js';

export const data = storage.load();

export const game = {
  pet: data.pets.find((p) => p.id === data.activePetId) || null,
  // idle | feeding | washing | falling-asleep | busy (otevřená hra, výlet, nákup nebo brigáda)
  mode: 'idle',
  errand: null, // povolený nákup: 'bath' = večer pro šampon, 'nap' = před denním spaním. Denní režim ho nezavře.
};

// Čeština: tvary slov podle zvířátka (kočička, kocourek, fenka, pejsek).
export const w = () => words(game.pet);

let resetting = false; // po smazání už se nesmí nic uložit zpátky
export function save() {
  if (!resetting) storage.save(data);
}

// Kompletní zvířátko se i s celou hrou uloží do alba a začne se od začátku s novým.
export function startNewGame() {
  save();
  resetting = true;
  storage.startNew(data, game.pet);
  location.reload();
}

export function resetGame() {
  resetting = true;
  storage.reset();
  location.reload();
}
