// Počítání jako součást péče (2. třída): než se zvířátko nakrmí nebo umyje,
// dítě spočítá, kolik potřebuje, a koupí to v obchůdku.

import { icon, ICONS } from './px.js';
import { makeExample, makeShop, makePrice, choices, hint, adapt } from './mathgen.js';

Object.assign(ICONS, {
  kibble: [['.aaa.', 'awaaa', 'aaaaa', '.aaa.'], { a: 'brown', w: 'floor' }],
  bow: [['ii.......ii', 'iaai...iaai', 'iaaaiiiaaai', 'iaaaiwiaaai', 'iaaaiiiaaai', 'iaai...iaai', 'ii.......ii'], { a: 'pink', w: 'white', i: 'ink' }],
  cushion: [['i.........i', '.iiiiiiiii.', '.iaaaaaaai.', '.iaaawaaai.', '.iaaaaaaai.', '.iiiiiiiii.', 'i.........i'], { a: 'purple', w: 'yellow', i: 'ink' }],
  shampoo: [['...iii...', '....i....', '..iiiii..', '.iaaaaai.', '.iawaaai.', '.iawwaai.', '.iaaaaai.', '.iaaaaai.', '..iiiii..'], { a: 'green', w: 'white', i: 'ink' }],
  basket: [['...iiiii...', '..i.....i..', 'iiiiiiiiiii', 'iaaaaaaaaai', '.iaiaiaiai.', '.iaaaaaaai.', '..iiiiiii..'], { a: 'floor', i: 'ink' }],
});

// [obrázek, co to je, co si kupuje]
const COINS = [50, 20, 10, 5, 2, 1];

const el = (tag, cls, html = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.innerHTML = html;
  return e;
};
// Desítky jako tyčky, jednotky jako kostičky: je vidět, co číslo znamená.
function blocks(n) {
  const tens = '<i class="ten"></i>'.repeat(Math.floor(n / 10));
  const ones = '<i class="one"></i>'.repeat(n % 10);
  return `<span class="blocks"><span class="num">${n}</span><span class="rods">${tens}<span class="ones">${ones}</span></span></span>`;
}

/**
 * options:
 *   state    uložené úrovně obtížnosti (data.math)
 *   pet      () => { name, species }
 *   portrait () => prvek s obrázkem zvířátka; má metodu react('eat' | 'happy' | 'sad')
 *   sound    modul zvuků
 *   stars    () => { count, filled, size }  hvězdičky a dílky do další
 *   onSolved () => příklad vyřešený napoprvé, přičte dílek
 *   onPaid   (fewest) => zaplaceno přesně; fewest = co nejmenším počtem mincí
 *   onMiss   () => špatná odpověď
 *   onClose  () => návrat do domečku
 */
export function createMath({ state, pet, portrait, sound, stars, onSolved, onPaid, onMiss, onClose }) {
  const root = el('div', 'math');
  root.hidden = true;
  document.body.appendChild(root);
  let token = 0; // zavřením se zruší naplánované kroky

  const later = (ms, fn) => {
    const t = token;
    setTimeout(() => { if (t === token) fn(); }, ms);
  };

  function close() {
    token++;
    root.hidden = true;
    root.innerHTML = '';
    onClose();
  }

  const meter = () => {
    const s = stars();
    const pips = Array.from({ length: s.size }, (_, k) => `<i class="${k < s.filled ? 'on' : ''}"></i>`).join('');
    return `${icon('star')}<span>${s.count}</span><span class="pips">${pips}</span>`;
  };

  // Jeden krok: nadpis, ukazatel kroků a obsah.
  function screen(title, step, steps) {
    token++;
    root.innerHTML = '';
    root.hidden = false;
    const head = el('header', 'math-head');
    const back = el('button', 'math-btn', '✕ Domů');
    back.addEventListener('click', () => { sound.click(); close(); });
    head.append(back, el('h2', '', title), el('div', 'math-stars', meter()));
    const body = el('div', 'math-body');
    if (steps > 1) {
      body.appendChild(el('div', 'math-dots', Array.from({ length: steps }, (_, k) => `<i class="${k < step ? 'done' : k === step ? 'now' : ''}"></i>`).join('')));
    }
    root.append(head, body);
    return body;
  }

  // Hlídá, jestli to šlo napoprvé: podle toho se mění obtížnost a přibývá dílek.
  function control(kind, next) {
    let wrong = false;
    return {
      miss() { wrong = true; sound.boing(); onMiss(); },
      done() {
        const a = adapt(state[kind], state[kind + 'Streak'] || 0, !wrong);
        state[kind] = a.level;
        state[kind + 'Streak'] = a.streak;
        if (!wrong) onSolved();
        root.querySelector('.math-stars').innerHTML = meter();
        sound.star();
        later(1600, next);
      },
    };
  }

  // Tři tlačítka s výsledky.
  function answers(body, ex, ctl, { onRight, onWrong }) {
    const row = el('div', 'math-answers');
    let locked = false;
    for (const n of choices(ex)) {
      const b = el('button', 'math-answer', String(n));
      b.addEventListener('click', () => {
        if (locked || b.disabled) return;
        if (n === ex.result) {
          locked = true;
          b.classList.add('right');
          onRight();
        } else {
          b.disabled = true;
          ctl.miss();
          onWrong();
        }
      });
      row.appendChild(b);
    }
    body.appendChild(row);
  }

  // ---------- Kolik toho zvířátko chce ----------
  function count(body, ctl) {
    const x = pet();
    const unit = x.species === 'dog' ? 'kostiček' : 'rybiček';
    const ex = makeExample(state.feed);
    const who = portrait();
    const text = ex.op === '+'
      ? `${x.name} má hlad. Chce ${ex.a} ${unit} a potom ještě ${ex.b}. Kolik ${unit} chce dohromady?`
      : `${x.name} chce ${ex.a} ${unit}. Doma máš jen ${ex.b}. Kolik ${unit} musíš dokoupit?`;
    const help = el('div', 'math-help');
    body.append(who, el('p', 'math-say', text), el('div', 'math-big', `${ex.a} ${ex.op} ${ex.b} = <span class="q">?</span>`), help);
    answers(body, ex, ctl, {
      onRight() {
        body.querySelector('.q').textContent = ex.result;
        help.innerHTML = '<p>Správně! Teď půjdeme nakupovat.</p>';
        who.react('happy');
        ctl.done();
      },
      onWrong() {
        who.react('sad');
        help.innerHTML = `<p>${hint(ex)}</p><div class="pair">${blocks(ex.a)}<span class="sign">${ex.op}</span>${blocks(ex.b)}</div>`;
      },
    });
  }

  // ---------- Obchůdek: střídá se placení mincemi a vracení drobných ----------
  function buy(body, ware, ctl) {
    state.turn = (state.turn || 0) + 1;
    if (state.turn % 2) pay(body, { ...ware, price: makePrice(state.shop) }, ctl);
    else change(body, { ...ware, ex: makeShop(state.shop) }, ctl);
  }

  const coin = (v) => `<span class="coin c${v}">${v}<small>Kč</small></span>`;
  const ware = (t, price) => el('div', 'math-ware', `${icon(t.ic)}<b>${t.name}</b><span class="tag">${price} Kč</span>`);

  function pay(body, t, ctl) {
    const paid = [];
    let locked = false;
    const sum = () => paid.reduce((a, b) => a + b, 0);
    const tray = el('div', 'math-tray');
    const total = el('div', 'math-total');
    const help = el('div', 'math-help');
    const purse = el('div', 'math-purse');
    const show = () => {
      tray.innerHTML = paid.length ? '' : '<em>Sem přijdou mince.</em>';
      paid.forEach((v, k) => {
        const b = el('button', 'coin-btn', coin(v));
        b.setAttribute('aria-label', `Vrátit ${v} korun`);
        b.addEventListener('click', () => { if (locked) return; paid.splice(k, 1); sound.click(); show(); });
        tray.appendChild(b);
      });
      total.textContent = `Na pultu je ${sum()} Kč.`;
    };
    for (const v of COINS) {
      const b = el('button', 'coin-btn', coin(v));
      b.addEventListener('click', () => {
        if (locked || paid.length >= 14) return;
        paid.push(v);
        sound.click();
        help.innerHTML = '';
        show();
      });
      purse.appendChild(b);
    }
    const ok = el('button', 'math-btn primary', 'Zaplatit');
    ok.addEventListener('click', () => {
      if (locked) return;
      const s = sum();
      if (s === t.price) {
        locked = true;
        help.innerHTML = '<p>Přesně! Máš zaplaceno.</p>';
        // Nejméně mincí: vždy vzít největší, která se ještě vejde.
        let rest = t.price, fewest = 0;
        for (const v of COINS) { fewest += Math.floor(rest / v); rest %= v; }
        onPaid(paid.length === fewest);
        body.querySelector('.math-ware').classList.add('bought');
        ctl.done();
        return;
      }
      ctl.miss();
      help.innerHTML = s < t.price
        ? `<p>Ještě to nestačí. Máš ${s} Kč a potřebuješ ${t.price} Kč.</p>`
        : `<p>To je moc. Vezmi si nějakou minci z pultu zpátky.</p>`;
    });
    body.append(el('p', 'math-say', `Kup ${t.acc}. Zaplať přesně ${t.price} Kč.`), ware(t, t.price), tray, total, purse, ok, help);
    show();
  }

  function change(body, t, ctl) {
    const { ex } = t;
    const help = el('div', 'math-help');
    body.append(
      el('p', 'math-say', `${t.name.charAt(0).toUpperCase() + t.name.slice(1)} stojí ${ex.b} Kč. Dáš prodavači ${ex.a} Kč. Kolik korun ti vrátí?`),
      ware(t, ex.b),
      el('div', 'math-big', `${ex.a} − ${ex.b} = <span class="q">?</span>`),
      help,
    );
    answers(body, ex, ctl, {
      onRight() {
        body.querySelector('.q').textContent = ex.result;
        body.querySelector('.math-ware').classList.add('bought');
        help.innerHTML = '<p>Správně! Tolik ti prodavač vrátí.</p>';
        ctl.done();
      },
      onWrong() {
        help.innerHTML = `<p>${hint(ex)}</p><div class="pair">${blocks(ex.a)}<span class="sign">−</span>${blocks(ex.b)}</div>`;
      },
    });
  }

  return {
    // spočítat → koupit → done()
    food(done) {
      const dog = pet().species === 'dog';
      const ware = dog ? { ic: 'bone', name: 'kostičky', acc: 'kostičky' } : { ic: 'fish', name: 'rybičky', acc: 'rybičky' };
      const finish = () => { close(); done(); };
      count(screen('Nákup jídla', 0, 2), control('feed', () => buy(screen('Obchůdek', 1, 2), ware, control('shop', finish))));
    },
    // jen koupit → done()
    shampoo(done) {
      const finish = () => { close(); done(); };
      buy(screen('Obchůdek', 0, 1), { ic: 'shampoo', name: 'šampon', acc: 'šampon' }, control('shop', finish));
    },
  };
}
