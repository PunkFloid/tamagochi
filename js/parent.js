// Pro rodiče: denní režim a úplný restart hry.

import * as limit from './limit.js';
import * as emca from './emca.js';
import * as sound from './sound.js';
import { resetGame } from './state.js';
import { $, holdButton } from './ui.js';
import { closePanels } from './panels.js';
import { renderTaskCard } from './progress.js';
import { render } from './view.js';

// ---------- Úplný restart: podržet 3 vteřiny a potvrdit ----------
holdButton($('resetBtn'), () => { closePanels(); $('resetPanel').hidden = false; });
$('resetNo').addEventListener('click', () => { $('resetPanel').hidden = true; });
$('resetYes').addEventListener('click', resetGame);

// ---------- Nastavení ----------
let gate = 0; // správný výsledek příkladu pro rodiče

function askParent() {
  const a = 12 + Math.floor(Math.random() * 8);
  const b = 6 + Math.floor(Math.random() * 4);
  gate = a * b;
  $('parentQuestion').textContent = `Kolik je ${a} × ${b}?`;
  $('parentAnswer').value = '';
  $('parentGate').hidden = false;
  $('parentSettings').hidden = true;
  $('parentPanel').hidden = false;
}

function showSettings() {
  $('parentGate').hidden = true;
  $('parentSettings').hidden = false;
  $('limitsOff').classList.toggle('selected', !limit.isOn());
  $('limitsOn').classList.toggle('selected', limit.isOn());
  $('emcaBox').hidden = !limit.isOn();
  $('emcaChoice').hidden = !emca.available();
  $('emcaOff').classList.toggle('selected', !emca.isOn());
  $('emcaOn').classList.toggle('selected', emca.isOn());
  $('emcaLogin').hidden = !emca.available() || !emca.isOn();
  $('emcaText').innerHTML = emca.parentText();
}

function closeParent() {
  $('parentAnswer').blur();
  $('parentPanel').hidden = true;
  window.scrollTo(0, 0);
  render();
  renderTaskCard();
}

holdButton($('parentBtn'), () => { closePanels(); askParent(); });
$('parentGate').addEventListener('submit', (e) => {
  e.preventDefault();
  if (Number($('parentAnswer').value) === gate) {
    $('parentAnswer').blur();
    showSettings();
  } else askParent(); // špatně: nový příklad
});
for (const [id, on] of [['limitsOff', false], ['limitsOn', true]]) {
  $(id).addEventListener('click', () => { sound.click(); limit.setOn(on); showSettings(); });
}
for (const [id, on] of [['emcaOff', false], ['emcaOn', true]]) {
  $(id).addEventListener('click', () => { sound.click(); if (on !== emca.isOn()) emca.setOn(on); });
}
$('emcaLogin').addEventListener('click', () => { sound.click(); emca.login(); });
emca.setOnChange(() => { if (!$('parentPanel').hidden && !$('parentSettings').hidden) showSettings(); });
for (const id of ['parentCancel', 'parentClose']) $(id).addEventListener('click', closeParent);
