// Otázka s tlačítky, stejná v bludišti i na výletě.

import * as sound from './sound.js';
import { save } from './state.js';
import { el } from './ui.js';
import { tally } from './rewards.js';
import { later } from './overlay.js';
import { icon } from './px.js';

const THINK = 4000; // po chybě se chvíli nedá odpovídat, aby se nevyplatilo zkoušet všechno po řadě
import { emit } from './progress.js';

// Otázka s tlačítky. done(firstTry) po správné odpovědi.
export function question(box, q, { onWrong, onRight }) {
  const help = el('div', 'math-help');
  const row = el('div', 'math-answers words');
  box.replaceChildren(el('p', 'math-say', q.say));
  if (q.big) box.append(el('div', 'math-big', q.big));
  box.append(row, help);
  let wrong = false;
  let locked = false;
  if (q.pics) row.classList.add('pics');
  q.options.forEach((text, k) => {
    const b = el('button', 'math-answer', q.pics ? `${icon(q.pics[k])}<span>${text}</span>` : text);
    b.addEventListener('click', () => {
      if (locked) return;
      if (text !== q.right) {
        b.disabled = true;
        sound.wrong();
        if (!wrong) emit(`miss-${q.subject}`);
        wrong = true;
        help.innerHTML = `<p>${q.hint}</p>`;
        locked = true;
        row.classList.add('wait');
        later(THINK, () => { locked = false; row.classList.remove('wait'); });
        onWrong?.();
        return;
      }
      locked = true;
      b.classList.add('right');
      if (q.full) box.querySelector('.math-big').textContent = q.full;
      help.innerHTML = `<p>Správně!</p>`;
      sound.ok();
      if (!wrong) { tally(q.subject); emit(q.subject); }
      save();
      onRight(!wrong);
    });
    row.append(b);
  });
}
