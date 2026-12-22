// Otázka s tlačítky, stejná v bludišti i na výletě.

import * as sound from './sound.js';
import { save } from './state.js';
import { el } from './ui.js';
import { tally } from './rewards.js';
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
  for (const text of q.options) {
    const b = el('button', 'math-answer', text);
    b.addEventListener('click', () => {
      if (locked) return;
      if (text !== q.right) {
        b.disabled = true;
        sound.wrong();
        if (!wrong) emit(`miss-${q.subject}`);
        wrong = true;
        help.innerHTML = `<p>${q.hint}</p>`;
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
  }
}
