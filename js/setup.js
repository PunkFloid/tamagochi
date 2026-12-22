// První spuštění: výběr zvířátka a jména.

import * as sound from './sound.js';
import { createPet } from './storage.js';
import { data, game, save } from './state.js';
import { $, scene } from './ui.js';
import { FUR, portrait } from './animals.js';
import { words } from './kinds.js';

export function setup(start) {
  const s = { species: null, gender: null, color: 'orange' };
  const overlay = $('setup');
  const nameInput = $('nameInput');
  const done = $('setupDone');
  const speciesButtons = [...document.querySelectorAll('#speciesChoice button')];
  const genderButtons = [...document.querySelectorAll('#genderChoice button')];
  const colorBox = $('colorChoice');
  overlay.hidden = false;

  const check = () => { done.disabled = !(s.species && s.gender && nameInput.value.trim()); };

  // Překreslí obrázky v tlačítkách a barvy podle toho, co je zrovna vybrané.
  function refresh() {
    const species = s.species || 'cat';
    const gender = s.gender || 'f';
    for (const b of speciesButtons) {
      b.classList.toggle('selected', b.dataset.species === s.species);
      b.querySelector('.pic').replaceChildren(portrait(b.dataset.species, gender, s.color));
    }
    for (const b of genderButtons) {
      const g = b.dataset.gender;
      b.classList.toggle('selected', g === s.gender);
      b.querySelector('.pic').replaceChildren(portrait(species, g, s.color));
      b.querySelector('.word').textContent = words({ species, gender: g }).nom;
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
  speciesButtons.forEach((b) => b.addEventListener('click', () => { s.species = b.dataset.species; refresh(); speak(); }));
  genderButtons.forEach((b) => b.addEventListener('click', () => { s.gender = b.dataset.gender; refresh(); speak(); }));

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
