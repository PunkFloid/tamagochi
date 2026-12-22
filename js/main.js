// Hlavní soubor hry: zapojí tlačítka a každou vteřinu posouvá čas.
// Jednotlivé části hry jsou v ostatních souborech (přehled je v README.md).

import * as Pet from './pet.js';
import * as sound from './sound.js';
import * as limit from './limit.js';
import { icon } from './px.js';
import { data, game, save, w } from './state.js';
import { $, scene, setIcon, toast } from './ui.js';
import { actionButtons, btn, glow, render, statEls, unglow } from './view.js';
import { checkBadges, hasCloset, syncWardrobe, xmasCount } from './rewards.js';
import { checkGoals, renderTaskCard, showNews, watchTasks } from './progress.js';
import { dozeOff, endMode, feed, sleepButton, wakeUp, wash } from './care.js';
import { setOnClosed, close as closeOverlay } from './overlay.js';
import { work } from './lessons.js';
import { chooseGame } from './games.js';
import { trip } from './trip.js';
import { setup } from './setup.js';
import { xmasSeason } from './xmas.js';
import { holiday, GREETINGS } from './seasons.js';
import { isBirthday } from './diary.js';
import './panels.js';
import './parent.js';
import { checkComplete } from './complete.js';

document.querySelectorAll('[data-icon]').forEach((e) => { e.innerHTML = icon(e.dataset.icon); });
sound.setEnabled(data.settings.sound);

function needText(need) {
  const x = w();
  return {
    food: `${x.name} má hlad.`,
    energy: `${x.name} je ${x.g('unavená', 'unavený')}.`,
    clean: `${x.name} by se ${x.g('ráda', 'rád')} umyl${x.g('a', '')}.`,
    fun: `${x.name} se nudí.`,
  }[need];
}

// ---------- Ukazatele nahoře ----------
// Klepnutí na ukazatel vysvětlí, co znamená, a rozsvítí tlačítko, které pomůže.
function explain(key) {
  const { pet } = game;
  if (!pet) return;
  const x = w();
  const [text, action] = {
    food: [`Jídlo: kolik má ${x.name} v bříšku. Pomůže tlačítko Krmit.`, 'feed'],
    energy: [`Spánek: jak je ${x.name} ${x.g('vyspaná', 'vyspaný')}. Pomůže tlačítko Spát.`, 'sleep'],
    clean: [`Čistota: jak je ${x.name} ${x.g('čistá', 'čistý')}. Pomůže tlačítko Umýt.`, 'wash'],
    fun: [`Hraní: jak moc se ${x.name} baví. Pomůže tlačítko Hrát nebo Výlet.`, 'play'],
    joy: [`Štěstí: jak se ${x.name} celkově má. Je to dohromady jídlo, spánek, čistota a hraní.`, null],
  }[key];
  sound.click();
  toast(text, 6000);
  if (action && (!pet.asleep || action === 'sleep')) glow(action);
}
for (const [key, e] of Object.entries(statEls)) e.addEventListener('click', () => explain(key));

// ---------- Tlačítka ----------
const ACTIONS = {
  feed, wash, sleep: sleepButton,
  play() { endMode(); chooseGame(); },
  job() { endMode(); work(); },
  trip() {
    endMode();
    if (!trip()) toast(`${w().name} je na výlet moc ${w().g('unavená', 'unavený')}. Nejdřív spánek.`, 4000);
  },
};
for (const b of actionButtons) {
  b.addEventListener('click', () => {
    const { pet } = game;
    if (!pet) return;
    sound.click();
    unglow();
    const a = b.dataset.action;
    if (pet.asleep && a !== 'sleep') {
      toast(`Pst! ${w().name} spí. Nejdřív ${w().acc} probuď.`);
      glow('sleep');
      return;
    }
    if (!limit.allows(pet, a)) {
      toast(limit.refusal(pet, w()), 4000);
      return;
    }
    ACTIONS[a]();
    render();
  });
}
// Po návratu do pokojíčku se ukážou nové odměny.
setOnClosed(() => { save(); render(); renderTaskCard(); showNews(); });

$('soundBtn').addEventListener('click', () => {
  data.settings.sound = !data.settings.sound;
  sound.setEnabled(data.settings.sound);
  save();
  render();
  sound.click();
});

// ---------- Hlavní smyčka ----------
let lastSave = 0;
let lastNag = Date.now();
let lastStage = null; // co se podle denního režimu smělo naposledy
let stageSince = 0;

// Posune čas. S limity platí denní režim z limit.js, bez nich jen pravidla z pet.js.
function passTime(now) {
  const { pet } = game;
  const before = pet.asleep;
  const live = now - pet.lastUpdate < 10000;
  if (limit.isOn()) {
    limit.advance(pet, now, live && !document.hidden);
    if (!before && pet.asleep) { closeOverlay(); dozeOff(); }
  } else {
    Pet.tick(pet, now, live);
    if (pet.asleep && pet.stats.energy >= 100) pet.asleep = false;
  }
  if (before && !pet.asleep) wakeUp(true);
}

// Večer nebo při únavě se rozdělaná hra nechá chvíli dohrát a pak se zavře.
function followStage(now) {
  const stage = limit.stage(game.pet, now);
  if (stage !== lastStage) {
    lastStage = stage;
    stageSince = now;
    if (stage) sound.sadMeow();
  }
  if (!stage || now - stageSince < limit.GRACE || game.mode !== 'busy') return;
  closeOverlay();
  toast(limit.refusal(game.pet, w()), 5000);
}

function loop() {
  const { pet } = game;
  if (!pet) return;
  const now = Date.now();
  passTime(now);
  followStage(now);

  const saveSometimes = () => { if (now - lastSave > 5000) { lastSave = now; save(); } };
  watchTasks();
  scene.showXmas(xmasCount());
  syncWardrobe();
  checkBadges();
  checkGoals();
  showNews();
  checkComplete();

  // Občas zvířátko připomene, co potřebuje.
  if (!pet.asleep && game.mode === 'idle' && now - lastNag > 90000) {
    lastNag = now;
    const need = limit.need(pet);
    if (need) {
      sound.sadMeow();
      toast(needText(need));
    } else if (Math.random() < 0.4) {
      scene.hop();
      sound.meow(1.1);
    }
  }
  saveSometimes();
  render();
}

// Ikonky jídla a hračky podle zvířátka (rybička a klubíčko, nebo kostička a míček).
function applyKind() {
  const x = w();
  scene.setPet(game.pet);
  sound.setVoice(game.pet.species, game.pet.gender);
  for (const [stat, action, name] of [['food', 'feed', x.foodIcon], ['fun', 'play', x.toyIcon]]) {
    setIcon(btn(action).querySelector('.ico'), name);
    statEls[stat].querySelector('.head img').outerHTML = icon(name);
  }
}

function start(firstTime = false) {
  const { pet } = game;
  applyKind();
  scene.setRoom(data.room);
  scene.setBirthday(isBirthday(pet));
  const newXmas = xmasSeason() !== null && data.xmas?.year !== xmasSeason();
  scene.showXmas(xmasCount());
  syncWardrobe();
  scene.showCloset(hasCloset());
  scene.moveCat(pet.asleep ? 'bed' : 'center');

  const away = Date.now() - pet.lastUpdate;
  passTime(Date.now());
  render();
  renderTaskCard();

  if (firstTime) {
    toast(`Ahoj, já jsem ${pet.name}!`, 4000);
  } else if (isBirthday(pet)) {
    toast(`${pet.name} má dnes narozeniny!`, 6000);
  } else if (newXmas) {
    toast('Blíží se Vánoce! Plň úkoly a ozdob stromeček.', 6000);
  } else if (holiday()) {
    toast(GREETINGS[holiday()], 5000);
  } else if (away > 60 * 60 * 1000 && !pet.asleep) {
    const need = limit.need(pet);
    toast(`Stýskalo se mi po tobě!${need ? ' ' + needText(need) : ''}`, 4500);
  }
  setInterval(loop, 1000);
}

// Uložit, když se aplikace zavře nebo schová.
document.addEventListener('visibilitychange', () => {
  if (!game.pet) return;
  if (document.hidden) save();
  else loop();
});
window.addEventListener('pagehide', save);

// Zvuk smí hrát až po prvním dotyku.
window.addEventListener('pointerdown', sound.unlock, { capture: true });

// Zákaz přibližování a menu při dlouhém podržení (iPad).
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Offline režim webové verze. Aplikace v iPadu má soubory přibalené.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

if (game.pet) start();
else setup(start);
