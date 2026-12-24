// Projde celou hru v prohlížeči jako dítě: naležato i nastojato, v rozměru iPadu Air 3.
// Spuštění: npm i --no-save playwright && npx playwright install webkit && npm run test:hra
// PROHLIZEC=chromium použije Chromium, OBRAZKY=slozka uloží snímky obrazovky.
// CAST=2 projde jen druhou část (na GitHubu běží každá část zvlášť a naráz, ať se nečeká).

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { PROHLIZEC = 'webkit', OBRAZKY, CAST, CASTI } = process.env;
const engine = createRequire(import.meta.url)('playwright')[PROHLIZEC];
if (OBRAZKY) mkdirSync(OBRAZKY, { recursive: true });

const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer(async (q, r) => {
  const p = new URL(q.url, 'http://x').pathname;
  try {
    const body = await readFile(join(process.cwd(), p === '/' ? 'index.html' : p));
    r.setHeader('content-type', TYPES[extname(p === '/' ? '.html' : p)] || (p === '/' ? 'text/html' : 'application/octet-stream'));
    r.end(body);
  } catch { r.statusCode = 404; r.end(); }
});
await new Promise((ok) => server.listen(0, ok));
const url = `http://localhost:${server.address().port}/`;
const browser = await engine.launch();
const NOW = Date.parse(process.env.KDY || '2026-12-22T14:00:00+01:00');

// Části zkoušky. Každá začíná od prvního spuštění, takže na ostatních nezávisí.
const PARTS = [(t) => t.beginning, (t) => t.games, (t) => t.later, (t) => t.rhythm, (t) => t.complete, (t) => t.hard, (t) => t.christmas];

async function play(name, width, height, part) {
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: 'Europe/Prague', locale: 'cs-CZ', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.clock.install({ time: NOW });
  await page.goto(url);
  // Dlouhé čekání přeskakuje po kouscích, jinak by se kreslil každý snímek.
  const run = async (ms) => {
    for (; ms > 2500; ms -= 1100) await page.clock.fastForward(1100);
    await page.clock.runFor(ms);
  };
  page.setDefaultTimeout(8000);
  let n = 0;
  const shot = async (what) => { if (OBRAZKY) await page.screenshot({ path: join(OBRAZKY, `${name}-${part}${String(++n).padStart(2, '0')}-${what}.png`) }); };
  const saved = async () => { await page.evaluate(() => window.dispatchEvent(new Event('pagehide'))); return page.evaluate(() => JSON.parse(localStorage['tamagochi.save'])); };
  const act = async (a) => { await page.click(`[data-action=${a}]`); await run(200); };
  const home = async () => { await page.click('.math-btn >> text=Domů'); await run(300); };
  // Peníze musí být vidět, i když se obsah posune až dolů.
  const moneyStays = async (what, sel) => {
    const { money } = await saved();
    const seen = await page.evaluate((q) => {
      document.querySelectorAll('.scroll, .math-body').forEach((e) => { e.scrollTop = e.scrollHeight; });
      const e = document.querySelector(q), b = e.getBoundingClientRect();
      const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return e.contains(top) ? e.textContent : 'zakryté';
    }, sel);
    assert.equal(parseInt(seen, 10), money, `${name}: peníze nejsou vidět: ${what}`);
  };
  // Nic nesmí přetékat ven z obrazovky.
  const fits = async (what, sel) => {
    const out = await page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent !== null).map((e) => {
      const r = e.getBoundingClientRect();
      return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 ? `${e.className} ${e.textContent.slice(0, 20)} ${Math.round(r.top)}-${Math.round(r.bottom)}` : null;
    }).filter(Boolean), sel);
    assert.deepEqual(out, [], `${name}: ${what} se nevejde`);
  };
  const result = async () => { const m = (await page.textContent('.math-big')).match(/(\d+) ([+−]) (\d+)/); return m[2] === '+' ? +m[1] + +m[3] : m[1] - m[3]; };
  const type = async (v) => { for (const d of String(v)) await page.click(`.key >> text="${d}"`); await page.click('.key.primary'); };
  const solve = async () => { await type(await result()); await run(2000); };
  const payExact = async () => {
    let price = parseInt((await page.textContent('.half .math-say')).match(/přesně (\d+)/)[1], 10);
    for (const v of [50, 20, 10, 5, 2, 1]) while (price >= v) { await page.click(`.math-purse .c${v}`); price -= v; }
    await fits('placení', '.math-body *');
    await page.click('.math-btn.primary');
    await run(2000);
  };
  // Obslouží všechny zákazníky u zmrzlinového stánku, až zbývá jen výplata.
  const serve = async () => {
    for (let k = 0; k < 20; k++) {
      const { job } = await saved();
      if (!job || job.k >= job.customers.length) return;
      const c = job.customers[job.k];
      if (job.stage === 'order') {
        await run(900);
        await shot('zmrzlina-prichod');
        await run(2300);
        await fits('objednávka', '.math-body *');
        await shot('zmrzlina-objednavka');
        await page.click('.counter .primary');
        await run(200);
      } else if (job.stage === 'holder') {
        await shot('zmrzlina-otazka');
        await run(1800);
        await page.click(`[data-holder=${c.holder === 'cup' ? 'cone' : 'cup'}]`);
        assert.equal((await saved()).job.stage, 'holder', 'musí dostat, co si vybral');
        await fits('kornoutek nebo kelímek', '.math-body *');
        await shot('zmrzlina-kornoutek-kelimek');
        await page.click(`[data-holder=${c.holder}]`);
        await run(200);
      } else if (job.stage === 'pick') {
        await fits('výběr zmrzliny', '.math-body *');
        const wrong = ['vanilla', 'choco', 'strawberry', 'lemon'].find((f) => !c.flavors.includes(f));
        await page.click(`[data-flavor=${wrong}]`);
        assert.equal((await saved()).job.scoops.length, 0, 'špatná příchuť se nenabere');
        await shot('zmrzlina-vyber');
        for (const f of c.flavors) { await page.click(`[data-flavor=${f}]`); await run(200); }
        await shot('zmrzlina-nabrano');
        await run(1600);
      } else if (job.stage.startsWith('sum')) {
        await fits('cena zmrzliny', '.math-body *');
        await shot('zmrzlina-cena');
        await solve();
      } else {
        await shot('zmrzlina-rekne-cenu');
        await run(1900);
        let back = c.paid - c.total;
        for (const v of [50, 20, 10, 5, 2, 1]) while (back >= v) { await page.click(`.math-purse .c${v}`); back -= v; }
        await fits('vracení', '.math-body *');
        await shot('zmrzlina-vraceni');
        await page.click('.math-btn.primary');
        await run(2000);
      }
    }
    assert.fail('zákazníci nekončí');
  };
  // Projde placením až k "Nákup je doma", ať se platí mincemi, nebo počítá zbytek.
  const checkout = async () => {
    for (let k = 0; k < 4 && !await page.$('.end'); k++) {
      if (await page.$('.math-purse')) await payExact();
      else { await fits('příklad v obchodě', '.math-body *'); await solve(); }
    }
    assert.match(await page.textContent('.end'), /Nákup je doma/);
  };
  const take = async (what) => { await page.locator('.good', { hasText: what }).click(); };

  // první spuštění
  await run(500);
  await shot('zacatek');
  await page.click('[data-species=cat][data-gender=f]');
  await page.fill('#nameInput', 'Micka');
  await page.click('#setupDone');
  await run(4500);
  await shot('domecek');
  await fits('lišty', '#topbar *, #actions *');

  await PARTS[part - 1]({ beginning, games, later, rhythm, complete, hard, christmas })();
  assert.deepEqual(errors, []);
  await ctx.close();
  console.log(`${name}, část ${part}: v pořádku`);

  async function beginning() {
  // bez zásob krmení ukáže na obchod
  await act('feed');
  assert.equal(await page.$('.item'), null);
  assert.match(await page.textContent('#toast'), /obchod/);
  await run(4000);

  // nákup dvou balíčků: odchod uprostřed nic nepřidá ani neztratí
  await act('shop');
  await shot('obchod');
  await moneyStays('obchod', '.math-stars');
  await fits('obchod', '.math-body *');
  await take('rybičky');
  await take('mlíčko');
  await take('pamlsky');
  assert.equal(await page.locator('.in-cart').count(), 2, 'do košíku se vejdou dva balíčky');
  await shot('kosik');
  await fits('košík', '.math-body *');
  await page.click('.cart .primary');
  await run(200);
  await shot('soucet');
  const question = await page.textContent('.math-big');
  await home();
  await act('shop');
  assert.equal(await page.textContent('.math-big'), question, 'nákup pokračuje tam, kde skončil');
  await type(999);
  await run(100);
  await shot('napoveda');
  await fits('nápověda', '.math-body *');
  const price = await result();
  await solve();
  await shot('placeni');
  await payExact();
  let d = await saved();
  assert.equal(d.money, 80 - price);
  assert.deepEqual(d.stock, { food: 4, milk: 4, treat: 0, shampoo: 0 });
  assert.equal(d.basket, null);
  await shot('nakoupeno');
  await home();
  await act('feed');
  await shot('krmeni');
  assert.equal(await page.locator('.item.food').count(), 2);
  await page.locator('.item.food').first().click();
  await run(6000);
  d = await saved();
  assert.ok(d.tasks.done.includes('feed'));
  assert.equal(d.stock.food, 3);
  assert.equal(d.money, 80 - price + 10, 'za úkol je 10 Kč');

  // brigáda: jde počítat kdykoli
  await act('shop');
  await page.click('.door >> text=Brigáda');
  await run(200);
  await shot('brigada');
  await moneyStays('brigáda', '.math-stars');
  await serve();
  const money = (await saved()).money;
  await shot('vyplata');
  const pay = await result();
  await solve();
  await shot('konec-brigady');
  d = await saved();
  assert.equal(d.money, money + pay);
  assert.equal(d.job, null);
  await home();
  }

  // Hry, výlet a koupel po něm.
  async function games() {
  let d;
  // hry
  await act('play');
  await shot('vyber-hry');
  await fits('výběr hry', '.math-body *');
  await page.click('.game-card >> nth=0');
  await run(500);
  await page.waitForTimeout(150);
  await shot('bludiste');
  await playMaze();
  await shot('konec-bludiste');
  assert.equal((await saved()).counts.games, 1);
  // druhé bludiště má slepé dveře, třetí i klíč; v obou se cestou sebere mince a pamlsek
  for (const what of ['slepe-dvere', 'klic']) {
    const before = await saved();
    await page.click('.choice .primary >> text=Hrát znovu');
    await run(500);
    await page.waitForTimeout(150);
    await shot('bludiste-' + what);
    await fits('bludiště', '.math-body *');
    await playMaze(what === 'klic');
    await shot('konec-bludiste-' + what);
    assert.match(await page.textContent('.end'), /Cestou jste našli 5 Kč a pamlsek/);
    d = await saved();
    assert.ok([5, 15].includes(d.money - before.money), 'mince je v peněžence');
    assert.equal(d.stock.treat, before.stock.treat + 1, 'pamlsek je v zásobách');
  }
  assert.equal(d.mazes, 3);
  await home();
  await act('play');
  await page.click('.game-card >> nth=1');
  await run(200);
  await shot('chytani-zadani');
  await page.click('.catch-start button');
  await run(4000);
  await shot('chytani');
  for (let k = 0; k < 400 && await page.$('.field'); k++) {
    // jde za nejbližším písmenem, které se má chytat
    await page.evaluate(() => {
      if (!document.querySelector('.field')) return; // hra mezitím skončila
      const f = document.querySelector('.field').getBoundingClientRect();
      const lists = { tvrdé: 'H CH K R D T N', měkké: 'Ž Š Č Ř C J Ď Ť Ň', obojetné: 'B F L M P S V Z' };
      const good = lists[Object.keys(lists).find((k) => document.querySelector('.math-say').textContent.includes(k))].split(' ');
      const all = [...document.querySelectorAll('.tile')].map((e) => ({ r: e.getBoundingClientRect(), ok: good.includes(e.textContent) }));
      const t = all.filter((x) => x.ok).sort((a, b) => b.r.top - a.r.top)[0];
      const x = t ? t.r.left + 44 : f.left + 20;
      document.querySelector('.field').dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: f.bottom - 20, bubbles: true }));
    });
    await run(200);
  }
  assert.equal(await page.$('.field'), null, 'chytání jde dohrát');
  await home();
  await act('play');
  await page.click('.game-card >> nth=2');
  await run(200);
  await page.click(`.game-card >> nth=${name === 'nalezato' ? 0 : 1}`);
  await playPairs();
  // pořád dokola: po třetím kole stejné hry zvířátko chce jinou
  for (let k = 0; k < 2; k++) {
    await page.click('.choice .primary >> text=Hrát znovu');
    await run(200);
    await playPairs();
  }
  await shot('omrzela-hra-konec');
  await page.click('.choice .primary >> text=Jiná hra');
  await run(200);
  await fits('výběr hry s omrzelou hrou', '.math-body *');
  await shot('omrzela-hra-vyber');
  assert.deepEqual(await page.$$eval('.game-card:disabled b', (l) => l.map((b) => b.textContent)), ['Pexeso']);
  await home();
  await act('play');
  await page.click('.game-card >> text=Sudoku');
  await run(200);
  await playSudoku();
  await home();
  await act('play');
  await page.click('.game-card:has-text("obláčcích")');
  await run(500);
  await page.waitForTimeout(400);
  await shot('oblacky');
  await fits('obláčky', '.math-body *');
  await page.click('.cloud:not([data-ok]) >> text=/./', { force: true });
  await run(1200);
  await shot('oblacky-chyba');
  await fits('vysvětlení u obláčků', '.math-body *');
  await run(3000);
  for (let k = 0; k < 20 && await page.$('.cloud-steps i:not(.full)'); k++) {
    await page.click('.cloud.new[data-ok]:not(.used)', { force: true });
    await run(1200);
    if (k === 2) await shot('oblacky-vys');
  }
  await run(1000);
  assert.equal(await page.$('.sky'), null, 'po obláčcích jde vyskákat nahoru');
  await shot('konec-oblacku');
  await home();
  await act('play');
  await page.click('.game-card:has-text("Detektiv")');
  await playDetective();
  await home();

  // výlet
  await run(15000);
  await act('trip');
  await run(2500);
  await shot('vylet');
  await page.waitForTimeout(100);
  await playTrip();
  await shot('nalez');
  d = await saved();
  assert.equal(d.counts.trips, 1);
  assert.equal(d.stickers.length, 1);
  assert.match(await page.textContent('.end'), /V albu je 1 z 50/);
  assert.ok(d.pets[0].stats.clean <= 25, 'po výletě je špinavé');
  await home();
  await run(1000);
  await shot('po-vylete');
  await run(20000);

  // šampon dojde, a tak se koupí
  await act('wash');
  if (!await page.$('.sponge')) {
    await act('shop');
    await take('šampon');
    await page.click('.cart .primary');
    await checkout();
    await home();
    assert.equal((await saved()).stock.shampoo, 5);
  }
  await run(1000);

  }

  async function later() {
  // nejdelší jméno: lišta zůstane v jedné řadě
  await page.evaluate(() => { document.getElementById('petName').textContent = 'BARTOLOMĚJKA'; document.getElementById('petName').style.setProperty('--len', 12); });
  await fits('lišta s dlouhým jménem', '#topbar *');
  if (width > height) assert.ok((await page.locator('#topbar').boundingBox()).height < 100);

  // bohatý a zařízený pokojíček
  await setSave(page, (s) => {
    s.points = 400; s.money = 3000; s.stock = { food: 0, milk: 2, treat: 3, shampoo: 2 };
    s.tasks.done = ['feed', 'pet', 'play', 'wash', 'sleep', 'count3'];
    s.wardrobe = { base: 0, owned: ['bow', 'cap', 'collar', 'santa'] };
    s.xmas = s.xmas && { ...s.xmas, base: 0 };
    s.pets[0].stats = { food: 30, energy: 40, clean: 20, fun: 30 };
    s.counts = { solved: 63, cz: 17, pr: 9, trips: 4, games: 11, jobs: 3, washed: 2 };
    s.wins = { maze: 27, catch: 11, pairs: 50 }; s.stickers = ['cone', 'stone', 'carp', 'owl'];
    s.visits = { chef: 10, mum: 4, boy: 1 };
  });
  await run(30000);
  await page.click('#starsBtn');
  await run(100);
  await shot('ukoly');
  await fits('okno s úkoly', '#hubFoot *, #hubClose, #hubTabs *');
  await moneyStays('úkoly', '#hubMoney');
  await page.click('#hubClose');

  // pokojíček v obchodě: klepnutí jen vyzkouší, kupuje až tlačítko
  await act('shop');
  await page.click('[data-shop=room]');
  await shot('pokojicek');
  await fits('záložky obchodu', '.shop-tabs *, .kinds *, .try *');
  await moneyStays('pokojíček', '.math-stars');
  await shot('pokojicek-dole');
  await page.click('[data-id=aqua]');
  await shot('zkousi-akvarium');
  await fits('ukázka', '.try *');
  assert.equal((await saved()).money, 3000, 'zkoušení nic nestojí');
  assert.equal((await saved()).room.owned.length, 0);
  for (const id of ['map', 'aqua', 'books', 'rocket', 'post', 'clock', 'picture', 'plant', 'lights', 'pillow', 'mouse', 'balloons', 'cake', 'stars', 'brush', 'rug-rainbow']) {
    if (id === 'rug-rainbow') await page.click('[data-kind=rug]');
    await page.click(`[data-id=${id}]`);
    await page.click('.buy');
    await moneyStays('po nákupu', '.math-stars');
  }
  await page.click('[data-kind=thing]');
  await page.click('[data-id=clock]');
  await page.click('.away');
  assert.deepEqual((await saved()).room.hidden, ['clock'], 'věc jde schovat');
  await page.click('[data-id=clock]');
  assert.deepEqual((await saved()).room.hidden, [], 'a zase vrátit');
  await shot('nakoupeny-pokojicek');
  const d = await saved();
  assert.equal(d.room.owned.length, 16);
  assert.ok(d.money > 0 && d.money < 3000);
  await home();
  await page.click('#starsBtn');
  await page.click('[data-tab=goals]');
  await fits('záložky cílů', '.goal-tabs *');
  await shot('cile-pohary');
  await page.click('[data-goal=stickers]');
  await page.click('[data-sticker=carp]');
  assert.match(await page.textContent('.sticker-about'), /kapr/);
  await shot('cile-album');
  await page.click('[data-goal=guests]');
  await shot('cile-hoste');
  await page.click('[data-tab=diary]');
  await moneyStays('deník', '#hubMoney');
  await shot('denik');
  await page.click('#hubClose');
  await run(9000);
  await shot('plny-pokojicek');

  // kartáč: nejdřív se musí vzít, pak česá jako hlazení prstem
  await page.click('#brushHit');
  await run(600);
  const cat = await page.locator('#catHit').boundingBox();
  await page.hover('.item.brush');
  await page.mouse.down();
  for (let k = 0; k < 8; k++) await page.mouse.move(cat.x + cat.width * (k % 2 ? 0.2 : 0.8), cat.y + cat.height / 2, { steps: 3 });
  await page.mouse.up();
  await run(200);
  assert.match(await page.textContent('#speech'), /Mám tě/);
  await shot('cesani');
  await page.click('#brushHit');
  assert.equal(await page.$('.item.brush'), null, 'kartáč jde odložit');
  await page.click('#closetHit');
  await run(100);
  await shot('obleceni');
  await fits('oblečení', '.shop-tabs *, .kinds *, .try *');
  await moneyStays('oblečení', '.math-stars');
  await page.click('[data-kind=body]');
  await page.click('[data-id=dress]');
  await shot('zkousi-saty');
  assert.equal((await saved()).pets[0].wear?.body, undefined, 'vyzkoušené šaty ještě nejsou koupené');
  await page.click('.buy');
  assert.equal((await saved()).pets[0].wear.body, 'dress');
  await page.click('.away');
  assert.equal((await saved()).pets[0].wear.body, 'none');
  await home();

  // velká peněženka: platí se stokorunou, nebo mincemi
  await act('feed');
  await shot('zasoby');
  assert.equal(await page.locator('.item.food').count(), 2);
  for (const what of ['rybičky', 'šampon', 'pamlsky']) {
    await act('shop');
    await take(what);
    await page.click('.cart .primary');
    await run(200);
    if (await page.$('.key')) await shot('stokoruna');
    await checkout();
    await home();
  }
  assert.deepEqual((await saved()).stock, { food: 4, milk: 2, treat: 7, shampoo: 7 });

  // málo peněz: spočítat, kolik chybí, a jít na brigádu; košík počká
  await setSave(page, (s) => { s.money = 5; });
  await run(3000);
  await act('shop');
  await take('rybičky');
  await page.click('.cart .primary');
  assert.match(await page.textContent('.math-say'), /Kolik korun chybí/);
  await shot('chybi');
  await solve();
  await shot('na-brigadu');
  await page.click('.math-btn >> text=Zpátky do obchodu');
  await run(200);
  assert.equal(await page.locator('.in-cart').count(), 1);
  await page.click('[data-shop=room]');
  await page.click('[data-kind=wall]');
  await page.click('[data-id=wall-night]');
  assert.ok((await page.textContent('.deal')).includes(`Ještě ti chybí ${175 - (await saved()).money} Kč`));
  assert.equal(await page.$('.buy'), null);
  await shot('malo-penez');
  await home();
  await run(500);

  // klepnutí na smutné zvířátko, spánek
  await page.click('#catHit');
  await run(700);
  await act('wash');
  await run(900);
  await shot('vana');
  for (let k = 0; k < 40 && await page.$('.sponge'); k++) {
    const r = await page.locator('#catHit').boundingBox();
    if (!k) { await page.hover('.sponge'); await page.mouse.down(); }
    await page.mouse.move(r.x + r.width * (k % 2 ? 0.2 : 0.8), r.y + r.height / 2, { steps: 3 });
  }
  await page.mouse.up();
  await run(600);
  await shot('sprcha');
  await run(2000);
  assert.ok(await page.$('.towel'), 'po koupání přijde ručník');
  for (let k = 0; k < 40 && await page.$('.towel'); k++) {
    const t = await page.locator('#catHit').boundingBox();
    if (!k) { await page.hover('.towel'); await page.mouse.down(); }
    await page.mouse.move(t.x + t.width * (k % 2 ? 0.2 : 0.8), t.y + t.height / 2, { steps: 3 });
  }
  await page.mouse.up();
  await run(5000);
  assert.equal((await saved()).pets[0].wet, false);
  assert.equal((await saved()).pets[0].stats.clean > 95, true);
  await page.click('#lampHit');
  await page.click('#curtainHit', { position: { x: 12, y: 30 } });
  await run(900);
  await act('sleep');
  await run(6000);
  assert.equal((await saved()).pets[0].asleep, true);
  await run(5000);
  await shot('spanek');
  await page.click('#lampHit'); // rozsvícení zvířátko probudí
  await run(300);
  assert.equal((await saved()).pets[0].asleep, false);
  }

  // Kompletní zvířátko: oznámení, pokračování a založení nového.
  async function complete() {
    const almost = (s) => {
      s.points = 110; s.money = 325;
      s.tasks.done = 'feed pet play wash sleep count3 cz5 pr5 fewcoins allgood dayplan job trip newwear newroom count5 save5 streak5 cz10 pr10 count10 wait-food wait-pet wait-play wait-hello wait-wash wait-sleep wait-pet2 wait-count wait-feed2 wait-coins wait-count5 wait-count10'.split(' ');
      s.wardrobe = { base: 0, owned: ['bow', 'cap', 'collar', 'scarf'] };
      s.pets[0].wear = { neck: 'scarf' };
      s.wins = { maze: 50, catch: 50, pairs: 50, clouds: 50, sudoku: 49, detective: 50 };
      s.stickers = 'hedgehog squirrel ladybug butterfly bee snail frog fox owl hare deer tit swallow stork duck mole bat spider cone feather stone snowdrop dandelion clover tulip shell strawberry cherries sunflower wheat chestnut acorn leaf toadstool boletus apple stocking candle gingerbread xmastree carp comet firework kings valentine egg whip lamb witchhat pumpkin'.split(' ');
      s.visits = Object.fromEntries('boy girl mum dad grandma grandpa capboy curly princess spiky schoolgirl chef police fireman doctor builder tourist gardener punk painter sailor runner scarf boss'.split(' ').map((w) => [w, 10]));
    };
    if (width > height) await page.evaluate(() => { localStorage['tamagochi.limit'] = '{"on":true}'; }); // naležato s limity, nastojato bez nich
    await setSave(page, almost);
    await run(15000);
    assert.equal(await page.isVisible('#donePanel'), false, 'chybí zlatý pohár v sudoku');
    await page.click('#starsBtn');
    await page.click('[data-tab=goals]');
    await shot('cesta');
    assert.match(await page.textContent('#hubBody'), /Poháry17 z 18/);
    await page.click('#hubClose');
    // poslední výhra: nejtěžší sudoku a zlatý pohár
    await act('play');
    await page.click('.game-card >> text=Sudoku');
    await run(200);
    await playSudoku(3);
    assert.match(await page.textContent('.end'), /zlatý pohár/);
    await shot('zlaty-pohar');
    await fits('zlatý pohár', '.math-body *');
    await home();
    await run(15000);
    assert.match(await page.textContent('#doneTitle'), /Micka je kompletní/);
    await shot('kompletni');
    await fits('oznámení', '#donePanel .card, #donePanel button');
    await page.click('#doneStay');
    await run(15000);
    assert.equal(await page.isVisible('#donePanel'), false, 'podruhé se neptá');
    await page.click('#starsBtn');
    await shot('ukoly-na-zopakovani');
    assert.match(await page.textContent('#hubBody'), /na zopakování/);
    await page.click('[data-tab=diary]');
    await page.click('text=Založit nové zvířátko');
    await page.click('#doneNew');
    await shot('opravdu');
    await fits('potvrzení', '#donePanel .card, #donePanel button');
    await page.click('#doneYes');
    await page.waitForSelector('#setup:not([hidden])');
    await page.click('[data-species=dog]');
    await page.click('[data-gender=m]');
    await page.fill('#nameInput', 'Rek');
    await page.click('#setupDone');
    await run(15000);
    const d = await saved();
    assert.equal(d.pets.length, 1);
    assert.equal(d.pets[0].name, 'Rek');
    assert.equal(d.points, 0);
    assert.equal(d.album[0].pet.name, 'Micka');
    await page.click('#starsBtn');
    await page.click('[data-tab=diary]');
    await shot('album');
    assert.match(await page.textContent('.album'), /Micka/);
  }

  // Nejtěžší kola her se stříbrným pohárem a stálý zákazník se třemi kopečky.
  async function hard() {
    await setSave(page, (s) => {
      s.wins = { maze: 25, catch: 25, pairs: 25, clouds: 25, sudoku: 25, detective: 24 };
      s.mazes = 5; s.tasks.done = ['feed'];
      s.visits = Object.fromEntries('boy girl mum dad grandma grandpa capboy curly princess spiky schoolgirl chef police fireman doctor builder tourist gardener punk painter sailor runner scarf boss'.split(' ').map((w) => [w, 9]));
      s.pets[0].muddy = true;
      s.pets[0].stats.clean = 88; // napůl umyté
      s.stock.shampoo = 1;
    });
    await run(3000);
    // od bláta se na další výlet nejde
    await act('trip');
    assert.equal(await page.$('.trip'), null);
    assert.match(await page.textContent('#speech'), /umyj/);
    await act('wash');
    assert.ok(await page.$('.sponge'), 'od bláta jde domýt, i když je čistota už vysoko');
    await run(5000);
    await act('play');
    await shot('pohary-ve-vyberu');
    await fits('výběr hry s poháry', '.math-body *');
    await page.click('.game-card:has-text("Sudoku")');
    await run(200);
    await playSudoku(3, true);
    assert.equal((await saved()).wins.sudoku, 26, 'výhra se započítá, i když dítě hned klepne na Domů');
    await home();
    await act('play');
    await page.click('.game-card:has-text("Pexeso")');
    await run(100);
    await page.click('.game-card >> nth=0');
    assert.equal(await page.locator('.mem').count(), 20);
    await playPairs();
    await home();
    await act('play');
    await page.click('.game-card:has-text("Detektiv")');
    await playDetective();
    assert.match(await page.textContent('.end'), /výher|stříbrný pohár|nepočítá/);
    await home();
    await act('play');
    await page.click('.game-card:has-text("Chytání")');
    await run(200);
    await fits('zadání nejtěžšího chytání', '.math-body *');
    await page.click('.catch-start button');
    await run(3000);
    await fits('nejtěžší chytání', '.catch-top *, .field');
    await shot('chytani-tezke');
    await page.click('.math-head button');
    await act('play');
    await page.click('.game-card:has-text("obláčcích")');
    await run(500);
    await fits('nejtěžší obláčky', '.math-body *');
    await shot('oblacky-tezke');
    await page.click('.math-head button');
    await act('play');
    await page.click('.game-card:has-text("Bludiště")');
    await run(500);
    await page.waitForTimeout(150);
    await shot('bludiste-tezke');
    await page.click('.math-head button');
    await act('shop');
    await page.click('.door >> text=Brigáda');
    await run(200);
    await serve();
    const d = await saved();
    assert.equal(Object.values(d.visits).filter((n) => n === 10).length, 3, 'tři noví stálí hosté');
    await solve();
    assert.match(await page.textContent('.end'), /Stálí hosté: 3 z 24/);
    await shot('konec-brigady-hoste');
    await fits('konec brigády', '.math-body *');
    await home();
  }

  // Štědrý den: zpráva o dárcích počká, až se zavře okno, a rozbalit jde všechny tři.
  async function christmas() {
    const now = await page.evaluate(() => Date.now());
    await page.clock.fastForward(Date.parse('2026-12-24T17:29:50+01:00') - now);
    await run(1000);
    assert.equal(await page.locator('.gift-hit:not([hidden])').count(), 0, 'před půl šestou dárky nejsou');
    await run(6000);
    await page.click('#starsBtn');
    await run(15000);
    await page.click('#hubClose');
    let told = false;
    for (let k = 0; k < 30 && !told; k++) { await run(1000); told = /Máš tu zářící dárky/.test(await page.textContent('#taskCard')); }
    assert.ok(told, 'zpráva o dárcích nesmí proběhnout schovaná pod oknem');
    await shot('darky');
    for (const gift of ['big', 'small', 'sock']) {
      await page.click(`[data-gift=${gift}]`);
      await run(200);
      assert.equal(await page.locator('.gift-panel .fx').count(), 10, 'jiskry jsou nad oknem s dárkem');
      await shot('darek-' + gift);
      await page.click('.gift-panel .primary');
      await run(400);
    }
    assert.equal(await page.locator('.gift-hit:not([hidden])').count(), 0, 'po rozbalení dárky zmizí');
    const d = await saved();
    assert.equal(d.gifts.opened.length, 3);
    assert.equal(d.room.owned.length, 1);
  }

  // Denní režim: únava, denní spánek, večerní koupel, noc a ráno.
  async function rhythm() {
    const jumpTo = async (h, m, days = 0) => {
      const now = await page.evaluate(() => Date.now());
      const d = new Date(now);
      const target = Date.parse(`${d.toISOString().slice(0, 10)}T00:00:00+01:00`) + ((days * 24 + h) * 60 + m) * 60000;
      await page.clock.fastForward(target - now);
      await run(1500);
    };
    const card = () => page.textContent('#taskCard');
    const pet = async () => (await saved()).pets[0];
    const lampOff = async () => { await page.click('#lampHit'); await run(200); };
    const curtains = async () => { await page.click('#curtainHit', { position: { x: 12, y: 30 } }); await run(900); };

    // zapne limity přes rodičovské nastavení
    await page.click('#starsBtn');
    // boundingBox na zobrazení nečeká a pomalejší prohlížeč okno nemusí stihnout otevřít
    await page.locator('#parentBtn').waitFor();
    const r = await page.locator('#parentBtn').boundingBox();
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await page.mouse.down();
    await run(3200);
    await page.mouse.up();
    const [, a, b] = (await page.textContent('#parentQuestion')).match(/(\d+) × (\d+)/);
    await page.fill('#parentAnswer', String(a * b));
    await page.click('#parentGate [type=submit]');
    await page.click('#limitsOn');
    await shot('nastaveni');
    await fits('rodičovské nastavení', '#parentPanel .card');

    // propojení s Emčiným dnem (nativní část iPadu je tu jen napodobená)
    assert.equal(await page.isVisible('#emcaChoice'), false, 'mimo aplikaci v iPadu propojit nejde');
    await page.evaluate(() => {
      window.zpravy = [];
      Object.defineProperty(window, 'webkit', { configurable: true, value: { messageHandlers: { emca: { postMessage: (m) => window.zpravy.push(m) } } } });
    });
    const emca = (missing) => page.evaluate((m) => {
      const d = new Date();
      window.emcaReport({ state: 'ok', day: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, missing: m, sick: false });
    }, missing);
    await page.click('#limitsOn');
    await page.click('#emcaOn');
    await page.evaluate(() => window.emcaReport({ state: 'login' }));
    assert.match(await page.textContent('#emcaText'), /přihlásit/);
    await page.click('#emcaLogin');
    assert.deepEqual(await page.evaluate(() => window.zpravy), ['check', 'login']);
    await emca(['Ustlat postel', 'Vyčistit si zuby', 'Vysát gauč']);
    await shot('emcin-den-nastaveni');
    await fits('nastavení s Emčiným dnem', '#parentPanel .card');
    await page.click('#parentClose');
    await run(1200);
    assert.match(await card(), /Chybí: Ustlat postel, Vyčistit si zuby, Vysát gauč/);
    await act('play');
    assert.equal(await page.$('.game-card'), null, 'bez splněných úkolů se nehraje');
    await shot('emcin-den-chybi');
    await run(5000);
    await page.click('#lampHit');
    assert.match(await page.textContent('body'), /Já na tebe počkám/);
    assert.ok(!(await saved()).lightOff, 'nejde ani lampa');
    await page.click('#starsBtn');
    await page.click('#hubTabs [data-tab=diary]');
    assert.match(await page.textContent('#hubNote'), /Nejdřív splň/);
    await page.click('#hubClose');
    await emca(['Vysát gauč']);
    await run(1200);
    await page.click('#starsBtn');
    assert.match(await page.textContent('#hubBody'), /chybí: Vysát gauč. Zvířátko vydrží 10 minut/);
    await shot('emcin-den-ukoly');
    await page.click('#hubClose');
    await page.evaluate(() => { delete window.webkit; });
    await setSave(page, (s) => { s.pets[0].stats.energy = 80; });

    // hraní unaví (na začátku je spánek na 80, tedy 8 minut)
    for (let k = 0; k < 51; k++) await page.clock.fastForward(9000);
    assert.ok((await pet()).stats.energy > 0);
    await act('play');
    for (let k = 0; k < 5; k++) await page.clock.fastForward(9000);
    assert.equal((await pet()).stats.energy, 0);
    assert.ok(await page.$('.game-card'), 'rozdělaná hra se nezavře hned');
    for (let k = 0; k < 14; k++) await page.clock.fastForward(9000);
    await run(100);
    assert.equal(await page.$('.game-card'), null, 'po dvou minutách se hra zavře');
    assert.match(await card(), /odpočinout/);
    await act('trip');
    assert.equal(await page.$('.trip'), null);
    await shot('unavena');

    // před spaním jde jednou nakoupit, ale bez brigády
    await setSave(page, (s) => { s.money = 60; s.basket = null; s.prices = { ...s.prices, food: 30, treat: 80 }; });
    await run(1500);
    const { food } = (await saved()).stock;
    await act('shop');
    assert.equal(await page.locator('.good').count(), 4);
    assert.equal(await page.locator('.door').count(), 0, 'na brigádu se unavené zvířátko nevezme');
    await shot('obchod-pred-spanim');
    await fits('obchod před spaním', '.math-body *');
    await page.click('.good >> text=pamlsky');
    await page.click('.math-btn.primary');
    await run(200);
    await solve();
    assert.match(await page.textContent('.math-say'), /až se .* vyspí/);
    await shot('obchod-chybi-penize');
    await page.click('.math-btn >> text=Zpátky do obchodu');
    await page.click('.in-cart');
    await page.click('.good >> text=rybičky');
    for (let k = 0; k < 20; k++) await page.clock.fastForward(9000);
    assert.ok(await page.$('.good'), 'povolený nákup se po dvou minutách nezavře');
    await page.click('.math-btn.primary');
    await run(200);
    if (await page.$('.math-purse')) await payExact(); else await solve();
    assert.equal((await saved()).stock.food, food + 4);
    await home();
    assert.doesNotMatch(await card(), /obchod/);
    await act('shop');
    assert.equal(await page.$('.good'), null, 'podruhé už ne');
    await act('sleep');
    await run(6000);
    assert.match(await card(), /Vzbudí se v 15:/);
    await shot('denni-spanek');
    await page.clock.fastForward(61 * 60000);
    await run(1500);
    assert.equal((await pet()).asleep, false);
    assert.ok((await pet()).stats.energy > 98);

    // večer: nejdřív koupel, potom spánek
    await setSave(page, (s) => { s.stock.shampoo = 1; });
    await jumpTo(19, 40);
    assert.match(await card(), /umýt/);
    await act('feed');
    assert.equal(await page.$('.math-ware'), null);
    await lampOff();
    await act('sleep');
    await run(3000);
    assert.equal((await pet()).asleep, false, 'neumyté spát nejde');
    await shot('vecer');

    // došel šampon a nejsou peníze: obchod, brigáda, nákup a zpátky ke koupeli
    await setSave(page, (s) => {
      s.stock = { food: 3, milk: 0, treat: 0, shampoo: 0 }; s.money = 0;
      s.prices = { ...s.prices, shampoo: 45 }; // jedna brigáda nemusí stačit
      s.basket = { items: ['food', 'milk'], step: 'pay', wrong: false };
    });
    await run(1500);
    assert.match(await card(), /šampon/);
    await act('wash');
    assert.equal(await page.$('.sponge'), null, 'bez šamponu se nemyje');
    await act('shop');
    assert.equal(await page.locator('.good').count(), 1, 'večer jen šampon');
    assert.equal(await page.locator('.door').count(), 1, 'večer jen brigáda');
    assert.equal(await page.$('.shop-tabs'), null, 'večer jen šampon, bez dalších oddělení');
    await shot('vecerni-obchod');
    await fits('večerní obchod', '.math-body *');
    await page.click('.good');
    await page.click('.math-btn.primary');
    await run(200);
    await page.click('.math-btn.primary');
    for (let k = 0; k < 2 && (await saved()).money < 45; k++) {
      if (k) await page.click('.math-btn >> text=Další brigáda');
      await run(200);
      await serve();
      await solve();
    }
    assert.ok((await saved()).money >= 45, 'na šampon si jde vždycky vydělat');
    for (let k = 0; k < 20; k++) await page.clock.fastForward(9000);
    assert.ok(await page.$('.math-head'), 'nákup šamponu se po dvou minutách nezavře');
    await shot('sampon-za-brigadu');
    await page.click('.math-btn >> text=Koupit šampon');
    await run(200);
    await page.click('.math-btn.primary');
    await run(200);
    if (await page.$('.math-purse')) await payExact(); else await solve();
    assert.equal((await saved()).stock.shampoo, 5);
    await home();
    await act('shop');
    assert.equal(await page.$('.good'), null, 'se šamponem už se nakupovat nejde');

    // a s penězi se šampon normálně koupí
    await setSave(page, (s) => { s.stock.shampoo = 0; s.money = 300; });
    await run(1500);
    await act('shop');
    assert.equal(await page.locator('.door').count(), 0);
    await page.click('.good');
    await page.click('.math-btn.primary');
    await run(200);
    if (await page.$('.math-purse')) await payExact(); else await solve();
    assert.equal((await saved()).stock.shampoo, 5);
    await home();
    await act('wash');
    await run(900);
    for (let k = 0; k < 40 && await page.$('.sponge'); k++) {
      const c = await page.locator('#catHit').boundingBox();
      if (!k) { await page.hover('.sponge'); await page.mouse.down(); }
      await page.mouse.move(c.x + c.width * (k % 2 ? 0.2 : 0.8), c.y + c.height / 2, { steps: 3 });
    }
    await page.mouse.up();
    await run(2600);
    assert.match(await card(), /mokr/);
    await shot('mokre');
    await act('sleep');
    await run(2000);
    assert.equal((await pet()).asleep, false, 'mokré spát nejde');
    await act('wash');
    await run(900);
    assert.equal(await page.$('.sponge'), null, 'mokré dostane rovnou ručník');
    for (let k = 0; k < 40 && await page.$('.towel'); k++) {
      const t = await page.locator('#catHit').boundingBox();
      if (!k) { await page.hover('.towel'); await page.mouse.down(); }
      await page.mouse.move(t.x + t.width * (k % 2 ? 0.2 : 0.8), t.y + t.height / 2, { steps: 3 });
    }
    await page.mouse.up();
    await run(9000);
    assert.match(await card(), /chce spát/);
    await shot('po-koupeli');
    await act('sleep');
    await run(2000);
    assert.equal((await pet()).asleep, false, 'bez závěsů se v noci neusne');
    await curtains();
    await shot('zavesy');
    await act('sleep');
    await run(6000);
    assert.equal((await pet()).asleep, true);
    assert.match(await card(), /Vzbudí se v 9:00/);
    await shot('noc');

    // vzbuzení v noci: hrát se nedá, jen znovu usnout
    await jumpTo(23, 0);
    await act('sleep');
    await run(500);
    assert.equal((await pet()).asleep, false);
    await shot('vzbuzena-v-noci');
    await act('play');
    assert.equal(await page.$('.game-card'), null);
    await jumpTo(9, 1, 1);
    const morning = await pet();
    assert.equal(morning.asleep, false, 'po deváté je vzhůru');
    assert.ok(morning.stats.energy > 80);
    await run(6000);
    await shot('rano');
    await act('play');
    assert.ok(await page.$('.game-card'));
  }

  async function answer(sel) {
    for (let k = 0; k < 4; k++) {
      const b = await page.$(`${sel} .math-answer:not([disabled])`);
      if (!b || await page.$(`${sel} .math-answer.right`)) return;
      await b.click();
      await run(50);
      if (await page.$(`${sel} .math-answers.wait`)) await run(4100); // po chybě se chvíli čeká
    }
  }
  async function playMaze(key = false) {
    let step = 0, found = false;
    const drag = async (x, y) => { await page.mouse.move(x, y); };
    for (let guard = 0; guard < 400 && await page.$('.maze'); guard++) {
      if (await page.$('.maze .math-answer')) {
        await fits('otázka v bludišti', '.math-body *');
        if (guard < 30) await shot('dvere');
        await answer('.maze');
        await run(1500);
        continue;
      }
      // táhne prst po správné cestě, políčko po políčku
      const canvas = page.locator('.board canvas');
      const way = (await canvas.getAttribute('data-way')).split(' ').map(Number);
      const r = await canvas.boundingBox();
      const size = (r.width - 8) / 9;
      step = Math.min(step + 1, way.length - 1);
      await drag(r.x + 4 + ((way[step] % 9) + 0.5) * size, r.y + 4 + (Math.floor(way[step] / 9) + 0.5) * size);
      await page.mouse.down();
      await page.mouse.up();
      await run(400);
      if (!found && await page.$('.maze-key')) { found = true; await shot('mas-klic'); await fits('klíč', '.math-body *'); }
      if (await page.$('.maze .math-answer')) step--; // dveře: po odpovědi to zkusí znovu
      else if (step === way.length - 1) await run(900);
    }
    assert.equal(await page.$('.maze'), null, 'bludiště jde dojít');
    assert.equal(found, key, 'klíč');
  }
  async function playPairs() {
    const words = {};
    const total = await page.locator('.mem').count();
    const flip = async (i) => { await page.locator('.mem').nth(i).click(); words[i] = await page.locator('.mem').nth(i).textContent(); };
    for (let i = 0; i < total; i += 1) for (let j = i + 1; j < total && await page.$('.memory'); j++) {
      const up = (k) => page.locator('.mem').nth(k).evaluate((e) => e.classList.contains('match'));
      if (await up(i) || await up(j)) continue;
      await flip(i);
      await flip(j);
      if (i === 0 && j === 1) { await shot('pexeso'); await fits('pexeso', '.math-body *'); }
      await run(1600);
    }
    assert.equal(await page.$('.memory'), null, 'pexeso jde dohrát');
  }
  // hurry = po posledním obrázku hned klepne na Domů
  async function playSudoku(count = 1, hurry = false) {
    const empty = page.locator('.sudoku-cell:not(.given):not(.filled)');
    const first = empty.first();
    const right = Number(await first.getAttribute('data-value'));
    await first.click();
    await page.click(`.sudoku-pick >> nth=${(right + 1) % 4}`);
    assert.equal(await page.locator('.sudoku-cell.filled').count(), 0, 'špatný obrázek se nedoplní');
    await shot('sudoku-napoveda');
    await fits('sudoku', '.math-body *');
    let boards = 0;
    for (; boards < 4 && await page.$('.sudoku'); boards++) {
      for (let k = 0; k < 16 && await empty.count(); k++) {
        const v = await empty.first().getAttribute('data-value');
        await empty.first().click();
        await page.click(`.sudoku-pick >> nth=${v}`);
        if (k === 2) await shot('sudoku');
      }
      if (hurry && boards === count - 1) await page.click('.math-head button');
      else await run(2000);
    }
    assert.equal(boards, count, 'počet sudoku v kole');
    assert.ok(await page.$('.end'), 'sudoku jde dohrát');
  }
  // Zkouší podezřelé jednoho po druhém, dokud nenajde viníka. Špatný se vyřadí.
  async function playDetective() {
    for (let k = 0; k < 6 && await page.$('.detective'); k++) {
      await run(400);
      await shot(`detektiv-${k + 1}`);
      await fits('detektiv', '.math-body *');
      for (let i = 0; !await page.$('.suspect.caught'); i++) await page.locator('.suspect').nth(i).click();
      await run(200);
      if (k === 0) await shot('detektiv-vinik');
      await page.click('.case .math-help .primary');
    }
    assert.equal(await page.$('.detective'), null, 'detektiv jde dohrát');
  }
  async function playTrip() {
    for (let k = 0; k < 80 && await page.$('.trip'); k++) {
      if (await page.$('.trip .math-answer:not(.right)')) { await fits('otázka na výletě', '.math-body *'); await answer('.trip'); if (k < 4) await shot('odpoved'); }
      await run(1500);
    }
    assert.equal(await page.$('.trip'), null, 'výlet jde dokončit');
  }
}

// Změní uloženou hru a načte stránku znovu.
async function setSave(page, change) {
  await page.evaluate((code) => {
    window.dispatchEvent(new Event('pagehide'));
    const s = JSON.parse(localStorage['tamagochi.save']);
    (0, eval)(`(${code})`)(s);
    localStorage['tamagochi.save'] = JSON.stringify(s);
    Storage.prototype.setItem = () => {}; // odcházející stránka už nic nepřepíše
  }, change.toString());
  await page.reload();
}

try {
  // obě otočení naráz, a pokud není vybraná jedna část, tak i všechny části
  const parts = CAST ? [Number(CAST)] : PARTS.map((_, k) => k + 1);
  if (CASTI) assert.equal(Number(CASTI), PARTS.length, 'počet částí v .github/workflows/zkousky.yml nesedí');
  assert.ok(parts.every((part) => PARTS[part - 1]), `CAST musí být 1 až ${PARTS.length}`);
  await Promise.all(parts.flatMap((part) => [play('nalezato', 1112, 834, part), play('nastojato', 834, 1112, part)]));
} finally {
  await browser.close();
  server.close();
}
