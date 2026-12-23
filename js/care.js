// Péče o zvířátko: krmení, hlazení, česání, mytí, spánek a lampa.

import * as Pet from './pet.js';
import * as sound from './sound.js';
import * as limit from './limit.js';
import { greeting, goodNight } from './sun.js';
import { data, game, save, w } from './state.js';
import { el, scene, stage, toast, say, fx, local, inRect, makeItem, draggable, clearItems, noLoupe } from './ui.js';
import { render, showFace, glow, unglow } from './view.js';
import { emit } from './progress.js';
import { tally } from './rewards.js';
import { FOODS, WARES, wareIcon } from './wares.js';

// Co říká zvířátko: vždy v první osobě, v bublině.
const petSays = (text, ms) => say(w().name, text, ms);

let bathTimer = 0; // po umytí zůstane zvířátko ještě chvíli ve vaně
let sleepTimer = 0;

export function endMode() {
  clearItems();
  brushDown();
  clearTimeout(bathTimer);
  clearTimeout(sleepTimer);
  scene.bath(false);
  if (game.mode === 'falling-asleep' && !game.pet.asleep) scene.moveCat('center');
  game.mode = 'idle';
}

// Zásoby došly: řekne to a ukáže na obchod.
function goShopping(text) {
  toast(text, 4000);
  glow('shop');
}

// ---------- Nakrmit ----------
export function feed() {
  endMode();
  const { pet } = game;
  const foods = FOODS.filter((id) => data.stock[id] > 0);
  if (Pet.full(pet, 'food')) {
    petSays('Teď nemám hlad.', 4000);
    return;
  }
  if (!foods.length) {
    goShopping('Zásoby jídla došly. Zajdi do obchodu.');
    return;
  }
  game.mode = 'feeding';
  petSays(foods.length > 1 ? 'Co dobrého dostanu?' : 'Už se těším na jídlo!');
  // Zásoby se vyrovnají vedle sebe kolem misky.
  const r = stage.getBoundingClientRect();
  const gap = 124;
  const bowl = scene.bowlPoint();
  const half = ((foods.length - 1) * gap) / 2;
  const middle = Math.max(r.left + half + 66, Math.min(r.right - half - 66, bowl.x));
  foods.forEach((id, k) => serve(id, { x: middle - half + k * gap, y: bowl.y - 30 }));
}

function serve(id, start) {
  const { pet } = game;
  const food = makeItem(wareIcon(id, pet.species), 'food', start);
  food.append(el('span', 'left', String(data.stock[id])));
  let eaten = false;
  let from = null;

  const eat = () => {
    if (eaten || game.mode !== 'feeding') return;
    eaten = true;
    const m = scene.mouthPoint();
    data.stock[id]--;
    clearItems();
    for (const [key, n] of Object.entries(WARES[id].gives)) Pet.add(pet, key, n);
    sound.crunch();
    showFace('eat', 1300);
    fx(m, 'spark');
    petSays('Mňam! Děkuju.');
    setTimeout(() => { sound.ok(); fx(scene.headPoint(), 'heart'); }, 900);
    game.mode = 'idle';
    tally('fed');
    emit('fed');
    save();
    render();
  };

  // Jídlo jde donést k pusince, nebo na něj jen ťuknout.
  food.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY }; });
  draggable(food, {
    onMove(x, y) {
      const m = scene.mouthPoint();
      if (Math.hypot(x - m.x, y - m.y) < 75) eat();
    },
    onDrop(x, y) {
      if (eaten) return;
      if (from && Math.hypot(x - from.x, y - from.y) < 14) return eat();
      const p = local(start);
      food.classList.add('back');
      food.style.left = p.x + 'px';
      food.style.top = p.y + 'px';
    },
  });
}

// ---------- Umýt ----------
export function wash() {
  endMode();
  const { pet } = game;
  // Večerní koupel před spaním je vždycky. Když došel šampon, smí se pro něj i večer do obchodu.
  // Unavenému zvířátku po výletě stačí voda, protože do obchodu se teď nesmí.
  const when = limit.stage(pet);
  const water = when === 'nap' && pet.muddy;
  // Vykoupané, ale neosušené: rovnou dostane ručník.
  if (pet.wet) {
    game.mode = 'washing';
    scene.bath(true);
    dry();
    return;
  }
  const clean = when !== 'bath' && !pet.muddy && Pet.full(pet, 'clean'); // od bláta se musí domýt vždycky
  if (clean) {
    petSays(`Jsem ${w().g('čistá', 'čistý')}. Koupat se teď nechci.`, 4000);
    return;
  }
  if (!water && !data.stock.shampoo) {
    goShopping('Šampon došel. Koupíš ho v obchodě.');
    return;
  }
  game.mode = 'washing';
  scene.bath(true);
  const c = scene.catCenter();
  const r = stage.getBoundingClientRect();
  const sponge = makeItem('sponge', 'sponge', { x: Math.min(c.x + 170, r.right - 60), y: c.y + 40 });
  toast(`Vydrhni ${w().acc} houbičkou.`);
  let progress = 0;
  let last = null;
  let lastBubble = 0;

  draggable(sponge, {
    onMove(x, y) {
      if (last && inRect(x, y, scene.catRect(), 10)) {
        const d = Math.hypot(x - last.x, y - last.y);
        progress += d;
        Pet.add(pet, 'clean', d * 0.07);
        const now = Date.now();
        if (now - lastBubble > 110) {
          lastBubble = now;
          fx({ x: x + (Math.random() * 60 - 30), y: y + (Math.random() * 40 - 20) }, 'bubble', 'bubble', { '--dx': Math.random() * 60 - 30 + 'px' });
          sound.bubble();
        }
        if (progress > 900 && game.mode === 'washing') {
          pet.stats.clean = 100;
          pet.muddy = false;
          pet.wet = true;
          data.stock.shampoo = Math.max(0, data.stock.shampoo - 1);
          sponge.remove();
          scene.rinse(1800);
          scene.shake();
          petSays(`Brr! Jsem ${w().g('mokrá', 'mokrý')}.`);
          bathTimer = setTimeout(dry, 2000);
          save();
        }
        render();
      }
      last = { x, y };
    },
    onDrop() { last = null; },
  });
}

// Po koupání se zvířátko musí osušit ručníkem. Dokud to neuděláš, zůstane mokré.
function dry() {
  const { pet } = game;
  const c = scene.catCenter();
  const r = stage.getBoundingClientRect();
  const towel = makeItem('towel', 'towel', { x: Math.min(c.x + 170, r.right - 60), y: c.y + 40 });
  toast(`Osuš ${w().acc} ručníkem.`);
  let progress = 0;
  let last = null;
  let lastRub = 0;

  draggable(towel, {
    onMove(x, y) {
      if (pet.wet && last && inRect(x, y, scene.catRect(), 10)) {
        progress += Math.hypot(x - last.x, y - last.y);
        const now = Date.now();
        if (now - lastRub > 180) {
          lastRub = now;
          fx({ x: x + (Math.random() * 60 - 30), y: y + (Math.random() * 40 - 20) }, 'drop');
          sound.purr(0.4);
        }
        if (progress > 900) {
          pet.wet = false;
          pet.bathAt = Date.now();
          towel.remove();
          game.mode = 'idle';
          bathTimer = setTimeout(() => scene.bath(false), 1200);
          sound.ok();
          showFace('happy', 2000);
          fx(scene.headPoint(), 'spark');
          petSays(`Jsem ${w().g('čisťoučká a suchá', 'čisťoučký a suchý')}! Děkuju.`);
          tally('washed');
          emit('washed');
          save();
        }
        render();
      }
      last = { x, y };
    },
    onDrop() { last = null; },
  });
}

// ---------- Uspat a probudit ----------
export function sleepButton() {
  if (game.pet.asleep) return wakeUp();
  if (game.mode === 'falling-asleep') { endMode(); petSays('Tak ještě nespím.'); return; }
  endMode();
  if (limit.wideAwake(game.pet)) {
    petSays(`Ještě nejsem ${w().g('unavená', 'unavený')}. Pojď si hrát!`, 4000);
    return;
  }
  if (game.pet.wet) {
    petSays(`Jsem ještě ${w().g('mokrá', 'mokrý')}. Nejdřív mě osuš.`, 4000);
    glow('wash');
    return;
  }
  // Zhasnout a zatáhnout závěsy je potřeba jen na noc, přes den ne.
  if (limit.nightTime()) {
    if (!data.lightOff) {
      toast('Nejdřív zhasni. Klepni na lampu.', 4000);
      return;
    }
    if (!data.curtains) {
      toast('Ještě zatáhni závěsy. Klepni na okno.', 4000);
      return;
    }
  }
  game.mode = 'falling-asleep';
  scene.moveCat('bed');
  toast(`${w().name} si lehá do pelíšku.`, 2000);
  sleepTimer = setTimeout(() => {
    game.mode = 'idle';
    game.pet.asleep = true;
    sound.lullaby();
    petSays(goodNight());
    emit('slept');
    save();
    render();
  }, 1800);
}

// Zvířátko usnulo samo, když byla hra v noci zavřená.
export function dozeOff() {
  endMode();
  scene.moveCat('bed');
}

export function wakeUp(auto = false) {
  game.pet.asleep = false;
  game.pet.wet = false; // za noc uschne
  data.lightOff = false;
  data.curtains = false;
  scene.moveCat('center');
  setTimeout(() => sound.meow(), 600);
  petSays(auto ? `${greeting()} ${w().g('Vyspala', 'Vyspal')} jsem se.` : limit.wokenEarly(w()) || greeting(), 4000);
  save();
  render();
}

// Dokud Emča nesplní úkoly, nejde v pokojíčku nic. Zvířátko jen řekne proč.
function tasksFirst() {
  if (limit.stage(game.pet) !== 'tasks') return false;
  petSays(limit.refusal(game.pet, w()), 4000);
  return true;
}

scene.lampHit.addEventListener('click', () => {
  if (!game.pet || tasksFirst()) return;
  sound.click();
  unglow();
  if (game.pet.asleep && data.lightOff) { wakeUp(); return; } // rozsvícení zvířátko probudí
  data.lightOff = !data.lightOff;
  if (data.lightOff) {
    toast('Zhasnuto.');
    if (!game.pet.asleep && (!limit.nightTime() || data.curtains)) glow('sleep');
  } else if (game.mode === 'falling-asleep' && limit.nightTime()) {
    endMode();
    toast('Při rozsvícené lampě se neusne.');
  } else toast('Rozsvíceno.');
  save();
  render();
});

scene.curtainHit.addEventListener('click', () => {
  if (!game.pet || tasksFirst()) return;
  if (game.pet.asleep) { toast(`Pst! ${w().name} spí.`); return; }
  sound.click();
  unglow();
  data.curtains = !data.curtains;
  if (data.curtains) {
    toast('Závěsy jsou zatažené.');
    if (data.lightOff) glow('sleep');
  } else if (game.mode === 'falling-asleep' && limit.nightTime()) {
    endMode();
    toast('Se závěsy dokořán se neusne.');
  } else toast('Závěsy jsou roztažené.');
  save();
  render();
});

// ---------- Hlazení a klepnutí na zvířátko ----------
let stroke = 0;
let strokeTotal = 0;
let lastPurr = 0;

function petStroke(x, y, dist) {
  if (!inRect(x, y, scene.catRect(), 10)) return;
  stroke += dist;
  strokeTotal += dist;
  if (stroke > 70) {
    stroke = 0;
    fx({ x, y }, 'heart');
    showFace('happy', 1500);
  }
  const now = Date.now();
  if (now - lastPurr > 1300) { sound.purr(1.3); lastPurr = now; }
  if (strokeTotal > 350) {
    strokeTotal = -100000; // jednou za pohlazení
    petSays(`${w().species === 'dog' ? 'Haf!' : 'Mrrr!'} Mám tě ${w().g('ráda', 'rád')}!`);
    emit('petted');
    emit('cat-tap');
    save();
  }
}

// ---------- Česání kartáčem ----------
// Kartáč se koupí v obchodě a leží na podlaze. Po klepnutí je z něj předmět k přetahování
// a česání funguje stejně jako hlazení prstem.
let brush = null;

function brushDown() {
  brush?.remove();
  brush = null;
  scene.holdBrush(false);
}

function takeBrush() {
  endMode();
  const from = scene.brushPoint();
  const c = scene.catCenter();
  const r = stage.getBoundingClientRect();
  brush = makeItem('brush', 'brush', { x: Math.max(c.x - 170, r.left + 60), y: Math.min(from.y, c.y + 40) });
  scene.holdBrush(true);
  toast(`Učeš ${w().acc} kartáčem.`);
  stroke = 0;
  strokeTotal = 0;
  let last = null;
  draggable(brush, {
    onMove(x, y) {
      if (last && !game.pet.asleep) petStroke(x, y, Math.hypot(x - last.x, y - last.y));
      last = { x, y };
    },
    onDrop() { last = null; stroke = 0; strokeTotal = 0; },
  });
}

scene.brushHit.addEventListener('click', () => {
  if (!game.pet || game.mode === 'falling-asleep' || tasksFirst()) return;
  if (game.pet.asleep) { toast(`Pst! ${w().name} spí.`); return; }
  sound.click();
  unglow();
  if (brush) brushDown();
  else takeBrush();
});

scene.closetHit.addEventListener('click', brushDown); // do skříně se s kartáčem v ruce nechodí

let catPointer = null;
let lastTap = 0;

noLoupe(scene.catHit);
scene.catHit.addEventListener('pointerdown', (e) => {
  if (!game.pet || game.mode === 'washing' || game.mode === 'feeding') return;
  e.preventDefault();
  if (game.mode === 'falling-asleep' || tasksFirst()) return;
  catPointer = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: Date.now(), moved: false };
  stroke = 0;
  strokeTotal = 0;
});

window.addEventListener('pointermove', (e) => {
  if (!catPointer || e.pointerId !== catPointer.id) return;
  const d = Math.hypot(e.clientX - catPointer.lx, e.clientY - catPointer.ly);
  if (Math.hypot(e.clientX - catPointer.x, e.clientY - catPointer.y) > 14) catPointer.moved = true;
  if (catPointer.moved && !game.pet.asleep) petStroke(e.clientX, e.clientY, d);
  catPointer.lx = e.clientX;
  catPointer.ly = e.clientY;
});

function catPointerEnd(e) {
  if (!catPointer || e.pointerId !== catPointer.id) return;
  const cp = catPointer;
  catPointer = null;
  if (cp.moved || Date.now() - cp.t > 500) return;

  // Krátké klepnutí
  if (game.pet.asleep) {
    toast(`Pst! ${w().name} spí.`);
    return;
  }
  const now = Date.now();
  if (now - lastTap < 380) {
    lastTap = 0;
    scene.jump();
    sound.meow(1.3);
    showFace('happy', 1200);
    fx(scene.headPoint(), 'paw');
  } else {
    lastTap = now;
    const sad = Pet.mood(game.pet) === 'sad';
    sad ? sound.sadMeow() : sound.meow();
    showFace('meow', 600);
    fx(scene.headPoint(), sad ? 'drop' : 'note');
    emit('cat-tap');
  }
}
window.addEventListener('pointerup', catPointerEnd);
window.addEventListener('pointercancel', catPointerEnd);
