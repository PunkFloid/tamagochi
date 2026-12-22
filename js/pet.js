// Pravidla péče o zvířátko: jak rychle ubývají potřeby a jakou má náladu.
// Zvířátko nikdy neumře. Když se o něj nikdo nestará, je jen smutné.

export const NEEDS = ['food', 'energy', 'clean', 'fun'];
// Od téhle hodnoty už zvířátko nechce jíst, spát ani se koupat (hrát si chce vždycky).
export const FULL = 85;

// Ukazatele nahoře. Štěstí se nepočítá samo pro sebe, skládá se z péče a hlazení.
export const STATS = [
  { key: 'food',   icon: 'fish',  label: 'Jídlo' },
  { key: 'energy', icon: 'zzz',   label: 'Spánek' },
  { key: 'clean',  icon: 'drop',  label: 'Čistota' },
  { key: 'fun',    icon: 'yarn',  label: 'Hraní' },
  { key: 'joy',    icon: 'heart', label: 'Štěstí' },
];

// Kolik bodů za hodinu ubude (body jsou 0–100).
// Za den bez péče je zvířátko smutné, ale nic horšího se nestane.
const DECAY_PER_HOUR = { food: 5, energy: 3, clean: 2.5, fun: 4, love: 4 };

// Během spánku: energie přibývá, ostatní ubývá pomaleji.
const SLEEP_ENERGY_PER_HOUR = 30;
const SLEEP_DECAY_FACTOR = 0.4;

// Když spí a hra je otevřená, dobije se rychleji, ať se dítě nenudí.
export const SLEEP_ENERGY_PER_SECOND_LIVE = 0.35;

const clamp = (v) => Math.max(0, Math.min(100, v));

// Přepočítá potřeby podle toho, kolik času uběhlo od posledně.
export function tick(pet, now = Date.now(), live = false) {
  const ms = Math.max(0, now - pet.lastUpdate);
  // Ochrana: maximálně 7 dní najednou (třeba po prázdninách).
  const hours = Math.min(ms, 7 * 24 * 3600 * 1000) / 3600000;
  const s = pet.stats;
  const factor = pet.asleep ? SLEEP_DECAY_FACTOR : 1;

  for (const k of Object.keys(DECAY_PER_HOUR)) {
    if (k === 'energy') continue;
    s[k] = clamp(s[k] - DECAY_PER_HOUR[k] * hours * factor);
  }
  if (pet.asleep) {
    const gain = live
      ? SLEEP_ENERGY_PER_SECOND_LIVE * (ms / 1000)
      : SLEEP_ENERGY_PER_HOUR * hours;
    s.energy = clamp(s.energy + gain);
  } else {
    s.energy = clamp(s.energy - DECAY_PER_HOUR.energy * hours);
  }
  pet.lastUpdate = now;
}

export function add(pet, key, amount) {
  pet.stats[key] = clamp(pet.stats[key] + amount);
}

// Hodnota ukazatele. Štěstí jsou ze tří čtvrtin potřeby a ze čtvrtiny hlazení (love).
export function value(pet, key) {
  if (key !== 'joy') return pet.stats[key];
  const care = NEEDS.reduce((a, k) => a + pet.stats[k], 0) / NEEDS.length;
  return Math.round(care * 0.75 + pet.stats.love * 0.25);
}

export const full = (pet, key) => pet.stats[key] >= FULL;

// Celková nálada: 'happy' | 'ok' | 'sad'
export function mood(pet) {
  const vals = NEEDS.map((k) => pet.stats[k]);
  const min = Math.min(...vals);
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  if (min < 20 || avg < 40) return 'sad';
  if (avg >= 70 && min >= 40) return 'happy';
  return 'ok';
}

// Co zvířátko nejvíc potřebuje (nebo null, když je spokojené).
export function biggestNeed(pet) {
  let worst = null;
  for (const key of NEEDS) {
    if (pet.asleep && key === 'energy') continue;
    if (pet.stats[key] < 45 && (!worst || pet.stats[key] < pet.stats[worst])) worst = key;
  }
  return worst;
}

// Obrázek do bublinky podle potřeby (názvy ikon z px.js).
export const NEED_PICTURE = {
  food: 'fish',
  energy: 'bed',
  clean: 'sponge',
  fun: 'yarn',
};
