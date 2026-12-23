// Zvuky se vyrábí přímo v prohlížeči (Web Audio), takže nejsou potřeba žádné zvukové soubory.
// iPad dovolí přehrát zvuk až po prvním dotyku, proto voláme unlock() při prvním klepnutí.

let ctx = null;
let enabled = true;

// Zapnutý zvukový obvod bere iPadu baterii, i když je ticho. Po chvíli bez zvuku se proto uspí
// a další zvuk nebo dotyk ho zase probudí.
const QUIET = 20000;
let restTimer = 0;
function awake() {
  if (ctx.state !== 'running') ctx.resume();
  clearTimeout(restTimer);
  restTimer = setTimeout(() => ctx.suspend(), QUIET);
}

// Hra se schovala: na nic se nečeká a zvukový obvod se uspí hned.
export function rest() {
  clearTimeout(restTimer);
  ctx?.suspend();
}

export function setEnabled(on) {
  enabled = on;
  if (!on) rest();
}

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (enabled) awake();
}

function ready() {
  if (!enabled || !ctx) return false;
  awake(); // uspaný obvod stojí v čase, takže zvuk zazní, hned jak se probudí
  return true;
}

function envGain(t, attack, hold, release, peak = 0.3) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.setValueAtTime(peak, t + attack + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
  g.connect(ctx.destination);
  return g;
}

// Jemná ozvěna pro cinknutí a melodie, ať nezní tak holé. Vyrobí se jednou.
let echo = null;
function echoBus() {
  if (echo?.context === ctx) return echo;
  echo = ctx.createGain();
  const delay = ctx.createDelay();
  delay.delayTime.value = 0.12;
  const soft = ctx.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 2600;
  const again = ctx.createGain();
  again.gain.value = 0.25;
  const wet = ctx.createGain();
  wet.gain.value = 0.22;
  echo.connect(delay);
  delay.connect(soft);
  soft.connect(again).connect(delay);
  soft.connect(wet).connect(ctx.destination);
  return echo;
}

// Jeden "zvonivý" tón: základ, lehce rozladěný dvojník a tichá oktáva, která rychle dozní.
function chime(freq, t, { type = 'sine', peak = 0.2, hold = 0.05, release = 0.3, attack = 0.008 } = {}) {
  const bus = echoBus();
  for (const [ratio, level, shape, tail] of [[1, 0.75, type, 1], [1.004, 0.35, type, 1], [2, 0.18, 'triangle', 0.4]]) {
    const o = ctx.createOscillator();
    o.type = shape;
    o.frequency.value = freq * ratio;
    const g = envGain(t, attack, hold, release * tail, peak * level);
    g.connect(bus);
    o.connect(g);
    o.start(t);
    o.stop(t + attack + hold + release * tail + 0.05);
  }
}

// Šum pro předení a křupání. Vyrobí se jednou a pokaždé se z něj přehraje jiný kousek.
let noise = null;
function noiseSource(t, seconds) {
  if (noise?.sampleRate !== ctx.sampleRate) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.start(t, Math.random() * (2 - seconds), seconds);
  return src;
}

// Kdo mluví: kočka mňouká, pes štěká. Holka má vyšší hlas, kluk hlubší.
const voice = { dog: false, base: 1 };
export function setVoice(species, gender) {
  voice.dog = species === 'dog';
  voice.base = gender === 'm' ? 0.78 : 1.25;
}

// Haf haf: dvě krátká veselá štěknutí, výška jde nahoru (klesající tón zněl jako chyba).
function woof(pitch) {
  [0, 0.2].forEach((delay) => {
    const t = ctx.currentTime + delay;
    const g = envGain(t, 0.01, 0.03, 0.08, 0.25);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1800 * pitch;
    f.connect(g);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(330 * pitch, t);
    o.frequency.exponentialRampToValueAtTime(560 * pitch, t + 0.05);
    o.frequency.exponentialRampToValueAtTime(420 * pitch, t + 0.11);
    o.connect(f);
    o.start(t);
    o.stop(t + 0.14);
  });
}

// Mňau: dva oscilátory s měnící se výškou přes filtr.
export function meow(pitch = 1) {
  if (!ready()) return;
  if (voice.dog) return woof(pitch * voice.base);
  pitch *= voice.base;
  const t = ctx.currentTime;
  const dur = 0.55;
  const g = envGain(t, 0.05, dur - 0.25, 0.2, 0.22);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 3;
  f.frequency.setValueAtTime(900, t);
  f.frequency.linearRampToValueAtTime(1800, t + dur * 0.4);
  f.frequency.linearRampToValueAtTime(900, t + dur);
  f.connect(g);
  for (const detune of [0, 7]) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.detune.value = detune;
    o.frequency.setValueAtTime(480 * pitch, t);
    o.frequency.linearRampToValueAtTime(720 * pitch, t + dur * 0.35);
    o.frequency.linearRampToValueAtTime(430 * pitch, t + dur);
    o.connect(f);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
}

// Smutné mňau: nižší a pomalejší.
export function sadMeow() { meow(0.75); }

// Předení: tiché, hluboké vrnění.
export function purr(seconds = 1.2) {
  if (!ready()) return;
  if (voice.dog) { // spokojené zakňučení
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(330 * voice.base, t);
    o.frequency.linearRampToValueAtTime(470 * voice.base, t + 0.3);
    o.frequency.linearRampToValueAtTime(360 * voice.base, t + 0.6);
    const g = envGain(t, 0.1, 0.25, 0.3, 0.1);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.7);
    return;
  }
  const t = ctx.currentTime;
  const src = noiseSource(t, seconds);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 180;
  const am = ctx.createGain();
  am.gain.value = 0;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 24;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.5;
  lfo.connect(lfoGain).connect(am.gain);
  const g = envGain(t, 0.15, seconds - 0.4, 0.25, 0.5);
  src.connect(lp).connect(am).connect(g);
  lfo.start(t);
  lfo.stop(t + seconds);
}

// Křupání při jídle.
export function crunch() {
  if (!ready()) return;
  for (let i = 0; i < 3; i++) {
    const t = ctx.currentTime + i * 0.14;
    const src = noiseSource(t, 0.08);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 1500 + Math.random() * 800;
    const g = envGain(t, 0.005, 0.02, 0.05, 0.25);
    src.connect(hp).connect(g);
  }
}

// Bublinka (mytí).
export function bubble() {
  if (!ready()) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = 'sine';
  const base = 500 + Math.random() * 500;
  o.frequency.setValueAtTime(base, t);
  o.frequency.exponentialRampToValueAtTime(base * 2.2, t + 0.08);
  const g = envGain(t, 0.005, 0.02, 0.07, 0.12);
  o.connect(g);
  o.start(t);
  o.stop(t + 0.12);
}

// Správně: "cink-cink" nahoru, vysoké a jasné.
export function ok() {
  if (!ready()) return;
  const t = ctx.currentTime;
  chime(1047, t, { release: 0.14 });
  chime(1568, t + 0.11, { release: 0.4 });
}

// Chyba: dva hluboké tlumené tóny dolů.
export function wrong() {
  if (!ready()) return;
  const t = ctx.currentTime;
  // bez zvonivé oktávy a ozvěny, ať zní dutě a jinak než správně
  [[233, 0, 0.1], [175, 0.18, 0.25]].forEach(([freq, delay, release]) => {
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = freq;
    o.connect(envGain(t + delay, 0.015, 0.05, release, 0.3));
    o.start(t + delay);
    o.stop(t + delay + 0.065 + release + 0.05);
  });
}

// Cinknutí za splněný úkol.
export function star() {
  if (!ready()) return;
  [784, 988, 1319, 1568].forEach((freq, i) => {
    chime(freq, ctx.currentTime + i * 0.09, { peak: 0.17, release: i === 3 ? 0.6 : 0.3 });
  });
}

// Krátké ťuknutí na tlačítko.
export function click() {
  if (!ready()) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(660, t);
  o.frequency.exponentialRampToValueAtTime(880, t + 0.05);
  const g = envGain(t, 0.005, 0.02, 0.06, 0.1);
  o.connect(g);
  o.start(t);
  o.stop(t + 0.1);
}

// Ukolébavka při usínání: pár tichých tónů.
export function lullaby() {
  if (!ready()) return;
  [659, 587, 523, 392].forEach((freq, i) => {
    chime(freq, ctx.currentTime + i * 0.35, { peak: 0.11, attack: 0.05, hold: 0.1, release: 0.5 });
  });
}
