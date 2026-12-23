// Záložka Cíle: poháry, album samolepek a stálí hosté zmrzlinárny.

import * as sound from './sound.js';
import { icon } from './px.js';
import { data } from './state.js';
import { el } from './ui.js';
import { CUPS, GAMES, REGULAR, completion, cupOf, isRegular, toNextCup, visitsOf, winsOf } from './goals.js';
import { GROUPS, STICKERS } from './stickers.js';
import { PEOPLE } from './mathgen.js';
import { PERSON, drawPerson } from './people.js';
import { cupIcon } from './game-end.js';

const VIEWS = [['cups', 'cupGold', cups], ['stickers', 'butterfly', stickers], ['guests', 'icecream', guests]];
const ABOUT = 'Až budou všechny tři cíle hotové, je zvířátko kompletní.';
let view = 'cups';
let picked = null; // samolepka, u které se ukazuje popisek

// refresh() překreslí celou záložku.
export function goalsTab(refresh) {
  const switches = el('div', 'goal-tabs');
  completion(data).rows.forEach(([label, have, need], k) => {
    const [id, pic] = VIEWS[k];
    const b = el('button', id === view ? 'selected' : '', `${icon(pic)}<span><b>${label}</b>${have} z ${need}</span>`);
    b.dataset.goal = id;
    b.addEventListener('click', () => { sound.click(); view = id; picked = null; refresh(); });
    switches.append(b);
  });
  return [switches, ...VIEWS.find(([id]) => id === view)[2](refresh), el('p', 'small', ABOUT)];
}

function cups() {
  const list = el('div', 'cups');
  for (const [id, name] of GAMES) {
    const cup = cupOf(data, id), wins = winsOf(data, id);
    const row = CUPS.map((_, k) => cupIcon(k < cup ? k + 1 : 0)).join('');
    const text = toNextCup(data, id) ? `${wins} z ${CUPS[cup]} výher` : `${wins} výher`;
    list.append(el('div', cup === CUPS.length ? 'got' : '', `<b>${name}</b><span class="row">${row}</span><span>${text}</span>`));
  }
  return [el('p', 'small', 'Za výhry ve hrách jsou poháry: bronzový, stříbrný a zlatý. S každým pohárem jsou kola těžší.'), list];
}

function stickers(refresh) {
  const out = [el('p', 'small', 'Z každého výletu je jedna nová samolepka. Na tu, kterou už máš, můžeš klepnout.')];
  if (picked) {
    out.push(el('div', 'sticker-about', `${icon(picked)}<span><b>${STICKERS[picked].name}</b>${STICKERS[picked].riddle}</span>`));
  }
  for (const [group, label] of GROUPS) {
    const grid = el('div', 'stickers');
    for (const [id, s] of Object.entries(STICKERS)) {
      if (s.group !== group) continue;
      const got = data.stickers.includes(id);
      const b = el('button', got ? 'got' : '', `${icon(id)}<span>${got ? s.name : '?'}</span>`);
      b.dataset.sticker = id;
      b.disabled = !got;
      b.addEventListener('click', () => { sound.click(); picked = picked === id ? null : id; refresh(); });
      grid.append(b);
    }
    out.push(el('h3', '', label), grid);
  }
  return out;
}

function guests() {
  const grid = el('div', 'guests');
  for (const who of PEOPLE) {
    const n = visitsOf(data, who);
    const cv = document.createElement('canvas');
    cv.width = 72;
    cv.height = 70;
    drawPerson(cv.getContext('2d'), 36, PERSON[who].child ? 108 : 124, who);
    const one = el('div', `${isRegular(data, who) ? 'got' : ''}${n ? '' : ' unknown'}`, `<span>${isRegular(data, who) ? 'stálý host' : `${n} z ${REGULAR}`}</span>`);
    one.title = PERSON[who].name;
    one.prepend(cv);
    grid.append(one);
  }
  return [el('p', 'small', `Kdo si u tebe ${REGULAR}krát koupí zmrzlinu, je stálý host. Zákazníci chodí na brigádu ve zmrzlinárně.`), grid];
}
