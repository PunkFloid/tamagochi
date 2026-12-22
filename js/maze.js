// Bludiště: náhodné chodby a dveře na cestě k cíli. Čisté funkce, bez stránky.
// Políčka jsou očíslovaná po řádcích, start je 0 a cíl poslední políčko.

const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export const open = (m, a, b) => m.links.has(key(a, b));

function neighbours(k, cols, rows) {
  const x = k % cols, y = Math.floor(k / cols);
  return [x > 0 && k - 1, x < cols - 1 && k + 1, y > 0 && k - cols, y < rows - 1 && k + cols].filter((n) => n !== false);
}

export function solution(m) {
  const goal = m.cols * m.rows - 1;
  const from = new Map([[0, null]]);
  const queue = [0];
  while (queue.length) {
    const k = queue.shift();
    if (k === goal) break;
    for (const n of neighbours(k, m.cols, m.rows)) if (open(m, k, n) && !from.has(n)) { from.set(n, k); queue.push(n); }
  }
  const path = [];
  for (let k = goal; k !== null; k = from.get(k)) path.unshift(k);
  return path;
}

export function makeMaze(cols, rows, gates) {
  const m = { cols, rows, links: new Set(), gates: [] };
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
  const path = solution(m);
  for (let g = 1; g <= gates; g++) {
    const at = Math.round((g * (path.length - 1)) / (gates + 1));
    m.gates.push({ a: path[at], b: path[at + 1], open: false });
  }
  return m;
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
