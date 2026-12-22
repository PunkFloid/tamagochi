// Odměny: peníze, vánoční ozdoby, skříň, odznaky a počítadla do deníku.

import { data, game, save } from './state.js';
import { scene } from './ui.js';
import { xmasSeason, XMAS_TEXTS } from './xmas.js';
import { STEP, FREE } from './clothes.js';
import { newBadges } from './diary.js';
import { earn } from './pace.js';

// ---------- Peníze ----------
// Koruny jsou jediná měna: za úkoly, hry, výlety a brigády přibývají, v obchodě se utrácí.
export const REWARD = 10; // koruny za úkol, hru bez chyby nebo výlet bez chyby
export const balance = () => data.money;

// Zprávy čekají ve frontě, dokud není vidět pokojíček (ukazuje je progress.js).
export const news = [];
export const tell = (text, star = false, icon = 'coin') => news.push({ text, star, icon });

// Odměna. Počet odměn (points) rozhoduje o skříni a vánočních ozdobách.
export function addPoint(money = REWARD) {
  const xmasBefore = xmasCount();
  data.points++;
  data.money += money;
  const xmas = xmasCount();
  if (xmas > xmasBefore) tell(XMAS_TEXTS[xmas - 1], false, 'spark');
  scene.showXmas(xmas);
  save();
}

// Koruny za hru, výlet nebo brigádu. Vrátí false, když už se jich dnes víc vydělat nedá.
export function addEarned(money = REWARD) {
  if (earn(data, money)) { addPoint(money); return true; }
  if (!data.today.told) {
    data.today.told = true;
    tell('Víc peněz se dnes hrou vydělat nedá. Na brigádě teď dostaneš jídlo.', false, 'sun');
  }
  return false;
}

export function spend(money) {
  data.money -= money;
  save();
}

// ---------- Vánoce ----------
// Ozdoby se počítají od odměn získaných od chvíle, kdy letošní Vánoce začaly.
// Vrátí počet ozdob, nebo null mimo vánoční čas.
export function xmasCount() {
  const year = xmasSeason();
  if (year === null) return null;
  if (data.xmas?.year !== year) {
    data.xmas = { year, base: data.points };
    save();
  }
  return Math.min(XMAS_TEXTS.length, data.points - data.xmas.base);
}

// ---------- Skříň ----------
// Objeví se po několika odměnách. Oblečení se v ní kupuje.
export const hasCloset = () => !!data.wardrobe?.owned.includes('collar');

export function syncWardrobe() {
  if (!data.wardrobe) {
    data.wardrobe = { base: data.points, owned: [] };
    save();
  }
  const { base, owned } = data.wardrobe;
  const want = data.points - base >= STEP ? [...FREE] : [];
  if ((xmasCount() ?? 0) >= 2) want.push('santa');
  const fresh = want.filter((id) => !owned.includes(id));
  if (!fresh.length) return;
  owned.push(...fresh);
  if (fresh.includes('santa')) game.pet.wear = { ...game.pet.wear, head: 'santa' };
  save();
  scene.setPet(game.pet);
  const newCloset = fresh.includes('collar');
  scene.showCloset(hasCloset(), newCloset);
  if (newCloset) tell('V pokojíčku je nová skříň! Můžeš si v ní koupit oblečení.');
}

// ---------- Počítadla a odznaky do deníku ----------
export function tally(key) {
  data.counts[key] = (data.counts[key] || 0) + 1;
  checkBadges();
}

export function checkBadges() {
  for (const b of newBadges(data, game.pet)) {
    data.badges.push(b.id);
    tell(`Nový odznak v deníku: ${b.name}!`, true, b.icon);
  }
}
