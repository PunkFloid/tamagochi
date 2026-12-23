// Dvě oddělení obchodu: věci do pokojíčku a oblečení. Vlevo je ukázka, jak to bude vypadat,
// vpravo nabídka po druzích. Klepnutí na zboží ho jen vyzkouší, kupuje se až velkým tlačítkem.

import * as sound from './sound.js';
import * as limit from './limit.js';
import { icon } from './px.js';
import { data, game, save, w } from './state.js';
import { el, scene, say, toast } from './ui.js';
import { screen, refreshMeter } from './overlay.js';
import { balance, hasCloset, spend } from './rewards.js';
import { emit } from './progress.js';
import { work } from './job.js';
import { shop } from './shop.js';
import { ITEMS, SLOTS, price, forSale } from './clothes.js';
import { clothesWait } from './pace.js';
import { plural } from './mathgen.js';
import { portrait } from './animals.js';
import { GROUPS, ROOM, DEFAULTS, itemName, thumbnail, used } from './room.js';

// Co mají obě oddělení společné: druhy zboží, co se prodává, co už je doma a co se právě používá.
const DEPARTMENTS = {
  room: {
    kinds: GROUPS,
    inUse: 'V pokojíčku',
    event: 'bought-room',
    ids: (kind) => Object.keys(ROOM).filter((id) => ROOM[id].group === kind),
    name: (id) => itemName(id, game.pet.species),
    price: (id) => ROOM[id].price,
    about: (id) => ROOM[id].about,
    mine: (id) => !ROOM[id].price || data.room.owned.includes(id),
    using: (id) => (ROOM[id].group === 'thing' ? data.room.owned.includes(id) && !data.room.hidden.includes(id) : used(data.room, ROOM[id].group) === id),
    own: (id) => data.room.owned.push(id),
    use(id) {
      const { room } = data;
      if (ROOM[id].group === 'thing') room.hidden = room.hidden.filter((h) => h !== id);
      else room.use[ROOM[id].group] = id;
    },
    // Věci se dají schovat. Z ostatního je vždycky vybrané jedno, a tak se vrátí to původní.
    putAway(id) {
      const { group } = ROOM[id];
      if (group === 'thing') return { label: 'Schovat', run: () => data.room.hidden.push(id) };
      return id === DEFAULTS[group] ? null : { label: 'Vrátit původní', run: () => { data.room.use[group] = DEFAULTS[group]; } };
    },
    changed: () => scene.setRoom(data.room),
    pic: (id) => thumbnail(id, game.pet.species, game.pet.gender),
    preview(id) {
      const { room } = data;
      const { group } = ROOM[id] || {};
      const shown = !id ? room : group === 'thing'
        ? { ...room, owned: [...room.owned, id], hidden: room.hidden.filter((h) => h !== id) }
        : { ...room, use: { ...room.use, [group]: id } };
      return scene.picture(shown);
    },
  },
  wear: {
    kinds: SLOTS,
    inUse: 'Na sobě',
    event: 'bought',
    ids: (kind) => Object.keys(ITEMS).filter((id) => ITEMS[id].slot === kind && (data.wardrobe.owned.includes(id) || forSale(game.pet.gender).includes(id))),
    name: (id) => ITEMS[id].name,
    price,
    mine: (id) => data.wardrobe.owned.includes(id),
    wait: () => clothesWait(data, game.pet),
    using: (id) => worn(ITEMS[id].slot) === id,
    own: (id) => data.wardrobe.owned.push(id),
    use: (id) => { game.pet.wear = { ...game.pet.wear, [ITEMS[id].slot]: id }; },
    putAway: (id) => ({ label: 'Sundat', run: () => { game.pet.wear = { ...game.pet.wear, [ITEMS[id].slot]: 'none' }; } }),
    changed: () => scene.setPet(game.pet),
    pic: (id) => look({ ...game.pet.wear, [ITEMS[id].slot]: id }),
    preview: (id) => look(id ? { ...game.pet.wear, [ITEMS[id].slot]: id } : game.pet.wear),
  },
};

const playTime = (min) => (min <= 90 ? plural(min, 'minutu', 'minuty', 'minut') : plural(Math.ceil(min / 60), 'hodinu', 'hodiny', 'hodin'));

// Dárek: věc je doma a hned se použije, bez placení.
export function receive(where, id) {
  const d = DEPARTMENTS[where];
  if (!d.mine(id)) d.own(id);
  d.use(id);
  save();
  d.changed();
}
export const thing = (where, id) => ({ name: DEPARTMENTS[where].name(id), pic: DEPARTMENTS[where].pic(id) });

const look = (wear) => portrait(game.pet.species, game.pet.gender, game.pet.color, 'happy', wear);
// Co si dítě nevybralo, je jako na začátku (mašle, kšiltovka, obojek).
function worn(slot) {
  const boy = game.pet.gender === 'm';
  return game.pet.wear?.[slot] || { head: boy ? 'cap' : 'bow', neck: boy ? 'collar' : 'none' }[slot] || 'none';
}

// Záložky obchodu. Jsou v hlavičce, takže při posouvání nezmizí.
export function shopTabs(now) {
  const row = el('nav', 'shop-tabs');
  const tabs = [['food', 'basket', 'Jídlo a šampon', shop], ['room', 'bed', 'Pokojíček', () => catalog('room')]];
  if (hasCloset()) tabs.push(['wear', 'bow', 'Oblečení', () => catalog('wear')]);
  for (const [id, ic, label, run] of tabs) {
    const b = el('button', id === now ? 'selected' : '', `${icon(ic)}<span>${label}</span>`);
    b.dataset.shop = id;
    b.addEventListener('click', () => { sound.click(); run(); });
    row.append(b);
  }
  return row;
}

export function catalog(name, kind = DEPARTMENTS[name].kinds[0][0]) {
  const d = DEPARTMENTS[name];
  const body = screen('Obchod', { cls: 'two catalog ' + name, tabs: shopTabs(name) });
  const view = el('div', 'half try'), side = el('div', 'half offer');
  const kinds = el('div', 'kinds'), list = el('div', 'scroll');
  side.append(kinds, list);
  body.append(view, side);
  let picked = null; // zboží, které si dítě zkouší

  for (const [id, label] of d.kinds) {
    const b = el('button', '', label);
    b.dataset.kind = id;
    b.addEventListener('click', () => { sound.click(); kind = id; picked = null; show(); list.scrollTop = 0; });
    kinds.append(b);
  }

  function apply(run) {
    run();
    save();
    d.changed();
  }

  function tap(id) {
    sound.click();
    picked = id;
    if (d.mine(id) && !d.using(id)) apply(() => d.use(id)); // co už je doma, se hned použije
    show();
  }

  function buy(id) {
    apply(() => { spend(d.price(id)); d.own(id); d.use(id); });
    sound.star();
    emit(d.event);
    refreshMeter();
    show(true);
  }

  function card(id) {
    const mine = d.mine(id), using = d.using(id);
    const state = using ? `<span class="state">✓ ${d.inUse}</span>` : mine ? '<span class="state">Máš doma</span>'
      : `<span class="tag${d.price(id) > balance() ? ' far' : ''}">${d.price(id)}&nbsp;Kč</span>`;
    const b = el('button', `ware${id === picked ? ' picked' : ''}${using ? ' using' : ''}`, `<span class="pic"></span><b>${d.name(id)}</b>${state}`);
    b.dataset.id = id;
    b.querySelector('.pic').append(d.pic(id));
    b.addEventListener('click', () => tap(id));
    return b;
  }

  function action(bought) {
    const box = el('div', 'deal');
    if (!picked) {
      box.append(el('p', '', 'Klepni na něco a uvidíš, jak to bude vypadat.'));
      return box;
    }
    const id = picked;
    const button = (label, cls, run) => {
      const b = el('button', 'math-btn ' + cls, label);
      b.addEventListener('click', run);
      box.append(b);
    };
    const missing = d.price(id) - balance();
    const wait = d.wait?.() || 0;
    if (d.mine(id)) {
      const about = d.about?.(id);
      box.append(el('p', '', (bought ? `Koupeno: ${d.name(id)}!` : `<b>${d.name(id)}</b>`) + (about ? ` ${about}` : '')));
      const away = d.putAway(id);
      if (away) button(away.label, 'away', () => { sound.click(); picked = null; apply(away.run); show(); });
    } else if (wait) {
      box.append(el('p', '', `<b>${d.name(id)}</b> Další oblečení přivezou do obchodu za ${playTime(wait)} hraní.`));
    } else if (missing > 0) {
      box.append(el('p', '', `<b>${d.name(id)}</b> ${d.price(id)} Kč. Ještě ti chybí ${missing} Kč.`));
      button('Jít na brigádu', '', () => { sound.click(); work(); });
    } else {
      box.append(el('p', '', `<b>${d.name(id)}</b> Zbude ti ${-missing} Kč.`));
      button(`Koupit za ${d.price(id)} Kč`, 'primary buy', () => buy(id));
    }
    return box;
  }

  function show(bought = false) {
    const top = list.scrollTop;
    for (const b of kinds.children) b.classList.toggle('selected', b.dataset.kind === kind);
    const ids = d.ids(kind).sort((a, b) => d.price(a) - d.price(b));
    list.replaceChildren();
    for (const [title, some] of [['K koupení', ids.filter((id) => !d.mine(id))], ['Už máš', ids.filter(d.mine)]]) {
      if (!some.length) continue;
      const grid = el('div', 'wares');
      grid.append(...some.map(card));
      list.append(el('h3', '', title), grid);
    }
    const pic = el('div', 'try-pic');
    pic.append(d.preview(picked));
    view.replaceChildren(pic, action(bought));
    list.scrollTop = top;
  }
  show();
}

// Skříň v pokojíčku vede rovnou k oblečení.
scene.closetHit.addEventListener('click', () => {
  const { pet } = game;
  if (!pet || game.mode !== 'idle') return;
  sound.click();
  if (pet.asleep) { toast(`Pst! ${pet.name} spí.`); return; }
  if (limit.stage(pet)) { say(pet.name, limit.refusal(pet, w()), 4000); return; }
  catalog('wear');
});
