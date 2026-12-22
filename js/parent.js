// Pro rodiče: denní limit, nastavení a úplný restart hry.

import * as limit from './limit.js';
import * as sound from './sound.js';
import { game, resetGame, save, w } from './state.js';
import { $, el, holdButton, scene, toast } from './ui.js';
import { close as closeOverlay } from './overlay.js';
import { closePanels } from './panels.js';
import { endMode, wakeUp } from './care.js';
import { renderTaskCard, stopNews } from './progress.js';
import { render, unglow } from './view.js';

// ---------- Úplný restart: podržet 3 vteřiny a potvrdit ----------
holdButton($('resetBtn'), () => { closePanels(); $('resetPanel').hidden = false; });
$('resetNo').addEventListener('click', () => { $('resetPanel').hidden = true; });
$('resetYes').addEventListener('click', resetGame);

// ---------- Denní limit: zvířátko jde spát ----------
function goToBed() {
  closePanels();
  closeOverlay();
  endMode();
  unglow();
  // Zvířátko usne samo. Úkol o spánku se tím nesplní.
  game.pet.asleep = true;
  scene.moveCat('bed');
  $('toast').hidden = true;
  stopNews();
  $('limitTitle').textContent = `${w().name} už spí.`;
  $('limitLock').hidden = false;
  limit.setSlept(true);
  sound.lullaby();
  save();
  render();
}

// Vrátí true, když se dnes už nehraje.
export function checkLimit() {
  const locked = !$('limitLock').hidden;
  if (limit.over() >= 0) {
    // Rozdělaná hra nebo příklad se nechá dokončit, nejvýš ale 3 minuty.
    if (!locked && (game.mode !== 'busy' || limit.over() > 180)) goToBed();
    return !$('limitLock').hidden;
  }
  if (limit.slept()) { // nový den, nebo rodič přidal čas
    limit.setSlept(false);
    $('limitLock').hidden = true;
    if (game.pet.asleep) wakeUp(true);
    renderTaskCard();
  }
  if (limit.shouldWarn()) toast(`${w().name} už zívá. Za chvilku půjde spát.`, 6000);
  return false;
}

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
  const on = limit.isOn();
  $('parentSwitch').textContent = on ? 'Limit: ZAPNUTÝ' : 'Limit: VYPNUTÝ';
  $('parentSwitch').classList.toggle('selected', on);
  $('parentSwitch').setAttribute('aria-pressed', on);
  $('parentLimits').hidden = !on;
  $('parentUsed').textContent = `Dnes hráno: ${limit.usedMinutes()} min.`;
  $('parentChoices').replaceChildren(...limit.CHOICES.map((m) => {
    const b = el('button', 'big-choice' + (m === limit.minutes() ? ' selected' : ''), `${m} min`);
    b.addEventListener('click', () => { limit.setMinutes(m); showSettings(); });
    return b;
  }));
  $('parentExtra').hidden = limit.over() < 0;
}

function closeParent() {
  $('parentAnswer').blur();
  $('parentPanel').hidden = true;
  window.scrollTo(0, 0);
  if (game.pet) checkLimit();
}

holdButton($('parentBtn'), () => { closePanels(); askParent(); });
holdButton($('limitParentBtn'), askParent);
$('parentGate').addEventListener('submit', (e) => {
  e.preventDefault();
  if (Number($('parentAnswer').value) === gate) {
    $('parentAnswer').blur();
    showSettings();
  } else askParent(); // špatně: nový příklad
});
$('parentSwitch').addEventListener('click', () => { limit.setOn(!limit.isOn()); showSettings(); });
$('parentExtra').addEventListener('click', () => { limit.addExtra(); closeParent(); });
for (const id of ['parentCancel', 'parentClose']) $(id).addEventListener('click', closeParent);
