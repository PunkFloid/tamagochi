// Vykreslení stavu: ukazatele nahoře, tvář zvířátka a tlačítka dole.

import * as Pet from './pet.js';
import * as limit from './limit.js';
import { icon } from './px.js';
import { data, game, w } from './state.js';
import { $, scene, setIcon } from './ui.js';
import { balance } from './rewards.js';
import { foodCount } from './wares.js';

export const actionButtons = [...document.querySelectorAll('.act')];
export const btn = (name) => actionButtons.find((b) => b.dataset.action === name);

export const statEls = {};
for (const s of Pet.STATS) {
  const e = document.createElement('button');
  e.className = 'stat ' + s.key;
  e.innerHTML = `<span class="head">${icon(s.icon)}<span>${s.label}</span></span><span class="bar"><span class="fill"></span></span>`;
  $('stats').appendChild(e);
  statEls[s.key] = e;
}

let tempFace = null;
let tempFaceTimer = 0;
export function showFace(face, ms) {
  tempFace = face;
  clearTimeout(tempFaceTimer);
  tempFaceTimer = setTimeout(() => { tempFace = null; render(); }, ms);
  render();
}

// Text se přepisuje, jen když se změnil. Jinak by prohlížeč každou vteřinu překresloval lišty.
const write = (node, text) => { if (node.textContent !== String(text)) node.textContent = text; };

export function render() {
  const { pet, mode } = game;
  if (!pet) return;
  const mood = Pet.mood(pet);
  const need = limit.need(pet);

  for (const s of Pet.STATS) {
    const v = Pet.value(pet, s.key);
    const e = statEls[s.key];
    // Po celých procentech: proužek má asi 100 bodů, takže menší posun není vidět, ale stránka by se kvůli němu přepočítávala.
    const wide = Math.round(v) + '%', fill = e.querySelector('.fill');
    if (fill.style.width !== wide) fill.style.width = wide;
    e.classList.toggle('low', v < 25);
    e.classList.toggle('mid', v >= 25 && v < 50);
  }

  scene.setFace(tempFace || (pet.asleep ? 'sleep' : mood));
  if (pet.asleep && limit.nightTime()) data.lightOff = data.curtains = true; // v noci se spí potmě a se zataženými závěsy
  scene.setFlags({ sad: mood === 'sad' && !pet.asleep, sleeping: pet.asleep, dark: !!data.lightOff, curtains: !!data.curtains, wet: !!pet.wet && !pet.asleep });
  const picture = pet.wet ? 'towel' : { food: w().foodIcon, fun: w().toyIcon }[need] || Pet.NEED_PICTURE[need];
  scene.setBubble(!pet.asleep && mode === 'idle' && (need || pet.wet) ? picture : null);
  scene.setDirt((50 - pet.stats.clean) / 35);

  write($('petName'), pet.name);
  if ($('petName').style.getPropertyValue('--len') !== String(pet.name.length)) $('petName').style.setProperty('--len', pet.name.length);
  write($('starsCount'), `${balance()} Kč`);
  // Kolik je doma zásob: porce jídla a koupele se šamponem.
  for (const [action, n] of [['feed', foodCount(data.stock)], ['wash', data.stock.shampoo]]) {
    const e = btn(action).querySelector('.stock');
    write(e, n);
    e.classList.toggle('none', !n);
  }
  setIcon($('soundBtn'), data.settings.sound ? 'soundOn' : 'soundOff');

  const sleepBtn = btn('sleep');
  setIcon(sleepBtn.querySelector('.ico'), pet.asleep ? 'sun' : 'moon');
  write(sleepBtn.querySelector('.lbl'), pet.asleep ? 'Vzbudit' : 'Spát');
  for (const b of actionButtons) b.classList.toggle('disabled', pet.asleep ? b.dataset.action !== 'sleep' : !limit.allows(pet, b.dataset.action, Date.now(), data.stock.shampoo));
}

export const unglow = () => actionButtons.forEach((b) => b.classList.remove('glow'));
export function glow(name) {
  unglow();
  btn(name).classList.add('glow');
}
