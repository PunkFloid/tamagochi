// První spuštění: výběr zvířátka a jména.

import * as sound from './sound.js';
import { createPet } from './storage.js';
import { data, game, save } from './state.js';
import { $, scene } from './ui.js';
import { FUR, portrait } from './animals.js';

export function setup(start) {
  const s = { species: null, gender: null, color: 'orange' };
  const overlay = $('setup');
  const nameInput = $('nameInput');
  const done = $('setupDone');
  const petButtons = [...document.querySelectorAll('#petChoice button')];
  const colorBox = $('colorChoice');
  overlay.hidden = false;

  const check = () => { done.disabled = !(s.species && s.gender && nameInput.value.trim()); };

  // Překreslí obrázky v tlačítkách a barvy podle toho, co je zrovna vybrané.
  function refresh() {
    const species = s.species || 'cat';
    const gender = s.gender || 'f';
    for (const b of petButtons) {
      const { species: kind, gender: g } = b.dataset;
      b.classList.toggle('selected', kind === s.species && g === s.gender);
      b.querySelector('.pic').replaceChildren(portrait(kind, g, s.color));
    }
    colorBox.replaceChildren(...Object.entries(FUR[species]).map(([key, c]) => {
      const b = document.createElement('button');
      b.className = 'swatch' + (key === s.color ? ' selected' : '');
      b.style.background = c.fur;
      b.setAttribute('aria-label', c.name);
      b.addEventListener('click', () => { s.color = key; sound.click(); refresh(); });
      return b;
    }));
    scene.setPet({ species, gender, color: s.color });
    scene.setFace('happy');
    check();
  }

  function speak() {
    sound.setVoice(s.species || 'cat', s.gender || 'f');
    sound.meow();
  }
  petButtons.forEach((b) => b.addEventListener('click', () => {
    s.species = b.dataset.species;
    s.gender = b.dataset.gender;
    refresh();
    speak();
  }));

  nameInput.addEventListener('input', check);
  nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') nameInput.blur(); });

  done.addEventListener('click', () => {
    const name = nameInput.value.trim();
    if (!name || !s.species || !s.gender) return;
    const name1 = name.charAt(0).toUpperCase() + name.slice(1);
    game.pet = createPet({ species: s.species, name: name1, gender: s.gender, color: s.color });
    data.pets.push(game.pet);
    data.activePetId = game.pet.id;
    save();
    overlay.hidden = true;
    nameInput.blur();
    window.scrollTo(0, 0);
    start(true);
  });
  refresh();
}
