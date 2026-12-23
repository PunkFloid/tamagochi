// Hra Skákání po obláčcích.

import * as sound from './sound.js';
import { portrait } from './animals.js';
import { data, game, w } from './state.js';
import { el, noLoupe } from './ui.js';
import { screen, later, remember } from './overlay.js';
import { cloudDeck } from './quiz.js';
import { tally } from './rewards.js';
import { emit } from './progress.js';
import { ALLOWED, won } from './game-end.js';
import { gameLevel } from './goals.js';

const JUMPS = [8, 14, 20];   // kolik skoků je až nahoru podle těžkosti

// Nad zvířátkem jsou vždy dva obláčky. Skáče se klepnutím na slovo, které je napsané správně.
// Po chybě se obláček rozplyne, zvířátko spadne zpátky a přiletí jiná dvojice.
export function clouds() {
  const level = gameLevel(data, 'clouds');
  const GOAL = JUMPS[level - 1];
  const next = cloudDeck(data.quiz.seen);
  let running = true;
  const body = screen('Skákání po obláčcích', { cls: 'clouds', leave: () => { running = false; } });

  const steps = el('div', 'cloud-steps');
  steps.append(...Array.from({ length: GOAL }, () => el('i')));
  const top = el('div', 'cloud-top');
  top.append(el('p', 'math-say', 'Skoč na slovo, které je napsané správně.'), steps);
  const sky = el('div', 'sky');
  const who = el('div', 'jumper');
  const note = el('div', 'catch-note');
  note.hidden = true;
  sky.append(who, note);
  body.append(top, sky);
  noLoupe(sky);

  const { species, gender, color, wear } = game.pet;
  const show = (face) => who.replaceChildren(portrait(species, gender, color, face, wear));
  show('ok');

  let got = 0, mistakes = 0, busy = false;
  // Místa jsou v podílech šířky a výšky, ať sedí i po otočení iPadu.
  const LOW = 0.84, HIGH = 0.4;
  let feet = { x: 0.5, y: LOW };
  let floor = cloud('', feet);     // obláček pod zvířátkem
  let pair = [];

  function place(e, at) {
    e.style.left = at.x * 100 + '%';
    e.style.top = at.y * 100 + '%';
  }
  function cloud(text, at, cls = '') {
    const e = el(text ? 'button' : 'div', `cloud ${cls}`, text);
    e.at = { ...at };
    place(e, e.at);
    sky.append(e);
    return e;
  }

  // Posune něco z místa na místo, případně obloukem.
  function move(ms, step, done) {
    let from = 0;
    const frame = (t) => {
      if (!running) return;
      from ||= t;
      const p = Math.min(1, (t - from) / ms);
      step(p);
      if (p < 1) requestAnimationFrame(frame); else done?.();
    };
    requestAnimationFrame(frame);
  }
  const between = (a, b, p, arc = 0) => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p - arc * 4 * p * (1 - p) });
  const stand = (at) => { feet = at; place(who, at); };

  function offer() {
    const { good, bad } = next();
    remember([good.id, bad.id]);
    const sides = Math.random() < 0.5 ? [0.24, 0.76] : [0.76, 0.24];
    pair = [[good.right, true], [bad.wrong, false]].map(([text, ok], k) => {
      const c = cloud(text, { x: sides[k], y: HIGH }, 'new');
      if (ok) c.dataset.ok = '1'; // pro zkoušky
      c.addEventListener('click', () => (ok ? up(c) : miss(c, bad)));
      return c;
    });
    busy = false;
  }

  function up(c) {
    if (busy) return;
    busy = true;
    note.hidden = true;
    sound.ok();
    show('happy');
    const from = feet;
    move(450, (p) => stand(between(from, c.at, p, 0.1)), () => {
      steps.children[got].className = 'full';
      got++;
      c.classList.add('used');
      if (got >= GOAL) return end();
      // Všechno se sveze dolů, aby bylo nad zvířátkem zase místo.
      const down = LOW - HIGH;
      const all = [floor, ...pair].map((e) => [e, e.at]);
      const here = feet;
      move(300, (p) => {
        for (const [e, at] of all) { e.at = { x: at.x, y: at.y + down * p }; place(e, e.at); }
        stand({ x: here.x, y: here.y + down * p });
      }, () => {
        for (const e of [floor, ...pair]) if (e !== c) e.remove();
        floor = c;
        show('ok');
        offer();
      });
    });
  }

  function miss(c, bad) {
    if (busy) return;
    busy = true;
    mistakes++;
    if (mistakes === 1) emit('miss-cz');
    const home = feet;
    move(400, (p) => stand(between(home, c.at, p, 0.1)), () => {
      sound.wrong();
      show('sad');
      c.classList.add('gone');
      note.textContent = `Píše se ${bad.right}. ${bad.hint}`;
      note.hidden = false;
      const at = feet;
      move(500, (p) => stand(between(at, home, p)), () => later(2600, () => {
        for (const e of pair) e.remove();
        note.hidden = true;
        show('ok');
        offer();
      }));
    });
  }

  function end() {
    sound.star();
    // Kdo vyskočí až nahoru napoprvé, procvičil si češtinu.
    if (!mistakes) tally('cz');
    later(900, () => won({
      clean: mistakes <= 1, win: mistakes <= ALLOWED[level - 1], event: 'clouds', title: 'Skákání po obláčcích', again: clouds,
      text: `${w().name} ${w().g('vyskákala', 'vyskákal')} až nahoru${mistakes ? '!' : ' a ani jednou nespadl' + w().g('a', '') + '!'}`,
    }));
  }

  stand(feet);
  offer();
}
