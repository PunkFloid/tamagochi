// Odměny: dílky, hvězdičky, vánoční ozdoby, skříň, odznaky a počítadla do deníku.

import { data, game, save } from './state.js';
import { scene } from './ui.js';
import { xmasSeason, XMAS_TEXTS } from './xmas.js';
import { STEP, FREE } from './clothes.js';
import { newBadges } from './diary.js';
import { practice } from './pace.js';

// ---------- Hvězdičky ----------
// Každý splněný úkol i každý příklad napoprvé je jeden dílek. Dva dílky jsou hvězdička.
export const STAR_SIZE = 2;
export const starCount = () => Math.floor(data.points / STAR_SIZE);
// Hvězdičky, které ještě nejsou utracené.
export const balance = () => starCount() - data.spent;
export const starWord = (n) => (n === 1 ? 'hvězdička' : n >= 2 && n <= 4 ? 'hvězdičky' : 'hvězdiček');
export const pips = () => `<span class="pips">${Array.from({ length: STAR_SIZE }, (_, k) => `<i class="${k < data.points % STAR_SIZE ? 'on' : ''}"></i>`).join('')}</span>`;

// Zprávy čekají ve frontě, dokud není vidět pokojíček (ukazuje je progress.js).
export const news = [];
export const tell = (text, star = false, icon = 'star') => news.push({ text, star, icon });

// Přičte dílek. Vrátí true, když se dokončila celá hvězdička.
export function addPoint() {
  const before = starCount();
  const xmasBefore = xmasCount();
  data.points++;
  const xmas = xmasCount();
  if (xmas > xmasBefore) tell(XMAS_TEXTS[xmas - 1], false, 'spark');
  scene.showXmas(xmas);
  save();
  return starCount() > before;
}

// Dílek za příklad, hru nebo výlet. Za den jich je jen několik, zbytek hvězdiček je za úkoly.
// Vrátí false, když už jsou dnešní vyčerpané.
export function addPractice() {
  if (practice(data)) { addPoint(); return true; }
  if (!data.today.told) {
    data.today.told = true;
    tell('Za příklady, hry a výlety už máš dnes všechny dílky. Další budou zítra.', false, 'sun');
  }
  return false;
}

export function spend(stars) {
  data.spent += stars;
  save();
}

// ---------- Vánoce ----------
// Ozdoby se počítají od dílků získaných od chvíle, kdy letošní Vánoce začaly.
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
// Objeví se po několika dílcích. Oblečení se v ní kupuje za hvězdičky.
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
  if (newCloset) tell('V pokojíčku je nová skříň! Za hvězdičky si v ní můžeš koupit oblečení.');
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
