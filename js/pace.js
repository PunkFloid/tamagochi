// Tempo úkolů a her. Žádné denní stropy ani odehrané hodiny se nepočítají, dlouhou hru dělají
// velké cíle v goals.js. Bez stránky.

import { TASKS, currentTask } from './tasks.js';
import { dayKey } from './daily.js';

// ---------- Čísla, která jde snadno změnit ----------
export const REPEAT_HOURS = 2;     // za kolik hodin se splněný úkol smí vrátit
export const BORED_AFTER = 3;      // po kolika dohraných kolech za sebou stejná hra zvířátko omrzí

// Tyhle úkoly se nevrací: nákup nejde opakovat donekonečna a našetřeno už je.
const ONCE = ['newwear', 'newroom', 'save5'];

// Nový hlavní úkol, nebo null, když jsou všechny splněné.
export const newTask = (data) => currentTask(data.tasks.done);

// Starší úkol na zopakování. Vybere se ten, který se nejdéle neplnil.
export function repeatTask(data, now = new Date()) {
  if (newTask(data)) return null;
  const { when = {} } = data.tasks; // kdy byl který úkol naposledy splněný
  const rested = (t) => now - (when[t.id] ?? 0) >= REPEAT_HOURS * 3600000;
  const ready = TASKS.filter((t) => data.tasks.done.includes(t.id) && !ONCE.includes(t.id) && rested(t));
  ready.sort((a, b) => (when[a.id] ?? 0) - (when[b.id] ?? 0));
  const t = ready[0] || null;
  if (t && data.repeat?.id !== t.id) data.repeat = { id: t.id, done: [], progress: {} };
  return t;
}

// Zapíše splněný hlavní úkol (nový, nebo zopakovaný).
export function taskDone(data, id, repeated, now = new Date()) {
  data.tasks.when = { ...data.tasks.when, [id]: now.getTime() };
  if (repeated) data.repeat = null;
}

// ---------- Omrzelá hra ----------
// Počítají se jen dohraná kola. Jiná dohraná hra nebo nový den počítání smaže.
const inRow = (data, name, now) => (data.streak?.name === name && data.streak.day === dayKey(now) ? data.streak.n : 0);
export const boredOf = (data, name, now = new Date()) => inRow(data, name, now) >= BORED_AFTER;
export function gamePlayed(data, name, now = new Date()) {
  data.streak = { name, n: inRow(data, name, now) + 1, day: dayKey(now) };
}
