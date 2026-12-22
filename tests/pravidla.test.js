// Zkoušky pravidel hry (bez prohlížeče). Spuštění: npm test

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import * as gen from '../js/mathgen.js';
import * as quiz from '../js/quiz.js';
import { makeMaze, solution, wayTo } from '../js/maze.js';
import { dailyTasks } from '../js/daily.js';
import { TASKS, WAIT_TASKS, currentWait, readyAt } from '../js/tasks.js';
import * as Pet from '../js/pet.js';
import { words } from '../js/kinds.js';
import { FINDS, daysTogether, pickFind } from '../js/diary.js';
import { ROOM } from '../js/room.js';
import { BIG } from '../js/icons.js';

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
const pace = await import('../js/pace.js');
const { forSale, price } = await import('../js/clothes.js');

test('příklady jsou správně a do 100', () => {
  many(5000, (i) => {
    const e = gen.makeOrder(1 + (i % 3));
    assert.equal(e.result, e.op === '+' ? e.a + e.b : e.a - e.b);
    assert.ok(e.a > 0 && e.b > 0 && e.result > 0 && Math.max(e.a, e.b, e.result) <= 100, JSON.stringify(e));
  });
});

test('nápověda vede ke správnému výsledku', () => {
  many(5000, (i) => {
    const e = gen.makeOrder(1 + (i % 3));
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

test('výplata se vždycky vejde do pokladničky a ceny se dají zaplatit', () => {
  for (let money = 0; money <= 100; money++) {
    many(50, () => {
      const pay = gen.makePay(money);
      assert.ok(pay >= 0 && money + pay <= 100);
      if (money <= 88) assert.ok(pay > 0);
    });
  }
  many(500, (i) => { for (const kind of ['food', 'shampoo']) assert.ok(gen.makePrice(kind, 1 + (i % 3)) < 60); });
  many(200, () => assert.ok(gen.makePay(0) >= 28));
});

test('každé bludiště má cestu a troje dveře, kterým se nejde vyhnout', () => {
  many(300, () => {
    const m = makeMaze(8, 6, 3);
    const path = solution(m);
    assert.equal(path[0], 0);
    assert.equal(path.at(-1), 47);
    assert.equal(new Set(m.gates.map((g) => `${g.a}-${g.b}`)).size, 3);
    for (const g of m.gates) {
      const i = path.indexOf(g.a);
      assert.equal(path[i + 1], g.b);
      assert.equal(wayTo(m, g.a, g.b).gate, g);
    }
  });
});

test('otázky mají správnou odpověď mezi možnostmi a v kole se neopakují', () => {
  many(500, (i) => {
    for (const list of [quiz.mazeQuestions(), quiz.tripQuestions([], 1 + (i % 12))]) {
      assert.equal(list.length, 3);
      for (const q of list) assert.ok(q.options.includes(q.right) && new Set(q.options).size === q.options.length, q.say);
    }
    const trip = quiz.tripQuestions([], 1 + (i % 12));
    assert.equal(new Set(trip.map((q) => q.id)).size, 3);
    const cards = quiz.pairs(6).flat();
    assert.equal(new Set(cards).size, 12);
  });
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
    many(10, (i) => dailyTasks(new Date(2026, 0, i)).forEach((t) => { assert.doesNotMatch(t.text(x), /undefined/); assert.ok(BIG[t.icon]); }));
  }
  for (const t of TASKS) assert.ok(BIG[t.icon], t.icon);
  for (const id of Object.keys(FINDS)) assert.ok(BIG[id], id);
  const code = readdirSync('js').map((f) => readFileSync(`js/${f}`, 'utf8')).join('\n');
  for (const [, name] of code.matchAll(/\bicon\('(\w+)'\)/g)) assert.ok(BIG[name], name);
  for (const [, name] of code.matchAll(/\bfx\((?!pt)[^;\n]*?'(\w+)'/g)) assert.ok(BIG[name], name);
  for (const [, a, b] of code.matchAll(/\bfx\([^\n]*\? '(\w+)' : '(\w+)'\)/g)) assert.ok(BIG[a] && BIG[b], `${a}, ${b}`);
});

test('zvířátko nikdy neumře a štěstí je průměr potřeb', () => {
  const pet = storage.createPet({ species: 'cat', name: 'Mici', gender: 'f', color: 'orange' });
  Pet.tick(pet, Date.now() + 30 * 86400000);
  for (const k of Pet.NEEDS) assert.ok(pet.stats[k] >= 0);
  assert.equal(Pet.value(pet, 'joy'), 0);
  assert.equal(Pet.mood(pet), 'sad');
});

test('deník: dny a nálezy podle období', () => {
  const pet = { bornAt: new Date(2026, 11, 16, 23, 0).getTime() };
  assert.equal(daysTogether(pet, new Date(2026, 11, 16, 23, 30)), 1);
  assert.equal(daysTogether(pet, new Date(2026, 11, 17, 6, 0)), 2);
  many(50, () => assert.equal(FINDS[pickFind({ cone: 1, feather: 1 }, new Date(2026, 11, 22))].name, 'kamínek'));
});

test('stará uložená hra si nechá hvězdičky, ozdoby i oblečení', () => {
  const d = storage.migrate({
    pets: [{ id: 'a', gender: 'f' }], points: 13, starSize: 2, math: { v: 2, feed: 3, shop: 1 },
    wardrobe: { base: 0, owned: ['bow', 'cap', 'collar', 'scarf'], spent: 2 }, tasks: { done: ['feed'], progress: {} },
  });
  assert.equal(d.points, 13);
  assert.equal(d.spent, 2);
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

test('s limity: 10 minut hraní unaví, zavřená hra ne', () => {
  limit.setOn(true);
  const pet = petAt(T(10));
  playUntil(pet, T(10, 5));
  near(pet.stats.energy, 50);
  limit.advance(pet, T(12), false); // dvě hodiny zavřená hra
  near(pet.stats.energy, 50);
  playUntil(pet, T(12, 4));
  assert.equal(limit.stage(pet, T(12, 4)), null);
  playUntil(pet, T(12, 5) + 2000);
  assert.equal(pet.stats.energy, 0);
  assert.equal(limit.stage(pet, T(12, 6)), 'nap');
  for (const a of ['feed', 'play', 'trip', 'job', 'wash']) assert.equal(limit.allows(pet, a, T(12, 6)), false);
  assert.ok(limit.allows(pet, 'sleep', T(12, 6)));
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
    const pet = petAt(T(19), energy);
    assert.equal(limit.stage(pet, T(19, 29)), null);
    limit.advance(pet, T(20, 15), false);
    near(pet.stats.energy, energy / 2);
    assert.equal(limit.stage(pet, T(20, 15)), 'bath');
    assert.equal(limit.allows(pet, 'sleep', T(20, 15)), false, 'neumyté spát nejde');
    assert.equal(limit.allows(pet, 'play', T(20, 15)), false);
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
  limit.advance(next, T(9, 5, 23), false);
  assert.equal(next.asleep, false);
  near(next.stats.energy, 100);
  // krátké odskočení v noci ho neuspí
  const awake = petAt(T(22), 5);
  limit.advance(awake, T(22, 5), false);
  assert.equal(awake.asleep, false);
  limit.setOn(false);
});

// ---------- Tempo na týden ----------
// Nejpilnější možné dítě: každý den splní úplně všechno, co jde, a za hvězdičky kupuje jen oblečení.
function diligent(startHour) {
  box.clear();
  const data = storage.load();
  const start = new Date(2026, 11, 22, startHour);
  const pet = { ...storage.createPet({ species: 'cat', name: 'Mici', gender: 'f', color: 'orange' }), bornAt: start.getTime() };
  data.wardrobe = { base: 0, owned: [] };
  const log = {};
  let waitSince = null;
  for (let day = 1; day <= 30; day++) for (let m = 0; m < (24 - (day === 1 ? startHour : 0)) * 60; m += 15) {
    const now = new Date(2026, 11, 21 + day, day === 1 ? startHour : 0, m);
    let t;
    const daily = data.tasks.done.includes('sleep');
    if (daily && data.lastDaily !== day) { data.lastDaily = day; data.points += 5; } // tři dnešní a hvězdička navíc
    while ((t = pace.newTask(data, now))) { data.tasks.done.push(t.id); pace.taskDone(data, t.id, false, now); data.points++; }
    while ((t = pace.repeatTask(data, now))) { pace.taskDone(data, t.id, true, now); data.points++; }
    while (pace.practice(data, now)) data.points++;
    const wait = currentWait(data.tasks.done);
    if (wait) {
      waitSince ??= now.getTime();
      if (now >= readyAt(wait, waitSince)) { data.tasks.done.push(wait.id); data.points++; waitSince = now.getTime(); }
    }
    let stars = Math.floor(data.points / 2) - data.spent - 1; // jedna je na věc do pokojíčku
    for (const id of forSale('f')) if (!data.wardrobe.owned.includes(id) && price(id) <= stars) { data.wardrobe.owned.push(id); data.spent += price(id); stars -= price(id); }
    const { rows, ready } = pace.completion(data, pet, now.getTime());
    for (const [name, have, need] of rows) if (have >= need) log[name] ??= day;
    if (ready) return { day, log, data, pet };
  }
  return { day: Infinity, log };
}

test('s limity: všechno splnit jde nejdřív po týdnu, ale pilné dítě to zvládne', () => {
  limit.setOn(true);
  for (const hour of [8, 14, 18]) {
    const { day, log } = diligent(hour);
    assert.ok(log['Hvězdičky'] >= 7 && log['Oblečení'] >= 7 && log['Úkoly'] >= 7, JSON.stringify(log));
    assert.ok(day >= 8 && day <= 9, `kompletní ${day}. den ${JSON.stringify(log)}`);
  }
});

test('s limity: úkoly se vrací, ale ne hned', () => {
  box.clear();
  limit.setOn(true);
  const data = storage.load();
  const d = (n) => new Date(2026, 11, n, 12);
  for (let k = 0; k < 3; k++) { const t = pace.newTask(data, d(1)); data.tasks.done.push(t.id); pace.taskDone(data, t.id, false, d(1)); }
  assert.equal(pace.newTask(data, d(1)), null, 'za den jen tři nové');
  assert.equal(pace.repeatTask(data, d(1)), null);
  assert.equal(pace.repeatTask(data, d(3)), null, 'nejdřív nové úkoly');
  pace.today(data, d(3)).fresh = 3;
  const first = pace.repeatTask(data, d(3));
  assert.equal(first.id, 'feed');
  pace.taskDone(data, first.id, true, d(3));
  const second = pace.repeatTask(data, d(3));
  assert.notEqual(second.id, first.id);
  pace.taskDone(data, second.id, true, d(3));
  assert.equal(pace.repeatTask(data, d(3)), null, 'za den nejvýš dva');
  limit.setOn(false);
});

test('nové zvířátko: staré zůstane v albu, zbytek začne znovu', () => {
  limit.setOn(true);
  const { data, pet } = diligent(10);
  limit.setOn(false);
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
});

test('bez limitů: žádné denní stropy, úkoly se vrací po dvou hodinách', () => {
  box.clear();
  limit.setOn(false);
  const data = storage.load();
  const at = (h, m = 0) => new Date(2026, 11, 1, h, m);
  let t;
  while ((t = pace.newTask(data, at(10)))) { data.tasks.done.push(t.id); pace.taskDone(data, t.id, false, at(10)); }
  assert.equal(data.tasks.done.length, TASKS.length, 'všechny nové úkoly jdou za jeden den');
  many(50, () => assert.ok(pace.practice(data, at(10))));
  assert.equal(pace.repeatTask(data, at(11, 50)), null);
  let n = 0;
  while ((t = pace.repeatTask(data, at(12)))) { pace.taskDone(data, t.id, true, at(12)); n++; }
  assert.ok(n > 10);
  const pet = storage.createPet({ species: 'cat', name: 'Mici', gender: 'f', color: 'orange' });
  data.points = 200;
  data.wardrobe = { base: 0, owned: forSale('f') };
  assert.ok(pace.completion(data, pet).ready, 'kompletní i první den');
  limit.setOn(true);
  assert.equal(pace.completion(data, pet).ready, false);
  limit.setOn(false);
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
