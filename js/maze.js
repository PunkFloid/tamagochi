// Bludiště: náhodné chodby, dveře, klíč a odměny v odbočkách. Čisté funkce, bez stránky.
// Políčka jsou očíslovaná po řádcích, start je 0 a cíl poslední políčko.

const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export const open = (m, a, b) => m.links.has(key(a, b));

function neighbours(k, cols, rows) {
  const x = k % cols, y = Math.floor(k / cols);
  return [x > 0 && k - 1, x < cols - 1 && k + 1, y > 0 && k - cols, y < rows - 1 && k + cols].filter((n) => n !== false);
}

export function makeMaze(cols, rows, gates) {
  const m = { cols, rows, links: new Set(), gates: [], treats: [], key: null };
  const seen = new Set([0]);
  const stack = [0];
  while (stack.length) { // náhodné chodby do hloubky
    const k = stack[stack.length - 1];
    const next = neighbours(k, cols, rows).filter((n) => !seen.has(n));
    if (!next.length) { stack.pop(); continue; }
    const n = next[Math.floor(Math.random() * next.length)];
    m.links.add(key(k, n));
    seen.add(n);
    stack.push(n);
  }
  // Dveře jsou rozložené po celé cestě k cíli, takže se jim nejde vyhnout.
  const path = wholeWay(m);
  for (let g = 1; g <= gates; g++) {
    const at = Math.round((g * (path.length - 1)) / (gates + 1));
    m.gates.push({ a: path[at], b: path[at + 1], open: false });
  }
  return m;
}

// ---------- Spletité bludiště ----------
// Dveře vedou i do slepých uliček, chodby se větví, někam se dá dojít dvěma cestami a v odbočkách
// leží odměny. S klíčem (lock) je navíc východ zamčený a klíč je stranou od cesty k němu.
// Z mnoha náhodných bludišť se vybere to nejzajímavější.
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const around = (m, k) => neighbours(k, m.cols, m.rows).filter((n) => open(m, k, n));

// Vzdálenosti chodbami od políčka. "without" je chodba, kterou se nesmí jít.
function distances(m, from, without = null) {
  const far = new Map([[from, 0]]);
  const queue = [from];
  while (queue.length) {
    const k = queue.shift();
    for (const n of around(m, k)) if (!far.has(n) && key(k, n) !== without) { far.set(n, far.get(k) + 1); queue.push(n); }
  }
  return far;
}

export function route(m, from, to) {
  const far = distances(m, to);
  const path = [from];
  while (path.at(-1) !== to) path.push(around(m, path.at(-1)).find((n) => far.get(n) === far.get(path.at(-1)) - 1));
  return path;
}

// Celá cesta od startu k cíli přes zastávky (když se neřekne jinak, tak přes klíč).
export function wholeWay(m, stops = m.key === null ? [] : [m.key]) {
  const way = [0];
  for (const to of [...stops, m.cols * m.rows - 1]) way.push(...route(m, way.at(-1), to).slice(1));
  return way;
}

function tryMaze(cols, rows, { must, blind, loops, treats, lock }) {
  const m = { cols, rows, links: new Set(), gates: [], treats: [], key: null };
  const goal = cols * rows - 1;
  // Chodby se většinou prodlužují, občas se ale začne odbočka jinde. Cíl se připojí až nakonec.
  const seen = new Set([0, goal]);
  const live = [0];
  while (live.length) {
    const i = Math.random() < 0.7 ? live.length - 1 : Math.floor(Math.random() * live.length);
    const next = neighbours(live[i], cols, rows).filter((n) => !seen.has(n));
    if (!next.length) { live.splice(i, 1); continue; }
    const n = pick(next);
    m.links.add(key(live[i], n));
    seen.add(n);
    live.push(n);
  }
  const exit = pick(neighbours(goal, cols, rows));
  m.links.add(key(exit, goal));

  // Okruhy: probourá se zeď mezi chodbami, které jsou od sebe daleko.
  let made = 0;
  for (let guard = 0; made < loops && guard < 60; guard++) {
    const a = Math.floor(Math.random() * goal);
    const b = pick(neighbours(a, cols, rows));
    if (b === goal || open(m, a, b)) continue;
    const d = distances(m, a).get(b);
    if (d < 7 || d > 17) continue;
    m.links.add(key(a, b));
    made++;
  }
  if (made < loops) return null;

  const far = distances(m, 0);
  const ends = [...far.keys()].filter((k) => k !== 0 && k !== goal && k !== exit && around(m, k).length === 1);
  const toGoal = route(m, 0, goal);
  // Klíč leží stranou od cesty k východu.
  const aside = (k) => { const d = distances(m, k); return Math.min(...toGoal.map((p) => d.get(p))); };
  if (lock) {
    const spots = ends.filter((k) => far.get(k) >= 8 && aside(k) >= 4);
    if (!spots.length) return null;
    m.key = pick(spots);
  }

  // Dveře. Nutné jsou ty, za kterými je klíč nebo východ; ostatní vedou do slepé uličky.
  const needed = [], needless = [];
  for (const link of m.links) {
    const [a, b] = link.split('-').map(Number).sort((p, q) => far.get(p) - far.get(q));
    if (b === goal || far.get(a) < 2) continue;
    const near = distances(m, 0, link);
    if (near.has(b)) continue; // jde obejít
    const behind = cols * rows - near.size;
    if ((lock && !near.has(m.key)) || !near.has(goal)) needed.push({ a, b });
    else if (behind >= 3) needless.push({ a, b });
  }
  const apart = (g) => {
    if (g.a === exit || g.b === exit) return false;
    const d = distances(m, g.a);
    return m.gates.every((o) => Math.min(d.get(o.a), d.get(o.b)) >= 3);
  };
  for (const [list, count] of [[needed, must], [needless, blind]]) {
    for (let n = 0; n < count; n++) {
      const free = list.filter(apart);
      if (!free.length) return null;
      m.gates.push({ ...pick(free), open: false, blind: list === needless });
    }
  }
  // Odměny: nejdřív za slepými dveřmi, pak v ostatních slepých uličkách.
  const spare = ends.filter((k) => k !== m.key && far.get(k) >= 4);
  for (const g of m.gates.filter((o) => o.blind)) {
    const reach = distances(m, 0, key(g.a, g.b));
    const inside = spare.filter((k) => !reach.has(k) && !m.treats.some((t) => t.at === k));
    if (inside.length && m.treats.length < treats) m.treats.push({ at: pick(inside) });
  }
  while (m.treats.length < treats) {
    const free = spare.filter((k) => !m.treats.some((t) => t.at === k));
    if (!free.length) return null;
    m.treats.push({ at: pick(free) });
  }
  m.treats.forEach((t, i) => { t.what = i % 2 ? 'treat' : 'coin'; });
  if (lock) m.gates.push({ a: exit, b: goal, open: false, lock: true });

  // Čím delší cesta (i přes klíč) a čím víc rozcestí po cestě, tím lépe. Příliš dlouhá cesta už ale nebaví.
  const way = wholeWay(m);
  const forks = new Set(way.filter((k) => around(m, k).length > 2)).size;
  const stubs = ends.filter((k) => around(m, around(m, k)[0]).length > 2).length;
  m.score = (way.length > 46 ? 92 - way.length : way.length) / 4 + forks * 2 - stubs * 2 + (lock ? aside(m.key) / 2 : 0);
  return m;
}

export function makeTangledMaze(cols, rows, { must = 3, blind = 2, loops = 2, treats = 2, lock = false } = {}) {
  let best = null;
  for (let i = 0; i < 25 || !best; i++) {
    const m = tryMaze(cols, rows, { must, blind, loops, treats, lock });
    if (m && !(best?.score >= m.score)) best = m;
  }
  return best;
}

// Bludiště se ztěžuje postupně podle toho, kolik už jich dítě došlo:
// první je jednoduché, druhé má slepé dveře a od třetího se hledá i klíč.
// S bronzovým a stříbrným pohárem (level 2 a 3) přibudou po cestě ještě jedny a dvoje dveře.
export function mazeFor(finished, cols, rows, level = 1) {
  if (finished < 1) return makeMaze(cols, rows, 3);
  return makeTangledMaze(cols, rows, { lock: finished >= 2, must: 2 + level });
}

export const gateBetween = (m, a, b) => m.gates.find((g) => !g.open && key(g.a, g.b) === key(a, b));

// Kam dojít za prstem. "fx" a "fy" jsou místo prstu v políčkách (střed prvního políčka je 0.5, 0.5).
// Jde chodbami i za roh, nejvýš "reach" kroků, a skončí na políčku, které je prstu nejblíž.
// Vrátí políčka cestou a případně zavřené dveře, za které prst ukazuje.
export function follow(m, from, fx, fy, reach = 6) {
  const far = (k) => Math.hypot((k % m.cols) + 0.5 - fx, Math.floor(k / m.cols) + 0.5 - fy);
  const way = new Map([[from, []]]);
  const queue = [from];
  let best = from;
  while (queue.length) {
    const k = queue.shift();
    if (far(k) < far(best)) best = k;
    if (way.get(k).length === reach) continue;
    for (const n of neighbours(k, m.cols, m.rows)) {
      if (way.has(n) || !open(m, k, n) || gateBetween(m, k, n)) continue;
      way.set(n, [...way.get(k), n]);
      queue.push(n);
    }
  }
  // Drobné cuknutí prstem zvířátkem nehýbe.
  if (far(best) > far(from) - 0.3) best = from;
  const gate = m.gates.find((g) => {
    const other = g.a === best ? g.b : g.b === best ? g.a : null;
    return !g.open && other !== null && far(other) < far(best) - 0.3;
  });
  return { path: way.get(best), gate };
}
