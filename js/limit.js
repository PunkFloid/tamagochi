// Denní limit hraní. Počítá jen čas, kdy je hra vidět a někdo se jí dotýká.
// Ukládá se zvlášť, takže ho "Začít úplně znovu" nesmaže.

const KEY = 'tamagochi.limit';
export const CHOICES = [15, 30, 45, 60]; // minuty
export const EXTRA_MINUTES = 15;
const IDLE_MS = 60000;   // po minutě bez dotyku se čas nepočítá
const WARN_SECONDS = 180; // kdy zvířátko začne zívat

const today = (now) => {
  const d = new Date(now);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

// Limit je zatím jen k vyzkoušení, takže je vypnutý, dokud ho rodič nezapne.
let state = { on: false, minutes: 30, day: '', used: 0, extra: 0, warned: false, slept: false };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (e) { /* začne se od nuly */ }

let lastTouch = Date.now();
let lastCount = Date.now();

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* nevadí */ }
}

// Nový den: čas se počítá od začátku. Příznak "slept" zůstává, ať se zvířátko ráno vzbudí.
function roll(now) {
  if (state.day === today(now)) return;
  state = { ...state, day: today(now), used: 0, extra: 0, warned: false };
  save();
}

export function touch() { lastTouch = Date.now(); }

// Volá se každou vteřinu.
export function count(playing, now = Date.now()) {
  roll(now);
  const seconds = Math.max(0, Math.min(now - lastCount, 2000)) / 1000;
  lastCount = now;
  if (!state.on || !playing || now - lastTouch > IDLE_MS) return;
  state.used += seconds;
  save();
}

const budget = () => state.minutes * 60 + state.extra;
export const isOn = () => state.on;
export const minutes = () => state.minutes;
export const usedMinutes = () => Math.floor(state.used / 60);
// O kolik vteřin je limit překročený (záporné číslo: kolik ještě zbývá).
export const over = () => (state.on ? state.used - budget() : -Infinity);

// Vrátí true jen jednou za den, krátce před koncem.
export function shouldWarn() {
  if (state.warned || over() < -WARN_SECONDS || over() >= 0) return false;
  state.warned = true;
  save();
  return true;
}

export const slept = () => state.slept;
export function setSlept(value) { state.slept = value; save(); }

export function setOn(value) {
  state.on = value;
  state.warned = false;
  save();
}

export function setMinutes(m) {
  state.minutes = m;
  state.warned = false;
  save();
}

// Rodič přidá čas navíc jen pro dnešek.
export function addExtra() {
  state.extra = Math.max(state.extra, state.used - state.minutes * 60) + EXTRA_MINUTES * 60;
  state.warned = false;
  save();
}
