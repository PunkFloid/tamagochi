// Ukládání hry do prohlížeče (localStorage). Žádný server.
//
// Struktura je připravená na 2. etapu (návštěvy mezi zvířátky):
//  - každé zařízení má své "deviceId",
//  - zvířátek může být víc (pole "pets"), každé má vlastní "id",
//  - "version" umožní v budoucnu bezpečně převést starý formát na nový.

const KEY = 'tamagochi.save';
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
    tasks: { done: [] },
    math: { feed: 1, shop: 1, stars: 0 }, // úrovně a hvězdičky za počítání
    settings: { sound: true },
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptySave();
    const data = JSON.parse(raw);
    return migrate(data);
  } catch (e) {
    console.warn('Uložená hra se nedala načíst, začínám znovu.', e);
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

export function reset() {
  localStorage.removeItem(KEY);
}

// Až se změní formát uložené hry, sem přibude převod ze staré verze.
function migrate(data) {
  const base = emptySave();
  const merged = { ...base, ...data };
  merged.math = { ...base.math, ...(data.math || {}) };
  merged.tasks = { ...base.tasks, ...(data.tasks || {}) };
  merged.settings = { ...base.settings, ...(data.settings || {}) };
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
    stats: { food: 80, energy: 80, clean: 90, fun: 70, love: 70 },
  };
}
