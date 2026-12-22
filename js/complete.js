// Oznámení, že je zvířátko kompletní, a volba: pokračovat s ním, nebo založit nové.

import * as sound from './sound.js';
import { portrait } from './animals.js';
import { data, game, save, startNewGame } from './state.js';
import { $ } from './ui.js';
import { closePanels, setOnNewPet } from './panels.js';
import { news } from './rewards.js';
import { completion } from './pace.js';
import { daysTogether } from './diary.js';
import { render } from './view.js';

const PANELS = ['hubPanel', 'wardrobePanel', 'resetPanel', 'parentPanel', 'donePanel', 'setup'];

function show() {
  const { pet } = game;
  $('doneTitle').textContent = `${pet.name} je kompletní!`;
  $('donePic').replaceChildren(portrait(pet.species, pet.gender, pet.color, 'happy', pet.wear));
  $('doneText').textContent = `Všechny úkoly jsou splněné, hvězdičky posbírané a oblečení koupené. Jste spolu už ${daysTogether(pet)}.\u00a0den.`;
  $('doneAsk').hidden = false;
  $('doneSure').hidden = true;
  $('donePanel').hidden = false;
}

// Volá se každou vteřinu. Oznámí to jednou, až je vidět pokojíček a nic jiného se neděje.
export function checkComplete() {
  const { pet } = game;
  if (pet.complete || pet.asleep || game.mode !== 'idle' || news.length) return;
  if (PANELS.some((id) => !$(id).hidden)) return;
  if (!completion(data, pet).ready) return;
  show();
  sound.star();
}

function finished() {
  if (!game.pet.complete) game.pet.complete = Date.now();
  save();
}

$('doneStay').addEventListener('click', () => {
  sound.click();
  finished();
  $('donePanel').hidden = true;
  render();
});
$('doneNew').addEventListener('click', () => {
  sound.click();
  $('doneSureText').textContent = `${game.pet.name} zůstane v deníku. S novým zvířátkem začneš od začátku: úkoly, hvězdičky, oblečení i pokojíček.`;
  $('doneAsk').hidden = true;
  $('doneSure').hidden = false;
});
$('doneBack').addEventListener('click', () => { sound.click(); show(); });
$('doneYes').addEventListener('click', () => { finished(); startNewGame(); });

// Kdo pokračuje se stejným zvířátkem, najde volbu později v deníku.
setOnNewPet(() => { closePanels(); show(); });
