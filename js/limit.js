// Denní režim zvířátka ("limity"). Zapíná a vypíná ho rodič. Když je vypnutý, nic z toho neplatí.
//
//  9:00–19:30  den: 10 minut hraní zvířátko úplně unaví, pak potřebuje hodinu spát
//              (s propojením na Emčin den 0 až 15 minut podle nesplněných úkolů, viz emca.js)
//              zavřená hra: co z limitu chybí, se za 90 minut rovnoměrně doplní, pokud zvířátko není úplně unavené
// 19:30–21:00  večer: jde jen koupel (a nákup šamponu, když došel) a potom spánek, únava klesá tak, aby byla ve 21:00 na nule
// 21:00– 9:00  noc: spí se do 9:00; kdo zvířátko vzbudí dřív, má ho vyspané jen zčásti
//
// Nastavení se ukládá zvlášť, takže ho "Začít úplně znovu" nesmaže.

import * as Pet from './pet.js';
import * as emca from './emca.js';

const MIN = 60000;
const HOUR = 60 * MIN;

// ---------- Čísla, která jde snadno změnit ----------
const MORNING = 9 * 60;            // kdy končí noc (minuty od půlnoci)
const EARLY = 6 * 60;              // od kdy se dá s předčasně vzbuzeným zvířátkem hrát
const EVENING = 19 * 60 + 30;      // odkdy jde jen koupel a spánek
const NIGHT = 21 * 60;             // kdy je zvířátko úplně unavené
const NAP = HOUR;                  // jak dlouhý denní spánek doplní 0 na 100
const REFILL = 90 * MIN;           // za jak dlouho se při zavřené hře doplní celý limit
const NIGHT_SLEEP = 12 * HOUR;     // jak dlouhý noční spánek doplní 0 na 100
const LATE_NAP = 17 * 60 + 30;     // odkdy se denním spánkem doplní čím dál míň...
const LATE_NAP_MAX = 50;           // ...až v 19:30 nejvýš na tolik
const RESTED = 10;                 // kolik spánku je potřeba, aby si unavené zvířátko zase hrálo
const DOZE_OFF = 10 * MIN;         // když je v noci hra zavřená, za tuhle dobu usne samo
export const GRACE = 2 * MIN;      // rozdělaná hra se nechá ještě chvíli dohrát

// ---------- Přepínač ----------
const KEY = 'tamagochi.limit';
let on = false;
try { on = !!JSON.parse(localStorage.getItem(KEY))?.on; } catch (e) { /* zůstane vypnutý */ }
export const isOn = () => on;
export function setOn(value) {
  on = value;
  try { localStorage.setItem(KEY, JSON.stringify({ on })); } catch (e) { /* nevadí */ }
}

// ---------- Denní doba ----------
const minuteOf = (t) => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); };
function at(t, minutes, days = 0) {
  const d = new Date(t);
  d.setDate(d.getDate() + days);
  d.setHours(0, minutes, 0, 0);
  return d.getTime();
}
function phase(t) {
  const m = minuteOf(t);
  if (m < MORNING || m >= NIGHT) return 'night';
  return m >= EVENING ? 'evening' : 'day';
}
const nextChange = (t) => [at(t, MORNING), at(t, EVENING), at(t, NIGHT), at(t, MORNING, 1)].find((x) => x > t);
const nextMorning = (t) => (minuteOf(t) < MORNING ? at(t, MORNING) : at(t, MORNING, 1));

// Noční spánek (i bez denního režimu): tehdy se zhasíná a zatahují se závěsy. Přes den ne.
export function nightTime(t = Date.now()) {
  const m = minuteOf(t);
  return m >= EVENING || m < EARLY;
}

// Čas, kdy jde jen koupel a spánek.
export const bedtime = (t = Date.now()) => on && nightTime(t);

// Na kolik se zvířátko denním spánkem nejvýš doplní.
function napTop(t) {
  const late = (t - at(t, LATE_NAP)) / (at(t, EVENING) - at(t, LATE_NAP));
  return 100 - (100 - LATE_NAP_MAX) * Math.max(0, Math.min(1, late));
}

// ---------- Jak dlouhé hraní zvířátko vydrží ----------
// pet.playFor = za kolik minut hraní klesne spánek ze 100 na 0
// pet.overplay = o kolik minut už si hrálo déle, než je teď dovoleno
const DEFAULT_PLAY = 10;
// pet.refill = kolik spánku přibude za milisekundu, když je hra zavřená (určí se při zavření)
const playFor = (pet) => pet.playFor || DEFAULT_PLAY;

// Změnily se úkoly: odehrané minuty zůstanou, přepočítá se, kolik jich ještě zbývá.
function fitPlay(pet, now) {
  const next = emca.playMinutes(now);
  const before = playFor(pet);
  if (!next || next === before || nightTime(now)) return; // při nule se nehraje vůbec, viz stage
  const used = before * (1 - pet.stats.energy / 100) + (pet.overplay || 0);
  pet.playFor = next;
  pet.overplay = Math.max(0, used - next);
  pet.stats.energy = Math.max(0, 100 * (1 - used / next));
}

// ---------- Plynutí času ----------
// Posune zvířátko od poslední změny do "now". playing = hra byla celou dobu otevřená.
export function advance(pet, now = Date.now(), playing = false) {
  const from = Math.max(Math.min(pet.lastUpdate, now), now - 7 * 24 * HOUR);
  const s = pet.stats;
  fitPlay(pet, now);
  for (let t = from; t < now;) {
    const change = nextChange(t);
    const next = Math.min(now, t + MIN, change);
    const ms = next - t;
    const part = phase(t);
    if (part === 'night' && !pet.asleep && !playing && t - from >= DOZE_OFF) pet.asleep = true;
    Pet.needs(pet, ms / HOUR);

    const before = s.energy;
    // Úplně unavenému zvířátku zavřená hra nepomůže, to se musí vyspat.
    const resting = part === 'day' && !pet.asleep && !playing && !pet.tired;
    if (!resting) pet.refill = null;
    if (pet.asleep) {
      s.energy += (100 * ms) / (part === 'day' ? NAP : NIGHT_SLEEP);
      if (part === 'day' && s.energy >= napTop(next)) {
        s.energy = napTop(next);
        pet.asleep = false;
      }
    } else if (part === 'evening') {
      s.energy *= (at(t, NIGHT) - next) / (at(t, NIGHT) - t);
    } else if (playing) {
      s.energy -= (100 * ms) / (playFor(pet) * MIN);
    } else if (resting) {
      pet.refill ??= (100 - s.energy) / REFILL;
      s.energy += pet.refill * ms;
    }
    s.energy = Math.max(0, Math.min(100, s.energy));
    // Spánkem se odpočine i to, co si zvířátko hrálo navíc.
    if (pet.asleep && pet.overplay) pet.overplay *= before < 100 ? (100 - s.energy) / (100 - before) : 0;

    // Ráno v 9:00 noc končí. V 19:30 končí denní spánek, protože před nocí je koupel.
    if (next === change && phase(next) !== 'night') {
      if (pet.asleep) pet.wet = false; // za noc uschne
      pet.asleep = false;
    }
    if (s.energy <= 0) pet.tired = true;
    else if (s.energy >= RESTED) pet.tired = pet.shopped = false;
    t = next;
  }
  pet.lastUpdate = now;
}

// Kdy se spící zvířátko samo vzbudí.
export function wakesAt(pet, now = Date.now()) {
  if (phase(now) !== 'day') return nextMorning(now);
  const speed = 100 / NAP;
  const plain = now + (100 - pet.stats.energy) / speed;
  const late = at(now, LATE_NAP);
  if (plain <= late) return plain;
  const drop = (100 - LATE_NAP_MAX) / (at(now, EVENING) - late);
  return Math.min(at(now, EVENING), Math.max(now, (100 - pet.stats.energy + speed * now + drop * late) / (speed + drop)));
}

// ---------- Co se teď smí ----------
// 'bath' = jen koupel, 'bed' = jen noční spánek, 'tasks' = nejdřív splnit úkoly, nejde nic, 'nap' = jen denní spánek, null = všechno
export function stage(pet, now = Date.now()) {
  if (!on || pet.asleep) return null;
  if (bedtime(now)) {
    const evening = minuteOf(now) >= EVENING ? at(now, EVENING) : at(now, EVENING, -1);
    return (pet.bathAt || 0) >= evening ? 'bed' : 'bath';
  }
  if (!emca.playMinutes(now)) return 'tasks';
  return pet.tired ? 'nap' : null;
}
// shampoo = kolik šamponu je doma. Když večer došel, smí se pro něj do obchodu.
// pet.shopped = unavené zvířátko už svou jednu cestu do obchodu před denním spaním využilo
export function allows(pet, action, now = Date.now(), shampoo = 1) {
  const s = stage(pet, now);
  if (s === 'bath' && action === 'shop') return !shampoo;
  if (s === 'tasks') return false;
  if (s === 'nap' && action === 'shop') return !pet.shopped;
  if (s === 'nap' && action === 'wash') return !!(pet.muddy || pet.wet); // po výletě se smí umýt i unavené, a mokré osušit
  return !s || action === (s === 'bath' ? 'wash' : 'sleep');
}

// Je zvířátko na spaní ještě moc čilé?
export function wideAwake(pet, now = Date.now()) {
  if (!on) return Pet.full(pet, 'energy');
  if (stage(pet, now)) return false;
  return pet.stats.energy >= (phase(now) === 'day' ? Math.min(Pet.FULL, napTop(now)) : Pet.FULL);
}

// Potřeba do bublinky.
export function need(pet, now = Date.now()) {
  const s = stage(pet, now);
  if (!s) return Pet.biggestNeed(pet);
  if (s === 'tasks') return null; // nemá smysl prosit o něco, co teď nejde
  return s === 'bath' ? 'clean' : 'energy';
}

// ---------- Texty ----------
const clock = (t) => { const d = new Date(Math.ceil(t / MIN) * MIN); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

// Karta nahoře v pokojíčku: co se právě děje. x = tvary slov podle zvířátka.
export function notice(pet, x, now = Date.now(), shampoo = 1) {
  if (!on) return null;
  if (pet.asleep) return { icon: 'moon', text: `${x.name} spí. Vzbudí se v ${clock(wakesAt(pet, now))}.` };
  if (pet.wet && !['tasks', null].includes(stage(pet, now))) return { icon: 'towel', text: `${x.name} je ještě ${x.g('mokrá', 'mokrý')}. Klepni na Umýt a osuš ${x.g('ji', 'ho')} ručníkem.` };
  return {
    bath: shampoo
      ? { icon: 'sponge', text: `Je čas jít spát. ${x.name} se ale nejdřív potřebuje umýt.` }
      : { icon: 'shampoo', text: `Je čas na koupel a spaní. Došel ale šampon, zajdi pro něj do obchodu.` },
    bed: { icon: 'moon', text: `${x.name} je po koupeli ${x.g('čistá', 'čistý')} a chce spát.` },
    tasks: { icon: 'paw', text: `Nejdřív splň úkoly v Emčině dni, pak si budeme hrát. Chybí: ${emca.missingText(now)}.` },
    nap: { icon: 'moon', text: `${x.name} je ${x.g('unavená', 'unavený')} a potřebuje si odpočinout.${pet.shopped ? '' : ' Předtím můžeš ještě jednou do obchodu.'}` },
  }[stage(pet, now)] || null;
}

// Proč to teď nejde. Říká to zvířátko samo.
export function refusal(pet, x, now = Date.now()) {
  return {
    bath: 'Už je večer. Chci se umýt a pak spát.',
    bed: 'Teď už ne. Chci spát.',
    tasks: 'Nejdřív splň úkoly v Emčině dni. Já na tebe počkám.',
    nap: `Jsem moc ${x.g('unavená', 'unavený')}. Nejdřív se vyspím.`,
  }[stage(pet, now)] || '';
}

// Co řekne zvířátko, když ho dítě vzbudí moc brzy.
export function wokenEarly(x, now = Date.now()) {
  if (!on) return null;
  const sleepy = `Ještě jsem se ${x.g('nevyspala', 'nevyspal')}.`;
  return phase(now) === 'day' ? sleepy : `${sleepy} V noci se spí do 9 hodin.`;
}
