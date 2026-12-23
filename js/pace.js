// Tempo hry. S limity jde všechno splnit, posbírat a koupit nejdřív za 14 hodin hraní, tedy asi za týden.
// Bez limitů žádné denní stropy nejsou a splněné úkoly se vrací už po dvou hodinách. Bez stránky.

import * as limit from './limit.js';
import { TASKS, WAIT_TASKS, currentTask } from './tasks.js';
import { forSale } from './clothes.js';
import { daysTogether } from './diary.js';
import { dayKey } from './daily.js';

// ---------- Čísla, která jde snadno změnit (platí jen s limity) ----------
export const NEW_PER_DAY = 3;      // kolik nových hlavních úkolů jde splnit za den
export const REPEATS_PER_DAY = 2;  // kolik starších úkolů se za den může vrátit
export const REPEAT_AFTER = 2;     // za kolik dní se stejný úkol smí vrátit
export const HOURS_PER_DAY = 2;    // kolik hodin se dá za den nejvýš odehrát (přibližně, zbytek dne zvířátko spí)
export const HOURS = 7 * HOURS_PER_DAY; // po kolika hodinách hraní může být zvířátko nejdřív kompletní

export const REPEAT_HOURS = 2;     // bez limitů: za kolik hodin se stejný úkol smí vrátit

// Tyhle úkoly se nevrací: nákup nejde opakovat donekonečna a našetřeno už je.
const ONCE = ['newwear', 'newroom', 'save5'];

// Jedna hra pořád dokola: po tolika dohraných kolech za sebou zvířátko omrzí a chce jinou.
export const BORED_AFTER = 3;

const HOUR = 3600000;
const dayNumber = (now) => Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);

// Co se dnes už stihlo. Každý den začíná od nuly.
export function today(data, now = new Date()) {
  const day = dayKey(now);
  if (data.today?.day !== day) data.today = { day, fresh: 0, repeats: 0 };
  return data.today;
}

// Nový hlavní úkol, nebo null, když jsou dnešní nové už splněné.
export function newTask(data, now = new Date()) {
  return !limit.isOn() || today(data, now).fresh < NEW_PER_DAY ? currentTask(data.tasks.done) : null;
}

// Starší úkol na zopakování. Vybere se ten, který se nejdéle neplnil.
export function repeatTask(data, now = new Date()) {
  if (newTask(data, now) || (limit.isOn() && today(data, now).repeats >= REPEATS_PER_DAY)) return null;
  const { when = {} } = data.tasks; // kdy byl který úkol naposledy splněný
  const rested = (t) => (limit.isOn()
    ? dayNumber(now) - dayNumber(new Date(when[t.id] ?? 0)) >= REPEAT_AFTER
    : now - (when[t.id] ?? 0) >= REPEAT_HOURS * 3600000);
  const ready = TASKS.filter((t) => data.tasks.done.includes(t.id) && !ONCE.includes(t.id) && rested(t));
  ready.sort((a, b) => (when[a.id] ?? 0) - (when[b.id] ?? 0));
  const t = ready[0] || null;
  if (t && data.repeat?.id !== t.id) data.repeat = { id: t.id, done: [], progress: {} };
  return t;
}

// Zapíše splněný hlavní úkol (nový, nebo zopakovaný).
export function taskDone(data, id, repeated, now = new Date()) {
  data.tasks.when = { ...data.tasks.when, [id]: now.getTime() };
  today(data, now)[repeated ? 'repeats' : 'fresh']++;
  if (repeated) data.repeat = null;
}

// ---------- Omrzelá hra ----------
// Počítají se jen dohraná kola. Jiná dohraná hra nebo nový den počítání smaže.
const inRow = (data, name, now) => (data.streak?.name === name && data.streak.day === dayKey(now) ? data.streak.n : 0);
export const boredOf = (data, name, now = new Date()) => inRow(data, name, now) >= BORED_AFTER;
export function gamePlayed(data, name, now = new Date()) {
  data.streak = { name, n: inRow(data, name, now) + 1, day: dayKey(now) };
}

// ---------- Odehraný čas ----------
// pet.played = jak dlouho si dítě se zvířátkem opravdu hrálo (v milisekundách). Spánek a čekání se nepočítají.
// Zvířátkům z dřívějška se za každý předchozí den započítá tolik, kolik se dá nejvýš odehrát.
const played = (pet, now) => pet.played ?? (daysTogether(pet, now) - 1) * HOURS_PER_DAY * HOUR;
export function addPlay(pet, ms, now = Date.now()) { pet.played = played(pet, now) + ms; }

// Kolik minut hraní chybí, než půjde koupit další oblečení (0 = jde hned). Peníze se nijak neomezují,
// aby vždycky bylo na jídlo a šampon. Tempo proto drží nabídka oblečení, která se odehraným časem rozšiřuje.
export function clothesWait(data, pet, now = Date.now()) {
  if (!limit.isOn()) return 0;
  const all = forSale(pet.gender);
  const owned = all.filter((id) => data.wardrobe?.owned.includes(id)).length;
  const need = (Math.min(owned, all.length - 1) / (all.length - 1)) * HOURS * HOUR; // první kus hned, poslední nakonec
  return Math.max(0, Math.ceil((need - played(pet, now)) / 60000));
}

// ---------- Kompletní zvířátko ----------
// Bez limitů nejsou potřeba čekací úkoly (samy trvají přes týden) ani odehrané hodiny.
export function completion(data, pet, now = Date.now()) {
  const tasks = limit.isOn() ? [...TASKS, ...WAIT_TASKS] : TASKS;
  const clothes = forSale(pet.gender);
  const rows = [
    ['Úkoly', tasks.filter((t) => data.tasks.done.includes(t.id)).length, tasks.length],
    ['Oblečení', clothes.filter((id) => data.wardrobe?.owned.includes(id)).length, clothes.length],
  ];
  if (limit.isOn()) rows.push(['Hodiny hraní', Math.min(HOURS, Math.floor(played(pet, now) / HOUR)), HOURS]);
  return { rows, ready: rows.every(([, have, need]) => have >= need) };
}
