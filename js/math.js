// Počítací minihry pro 2. třídu: krmení s počítáním a obchůdek s mincemi.
// Samostatné okno přes celou hru. Zbytek hry předá jen zvířátko, zvuky a odměnu.

import { icon, ICONS } from './px.js';
import { ROUND, makeRound, makeShop, makePrice, choices, hint, nextLevel } from './mathgen.js';

Object.assign(ICONS, {
  kibble: [['.aaa.', 'awaaa', 'aaaaa', '.aaa.'], { a: 'brown', w: 'floor' }],
  bow: [['ii.......ii', 'iaai...iaai', 'iaaaiiiaaai', 'iaaaiwiaaai', 'iaaaiiiaaai', 'iaai...iaai', 'ii.......ii'], { a: 'pink', w: 'white', i: 'ink' }],
  cushion: [['i.........i', '.iiiiiiiii.', '.iaaaaaaai.', '.iaaawaaai.', '.iaaaaaaai.', '.iiiiiiiii.', 'i.........i'], { a: 'purple', w: 'yellow', i: 'ink' }],
  basket: [['...iiiii...', '..i.....i..', 'iiiiiiiiiii', 'iaaaaaaaaai', '.iaiaiaiai.', '.iaaaaaaai.', '..iiiiiii..'], { a: 'floor', i: 'ink' }],
});

// [obrázek, co to je, co si kupuje]
const GOODS = {
  cat: [['yarn', 'klubíčko', 'klubíčko'], ['fish', 'rybička', 'rybičku'], ['bow', 'mašlička', 'mašličku'], ['cushion', 'polštářek', 'polštářek'], ['ball', 'míček', 'míček']],
  dog: [['bone', 'kostička', 'kostičku'], ['ball', 'míček', 'míček'], ['bow', 'mašlička', 'mašličku'], ['cushion', 'polštářek', 'polštářek'], ['kibble', 'piškot', 'piškot']],
};
const COINS = [50, 20, 10, 5, 2, 1];

const el = (tag, cls, html = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.innerHTML = html;
  return e;
};
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// Desítky jako tyčky, jednotky jako kostičky: je vidět, co číslo znamená.
function blocks(n) {
  const tens = '<i class="ten"></i>'.repeat(Math.floor(n / 10));
  const ones = '<i class="one"></i>'.repeat(n % 10);
  return `<span class="blocks"><span class="num">${n}</span><span class="rods">${tens}<span class="ones">${ones}</span></span></span>`;
}

/**
 * options:
 *   state    uložené úrovně a hvězdičky { feed, shop, stars }
 *   pet      () => { name, species, female }
 *   portrait () => prvek s obrázkem zvířátka; může mít metodu react('eat' | 'happy' | 'sad')
 *   sound    modul zvuků
 *   onStar   () => uloží hru a překreslí hvězdičky
 *   onFed    () => zvířátko se v domečku opravdu nají
 *   onClose  () => návrat do hry
 */
export function createMath({ state, pet, portrait, sound, onStar, onFed, onClose }) {
  const root = el('div', 'math');
  root.hidden = true;
  document.body.appendChild(root);
  let token = 0; // zavřením se zruší naplánované kroky

  const later = (ms, fn) => {
    const t = token;
    setTimeout(() => { if (t === token) fn(); }, ms);
  };

  function screen(title, back) {
    token++;
    root.innerHTML = '';
    const head = el('header', 'math-head');
    const left = el('button', 'math-btn', back ? '← Zpět' : '✕ Domů');
    left.addEventListener('click', () => { sound.click(); back ? back() : close(); });
    head.append(left, el('h2', '', title), el('div', 'math-stars', `${icon('star')}<span>${state.stars}</span>`));
    const body = el('div', 'math-body');
    root.append(head, body);
    return body;
  }

  function open() {
    root.hidden = false;
    menu();
  }
  function close() {
    token++;
    root.hidden = true;
    root.innerHTML = '';
    onClose && onClose();
  }

  function menu() {
    const body = screen('Počítání');
    const x = pet();
    const cards = el('div', 'math-menu');
    for (const [ic, title, text, fn] of [
      [x.species === 'dog' ? 'bone' : 'fish', 'Krmení', `Spočítej, kolik toho ${x.name} sní.`, feeding],
      ['basket', 'Obchůdek', 'Zaplať mincemi a spočítej, kolik ti vrátí.', shop],
    ]) {
      const b = el('button', 'math-card', `${icon(ic)}<b>${title}</b><span>${text}</span>`);
      b.addEventListener('click', () => { sound.click(); fn(); });
      cards.appendChild(b);
    }
    body.appendChild(cards);
  }

  // Společný průběh jednoho kola o ROUND příkladech.
  function play(kind, title, tasks, render) {
    let i = 0;
    let mistakes = 0;
    const next = () => {
      if (i === tasks.length) return finish(kind, title, mistakes);
      const body = screen(title, menu);
      const dots = el('div', 'math-dots', tasks.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join(''));
      body.appendChild(dots);
      let wrong = false;
      render(body, tasks[i], {
        miss() {
          if (!wrong) { wrong = true; mistakes++; }
          sound.boing();
        },
        done(ms = 1600) {
          i++;
          sound.star();
          later(ms, next);
        },
      });
    };
    next();
  }

  function finish(kind, title, mistakes) {
    const before = state[kind];
    state[kind] = nextLevel(before, mistakes);
    state.stars++;
    onStar();
    if (kind === 'feed') onFed && onFed();
    const body = screen(title, menu);
    const x = pet();
    const who = portrait();
    body.append(
      el('div', 'math-big', `${icon('star')} Hvězdička!`),
      who,
      el('p', 'math-say', mistakes === 0 ? 'Všechno napoprvé. Paráda!' : 'Hotovo. Jde ti to čím dál líp!'),
    );
    who.react && who.react('happy');
    if (state[kind] > before) body.appendChild(el('p', 'math-note', `Příště to bude o trošku těžší, ${x.name} ti věří.`));
    const again = el('button', 'math-btn primary', 'Ještě jednou');
    again.addEventListener('click', () => { sound.click(); kind === 'feed' ? feeding() : shop(); });
    body.appendChild(again);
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

  // ---------- Krmení ----------
  function feeding() {
    play('feed', 'Krmení', makeRound(state.feed), (body, ex, ctl) => {
      const x = pet();
      const dog = x.species === 'dog';
      const food = dog ? 'kibble' : 'fish';
      const unit = dog ? 'granulí' : 'rybiček';
      const who = portrait();
      const text = ex.op === '+'
        ? `${x.name} chce ${ex.a} ${unit} a k tomu ještě ${ex.b}. Kolik je to dohromady?`
        : `V misce je ${ex.a} ${unit}. ${x.name} jich sní ${ex.b}. Kolik jich zbude?`;
      const help = el('div', 'math-help');
      body.append(who, el('p', 'math-say', text), el('div', 'math-big', `${ex.a} ${ex.op} ${ex.b} = <span class="q">?</span>`), help);
      answers(body, ex, ctl, {
        onRight() {
          body.querySelector('.q').textContent = ex.result;
          help.innerHTML = '<p>Mňam, správně!</p>';
          who.react && who.react('eat');
          sound.crunch();
          for (let k = 0; k < 6; k++) {
            const f = el('span', 'math-fly', icon(food));
            f.style.setProperty('--x', (k - 2.5) * 60 + 'px');
            f.style.animationDelay = k * 90 + 'ms';
            who.appendChild(f);
          }
          ctl.done();
        },
        onWrong() {
          who.react && who.react('sad');
          help.innerHTML = `<p>${hint(ex)}</p><div class="pair">${blocks(ex.a)}<span class="sign">${ex.op}</span>${blocks(ex.b)}</div>`;
        },
      });
    });
  }

  // ---------- Obchůdek ----------
  function shop() {
    const level = state.shop;
    const goods = shuffle(GOODS[pet().species === 'dog' ? 'dog' : 'cat']);
    // střídá se placení (sčítání) a vracení drobných (odčítání)
    const tasks = Array.from({ length: ROUND }, (_, k) => {
      const [ic, name, acc] = goods[k % goods.length];
      return k % 2 === 0
        ? { kind: 'pay', ic, name, acc, price: makePrice(level) }
        : { kind: 'change', ic, name, acc, ex: makeShop(level) };
    });
    play('shop', 'Obchůdek', tasks, (body, t, ctl) => (t.kind === 'pay' ? pay(body, t, ctl) : change(body, t, ctl)));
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
      total.textContent = `Máš na pultu: ${sum()} Kč`;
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
        body.querySelector('.math-ware').classList.add('bought');
        ctl.done();
        return;
      }
      ctl.miss();
      help.innerHTML = s < t.price
        ? `<p>Ještě to nestačí. Máš ${s} Kč a potřebuješ ${t.price} Kč.</p>`
        : `<p>To je moc. Klepni na minci na pultu a vezmi si ji zpátky.</p>`;
    });
    body.append(el('p', 'math-say', 'Zaplať přesně. Klepej na mince.'), ware(t, t.price), tray, total, purse, ok, help);
    show();
  }

  function change(body, t, ctl) {
    const { ex } = t;
    const x = pet();
    const help = el('div', 'math-help');
    body.append(
      el('p', 'math-say', `${x.name} kupuje ${t.acc}. Platíš ${ex.a} Kč. Kolik ti prodavač vrátí?`),
      ware(t, ex.b),
      el('div', 'math-big', `${ex.a} − ${ex.b} = <span class="q">?</span>`),
      help,
    );
    answers(body, ex, ctl, {
      onRight() {
        body.querySelector('.q').textContent = ex.result;
        body.querySelector('.math-ware').classList.add('bought');
        help.innerHTML = '<p>Správně, drobné sedí!</p>';
        ctl.done();
      },
      onWrong() {
        help.innerHTML = `<p>${hint(ex)}</p><div class="pair">${blocks(ex.a)}<span class="sign">−</span>${blocks(ex.b)}</div>`;
      },
    });
  }

  return { open, close, get isOpen() { return !root.hidden; } };
}
