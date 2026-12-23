// Ukládání hry do prohlížeče (localStorage). Žádný server.
//
// Struktura je připravená na 2. etapu (návštěvy mezi zvířátky):
//  - každé zařízení má své "deviceId",
//  - zvířátek může být víc (pole "pets"), každé má vlastní "id",
//  - "version" umožní v budoucnu bezpečně převést starý formát na nový.

import { countOld, keepCups } from './goals.js';

const KEY = 'tamagochi.save';
const BACKUP = 'tamagochi.backup'; // poslední hra, která se dala v pořádku načíst
const BROKEN = 'tamagochi.broken'; // nečitelná hra, ať se dá případně zachránit
const VERSION = 1;

function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function emptySave() {
  return {
    version: VERSION,
    deviceId: newId(),
    createdAt: Date.now(),
    activePetId: null,
    pets: [],
    colors: 2,   // verze barev zvířátek
    tasks: { done: [], progress: {} }, // progress: kolikrát už se povedlo u úkolů "několikrát"
    math: { v: 2, feed: 2, shop: 2 }, // obtížnost počítání (1–3)
    points: 0,   // kolik odměn už dítě dostalo (skříň, vánoční ozdoby)
    starSize: 2, // jen kvůli převodu starých her
    currency: 2, // 2 = všechno je v korunách, dřív byly vedle nich hvězdičky
    money: 80,   // koruny v peněžence
    stock: { food: 0, milk: 0, treat: 0, shampoo: 0 }, // zásoby doma
    prices: {},  // ceny, které jsou teď v obchodě
    basket: null, // rozdělaný nákup
    job: null,   // rozdělaná brigáda
    guests: [],  // zákazníci, kteří byli u stánku naposledy
    room: { owned: [], use: {}, hidden: [] }, // věci do pokojíčku
    quiz: { seen: [], pairs: [], sudoku: [] }, // nedávné otázky, dvojice z pexesa a sudoku, ať se neopakují
    mazes: 0,    // kolik bludišť už dítě došlo, podle toho se ztěžují
    counts: {},  // počítadla do deníku
    badges: [],  // získané odznaky
    wins: {},    // výhry v jednotlivých hrách, dávají poháry
    cupSteps: 2, // 2 = poháry za 10, 25 a 50 výher, dřív 5, 15 a 60
    stickers: [], // samolepky z výletů
    visits: {},  // kolikrát byl který zákazník obsloužený
    album: [],   // kompletní zvířátka: [{ pet, game }], game je celá jejich uložená hra
    settings: { sound: true },
  };
}

function read(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  const data = JSON.parse(raw);
  if (!data || !Array.isArray(data.pets)) throw new Error('V uložené hře chybí zvířátka.');
  return { raw, data: migrate(data) };
}

// Když se uložená hra nedá přečíst, použije se záloha. Nečitelná hra se odloží stranou, nepřepíše se.
export function load() {
  try {
    const found = read(KEY);
    if (!found) return emptySave();
    if (found.data.pets.length) localStorage.setItem(BACKUP, found.raw);
    return found.data;
  } catch (e) {
    console.warn('Uložená hra se nedala načíst, zkouším zálohu.', e);
  }
  try {
    localStorage.setItem(BROKEN, localStorage.getItem(KEY));
    return read(BACKUP)?.data || emptySave();
  } catch (e) {
    console.warn('Nešla načíst ani záloha, začínám znovu.', e);
    return emptySave();
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Hru se nepodařilo uložit.', e);
  }
}

// Nová hra s novým zvířátkem. Zůstane album, zvuk, obtížnost počítání a bludiště a nedávné otázky.
export function startNew(data, pet) {
  const { album, ...old } = data;
  save({
    ...emptySave(), deviceId: data.deviceId, settings: data.settings, math: data.math, quiz: data.quiz, mazes: data.mazes,
    album: [...album, { pet, game: old }],
  });
}

export function reset() {
  localStorage.removeItem(KEY);
}

const OLD_DECORATIONS = ['picture', 'plant', 'neckbow', 'rug', 'lights', 'pillow', 'mouse', 'stars', 'post', 'balloons', 'clock', 'cake'];

// Dřív byly hvězdičky (dva dílky = hvězdička) a zvlášť koruny. Ceny jsou teď 25krát větší číslo
// než dřív v hvězdičkách, takže se za převedené peníze dá koupit přesně to samé.
function toOneCurrency(merged, data) {
  const stars = Math.max(0, Math.floor(merged.points / 2) - (merged.spent || 0));
  merged.money = (data.money ?? 80) + stars * 25 + (merged.points % 2) * 10;
  merged.stock = {
    ...emptySave().stock,
    food: (data.pets || []).some((p) => p.hasFood) ? 1 : 0,
    shampoo: data.shampoo || 0,
  };
  if (merged.job) merged.job = { ...merged.job, pay: null };
  for (const pet of merged.pets || []) delete pet.hasFood;
  for (const k of ['spent', 'shampoo', 'shopping', 'today']) delete merged[k];
  merged.currency = 2;
}

// Až se změní formát uložené hry, sem přibude převod ze staré verze.
export function migrate(data) {
  const base = emptySave();
  const merged = { ...base, ...data };
  merged.math = { ...base.math, ...(data.math || {}) };
  merged.tasks = { ...base.tasks, ...(data.tasks || {}) };
  merged.settings = { ...base.settings, ...(data.settings || {}) };
  // Starší uložená hra: za každý splněný úkol a kolo byla celá hvězdička, ta zůstane.
  if (data.points === undefined) merged.points = (merged.tasks.done.length + (data.math?.stars || 0)) * 2;
  // Verze, kde bylo na hvězdičku pět dílků: hvězdičky zůstanou, rozdělaný dílek taky.
  else if (!data.starSize) merged.points = Math.floor(data.points / 5) * 2 + (data.points % 5 >= 2 ? 1 : 0);
  merged.starSize = 2;
  // Úrovně z lehčí verze počítání se nepřenášejí.
  if (data.math?.v !== 2) merged.math = base.math;
  // Dřív přibývaly ozdoby samy s hvězdičkami. Co už v pokojíčku je, to zůstane.
  if (!data.room) {
    const stars = Math.floor(merged.points / 2);
    merged.room.owned = OLD_DECORATIONS.slice(0, stars).filter((id) => id !== 'neckbow');
    if (merged.room.owned.includes('rug')) merged.room.use.rug = 'rug';
    if (stars >= 3) { // mašlička na krk je teď oblečení ve skříni
      merged.wardrobe = merged.wardrobe || { base: 0, owned: [] };
      if (!merged.wardrobe.owned.includes('neckbow')) merged.wardrobe.owned.push('neckbow');
      for (const pet of merged.pets) if (!pet.wear?.neck) pet.wear = { ...pet.wear, neck: 'neckbow' };
    }
    merged.spent = merged.wardrobe?.spent || 0;
  }
  if (!data.currency) toOneCurrency(merged, data);
  if (!data.colors) {
    // Dřív měli psi pod stejnou barvou jiný odstín než kočky. Založeným psům zůstane, jak vypadali.
    const keep = (pet) => {
      if (pet?.species !== 'dog') return;
      pet.color = { orange: 'brown', grey: 'gold' }[pet.color] || pet.color;
    };
    merged.pets.forEach(keep);
    for (const one of merged.album || []) {
      keep(one.pet);
      one.game?.pets?.forEach(keep);
    }
  }
  merged.colors = 2;
  if (!data.stickers) countOld(merged);
  else if (!data.cupSteps) keepCups(merged);
  merged.cupSteps = 2;
  merged.version = VERSION;
  return merged;
}

export function createPet({ species, name, gender, color }) {
  const now = Date.now();
  return {
    id: newId(),
    species,          // 'cat' – později třeba 'dog', 'bunny'…
    name,
    gender,           // 'f' = kočička, 'm' = kocourek
    color,
    bornAt: now,
    lastUpdate: now,
    asleep: false,
    stats: { food: 80, energy: 80, clean: 80, fun: 70 },
  };
}
