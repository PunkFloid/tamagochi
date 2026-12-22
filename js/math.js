// Počítání jako součást péče (2. třída): než se zvířátko nakrmí nebo umyje,
// dítě spočítá, kolik potřebuje, a koupí to v obchůdku.

import { icon } from './px.js';
import { makeRound } from './quiz.js';
import { makeExample, makeShop, makePrice, choices, hint, adapt } from './mathgen.js';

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
 *   quiz     uložené nedávné otázky (data.quiz)
 *   onAnswer (subject, firstTry) => zodpovězená otázka, subject 'cz' nebo 'pr'
 *   onBonus  () => obě otázky z jednoho předmětu napoprvé, přičte dílek
 *   onClose  () => návrat do domečku
 */
export function createMath({ state, pet, portrait, sound, stars, onSolved, onPaid, onMiss, onClose, quiz: asked, onAnswer, onBonus }) {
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
  function count(body, ctl, later) {
    const x = pet();
    const unit = x.species === 'dog' ? 'kostiček' : 'rybiček';
    const ex = makeExample(state.feed);
    const who = portrait();
    const text = ex.op === '+'
      ? `${later ? 'Nakupujeme do zásoby.' : `${x.name} má hlad.`} Chce ${ex.a} ${unit} a potom ještě ${ex.b}. Kolik ${unit} chce dohromady?`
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

  // ---------- Čeština a prvouka ----------
  function ask(round, k, clean, done) {
    const q = round[k];
    const body = screen(q.subject === 'cz' ? 'Čeština' : 'Prvouka', k, round.length);
    const who = portrait();
    const help = el('div', 'math-help');
    const row = el('div', 'math-answers words');
    body.append(who, el('p', 'math-say', q.say));
    if (q.big) body.append(el('div', 'math-big', q.big));
    body.append(row, help);
    asked.seen = [...asked.seen, q.id].slice(-30);
    let wrong = false;
    let locked = false;
    for (const text of q.options) {
      const b = el('button', 'math-answer', text);
      b.addEventListener('click', () => {
        if (locked || b.disabled) return;
        if (text !== q.right) {
          wrong = true;
          b.disabled = true;
          sound.boing();
          who.react('sad');
          help.innerHTML = `<p>${q.hint}</p>`;
          return;
        }
        locked = true;
        b.classList.add('right');
        if (q.full) body.querySelector('.math-big').textContent = q.full;
        help.innerHTML = '<p>Správně!</p>';
        who.react('happy');
        onAnswer(q.subject, !wrong);
        clean[q.subject] = (clean[q.subject] || 0) + (wrong ? 0 : 1);
        // Dílek je za předmět, ve kterém šly obě otázky napoprvé.
        const last = !round.slice(k + 1).some((n) => n.subject === q.subject);
        if (last && clean[q.subject] === round.filter((n) => n.subject === q.subject).length) onBonus();
        root.querySelector('.math-stars').innerHTML = meter();
        sound.star();
        later(1600, () => (k + 1 < round.length ? ask(round, k + 1, clean, done) : (close(), done())));
      });
      row.appendChild(b);
    }
  }

  return {
    close,
    // čtyři otázky → done()
    questions(done) {
      ask(makeRound(asked.seen), 0, {}, done);
    },
    // spočítat → koupit → done()
    food(done, later) {
      const dog = pet().species === 'dog';
      const ware = dog ? { ic: 'bone', name: 'kostičky', acc: 'kostičky' } : { ic: 'fish', name: 'rybičky', acc: 'rybičky' };
      const finish = () => { close(); done(); };
      count(screen('Nákup jídla', 0, 2), control('feed', () => buy(screen('Obchůdek', 1, 2), ware, control('shop', finish))), later);
    },
    // jen koupit → done()
    shampoo(done) {
      const finish = () => { close(); done(); };
      buy(screen('Obchůdek', 0, 1), { ic: 'shampoo', name: 'šampon', acc: 'šampon' }, control('shop', finish));
    },
  };
}
