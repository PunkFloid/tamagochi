// Propojení s aplikací Emčin den (emca-app): čte, které úkoly dnes chybí splnit, a podle nich určí,
// jak dlouho si zvířátko vydrží hrát. Nic do ní nezapisuje.
//
// Umí to jen aplikace v iPadu. Stránku Emčina dne otevře nativní část (ios/Kocicka/EmcaLink.swift),
// přečte ji skriptem js/emca-read.js a výsledek pošle sem přes window.emcaReport.

// ---------- Čísla, která jde snadno změnit ----------
const NORMAL = 10;   // kolik minut hraní bez propojení, nebo když se dnešní úkoly ještě nepodařilo načíst
const ALL_DONE = 15; // kolik minut, když je splněné všechno
const PER_TASK = 5;  // kolik minut ubere každý nesplněný úkol
// Jak často se úkoly při hraní znovu načtou. Každé čtení otevře celý Emčin den, což stojí baterii.
// Po návratu do hry (Emča mohla něco splnit) se navíc čte hned.
const RETRY = 2 * 60000;  // dnešní stav se ještě nenačetl
const OPEN = 5 * 60000;   // něco chybí splnit
const DONE = 10 * 60000;  // všechno je splněné

const KEY = 'tamagochi.emca';
let link = { on: false, day: '', missing: [], sick: false, at: 0 };
try { link = { ...link, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (e) { /* zůstane vypnuté */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(link)); } catch (e) { /* nevadí */ } };

let state = ''; // co se dělo při posledním čtení: '', 'busy', 'ok', 'login', 'parent', 'error'
let onChange = () => {};
export const setOnChange = (fn) => { onChange = fn; };

const native = () => globalThis.webkit?.messageHandlers?.emca;
export const available = () => !!native();
export const isOn = () => link.on;

const dayOf = (t) => { const d = new Date(t); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
const known = (now) => link.on && link.day === dayOf(now);

// Nesplněné úkoly. Když se dnešní stav neví, je seznam prázdný.
export const missing = (now = Date.now()) => (known(now) && !link.sick ? link.missing : []);

// Kolik minut hraní teď zvířátko vydrží.
export function playMinutes(now = Date.now()) {
  return known(now) ? Math.max(0, ALL_DONE - PER_TASK * missing(now).length) : NORMAL;
}

// Názvy píše rodič v Emčině dni, proto se před vložením do stránky ošetří.
const safe = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export function missingText(now = Date.now()) {
  const list = missing(now).map(safe);
  return list.length > 4 ? `${list.slice(0, 3).join(', ')} a další (${list.length - 3})` : list.join(', ');
}

// Řádek do okna Úkoly.
export function summary(now = Date.now()) {
  if (!link.on) return '';
  if (!known(now)) return `Úkoly z Emčina dne se dnes ještě nenačetly. Zvířátko vydrží ${NORMAL} minut hraní.`;
  const n = playMinutes(now);
  const list = missingText(now);
  return list ? `V Emčině dni chybí: ${list}. Zvířátko vydrží ${n} minut hraní.` : `V Emčině dni nic nechybí. Zvířátko vydrží ${n} minut hraní.`;
}

// Text pro rodiče v nastavení.
export function parentText(now = Date.now()) {
  if (!available()) return 'Propojení funguje jen v aplikaci na iPadu.';
  if (!link.on) return 'Vypnuto. Po zapnutí se přihlas dětským účtem.';
  const last = known(now) ? ` Naposledy načteno v ${new Date(link.at).toLocaleTimeString('cs-CZ', { hour: 'numeric', minute: '2-digit' })}.` : '';
  return {
    busy: 'Načítám úkoly…',
    login: `Je potřeba se přihlásit dětským účtem.${last}`,
    parent: `Tohle byl rodičovský účet. Přihlas se dětským.${last}`,
    error: `Úkoly se teď nepodařilo načíst.${last}`,
  }[state] || summary(now) + last;
}

// ---------- Spojení s aplikací ----------
let asked = 0;
export function check() {
  if (!link.on || !available()) return;
  asked = Date.now();
  if (!state) state = 'busy';
  native().postMessage('check');
}
// Volá se každou vteřinu.
export function checkSometimes(now = Date.now()) {
  const every = !known(now) ? RETRY : missing(now).length ? OPEN : DONE;
  if (now - asked >= every) check();
}

export function login() {
  if (available()) native().postMessage('login');
}
export function setOn(value) {
  link = { ...link, on: value, day: '', missing: [], sick: false };
  state = '';
  store();
  if (value) check();
  onChange();
}

// Výsledek čtení z nativní části.
export function report(r) {
  if (!link.on) return;
  const ok = r?.state === 'ok' && typeof r.day === 'string' && Array.isArray(r.missing) && r.missing.every((t) => typeof t === 'string');
  state = ok ? 'ok' : ['login', 'parent'].includes(r?.state) ? r.state : 'error';
  if (ok) link = { ...link, day: r.day, missing: r.missing, sick: !!r.sick, at: Date.now() };
  store();
  onChange();
}
globalThis.emcaReport = report;
