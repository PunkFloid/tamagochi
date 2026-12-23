// Deník: odznaky, nálezy z výletů a dny, které spolu dítě a zvířátko strávili. Bez stránky.

import { season } from './seasons.js';

const dayStart = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
// Kolikátý den jsou spolu (první den je 1).
export const daysTogether = (pet, now = Date.now()) => Math.max(1, Math.round((dayStart(now) - dayStart(pet.bornAt)) / 86400000) + 1);

export function isBirthday(pet, now = new Date()) {
  const b = new Date(pet.bornAt);
  return b.getFullYear() < now.getFullYear() && b.getMonth() === now.getMonth() && b.getDate() === now.getDate();
}

// Odznaky: count = počítadlo, goal = kolik je potřeba.
export const BADGES = [
  { id: 'solved10', icon: 'coin', name: 'Počtář', about: '10 příkladů na první pokus', count: 'solved', goal: 10 },
  { id: 'solved50', icon: 'coin', name: 'Mistr počtů', about: '50 příkladů na první pokus', count: 'solved', goal: 50 },
  { id: 'solved200', icon: 'coin', name: 'Hvězda matematiky', about: '200 příkladů na první pokus', count: 'solved', goal: 200 },
  { id: 'cz15', icon: 'letter', name: 'Znalec písmen', about: '15 dveří v bludišti na první pokus', count: 'cz', goal: 15 },
  { id: 'cz60', icon: 'letter', name: 'Mistr češtiny', about: '60 dveří v bludišti na první pokus', count: 'cz', goal: 60 },
  { id: 'trip3', icon: 'boot', name: 'Výletník', about: '3 výlety', count: 'trips', goal: 3 },
  { id: 'trip20', icon: 'boot', name: 'Cestovatel', about: '20 výletů', count: 'trips', goal: 20 },
  { id: 'game10', icon: 'yarn', name: 'Hráč', about: '10 dohraných her', count: 'games', goal: 10 },
  { id: 'job10', icon: 'icecream', name: 'Pracant', about: '10 brigád', count: 'jobs', goal: 10 },
  { id: 'wash10', icon: 'sponge', name: 'Čistotka', about: '10 koupelí', count: 'washed', goal: 10 },
  { id: 'days7', icon: 'heart', name: 'Týden spolu', about: '7 dní od začátku', count: 'days', goal: 7 },
  { id: 'days30', icon: 'heart', name: 'Měsíc spolu', about: '30 dní od začátku', count: 'days', goal: 30 },
  { id: 'days100', icon: 'heart', name: 'Sto dní spolu', about: '100 dní od začátku', count: 'days', goal: 100 },
  { id: 'finds12', icon: 'paw', name: 'Sběratel', about: 'všech 12 nálezů z výletů', count: 'finds', goal: 12 },
];

export function badgeValue(b, data, pet) {
  if (b.count === 'days') return daysTogether(pet);
  if (b.count === 'finds') return Object.keys(data.finds).length;
  return data.counts[b.count] || 0;
}

export const newBadges = (data, pet) => BADGES.filter((b) => !data.badges.includes(b.id) && badgeValue(b, data, pet) >= b.goal);

// Nálezy z výletů: [co, koho/co, období]
export const FINDS = {
  cone: { name: 'šiška', acc: 'šišku', season: 'winter' },
  feather: { name: 'pírko', acc: 'pírko', season: 'winter' },
  stone: { name: 'kamínek', acc: 'hladký kamínek', season: 'winter' },
  snowdrop: { name: 'sněženka', acc: 'sněženku', season: 'spring' },
  dandelion: { name: 'pampeliška', acc: 'pampelišku', season: 'spring' },
  clover: { name: 'čtyřlístek', acc: 'čtyřlístek', season: 'spring' },
  shell: { name: 'mušle', acc: 'mušli', season: 'summer' },
  strawberry: { name: 'jahoda', acc: 'jahodu', season: 'summer' },
  wheat: { name: 'klas', acc: 'klas', season: 'summer' },
  chestnut: { name: 'kaštan', acc: 'kaštan', season: 'autumn' },
  acorn: { name: 'žalud', acc: 'žalud', season: 'autumn' },
  leaf: { name: 'barevný list', acc: 'barevný list', season: 'autumn' },
};

// Co se na výletě najde: nejdřív to, co z tohoto období ještě chybí.
export function pickFind(finds, now = new Date()) {
  const here = Object.keys(FINDS).filter((id) => FINDS[id].season === season(now));
  const fresh = here.filter((id) => !finds[id]);
  const list = fresh.length ? fresh : here;
  return list[Math.floor(Math.random() * list.length)];
}
