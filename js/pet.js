// Pravidla péče o zvířátko: jak rychle ubývají potřeby a jakou má náladu.
// Zvířátko nikdy neumře. Když se o něj nikdo nestará, je jen smutné.

export const NEEDS = ['food', 'energy', 'clean', 'fun'];
// Od téhle hodnoty už zvířátko nechce jíst, spát ani se koupat (hrát si chce vždycky).
export const FULL = 85;

// Ukazatele nahoře. Spokojenost se nepočítá sama pro sebe, je to průměr ostatních.
export const STATS = [
  { key: 'food',   icon: 'fish',  label: 'Jídlo' },
  { key: 'energy', icon: 'zzz',   label: 'Spánek' },
  { key: 'clean',  icon: 'drop',  label: 'Čistota' },
  { key: 'fun',    icon: 'yarn',  label: 'Hraní' },
  { key: 'joy',    icon: 'smile', label: 'Spokojenost' },
];

// Kolik bodů za hodinu ubude (body jsou 0–100).
// Za den bez péče je zvířátko smutné, ale nic horšího se nestane.
const DECAY_PER_HOUR = { food: 5, energy: 3, clean: 2.5, fun: 4 };

// Během spánku: energie přibývá, ostatní ubývá pomaleji.
const SLEEP_ENERGY_PER_HOUR = 30;
const SLEEP_DECAY_FACTOR = 0.4;

// Když spí a hra je otevřená, dobije se rychleji, ať se dítě nenudí.
export const SLEEP_ENERGY_PER_SECOND_LIVE = 0.35;

const clamp = (v) => Math.max(0, Math.min(100, v));

// Ubývání jídla, čistoty a hraní. Spánek se počítá zvlášť.
export function needs(pet, hours) {
  const factor = pet.asleep ? SLEEP_DECAY_FACTOR : 1;
  for (const k of ['food', 'clean', 'fun']) {
    pet.stats[k] = clamp(pet.stats[k] - DECAY_PER_HOUR[k] * hours * factor);
  }
}

// Přepočítá potřeby podle toho, kolik času uběhlo od posledně.
export function tick(pet, now = Date.now(), live = false) {
  const ms = Math.max(0, now - pet.lastUpdate);
  // Ochrana: maximálně 7 dní najednou (třeba po prázdninách).
  const hours = Math.min(ms, 7 * 24 * 3600 * 1000) / 3600000;
  const s = pet.stats;
  needs(pet, hours);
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

// Hodnota ukazatele. Spokojenost se skládá z ostatních potřeb: je to jejich průměr.
export function value(pet, key) {
  if (key !== 'joy') return pet.stats[key];
  return Math.round(NEEDS.reduce((a, k) => a + pet.stats[k], 0) / NEEDS.length);
}

// Po výletě je zvířátko od bláta a potřebuje umýt. Na koupel se pak nemusí čekat ani s limity.
export function getMuddy(pet) {
  pet.stats.clean = clamp(Math.min(pet.stats.clean - 40, 25));
  pet.wet = false;
  pet.muddy = true;
}

export const full = (pet, key) => pet.stats[key] >= FULL;

// Celková nálada: 'happy' | 'ok' | 'sad'. Řídí se jen ukazatelem Spokojenost,
// aby tvář zvířátka odpovídala tomu, co dítě vidí nahoře.
export function mood(pet) {
  const joy = value(pet, 'joy');
  if (joy < 40) return 'sad';
  if (joy >= 70) return 'happy';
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
