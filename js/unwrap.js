// Rozbalení štědrovečerního dárku. Rozbalit jde kdykoliv je vidět pokojíček,
// i když zvířátko spí nebo je unavené, aby na Štědrý den nemuselo dítě čekat.

import * as sound from './sound.js';
import { arrive, content, waiting } from './gifts.js';
import { data, game, save } from './state.js';
import { el, scene, starBurst } from './ui.js';
import { syncWardrobe, tell } from './rewards.js';
import { receive, thing } from './catalog.js';
import { FREE } from './clothes.js';
import { ROOM } from './room.js';
import { icon } from './px.js';
import { render } from './view.js';

// Volá se při spuštění a pak každou vteřinu.
export function checkGifts() {
  if (arrive(data)) {
    save();
    tell('Veselé Vánoce! Máš tu zářící dárky. Klepni na ně.', true, 'spark');
  }
  scene.setGifts(waiting(data));
}

// Jak se věci říká v kartě s dárkem.
function title(where, id, name) {
  if (where === 'wear') return name;
  const { group } = ROOM[id];
  return { thing: name, rug: `${name} koberec`, bed: `${name} pelíšek`, wall: `na zeď ${name}`, floor: `podlaha ${name}`, curtain: `${name} závěsy` }[group];
}

function open(gift) {
  if (!waiting(data).includes(gift)) return;
  syncWardrobe();
  const [where, what] = content(data, gift, game.pet.gender);
  let name, pic;
  if (where === 'money') {
    data.money += what;
    name = `${what} Kč`;
    pic = el('span', '', icon('coin'));
  } else {
    // S prvním oblečením musí přijít i skříň, jinak by nešlo sundat.
    if (where === 'wear') data.wardrobe.owned.push(...FREE.filter((id) => !data.wardrobe.owned.includes(id)));
    receive(where, what);
    ({ name, pic } = thing(where, what));
    name = title(where, what, name);
  }
  data.gifts.opened.push(gift);
  save();
  scene.setGifts(waiting(data));
  scene.showCloset(data.wardrobe.owned.includes('collar'));
  render();

  const overlay = el('div', 'overlay gift-panel', '<div class="card"><h2></h2><div class="gift-pic"></div><p></p><button class="primary">Hurá!</button></div>');
  overlay.querySelector('h2').textContent = 'Dárek!';
  overlay.querySelector('.gift-pic').append(pic);
  overlay.querySelector('p').textContent = `Je v něm: ${name}.`;
  overlay.querySelector('button').addEventListener('click', () => {
    sound.click();
    overlay.remove();
    scene.hop();
  });
  document.body.append(overlay);
  sound.star();
  const r = overlay.querySelector('.gift-pic').getBoundingClientRect();
  starBurst({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, overlay);
}

for (const [gift, button] of Object.entries(scene.giftHits)) button.addEventListener('click', () => open(gift));
