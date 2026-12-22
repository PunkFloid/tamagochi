// Tempo hry: všechno splnit, posbírat a koupit jde nejdřív za týden pravidelného hraní. Bez stránky.

import { TASKS, WAIT_TASKS, currentTask } from './tasks.js';
import { forSale, price } from './clothes.js';
import { daysTogether } from './diary.js';
import { dayKey } from './daily.js';

// ---------- Čísla, která jde snadno změnit ----------
export const NEW_PER_DAY = 3;      // kolik nových hlavních úkolů jde splnit za den
export const REPEATS_PER_DAY = 2;  // kolik starších úkolů se za den může vrátit
export const REPEAT_AFTER = 2;     // za kolik dní se stejný úkol smí vrátit
export const PRACTICE_PER_DAY = 6; // kolik dílků za den je z příkladů, her a výletů (za úkoly jsou navíc)
export const DAYS = 8;             // nejdřív kolikátý den může být zvířátko kompletní (8. den = po týdnu)

// Tyhle úkoly se nevrací: nákup nejde opakovat donekonečna a našetřeno už je.
const ONCE = ['newwear', 'newroom', 'save5'];

const dayNumber = (now) => Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);

// Co se dnes už stihlo. Každý den začíná od nuly.
export function today(data, now = new Date()) {
  const day = dayKey(now);
  if (data.today?.day !== day) data.today = { day, fresh: 0, repeats: 0, practice: 0 };
  return data.today;
}

// Nový hlavní úkol, nebo null, když jsou dnešní nové už splněné.
export function newTask(data, now = new Date()) {
  return today(data, now).fresh < NEW_PER_DAY ? currentTask(data.tasks.done) : null;
}

// Starší úkol na zopakování. Vybere se ten, který se nejdéle neplnil.
export function repeatTask(data, now = new Date()) {
  if (newTask(data, now) || today(data, now).repeats >= REPEATS_PER_DAY) return null;
  const { when = {} } = data.tasks;
  const n = dayNumber(now);
  const ready = TASKS.filter((t) => data.tasks.done.includes(t.id) && !ONCE.includes(t.id) && n - (when[t.id] ?? 0) >= REPEAT_AFTER);
  ready.sort((a, b) => (when[a.id] ?? 0) - (when[b.id] ?? 0));
  const t = ready[0] || null;
  if (t && data.repeat?.id !== t.id) data.repeat = { id: t.id, done: [], progress: {} };
  return t;
}

// Zapíše splněný hlavní úkol (nový, nebo zopakovaný).
export function taskDone(data, id, repeated, now = new Date()) {
  data.tasks.when = { ...data.tasks.when, [id]: dayNumber(now) };
  today(data, now)[repeated ? 'repeats' : 'fresh']++;
  if (repeated) data.repeat = null;
}

// Smí se ještě dnes získat dílek za příklad, hru nebo výlet?
export function practice(data, now = new Date()) {
  const t = today(data, now);
  if (t.practice >= PRACTICE_PER_DAY) return false;
  t.practice++;
  return true;
}

// ---------- Kompletní zvířátko ----------
// Hvězdičky: přesně na všechno oblečení a jednu věc do pokojíčku, kterou chce úkol.
export const starGoal = (gender) => forSale(gender).reduce((sum, id) => sum + price(id), 0) + 1;

export function completion(data, pet, now = Date.now()) {
  const tasks = [...TASKS, ...WAIT_TASKS];
  const clothes = forSale(pet.gender);
  const goal = starGoal(pet.gender);
  const rows = [
    ['Úkoly', tasks.filter((t) => data.tasks.done.includes(t.id)).length, tasks.length],
    ['Hvězdičky', Math.min(goal, Math.floor(data.points / data.starSize)), goal],
    ['Oblečení', clothes.filter((id) => data.wardrobe?.owned.includes(id)).length, clothes.length],
    ['Dny spolu', Math.min(DAYS, daysTogether(pet, now)), DAYS],
  ];
  return { rows, ready: rows.every(([, have, need]) => have >= need) };
}
