// Hra Detektiv: někdo snědl zvířátku pamlsek. Podle stop se hledá viník mezi zákazníky zmrzlinárny.
// Hádanky jsou v clues.js.

import * as sound from './sound.js';
import { el } from './ui.js';
import { screen, petPicture } from './overlay.js';
import { PERSON, drawPerson } from './people.js';
import { ROUNDS, fits, makeCase } from './clues.js';
import { won } from './game-end.js';

function portraitOf(who) {
  const cv = document.createElement('canvas');
  cv.width = 80 * 4;
  cv.height = 132 * 4;
  cv.setAttribute('aria-hidden', 'true');
  const c = cv.getContext('2d');
  c.scale(4, 4);
  drawPerson(c, 40, 126, who);
  return cv;
}

export function detective(k = 0, clean = true) {
  const { suspects, clues, lines, lineOf } = makeCase(ROUNDS[k]);
  const body = screen('Detektiv', { step: `Případ ${k + 1} ze ${ROUNDS.length}`, cls: 'two detective' });
  const left = el('div', 'half case'), line = el('div', `lineup of${suspects.length}`);
  const who = petPicture();
  const say = el('p', 'math-say', 'Někdo mi snědl pamlsek! Kdo to byl?');
  const top = el('div', 'with-pet');
  top.append(who, say);
  const list = el('ul', 'clues');
  const items = lines.map((text) => el('li', '', text));
  list.append(...items);
  const help = el('div', 'math-help', '<p>Přečti si stopy a klepni na viníka.</p>');
  left.append(top, list, help);

  let found = false;
  for (const id of suspects) {
    const b = el('button', 'suspect');
    b.dataset.who = id;
    b.setAttribute('aria-label', PERSON[id].name);
    b.append(portraitOf(id));
    b.addEventListener('click', () => {
      if (found) return;
      const wrong = clues.find((c) => !fits(id, c));
      items.forEach((li) => li.classList.remove('look'));
      if (wrong) {
        clean = false;
        sound.wrong();
        who.react('sad');
        b.disabled = true;
        items[lineOf(wrong)].classList.add('look');
        help.innerHTML = '<p>Tenhle to nebyl. Přečti si znovu žlutou stopu a podívej se na obrázek.</p>';
        return;
      }
      found = true;
      b.classList.add('caught');
      sound.ok();
      who.react('happy');
      say.textContent = 'Máme viníka! Děkuju!';
      help.innerHTML = '';
      const next = el('button', 'math-btn primary', k + 1 < ROUNDS.length ? 'Další případ' : 'Hotovo');
      next.addEventListener('click', () => {
        sound.click();
        if (k + 1 < ROUNDS.length) return detective(k + 1, clean);
        won({ clean, event: 'detective', title: 'Detektiv', again: () => detective(), text: 'Všechny případy jsou vyřešené.' });
      });
      help.append(next);
    });
    line.append(b);
  }
  body.append(left, line);
}
