// Hlavní soubor hry: zapojí tlačítka a každou vteřinu posouvá čas.
// Jednotlivé části hry jsou v ostatních souborech (přehled je v README.md).

import * as Pet from './pet.js';
import * as sound from './sound.js';
import * as limit from './limit.js';
import * as emca from './emca.js';
import { icon } from './px.js';
import { data, game, save, w } from './state.js';
import { $, scene, setIcon, toast, say } from './ui.js';
import { actionButtons, btn, glow, render, statEls, unglow } from './view.js';
import { checkBadges, hasCloset, syncWardrobe, xmasCount } from './rewards.js';
import { checkGoals, renderTaskCard, showNews, watchTasks } from './progress.js';
import { dozeOff, endMode, feed, sleepButton, wakeUp, wash } from './care.js';
import { setOnClosed, close as closeOverlay } from './overlay.js';
import { shop } from './shop.js';
import { chooseGame } from './games.js';
import { trip } from './trip.js';
import { setup } from './setup.js';
import { xmasSeason } from './xmas.js';
import { holiday, GREETINGS } from './seasons.js';
import { isBirthday } from './diary.js';
import { greeting } from './sun.js';
import './panels.js';
import './catalog.js';
import './parent.js';
import { checkComplete } from './complete.js';
import { checkGifts } from './unwrap.js';

document.querySelectorAll('[data-icon]').forEach((e) => { e.innerHTML = icon(e.dataset.icon); });
sound.setEnabled(data.settings.sound);

// Co říká zvířátko, když něco potřebuje.
function needText(need) {
  const x = w();
  return {
    food: 'Mám hlad.',
    energy: `Jsem ${x.g('unavená', 'unavený')}.`,
    clean: `Chci se umýt.`,
    fun: 'Nudím se.',
  }[need];
}
const petSays = (text, ms) => say(w().name, text, ms);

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
    joy: [`Spokojenost: jak se ${x.name} celkově má. Je to dohromady jídlo, spánek, čistota a hraní.`, null],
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
  shop() {
    endMode();
    if (limit.stage(game.pet) === 'nap') { // jediná cesta do obchodu před denním spaním
      game.pet.shopped = true;
      game.errand = 'nap';
      save();
    }
    shop();
  },
  trip() {
    endMode();
    if (game.pet.muddy) { // z minulého výletu
      petSays(`Jsem ještě ${w().g('celá', 'celý')} od bláta. Nejdřív mě umyj.`, 4000);
      glow('wash');
    } else if (!trip()) petSays(`Na výlet jsem moc ${w().g('unavená', 'unavený')}. Nejdřív se vyspím.`, 4000);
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
    if (!limit.allows(pet, a, Date.now(), data.stock.shampoo)) {
      petSays(limit.refusal(pet, w()), 4000);
      return;
    }
    ACTIONS[a]();
    render();
  });
}
// Po návratu do pokojíčku se ukážou nové odměny.
setOnClosed(() => { game.errand = null; save(); render(); renderTaskCard(); showNews(); });

$('soundBtn').addEventListener('click', () => {
  data.settings.sound = !data.settings.sound;
  sound.setEnabled(data.settings.sound);
  save();
  render();
  sound.click();
});

// ---------- Hlavní smyčka ----------
const SAVE_EVERY = 30000; // každá změna se ukládá hned, tohle je jen pro ubývání potřeb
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
  if (!stage || now - stageSince < limit.GRACE || game.mode !== 'busy' || game.errand === stage) return;
  closeOverlay();
  petSays(limit.refusal(game.pet, w()), 5000);
}

// Úkoly z Emčina dne rozhodují o hraní jen s limity a jen přes den. Jindy by se četly zbytečně.
const usesTasks = () => limit.isOn() && !limit.bedtime();

function loop() {
  const { pet } = game;
  if (!pet) return;
  const now = Date.now();
  if (usesTasks() && !pet.asleep) emca.checkSometimes(now);
  passTime(now);
  followStage(now);

  const saveSometimes = () => { if (now - lastSave > SAVE_EVERY) { lastSave = now; save(); } };
  watchTasks();
  scene.showXmas(xmasCount());
  scene.setBirthday(isBirthday(pet)); // hra bývá otevřená i několik dní
  syncWardrobe();
  checkGifts();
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
      petSays(needText(need));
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

const LONG_AWAY = 60 * 60 * 1000;
// Přivítání po návratu: narozeniny, svátek, nebo že se zvířátku stýskalo. Vrátí, jestli něco řeklo.
function welcome(away) {
  const { pet } = game;
  if (isBirthday(pet)) petSays('Mám dnes narozeniny!', 6000);
  else if (holiday()) petSays(GREETINGS[holiday()], 5000);
  else if (away > LONG_AWAY && !pet.asleep) {
    const need = limit.need(pet);
    petSays(`${greeting()} Stýskalo se mi po tobě.${need ? ' ' + needText(need) : ''}`, 4500);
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
  checkGifts();
  scene.moveCat(pet.asleep ? 'bed' : 'center');

  const away = Date.now() - pet.lastUpdate;
  passTime(Date.now());
  render();
  renderTaskCard();

  if (firstTime) {
    petSays(`Ahoj, já jsem ${pet.name}!`, 4000);
  } else if (newXmas && !isBirthday(pet)) {
    toast('Blíží se Vánoce! Plň úkoly a ozdob stromeček.', 6000);
  } else welcome(away);
  setInterval(loop, 1000);
}

// Uložit, když se aplikace zavře nebo schová.
document.addEventListener('visibilitychange', () => {
  if (!game.pet) return;
  if (document.hidden) { save(); sound.rest(); return; }
  if (usesTasks()) emca.check(); // Emča se mohla vrátit z Emčina dne, kde něco splnila
  const away = Date.now() - game.pet.lastUpdate, slept = game.pet.asleep;
  loop();
  // iPad hru mezi hraním jen uspí, takže se většinou nezačíná od start().
  if (away > LONG_AWAY && !slept && game.mode === 'idle') welcome(away);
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
