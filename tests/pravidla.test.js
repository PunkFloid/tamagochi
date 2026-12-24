// Zkoušky pravidel hry (bez prohlížeče). Spuštění: npm test

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import * as gen from '../js/mathgen.js';
import * as quiz from '../js/quiz.js';
import { pairs, WORD_SETS } from '../js/words.js';
import { ALL_HOLIDAY, SEASONS, holidayQuestions } from '../js/world.js';
import { WARES } from '../js/wares.js';
import { ROUNDS, fits, makeCase } from '../js/clues.js';
import { makeMaze, makeTangledMaze, mazeFor, wholeWay, follow } from '../js/maze.js';
import { ROUNDS as SUDOKU_ROUNDS, SIZE, puzzle, certain } from '../js/sudoku.js';
import { dailyTasks } from '../js/daily.js';
import { TASKS, WAIT_TASKS, currentWait, readyAt, waitText } from '../js/tasks.js';
import * as Pet from '../js/pet.js';
import { words } from '../js/kinds.js';
import { daysTogether } from '../js/diary.js';
import * as goals from '../js/goals.js';
import { STICKERS, pickSticker, riddle } from '../js/stickers.js';
import { ALBUM } from '../js/icons-album.js';
import { ROOM } from '../js/room.js';
import { BIG } from '../js/icons.js';
import { BORED_AFTER, boredOf, gamePlayed } from '../js/pace.js';
import { GIFTS, arrive, content, waiting } from '../js/gifts.js';

const many = (n, fn) => { for (let i = 0; i < n; i++) fn(i); };

// Jednoduchá náhrada úložiště prohlížeče.
const box = new Map();
globalThis.localStorage = {
  getItem: (k) => (box.has(k) ? box.get(k) : null),
  setItem: (k, v) => box.set(k, String(v)),
  removeItem: (k) => box.delete(k),
};
const storage = await import('../js/storage.js');
const limit = await import('../js/limit.js');
const emca = await import('../js/emca.js');
const pace = await import('../js/pace.js');
const { PERSON } = await import('../js/people.js');
const { forSale, price } = await import('../js/clothes.js');

test('příklady jsou správně a do 100', () => {
  many(5000, (i) => {
    const e = gen.makeExample(1 + (i % 3));
    assert.equal(e.result, e.op === '+' ? e.a + e.b : e.a - e.b);
    assert.ok(e.a > 0 && e.b > 0 && e.result > 0 && Math.max(e.a, e.b, e.result) <= 100, JSON.stringify(e));
  });
});

test('nápověda vede ke správnému výsledku', () => {
  many(5000, (i) => {
    const e = gen.makeExample(1 + (i % 3));
    const steps = [...gen.hint(e).matchAll(/(\d+) ([+−]) (\d+) = (\d+|\?)/g)];
    let last;
    for (const [, a, op, b, r] of steps) {
      last = op === '+' ? +a + +b : a - b;
      if (r !== '?') assert.equal(last, +r);
    }
    const tens = e.a % 10 === 0 && e.b % 10 === 0;
    assert.equal(tens ? last * 10 : last, e.result, gen.hint(e));
  });
});

test('zmrzlinárna: ceny, bankovky i vracení vycházejí', () => {
  many(2000, (i) => {
    const { prices, customers } = gen.makeStand(1 + (i % 3));
    assert.deepEqual(customers.map((c) => c.flavors.length).sort(), [1, 2, 2]);
    assert.equal(new Set(customers.map((c) => c.who)).size, 3);
    for (const c of customers) {
      assert.equal(c.total, c.flavors.reduce((sum, f) => sum + prices[f], 0));
      assert.ok(c.total < 100);
      assert.ok([20, 50, 100].includes(c.paid) && c.paid > c.total, JSON.stringify(c));
    }
  });
});

test('zákazníků je aspoň 20 různých a nevrací se hned', () => {
  assert.deepEqual([...gen.PEOPLE].sort(), Object.keys(PERSON).sort());
  assert.ok(new Set(Object.values(PERSON).map(({ name, ...look }) => JSON.stringify(look))).size >= 20);
  const seen = gen.PEOPLE.slice(0, gen.PEOPLE.length - 6);
  many(200, () => {
    for (const c of gen.makeStand(2, seen).customers) {
      assert.ok(PERSON[c.who] && !seen.includes(c.who));
      assert.ok(gen.HOLDERS.includes(c.holder));
    }
  });
});

test('výplata a každý nákup se počítají do 100', () => {
  many(500, () => { const { work, tip } = gen.makePay(); assert.ok(work + tip >= 28 && work + tip <= 45); });
  many(500, (i) => {
    const price = (id) => gen.makePrice(id, 1 + (i % 3));
    for (const id of Object.keys(WARES)) assert.ok(price(id) > 10 && price(id) < 60);
    // jídlo a šampon do jednoho košíku se vejdou vždycky
    assert.ok(price('food') + price('shampoo') <= gen.MAX_BASKET);
  });
});

test('na nejdražší jídlo vždycky stačí dvě brigády', () => {
  many(500, () => assert.ok(gen.makePrice('food', 3) <= 2 * 28));
});

test('každé bludiště má cestu a troje dveře, kterým se nejde vyhnout', () => {
  many(300, () => {
    const m = makeMaze(9, 7, 3);
    const path = wholeWay(m);
    assert.equal(path[0], 0);
    assert.equal(path.at(-1), 62);
    assert.equal(new Set(m.gates.map((g) => `${g.a}-${g.b}`)).size, 3);
    for (const g of m.gates) {
      const i = path.indexOf(g.a);
      assert.equal(path[i + 1], g.b);
      assert.equal(follow(m, g.a, (g.b % 9) + 0.5, Math.floor(g.b / 9) + 0.5).gate, g);
    }
  });
});

test('spletité bludiště: troje dveře jsou nutné, dvoje vedou do slepé uličky, a s klíčem je zamčený východ', () => {
  // kam se dá dojít, když jsou některé dveře zavřené
  const reach = (m, shut) => {
    const seen = new Set([0]);
    for (const k of seen) {
      for (const link of m.links) {
        const [a, b] = link.split('-').map(Number);
        if (shut.some((g) => `${Math.min(g.a, g.b)}-${Math.max(g.a, g.b)}` === link)) continue;
        if (a === k) seen.add(b);
        if (b === k) seen.add(a);
      }
    }
    return seen;
  };
  many(80, (i) => {
    const lock = i % 2 === 1;
    const m = makeTangledMaze(9, 7, { lock });
    assert.equal(reach(m, []).size, 63, 'všude se dá dojít');
    assert.equal(m.links.size, 62 + 2, 'dva okruhy');
    const doors = m.gates.filter((g) => !g.lock);
    assert.equal(doors.length, 5);
    const needed = doors.filter((g) => { const r = reach(m, [g]); return !r.has(62) || (lock && !r.has(m.key)); });
    assert.equal(needed.length, 3);
    assert.deepEqual(m.treats.map((t) => t.what), ['coin', 'treat']);
    assert.equal(new Set([0, 62, m.key ?? -1, ...m.treats.map((t) => t.at)]).size, 5, 'nic neleží přes sebe');
    const exit = m.gates.filter((g) => g.lock);
    assert.equal(exit.length, lock ? 1 : 0);
    if (!lock) return assert.equal(m.key, null);
    const before = reach(m, exit);
    assert.ok(before.has(m.key), 'klíč není za zamčeným východem');
    assert.equal(before.size, 62, 'za zámkem je jen cíl');
    assert.ok(wholeWay(m).includes(m.key));
  });
});

test('bludiště se ztěžuje postupně: jednoduché, slepé dveře, klíč', () => {
  const kind = (n) => { const m = mazeFor(n, 9, 7); return [m.gates.filter((g) => !g.lock).length, m.key !== null]; };
  assert.deepEqual([0, 1, 2, 9].map(kind), [[3, false], [5, false], [5, true], [5, true]]);
  assert.equal(new Set(quiz.mazeQuestions([], 5).map((q) => q.id)).size, 5);
});

test('za prstem se v bludišti jde jen chodbami, i za roh, a ne přes dveře', () => {
  many(200, () => {
    const m = makeMaze(9, 7, 3);
    const path = wholeWay(m);
    const stop = path.indexOf(m.gates[0].a);
    const to = path[Math.min(4, stop)];
    const go = follow(m, 0, (to % 9) + 0.5, Math.floor(to / 9) + 0.5);
    assert.deepEqual(go.path, path.slice(1, Math.min(4, stop) + 1));
    const far = follow(m, 0, 8.5, 6.5);
    let at = 0;
    for (const k of far.path) {
      assert.ok(m.links.has(at < k ? `${at}-${k}` : `${k}-${at}`));
      assert.ok(!m.gates.some((g) => g.a === at && g.b === k));
      at = k;
    }
  });
});

test('otázky mají správnou odpověď mezi možnostmi a v kole se neopakují', () => {
  many(500, (i) => {
    for (const list of [quiz.mazeQuestions(), quiz.tripQuestions([], new Date(2026, i % 12, 1 + (i % 28)))]) {
      assert.equal(list.length, 3);
      assert.equal(new Set(list.map((q) => q.id)).size, 3);
      for (const q of list) assert.ok(q.options.includes(q.right) && new Set(q.options).size === q.options.length, q.say);
    }
  });
});

test('pexeso: velká zásoba, každé slovo jen jednou a dvojice se hned neopakují', () => {
  for (const [kind, families] of Object.entries(WORD_SETS)) {
    assert.ok(families.length >= 80, `${kind} ${families.length}`);
    const all = families.flatMap((f) => [...new Set(f.flat())]);
    assert.deepEqual(all.filter((w, i) => all.indexOf(w) !== i), [], kind);
    assert.ok(all.every((w) => w && w.length <= 14), kind);
    let seen = [];
    for (let game = 0; game < 10; game++) {
      const round = pairs(kind, 6, seen);
      assert.equal(new Set(round.flatMap((p) => p.words)).size, 12);
      assert.equal(round.filter((p) => seen.includes(p.id)).length, 0);
      seen = [...seen, ...round.map((p) => p.id)];
    }
  }
});

test('výlet: aspoň 50 otázek na každé období, bez opakování a překlepů v zápisu', () => {
  for (const [name, list] of Object.entries(SEASONS)) assert.ok(list.length >= 50, `${name} ${list.length}`);
  const all = [...Object.values(SEASONS).flat(), ...ALL_HOLIDAY];
  for (const q of all) {
    assert.equal(q.length, 4, q[0]);
    assert.ok(q.every((x) => x && x === x.trim()), q[0]);
    assert.equal(new Set(q).size, 4, q[0]);
    assert.ok(q.slice(1).every((x) => x.length <= 30), q[0]);
  }
  assert.equal(new Set(all.map((q) => q[0])).size, all.length);
});

test('výlet: asi desetina otázek je odjinud, ostatní jsou z období a blízkých svátků', () => {
  for (const [now, here] of [[new Date(2026, 11, 22), 'winter'], [new Date(2027, 1, 20), 'winter'], [new Date(2027, 3, 10), 'spring'], [new Date(2027, 6, 20), 'summer'], [new Date(2027, 9, 28), 'autumn']]) {
    const ok = new Set([...SEASONS[here], ...holidayQuestions(now)].map((q) => q[0]));
    let away = 0, seen = [];
    many(1000, () => { for (const q of quiz.tripQuestions(seen, now)) { if (!ok.has(q.id)) away++; seen = [...seen, q.id].slice(-200); } });
    assert.ok(away > 200 && away < 400, `${here} ${away} z 3000`);
  }
  const about = (now) => holidayQuestions(now).map((q) => q[0]).join();
  assert.match(about(new Date(2026, 11, 22)), /Štědrý den/);
  assert.match(about(new Date(2027, 0, 2)), /Tři krále/);
  assert.doesNotMatch(about(new Date(2027, 1, 10)), /Štědrý den/);
  assert.match(about(new Date(2027, 2, 25)), /Velikonocích/); // neděle velikonoční je 28. března 2027
  assert.equal(about(new Date(2027, 6, 20)), '');
});

test('výlet: otázky se neopakují, dokud nedojdou', () => {
  let seen = [];
  const now = new Date(2027, 6, 20), mine = new Set(SEASONS.summer.map((q) => q[0])), got = [];
  while (got.length < 45) for (const q of quiz.tripQuestions(seen, now)) { seen.push(q.id); if (mine.has(q.id)) got.push(q.id); }
  assert.equal(new Set(got).size, got.length);
});

test('dnešní úkoly: každý den tři, druhý den jiné', () => {
  many(400, (i) => {
    const a = dailyTasks(new Date(2026, 11, 22 + i)), b = dailyTasks(new Date(2026, 11, 23 + i));
    assert.equal(a.filter(Boolean).length, 3);
    a.forEach((t, k) => assert.notEqual(t.id, b[k].id));
  });
});

test('texty úkolů fungují pro všechna zvířátka a ikony existují', () => {
  for (const species of ['cat', 'dog']) for (const gender of ['f', 'm']) {
    const x = words({ name: 'Mici', species, gender });
    for (const t of [...TASKS, ...WAIT_TASKS]) assert.doesNotMatch(t.text(x), /undefined/);
    // když už úkol splnit jde, nesmí říkat, ať se přijde zítra nebo za hodinu
    for (const t of WAIT_TASKS) assert.doesNotMatch(waitText(t, x, true), /undefined|Zítra|Za |Vrať/);
    many(10, (i) => dailyTasks(new Date(2026, 0, i)).forEach((t) => { assert.doesNotMatch(t.text(x), /undefined/); assert.ok(BIG[t.icon]); }));
  }
  for (const t of TASKS) assert.ok(BIG[t.icon], t.icon);
  const code = readdirSync('js').map((f) => readFileSync(`js/${f}`, 'utf8')).join('\n');
  for (const [, name] of code.matchAll(/\bicon\('(\w+)'\)/g)) assert.ok(BIG[name], name);
  for (const [, name] of code.matchAll(/\bfx\((?!pt)[^;\n]*?'(\w+)'/g)) assert.ok(BIG[name], name);
  for (const [, a, b] of code.matchAll(/\bfx\([^\n]*\? '(\w+)' : '(\w+)'\)/g)) assert.ok(BIG[a] && BIG[b], `${a}, ${b}`);
});

test('zvířátko nikdy neumře a spokojenost je průměr potřeb', () => {
  const pet = storage.createPet({ species: 'cat', name: 'Mici', gender: 'f', color: 'orange' });
  Pet.tick(pet, Date.now() + 30 * 86400000);
  for (const k of Pet.NEEDS) assert.ok(pet.stats[k] >= 0);
  assert.equal(Pet.value(pet, 'joy'), 0);
  assert.equal(Pet.mood(pet), 'sad');
});

test('deník: kolikátý den jsou spolu', () => {
  const pet = { bornAt: new Date(2026, 11, 16, 23, 0).getTime() };
  assert.equal(daysTogether(pet, new Date(2026, 11, 16, 23, 30)), 1);
  assert.equal(daysTogether(pet, new Date(2026, 11, 17, 6, 0)), 2);
});

test('stará uložená hra si nechá hvězdičky, ozdoby i oblečení', () => {
  const d = storage.migrate({
    pets: [{ id: 'a', gender: 'f' }], points: 13, starSize: 2, math: { v: 2, feed: 3, shop: 1 },
    wardrobe: { base: 0, owned: ['bow', 'cap', 'collar', 'scarf'], spent: 2 }, tasks: { done: ['feed'], progress: {} },
  });
  assert.equal(d.points, 13);
  assert.equal(d.spent, undefined);
  assert.equal(d.money, 80 + 4 * 25 + 10); // 6 hvězdiček, 2 utracené, jeden dílek navíc
  assert.deepEqual(d.room.owned, ['picture', 'plant', 'rug', 'lights', 'pillow']);
  assert.equal(d.room.use.rug, 'rug');
  assert.ok(d.wardrobe.owned.includes('neckbow'));
  assert.equal(d.pets[0].wear.neck, 'neckbow');
  assert.equal(d.math.feed, 3);
  for (const id of d.room.owned) assert.ok(ROOM[id]);
  // podruhé už se nic nepřevádí
  d.room.hidden = ['plant'];
  assert.deepEqual(storage.migrate(JSON.parse(JSON.stringify(d))).room.hidden, ['plant']);
});

test('převod na jednu měnu: za hvězdičky se dá koupit totéž co dřív', () => {
  const old = {
    pets: [{ id: 'a', name: 'Alík', species: 'dog', gender: 'm', hasFood: true }], points: 41, starSize: 2, spent: 5, money: 63, shampoo: 2, colors: 2,
    room: { owned: ['picture'], use: {}, hidden: [] }, wardrobe: { base: 0, owned: ['cap', 'scarf'] }, today: { day: 'x', practice: 3 },
    shopping: { food: { price: 20, step: 'rest' } }, job: { orders: [{ a: 1 }], k: 1, wrong: false, pay: 33 }, tasks: { done: ['feed'], progress: {} },
  };
  const d = storage.migrate(JSON.parse(JSON.stringify(old)));
  assert.equal(d.money, 63 + 15 * 25 + 10);
  assert.equal(price('crown'), 8 * 25);
  assert.deepEqual(d.stock, { food: 1, milk: 0, treat: 0, shampoo: 2 });
  assert.deepEqual(d.wardrobe.owned, ['cap', 'scarf']);
  assert.deepEqual(d.room.owned, ['picture']);
  assert.equal(d.job.pay, null);
  assert.equal(d.pets[0].hasFood, undefined);
  // podruhé už se nic nepřevádí
  assert.equal(storage.migrate(JSON.parse(JSON.stringify(d))).money, d.money);
});

test('nečitelná hra se obnoví ze zálohy a nepřepíše se', () => {
  box.clear();
  const d = storage.load();
  d.pets.push({ id: 'a' });
  d.points = 7;
  storage.save(d);
  storage.load(); // vytvoří zálohu
  box.set('tamagochi.save', '{"pets": [{"id"');
  assert.equal(storage.load().points, 7);
  assert.equal(box.get('tamagochi.broken'), '{"pets": [{"id"');
});

test('obláčky: žádné i/y po obojetných souhláskách a chybné tvary se nedají uhodnout podle písmene', () => {
  assert.ok(quiz.CLOUD_WORDS.length >= 30, `slov je jen ${quiz.CLOUD_WORDS.length}`);
  const next = quiz.cloudDeck();
  const letters = [];
  for (let k = 0; k < 400; k++) {
    const { good, bad } = next();
    assert.notEqual(good.id, bad.id);
    for (const word of [good.right, bad.wrong, bad.right]) assert.doesNotMatch(word, /[bflmpsvz][iíyý]/i);
    assert.notEqual(bad.wrong, bad.right);
    letters.push(`${good.soft}-${bad.soft}`);
  }
  for (const kind of ['false-false', 'false-true', 'true-false', 'true-true']) assert.equal(letters.filter((l) => l === kind).length, 100, kind);
});

test('sw.js má v seznamu všechny soubory hry', () => {
  const sw = readFileSync('sw.js', 'utf8');
  for (const f of readdirSync('js')) assert.ok(sw.includes(`'js/${f}'`), f);
});

// ---------- Denní režim (limity) ----------
const T = (h, m = 0, day = 22) => new Date(2026, 11, day, h, m).getTime();
const petAt = (time, energy = 100, extra = {}) => ({ asleep: false, lastUpdate: time, stats: { food: 80, energy, clean: 80, fun: 80 }, ...extra });
// Hra otevřená od "from" do "to", po vteřinách.
const playUntil = (pet, to) => { for (let t = pet.lastUpdate + 1000; t <= to; t += 1000) limit.advance(pet, t, true); };
const near = (a, b, tol = 1.5) => assert.ok(Math.abs(a - b) <= tol, `${a} má být asi ${b}`);

test('limity jsou vypnuté, dokud je rodič nezapne', () => {
  assert.equal(limit.isOn(), false);
  const pet = petAt(T(22), 0, { tired: true });
  assert.equal(limit.stage(pet, T(22)), null);
  assert.ok(limit.allows(pet, 'play', T(22)));
  assert.equal(limit.notice(pet, words(null), T(22)), null);
});

test('s limity: 10 minut hraní unaví, vkuse i po částech', () => {
  limit.setOn(true);
  const pet = petAt(T(10));
  playUntil(pet, T(10, 5));
  near(pet.stats.energy, 50);
  limit.advance(pet, T(10, 14), false); // devět minut zavřená hra doplní desetinu z toho, co chybí
  near(pet.stats.energy, 55, 0.5);
  playUntil(pet, T(10, 19));
  assert.equal(limit.stage(pet, T(10, 19)), null);
  playUntil(pet, T(10, 20));
  assert.equal(pet.stats.energy, 0);
  assert.equal(limit.stage(pet, T(12, 6)), 'nap');
  for (const a of ['feed', 'play', 'trip', 'job', 'wash']) assert.equal(limit.allows(pet, a, T(12, 6)), false);
  assert.ok(limit.allows(pet, 'sleep', T(12, 6)));
});

test('s limity: zavřená hra doplní zbytek limitu rovnoměrně za 90 minut', () => {
  // z limitu zbývají dvě třetiny (10 minut z 15) nebo jen kousek, plno je vždycky za 90 minut
  for (const left of [200 / 3, 10]) {
    const pet = petAt(T(10), left);
    limit.advance(pet, T(10, 45), false);
    near(pet.stats.energy, (left + 100) / 2, 0.01);
    // skrytá hra může čas počítat i po kouskách, výsledek je stejný
    for (let m = 46; m < 90; m++) limit.advance(pet, T(10, m), false);
    assert.ok(pet.stats.energy < 100);
    limit.advance(pet, T(11, 30), false);
    near(pet.stats.energy, 100, 0.01);
    limit.advance(pet, T(13), false);
    assert.equal(pet.stats.energy, 100);
  }
  // po dalším hraní se počítá znovu od zavření
  const again = petAt(T(10), 50);
  limit.advance(again, T(10, 45), false);
  playUntil(again, T(10, 50));
  near(again.stats.energy, 25, 0.5);
  limit.advance(again, T(12, 20), false);
  near(again.stats.energy, 100, 0.01);
  // úplně unavené zvířátko se musí vyspat
  const tired = petAt(T(10), 0, { tired: true });
  limit.advance(tired, T(13), false);
  assert.equal(tired.stats.energy, 0);
  assert.equal(limit.stage(tired, T(13)), 'nap');
});

test('s limity: unavené zvířátko smí před spaním jednou do obchodu', () => {
  const pet = petAt(T(10), 0, { tired: true });
  assert.ok(limit.allows(pet, 'shop', T(10)));
  assert.match(limit.notice(pet, words(null), T(10)).text, /ještě jednou do obchodu/);
  pet.shopped = true;
  assert.equal(limit.allows(pet, 'shop', T(10)), false);
  assert.doesNotMatch(limit.notice(pet, words(null), T(10)).text, /obchod/);
  playUntil(pet, T(10, 5));
  assert.equal(limit.allows(pet, 'shop', T(10, 5)), false, 'čekáním se další cesta nezíská');
  // po vyspání a další únavě znovu
  pet.asleep = true;
  limit.advance(pet, T(11, 6), false);
  assert.equal(limit.stage(pet, T(11, 6)), null);
  playUntil(pet, T(11, 17));
  assert.equal(limit.stage(pet, T(11, 17)), 'nap');
  assert.ok(limit.allows(pet, 'shop', T(11, 17)));
});

test('s Emčiným dnem: 15 minut hraní, každý nesplněný úkol ubere 5', () => {
  const day = (missing, sick = false) => emca.report({ state: 'ok', day: '2026-12-22', missing, sick });
  emca.setOn(true);
  assert.equal(emca.playMinutes(T(10)), 10, 'dokud se úkoly nenačtou, platí běžný limit');
  day([]);
  assert.equal(emca.playMinutes(T(10)), 15);
  assert.equal(emca.playMinutes(T(10, 0, 23)), 10, 'včerejší stav dnes neplatí');
  let pet = petAt(T(10));
  playUntil(pet, T(10, 14));
  assert.equal(limit.stage(pet, T(10, 14)), null);
  playUntil(pet, T(10, 15) + 2000);
  assert.equal(limit.stage(pet, T(10, 16)), 'nap');

  // odehrané minuty zůstanou, i když se úkoly mezitím změní
  pet = petAt(T(10));
  day(['Ustlat postel']);
  playUntil(pet, T(10, 5));
  near(pet.stats.energy, 50);
  day([]);
  limit.advance(pet, T(10, 5) + 1000, true);
  near(pet.stats.energy, 100 * 10 / 15);

  // přepnutím úkolu tam a zpátky se žádné minuty nezískají
  pet = petAt(T(10));
  playUntil(pet, T(10, 15) + 2000);
  day(['a', 'b']);
  playUntil(pet, T(10, 15) + 4000);
  day([]);
  playUntil(pet, T(10, 15) + 6000);
  assert.equal(limit.stage(pet, T(10, 16)), 'nap');
  near(pet.stats.energy, 0);
  // hodina spánku ho doplní úplně
  pet.asleep = true;
  limit.advance(pet, T(11, 17), false);
  near(pet.stats.energy, 100);
  near(pet.overplay, 0, 0.01);

  // tři nesplněné: nehraje se, dokud se něco nesplní
  pet = petAt(T(10), 40);
  day(['Ustlat postel', 'Vysát <gauč>', 'c', 'd', 'e']);
  assert.equal(emca.playMinutes(T(10)), 0);
  assert.equal(limit.stage(pet, T(10)), 'tasks');
  assert.match(limit.notice(pet, words(null), T(10)).text, /Ustlat postel, Vysát &#60;gauč&#62;, c a další \(2\)/);
  assert.equal(limit.allows(pet, 'play', T(10)), false);
  Pet.getMuddy(pet);
  for (const a of ['feed', 'play', 'trip', 'shop', 'wash', 'sleep']) assert.equal(limit.allows(pet, a, T(10)), false, 's nulou nejde nic');
  assert.equal(limit.stage(pet, T(20)), 'bath', 'večer platí koupel a spánek');
  day(['a', 'b', 'c', 'd'], true);
  assert.equal(emca.playMinutes(T(10)), 15, 'při nemoci se úkoly nepočítají');
  emca.setOn(false);
  assert.equal(emca.playMinutes(T(10)), 10);
});

test('po výletě je zvířátko špinavé a jde umýt i unavené s limity', () => {
  const pet = petAt(T(12), 0, { tired: true });
  assert.equal(limit.allows(pet, 'wash', T(12)), false);
  Pet.getMuddy(pet);
  assert.equal(pet.stats.clean, 25);
  assert.equal(limit.stage(pet, T(12)), 'nap');
  assert.ok(limit.allows(pet, 'wash', T(12)));
  assert.ok(limit.allows(pet, 'sleep', T(12)));
  assert.equal(limit.allows(pet, 'play', T(12)), false);
  Pet.getMuddy(pet);
  assert.equal(pet.stats.clean, 0);
});

test('s limity: denní spánek trvá hodinu, kratší doplní jen část', () => {
  const pet = petAt(T(13), 0, { asleep: true, tired: true });
  near(limit.wakesAt(pet, T(13)), T(14), 1000);
  const half = structuredClone(pet);
  limit.advance(half, T(13, 30), false);
  assert.equal(half.asleep, true);
  near(half.stats.energy, 50);
  limit.advance(pet, T(13, 59), false);
  assert.equal(pet.asleep, true);
  limit.advance(pet, T(14, 1), false);
  assert.equal(pet.asleep, false);
  near(pet.stats.energy, 100);
  assert.equal(pet.tired, false);
});

test('s limity: pozdní denní spánek doplní jen část a v 19:30 skončí', () => {
  let last = 101;
  for (const m of [0, 30, 60, 90, 110]) {
    const start = T(17, 30) + m * 60000;
    const pet = petAt(start, 0, { asleep: true });
    const end = limit.wakesAt(pet, start);
    limit.advance(pet, end - 61000, false);
    assert.equal(pet.asleep, true, `spánek po ${m} min`);
    limit.advance(pet, end + 61000, false);
    assert.equal(pet.asleep, false);
    assert.ok(end <= T(19, 30));
    assert.ok(pet.stats.energy < last);
    last = pet.stats.energy;
  }
});

test('s limity: večer jen koupel a spánek, ve 21:00 je spánek na nule', () => {
  for (const energy of [100, 40]) {
    const pet = petAt(T(19, 30), energy);
    assert.equal(limit.stage(pet, T(19, 29)), null);
    limit.advance(pet, T(20, 15), false);
    near(pet.stats.energy, energy / 2);
    assert.equal(limit.stage(pet, T(20, 15)), 'bath');
    assert.equal(limit.allows(pet, 'sleep', T(20, 15)), false, 'neumyté spát nejde');
    assert.equal(limit.allows(pet, 'play', T(20, 15)), false);
    assert.equal(limit.allows(pet, 'shop', T(20, 15), 2), false, 'šampon doma je');
    assert.ok(limit.allows(pet, 'shop', T(20, 15), 0), 'pro šampon se smí');
    assert.match(limit.notice(pet, words(null), T(20, 15), 0).text, /šampon/);
    playUntil(pet, T(21));
    assert.equal(pet.stats.energy, 0);
    pet.bathAt = T(20, 20);
    assert.equal(limit.stage(pet, T(20, 30)), 'bed');
    assert.equal(limit.stage(pet, T(2, 0, 23)), 'bed', 'koupel platí celou noc');
    assert.equal(limit.stage(pet, T(20, 0, 23)), 'bath', 'další večer znovu');
  }
});

test('s limity: noční spánek do 9:00, dřívější buzení jen zčásti', () => {
  const night = petAt(T(21), 0, { asleep: true });
  const early = structuredClone(night);
  limit.advance(early, T(3, 0, 23), false);
  assert.equal(early.asleep, true);
  near(early.stats.energy, 50);
  assert.equal(limit.wakesAt(early, T(3, 0, 23)), T(9, 0, 23));
  limit.advance(night, T(8, 59, 23), true);
  assert.equal(night.asleep, true);
  limit.advance(night, T(9, 0, 23), true);
  assert.equal(night.asleep, false);
  near(night.stats.energy, 100);
  // vzbuzené v sedm ráno: hrát se dá, dokud mu síly stačí
  early.asleep = false;
  assert.equal(limit.stage(early, T(3, 0, 23)), 'bath');
  assert.equal(limit.stage(early, T(7, 0, 23)), null);
});

test('s limity: zavřená hra v noci zvířátko uspí, po 9:00 je vzhůru', () => {
  const pet = petAt(T(18), 60);
  limit.advance(pet, T(23), false);
  assert.equal(pet.asleep, true);
  const next = petAt(T(18), 60);
  next.wet = true;
  limit.advance(next, T(9, 5, 23), false);
  assert.equal(next.asleep, false);
  assert.equal(next.wet, false, 'přes noc uschne');
  near(next.stats.energy, 100);
  // krátké odskočení v noci ho neuspí
  const awake = petAt(T(22), 5);
  limit.advance(awake, T(22, 5), false);
  assert.equal(awake.asleep, false);
  limit.setOn(false);
});

// ---------- Velké cíle ----------
// Kolik vteřin trvá jedna věc rychlému dítěti, které nic nesplete a nikdy nečeká. Změřeno robotem v opravdové hře
// 23. 12. 2026: klepnutí 0,9 s, čtení 67 slov za minutu, příklad 7,5 s. Když se hra zkrátí nebo zrychlí, je potřeba
// čísla změřit znovu a případně zvednout počty v goals.js.
const SECONDS = {
  games: { maze: [54, 60, 70], catch: [22, 35, 55], pairs: [39, 51, 63], clouds: [35, 58, 80], sudoku: [36, 72, 113], detective: [52, 74, 105] },
  trip: 131, bath: 10, // po výletě se musí umýt, jinak na další nejde
  job: { few: 115, three: 172 }, // brigáda s jedním až dvěma kopečky a se třemi
};

test('velké cíle: ani rychlé dítě bez jediné chyby je nesplní dřív než asi za 11 hodin', () => {
  const data = storage.migrate({ pets: [], stickers: [] });
  let games = 0;
  for (const [id] of goals.GAMES) {
    while (goals.toNextCup(data, id)) {
      games += SECONDS.games[id][goals.gameLevel(data, id) - 1];
      data.wins[id] = goals.winsOf(data, id) + 1;
    }
  }
  assert.ok(!goals.completion(data).ready);

  let trips = 0;
  while (data.stickers.length < Object.keys(STICKERS).length) {
    const id = pickSticker(data.stickers);
    assert.ok(!data.stickers.includes(id), 'z každého výletu nová samolepka');
    data.stickers.push(id);
    trips += SECONDS.trip + SECONDS.bath;
  }
  assert.ok(!goals.completion(data).ready);

  let jobs = 0, seen = [];
  while (gen.PEOPLE.some((who) => !goals.isRegular(data, who))) {
    const { customers } = gen.makeStand(3, seen, data.visits);
    seen = [...seen, ...customers.map((c) => c.who)].slice(-(gen.PEOPLE.length - 6));
    jobs += customers.reduce((sum, c) => sum + SECONDS.job[c.flavors.length === 3 ? 'three' : 'few'] / 3, 0);
    for (const c of customers) data.visits[c.who] = goals.visitsOf(data, c.who) + 1;
  }
  assert.ok(goals.completion(data).ready);
  const hours = [games, trips, jobs].map((s) => s / 3600);
  const all = hours.reduce((a, b) => a + b);
  assert.ok(all >= 10.5 && all < 16, `${all.toFixed(1)} h: hry, výlety a brigády ${hours.map((h) => h.toFixed(1))}`);
});

test('poháry: s výhrami přibývají a kola jsou těžší', () => {
  const at = (n) => [goals.cupOf({ wins: { catch: n } }, 'catch'), goals.gameLevel({ wins: { catch: n } }, 'catch')];
  const [bronze, silver, gold] = goals.CUPS;
  assert.deepEqual([0, bronze - 1, bronze, silver, gold - 1, gold, gold + 9].map(at), [[0, 1], [0, 1], [1, 2], [2, 3], [2, 3], [3, 3], [3, 3]]);
  assert.equal(goals.toNextCup({}, 'maze'), bronze);
});

test('po změně počtu výher zůstanou poháry, které už dítě má', () => {
  const old = { pets: [], stickers: ['cone'], wins: { maze: 4, catch: 5, pairs: 14, clouds: 15, sudoku: 40, detective: 60 } };
  const d = storage.migrate(structuredClone(old));
  assert.deepEqual(d.wins, { maze: 4, catch: 10, pairs: 14, clouds: 25, sudoku: 40, detective: 60 });
  assert.deepEqual(goals.GAMES.map(([id]) => goals.cupOf(d, id)), [0, 1, 1, 2, 2, 3]);
  // podruhé už se nic nepřidává
  d.wins.maze = 5;
  assert.equal(storage.migrate(structuredClone(d)).wins.maze, 5);
});

test('co už dítě udělalo před velkými cíli, se započítá, a jen jednou', () => {
  const d = storage.migrate({ pets: [], counts: { games: 11, trips: 4, jobs: 9 }, finds: { cone: 2, stone: 1 } });
  assert.deepEqual(d.wins, { maze: 4, catch: 4, pairs: 3 });
  assert.equal(d.stickers.length, 4);
  assert.ok(d.stickers.includes('cone') && d.stickers.includes('stone'));
  assert.equal(Object.values(d.visits).reduce((a, b) => a + b), 27);
  assert.deepEqual(storage.migrate(structuredClone(d)), d);
});

test('album: 50 samolepek, každá má obrázek, hádanku a jednu správnou odpověď', () => {
  const ids = Object.keys(STICKERS);
  assert.equal(ids.length, 50);
  assert.equal(new Set(ids.map((id) => STICKERS[id].name)).size, 50);
  for (const id of ids) {
    assert.ok(BIG[id] || ALBUM[id], id);
    const q = riddle(id);
    assert.equal(new Set(q.options).size, 3);
    assert.equal(q.pics[q.options.indexOf(q.right)], id);
    assert.ok(!q.say.toLowerCase().includes(STICKERS[id].name), `${id}: hádanka prozrazuje odpověď`);
  }
  many(50, () => assert.equal(STICKERS[pickSticker([], new Date(2026, 11, 22))].season, 'winter'));
});

test('stálí zákazníci chtějí tři kopečky a pořád se počítá do sta', () => {
  const visits = Object.fromEntries(gen.PEOPLE.map((p) => [p, 5]));
  many(3000, (i) => {
    const { prices, customers } = gen.makeStand(1 + (i % 3), [], visits);
    for (const c of customers) {
      assert.ok(c.flavors.length >= 2 && c.total < 100 && c.paid > c.total);
      assert.equal(c.total, c.flavors.reduce((sum, f) => sum + prices[f], 0));
    }
  });
  many(50, () => assert.ok(gen.makeStand(2, [], { ...visits, chef: 1 }).customers.some((c) => c.who === 'chef'), 'přednost má ten, kdo byl nejméněkrát'));
});

test('úkoly: žádný denní strop, s limity i bez nich se vrací po dvou hodinách', () => {
  for (const on of [true, false]) {
    box.clear();
    limit.setOn(on);
    const data = storage.load();
    const at = (h, m = 0) => new Date(2026, 11, 1, h, m);
    let t;
    while ((t = pace.newTask(data))) { data.tasks.done.push(t.id); pace.taskDone(data, t.id, false, at(10)); }
    assert.equal(data.tasks.done.length, TASKS.length, 'všechny nové úkoly jdou za jeden den');
    assert.equal(pace.repeatTask(data, at(11, 50)), null);
    let n = 0;
    while ((t = pace.repeatTask(data, at(12)))) { pace.taskDone(data, t.id, true, at(12)); n++; }
    assert.ok(n > 10);
  }
});

test('nové zvířátko: staré zůstane v albu, zbytek začne znovu', () => {
  box.clear();
  const data = storage.load();
  const pet = storage.createPet({ species: 'cat', name: 'Mici', gender: 'f', color: 'orange' });
  Object.assign(data, { points: 40, wardrobe: { base: 0, owned: ['bow'] }, stickers: ['cone'], wins: { maze: 9 } });
  data.tasks.done.push('feed');
  data.pets.push(pet);
  data.settings.sound = false;
  storage.startNew(data, pet);
  const d = storage.load();
  assert.equal(d.pets.length, 0);
  assert.equal(d.points, 0);
  assert.deepEqual(d.tasks.done, []);
  assert.equal(d.settings.sound, false);
  assert.equal(d.album[0].pet.name, 'Mici');
  assert.equal(d.album[0].game.points, data.points);
  assert.equal(d.wardrobe, undefined);
  assert.deepEqual([d.stickers, d.wins, d.visits], [[], {}, {}]);
});

test('starým psům zůstane barva i po sjednocení barev', () => {
  const dog = (color) => ({ species: 'dog', color });
  const old = { pets: [dog('orange'), dog('grey'), { species: 'cat', color: 'grey' }], album: [{ pet: dog('grey'), game: { pets: [dog('orange')] } }] };
  const data = storage.migrate(old);
  assert.deepEqual(data.pets.map((p) => p.color), ['brown', 'gold', 'grey']);
  assert.equal(data.album[0].pet.color, 'gold');
  assert.equal(data.album[0].game.pets[0].color, 'brown');
  // podruhé už se nic nepřebarví
  assert.deepEqual(storage.migrate({ ...data, pets: [dog('grey')] }).pets[0].color, 'grey');
});

// ---------- Štědrovečerní dárky ----------
test('dárky se objeví 24. prosince v 17:30, každý rok jednou, a počkají na rozbalení', () => {
  const data = {};
  assert.equal(arrive(data, new Date(2026, 11, 24, 17, 29)), false);
  assert.deepEqual(waiting(data), []);
  assert.equal(arrive(data, new Date(2026, 11, 24, 17, 30)), true);
  assert.deepEqual(waiting(data), GIFTS);
  data.gifts.opened.push('big');
  assert.equal(arrive(data, new Date(2027, 0, 2)), false);
  assert.deepEqual(waiting(data), ['small', 'sock']);
  assert.equal(arrive(data, new Date(2027, 11, 24, 18)), true);
});

test('v dárku nikdy není nic, co už dítě má', () => {
  const data = { room: { owned: [] }, wardrobe: { owned: [] } };
  assert.deepEqual(content(data, 'big', 'f'), ['room', 'aqua']);
  assert.deepEqual(content(data, 'small', 'f'), ['wear', 'crown']);
  assert.deepEqual(content(data, 'sock', 'f'), ['wear', 'sunglasses']);
  for (const gender of ['f', 'm']) {
    const all = { room: { owned: [] }, wardrobe: { owned: [] } };
    let got;
    for (let i = 0; i < 100; i++) {
      got = content(all, 'small', gender);
      if (got[0] === 'money') break;
      const list = got[0] === 'room' ? all.room.owned : all.wardrobe.owned;
      assert.ok(!list.includes(got[1]), got[1]);
      assert.notEqual(got[1], gender === 'm' ? 'dress' : 'vest');
      list.push(got[1]);
    }
    assert.deepEqual(got, ['money', 100]);
  }
});

test('sudoku: právě jedno řešení, bez hádání a sto různých za sebou', () => {
  // zkusí do prázdných políček doplnit úplně všechno a spočítá, kolikrát to vyjde
  const size = SIZE;
  const solutions = (g) => {
    const k = g.indexOf(null);
    if (k < 0) return 1;
    return Array.from({ length: size }, (_, v) => v)
      .filter((v) => !g.some((x, o) => x === v && (o % size === k % size || Math.floor(o / size) === Math.floor(k / size))))
      .reduce((n, v) => n + solutions(g.with(k, v)), 0);
  };
  for (const blanks of new Set(SUDOKU_ROUNDS.flat())) {
    const all = Array.from({ length: size }, (_, v) => v);
    const seen = [];
    for (let i = 0; i < 1000; i++) {
      const { id, solution, grid } = puzzle(seen.slice(-100), blanks);
      assert.ok(!seen.slice(-100).includes(id));
      seen.push(id);
      assert.equal(solutions(grid), 1);
      for (let a = 0; a < size; a++) {
        assert.equal(new Set(all.map((x) => solution[a * size + x])).size, size);
        assert.equal(new Set(all.map((y) => solution[y * size + a])).size, size);
      }
      assert.equal(grid.filter((v) => v === null).length, blanks);
      const g = [...grid];
      while (g.includes(null)) {
        const k = certain(g);
        assert.notEqual(k, undefined);
        g[k] = solution[k];
      }
    }
  }
});

test('po třech kolech stejné hry za sebou je potřeba jiná hra nebo nový den', () => {
  const data = {}, today = new Date(2026, 11, 23, 15), tomorrow = new Date(2026, 11, 24, 9);
  for (let i = 0; i < BORED_AFTER; i++) {
    assert.equal(boredOf(data, 'Bludiště', today), false);
    gamePlayed(data, 'Bludiště', today);
  }
  assert.equal(boredOf(data, 'Bludiště', today), true);
  assert.equal(boredOf(data, 'Pexeso', today), false);
  assert.equal(boredOf(data, 'Bludiště', tomorrow), false);
  gamePlayed(data, 'Pexeso', today);
  assert.equal(boredOf(data, 'Bludiště', today), false);
});

test('detektiv: stopám vyhovuje jen viník a žádná stopa není zbytečná', () => {
  for (const round of ROUNDS.flat()) {
    for (let i = 0; i < 500; i++) {
      const { culprit, suspects, clues, lines, lineOf } = makeCase(round);
      assert.equal(new Set(suspects).size, round.suspects);
      assert.equal(clues.length, round.clues);
      assert.deepEqual(suspects.filter((who) => clues.every((c) => fits(who, c))), [culprit]);
      for (const clue of clues) assert.ok(suspects.some((who) => who !== culprit && clues.every((c) => (c === clue) !== fits(who, c))));
      for (const clue of clues) assert.ok(lines[lineOf(clue)]);
      assert.equal(lines.length, round.clues - (round.joined ? 1 : 0));
    }
  }
});
