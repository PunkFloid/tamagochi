// Hra Pexeso se slovy. Slova jsou ve words.js.

import * as sound from './sound.js';
import { icon } from './px.js';
import { data, save } from './state.js';
import { el } from './ui.js';
import { screen, later, laterEnd } from './overlay.js';
import { shuffle } from './quiz.js';
import { pairs } from './words.js';
import { won } from './game-end.js';
import { gameLevel } from './goals.js';

const PAIR_KINDS = {
  opposites: { name: 'Opaky', sub: 'antonyma', example: 'den a noc', ask: 'Najdi dvojice slov, která znamenají opak.', tell: 'jsou opačná slova' },
  same: { name: 'Stejný význam', sub: 'synonyma', example: 'kluk a chlapec', ask: 'Najdi dvojice slov, která znamenají skoro totéž.', tell: 'znamenají skoro totéž' },
};

export function choosePairs() {
  const body = screen('Jaké pexeso?', { cls: 'pick' });
  for (const [kind, k] of Object.entries(PAIR_KINDS)) {
    const b = el('button', 'game-card', `${icon('letter')}<b>${k.name}</b><span>${k.sub}<br>třeba ${k.example}</span>`);
    b.addEventListener('click', () => { sound.click(); memory(kind); });
    body.append(b);
  }
}

export function memory(kind) {
  const N = [6, 8, 10][gameLevel(data, 'pairs') - 1];
  const { ask, tell } = PAIR_KINDS[kind];
  const round = pairs(kind, N, data.quiz.pairs);
  data.quiz.pairs = [...(data.quiz.pairs || []), ...round.map((p) => p.id)].slice(-160);
  save();
  const body = screen('Pexeso', { cls: 'memory' });
  const say = el('p', 'math-say', ask);
  const grid = el('div', `cards of${2 * N}`);
  body.append(say, grid);
  const cards = shuffle(round.flatMap((p, k) => p.words.map((word) => ({ word, k }))));
  let first = null, busy = false, found = 0, turns = 0;
  for (const card of cards) {
    const b = el('button', 'mem', icon('paw'));
    b.setAttribute('aria-label', 'Otočit kartu');
    card.b = b;
    const flip = (up) => { b.classList.toggle('up', up); b.innerHTML = up ? card.word : icon('paw'); };
    card.flip = flip;
    b.addEventListener('click', () => {
      if (busy || b.classList.contains('up')) return;
      sound.click();
      flip(true);
      if (!first) { first = card; return; }
      const other = first;
      first = null;
      turns++;
      if (other.k === card.k) {
        found++;
        for (const x of [other, card]) x.b.classList.add('match');
        sound.ok();
        say.textContent = `${other.word} a ${card.word} ${tell}.`;
        if (found === N) {
          laterEnd(1500, () => won({ clean: true, event: 'pairs', title: 'Pexeso', again: () => memory(kind), text: `Všechny dvojice jsou nalezené. Počet tahů: ${turns}.` }));
        }
        return;
      }
      busy = true;
      later(1300, () => { other.flip(false); flip(false); busy = false; });
    });
    grid.append(b);
  }
}
