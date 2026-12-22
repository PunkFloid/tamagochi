// Slunce nad Prahou: podle data a času v iPadu spočítá, jak vysoko je.
// Díky tomu se za oknem střídá den a noc jako doopravdy. Internet není potřeba.

const LAT = 50.08, LON = 14.44; // Praha
const rad = Math.PI / 180;

// Výška slunce nad obzorem ve stupních a to, jestli je ještě dopoledne.
export function sun(now = new Date()) {
  const d = now.getTime() / 86400000 - 10957.5; // dny od 1. 1. 2000 v poledne
  const g = (357.529 + 0.98560028 * d) * rad;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const e = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  let hour = (gmst * 15 + LON) * rad - ra; // hodinový úhel: 0 = slunce je nejvýš
  hour = Math.atan2(Math.sin(hour), Math.cos(hour));
  const elevation = Math.asin(Math.sin(LAT * rad) * Math.sin(dec) + Math.cos(LAT * rad) * Math.cos(dec) * Math.cos(hour)) / rad;
  // kde je slunce na cestě od východu (0) k západu (1)
  const half = Math.acos(Math.max(-1, Math.min(1, -Math.tan(LAT * rad) * Math.tan(dec))));
  const path = Math.max(0, Math.min(1, (hour + half) / (2 * half)));
  return { elevation, path, morning: hour < 0 };
}

// Barvy oblohy odshora dolů podle výšky slunce.
export function skyAt(now = new Date()) {
  const s = sun(now);
  const e = s.elevation;
  let phase = 'day';
  if (e < -6) phase = 'night';
  else if (e < -1) phase = 'dusk';
  else if (e < 7) phase = 'golden';
  const colors = {
    day: ['#a8dcf0'],
    night: ['#4a5590'],
    dusk: ['#4a5590', '#6d5c9e', '#a8669a', '#e8807a'],
    golden: s.morning ? ['#a8dcf0', '#cfe2ee', '#ffd9c0', '#ffb48a'] : ['#a8dcf0', '#ffd9a0', '#ffb070', '#f0845a'],
  }[phase];
  return { ...s, phase, colors, night: phase === 'night' || phase === 'dusk' };
}

// Jak moc je večer a v noci v pokoji šero (0 = vůbec).
export function roomShade(elevation) {
  return 0.22 * Math.max(0, Math.min(1, (3 - elevation) / 9));
}

// Hodina v Praze (0–23), ať má iPad nastavené jakékoli pásmo.
const hourIn = new Intl.DateTimeFormat('cs-CZ', { timeZone: 'Europe/Prague', hour: 'numeric', hourCycle: 'h23' });
const pragueHour = (now) => parseInt(hourIn.format(now), 10);

export function greeting(now = new Date()) {
  const h = pragueHour(now);
  if (h < 5 || h >= 22) return 'Ahoj! Ještě je noc.';
  if (h < 9) return 'Dobré ráno!';
  if (h < 12) return 'Dobré dopoledne!';
  if (h < 18) return 'Dobré odpoledne!';
  return 'Dobrý večer!';
}

export const goodNight = (now = new Date()) => (pragueHour(now) >= 18 || pragueHour(now) < 5 ? 'Dobrou noc!' : 'Jdu si zdřímnout.');
