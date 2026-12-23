// Velké cíle: poháry ve hrách, album samolepek z výletů a stálí hosté zmrzlinárny. Kdo splní všechny tři,
// má kompletní zvířátko. Žádné hodiny se nepočítají: počty jsou takové, že i rychlé dítě, které nic nesplete,
// hraje asi 11 hodin. Hlídá to zkouška "velké cíle" v tests/pravidla.test.js, kde jsou i změřené časy. Bez stránky.

import { STICKERS } from './stickers.js';
import { PEOPLE } from './mathgen.js';

// ---------- Čísla, která jde snadno změnit ----------
export const CUPS = [10, 25, 50]; // kolik výher je potřeba na bronzový, stříbrný a zlatý pohár
export const REGULAR = 10;       // po kolika obslouženích je ze zákazníka stálý host

// ---------- Poháry ----------
// id = událost, kterou hra končí (event ve won())
export const GAMES = [
  ['maze', 'Bludiště'], ['catch', 'Chytání písmen'], ['pairs', 'Pexeso'],
  ['clouds', 'Skákání po obláčcích'], ['sudoku', 'Sudoku'], ['detective', 'Detektiv'],
];
export const CUP_NAMES = ['', 'bronzový', 'stříbrný', 'zlatý'];

export const winsOf = (data, id) => data.wins?.[id] || 0;
export const cupOf = (data, id) => CUPS.filter((need) => winsOf(data, id) >= need).length; // 0 až 3
// Těžkost kol 1 až 3: s bronzovým pohárem přijdou těžší, se stříbrným nejtěžší.
export const gameLevel = (data, id) => Math.min(CUPS.length, cupOf(data, id) + 1);
// Kolik výher chybí do dalšího poháru (0 = už je zlatý).
export function toNextCup(data, id) {
  const need = CUPS[cupOf(data, id)];
  return need ? need - winsOf(data, id) : 0;
}

// ---------- Stálí hosté ----------
export const visitsOf = (data, who) => data.visits?.[who] || 0;
export const isRegular = (data, who) => visitsOf(data, who) >= REGULAR;

// ---------- Kompletní zvířátko ----------
export function completion(data) {
  const rows = [
    ['Poháry', GAMES.reduce((sum, [id]) => sum + cupOf(data, id), 0), GAMES.length * CUPS.length],
    ['Samolepky', data.stickers.length, Object.keys(STICKERS).length],
    ['Stálí hosté', PEOPLE.filter((who) => isRegular(data, who)).length, PEOPLE.length],
  ];
  return { rows, ready: rows.every(([, have, need]) => have >= need) };
}

// Chvíli stačilo na bronzový pohár 5 a na stříbrný 15 výher. Kdo už takový pohár má, tomu se výhry dorovnají.
export function keepCups(merged) {
  const [bronze, silver] = CUPS;
  for (const [id, n] of Object.entries(merged.wins)) {
    merged.wins[id] = Math.max(n, n >= 15 ? silver : n >= 5 ? bronze : 0);
  }
}

// Hra z doby před velkými cíli: co už dítě udělalo, to se započítá.
export function countOld(merged) {
  const { games = 0, trips = 0, jobs = 0 } = merged.counts;
  const spread = (n, ids) => Object.fromEntries(ids.map((id, i) => [id, Math.floor(n / ids.length) + (i < n % ids.length ? 1 : 0)]));
  // Ví se jen, kolik her bylo celkem. Ostatní tři hry jsou nové, tak se rozdělí mezi tyhle.
  const old = spread(games, ['maze', 'catch', 'pairs']);
  merged.wins = { ...old, ...merged.wins };
  for (const id in old) merged.wins[id] = Math.max(old[id], merged.wins[id]);
  merged.visits = spread(jobs * 3, PEOPLE); // na každé brigádě byli tři zákazníci
  const found = Object.keys(merged.finds || {}).filter((id) => STICKERS[id]);
  const rest = Object.keys(STICKERS).filter((id) => !found.includes(id));
  merged.stickers = [...found, ...rest.slice(0, Math.max(0, trips - found.length))];
  delete merged.finds;
}
