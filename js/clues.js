// Hádanky pro hru Detektiv: kdo je podezřelý, co o viníkovi víme a jak to poznat. Bez stránky.

import { P } from './px.js';
import { PERSON } from './people.js';

// Barva oblečení nahoře. Kdo tu barvu nemá (hnědá, černá, tyrkysová…), do hádanky o barvách nepatří.
const COLORS = {
  [P.red]: 'červené', [P.blue]: 'modré', '#4a6fa8': 'modré', [P.green]: 'zelené',
  [P.yellow]: 'žluté', [P.white]: 'bílé', [P.purple]: 'fialové', [P.pink]: 'růžové',
};

// Co je na postavě vidět.
export function looks(who) {
  const p = PERSON[who];
  return {
    hat: !!p.hat || p.style === 'scarf',
    glasses: !!(p.glasses || p.shades),
    beard: !!(p.beard || p.moustache),
    skirt: !!p.skirt,
    color: p.print === 'stripes' ? null : COLORS[p.top] || null, // pruhované má barvy dvě
  };
}

const WORDS = {
  hat: ['má něco na hlavě', 'nemá nic na hlavě'],
  glasses: ['má brýle', 'nemá brýle'],
  beard: ['má vousy nebo knír', 'nemá vousy ani knír'],
  skirt: ['má sukni nebo šaty', 'nemá sukni ani šaty'],
};
const words = ({ key, value, want }) => (key === 'color'
  ? `${want ? 'má' : 'nemá'} nahoře ${value} oblečení`
  : WORDS[key][want ? 0 : 1]);

export const fits = (who, clue) => (looks(who)[clue.key] === clue.value) === clue.want;

// Případy v jednom kole podle těžkosti: čím dál víc podezřelých a stop. joined = dvě stopy v jedné větě.
const EASY = { suspects: 6, clues: 2 }, MIDDLE = { suspects: 6, clues: 3 }, HARD = { suspects: 8, clues: 3 };
const JOINED = { ...HARD, joined: true }, TOP = { suspects: 8, clues: 4, joined: true };
export const ROUNDS = [
  [EASY, MIDDLE, JOINED],
  [MIDDLE, MIDDLE, HARD, JOINED],
  [HARD, JOINED, JOINED, TOP, TOP],
];

const mix = (list, random) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pick = (list, random) => list[Math.floor(random() * list.length)];

// Vrátí { culprit, suspects, clues, lines }. Všem stopám vyhovuje jen viník a žádná stopa není zbytečná:
// pro každou je mezi podezřelými někdo, kdo nesedí jen kvůli ní.
export function makeCase({ suspects: n, clues: k, joined = false }, random = Math.random) {
  for (;;) {
    const keys = mix(['hat', 'glasses', 'beard', 'skirt', 'color'], random).slice(0, k);
    // Babiččin šedý drdol vypadá jako čepice, k otázce na hlavu se nehodí.
    const pool = mix(Object.keys(PERSON), random).filter((who) => (!keys.includes('color') || looks(who).color) && !(keys.includes('hat') && who === 'grandma'));
    const culprit = pool[0];
    const mine = looks(culprit);
    const clues = keys.map((key) => {
      if (key !== 'color') return { key, value: true, want: mine[key] };
      const want = random() < 0.5;
      const others = [...new Set(pool.map((who) => looks(who).color))].filter((c) => c !== mine.color);
      return { key, value: want ? mine.color : pick(others, random), want };
    });
    // aspoň jedna stopa s "nemá" a aspoň jedna s "má"
    const positive = (c) => (c.key === 'color' ? c.want : mine[c.key]);
    if (clues.every(positive) || !clues.some(positive)) continue;

    const misses = (who) => clues.filter((c) => !fits(who, c));
    const rest = pool.slice(1);
    const chosen = [];
    for (const clue of clues) {
      const only = rest.find((who) => !chosen.includes(who) && misses(who).length === 1 && misses(who)[0] === clue);
      if (only) chosen.push(only);
    }
    if (chosen.length < k) continue;
    for (const who of rest) {
      if (chosen.length === n - 1) break;
      if (!chosen.includes(who) && misses(who).length) chosen.push(who);
    }
    if (chosen.length < n - 1) continue;

    const said = clues.map(words);
    const lines = said.map((text) => `Viník ${text}.`);
    if (joined) {
      const [a, b] = clues.map(positive);
      lines.splice(0, 2, `Viník ${said[0]}${a === b ? ' a' : ', ale'} ${said[1]}.`);
    }
    // Která věta na obrazovce patří ke které stopě.
    const lineOf = (clue) => Math.max(0, clues.indexOf(clue) - (joined ? 1 : 0));
    return { culprit, suspects: mix([culprit, ...chosen], random), clues, lines, lineOf };
  }
}
