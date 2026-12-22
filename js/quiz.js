// Otázky z češtiny a prvouky (2. třída). Čisté funkce a texty, bez stránky.
// V každé otázce je první odpověď ta správná, před zobrazením se zamíchají.

// Čeština je v bludišti a v chytání písmen, prvouka na výletě.

const HARD = ['H', 'CH', 'K', 'R', 'D', 'T', 'N'];
const SOFT = ['Ž', 'Š', 'Č', 'Ř', 'C', 'J', 'Ď', 'Ť', 'Ň'];
const BOTH = ['B', 'F', 'L', 'M', 'P', 'S', 'V', 'Z'];
export const KINDS = [['tvrdá', HARD], ['měkká', SOFT], ['obojetná', BOTH]];
export const LISTS = 'Tvrdé: h, ch, k, r, d, t, n. Měkké: ž, š, č, ř, c, j, ď, ť, ň. Obojetné: b, f, l, m, p, s, v, z.';

// Chybějící písmeno je v hranatých závorkách. Jen slova po tvrdých a měkkých souhláskách.
const WORDS = [
  'ch[y]ba', 'k[y]tka', 'r[y]ba', 'r[y]bník', 'hor[y]', 'ruk[y]', 'noh[y]', 'mouch[y]', 'rohlík[y]', 'knoflík[y]',
  'h[ý]bat', 'ch[y]trý', 'k[ý]bl', 'r[ý]ma', 'k[y]selý', 't[y]gr', 'mot[ý]l', 'd[ý]ně', 'd[ý]m', 't[ý]den', 'schod[y]',
  'ž[i]rafa', 'š[i]ška', 'č[i]stý', 'ř[í]zek', 'c[i]bule', 'c[i]trón', 'š[í]pek', 'ž[í]žala', 'č[í]slo', 'ř[í]jen',
  'j[i]skra', 'c[i]hla', 'ř[i]dič', 'ž[i]dle', 'c[i]rkus', 'hod[i]ny', 'd[i]vadlo', 't[i]cho', 'n[i]tka', 't[i]síc',
];

// [měsíce, kdy se hodí, otázka, správně, špatně, špatně]
const WINTER = [12, 1, 2], SPRING = [3, 4, 5], SUMMER = [6, 7, 8], AUTUMN = [9, 10, 11];
const WORLD = [
  [[], 'Kolik ročních období má rok?', '4', '3', '12'],
  [[], 'Kolik měsíců má rok?', '12', '10', '7'],
  [WINTER, 'Které roční období přijde po zimě?', 'jaro', 'léto', 'podzim'],
  [SUMMER, 'Které roční období přijde po létu?', 'podzim', 'zima', 'jaro'],
  [AUTUMN, 'Které roční období přijde po podzimu?', 'zima', 'jaro', 'léto'],
  [AUTUMN, 'Kdy padá listí ze stromů?', 'na podzim', 'na jaře', 'v létě'],
  [SUMMER, 'Kdy se sklízí obilí?', 'v létě', 'v zimě', 'na jaře'],
  [[2, 3], 'Kdy kvetou sněženky?', 'na konci zimy', 'v létě', 'na podzim'],
  [SPRING, 'Kdy se k nám vracejí vlaštovky?', 'na jaře', 'v zimě', 'na podzim'],
  [WINTER, 'Kdo spí zimním spánkem?', 'ježek', 'srna', 'zajíc'],
  [WINTER, 'Který strom je zelený i v zimě?', 'smrk', 'bříza', 'lípa'],
  [WINTER, 'Který pták u nás zůstává přes zimu?', 'sýkora', 'vlaštovka', 'čáp'],
  [WINTER, 'Který měsíc patří k zimě?', 'leden', 'červen', 'září'],
  [SUMMER, 'Který měsíc patří k létu?', 'červenec', 'březen', 'listopad'],
  [SPRING, 'Kdy začíná jaro?', 'v březnu', 'v lednu', 'v září'],
  [SUMMER, 'Kdy začíná léto?', 'v červnu', 'v dubnu', 'v prosinci'],
  [AUTUMN, 'Kdy začíná podzim?', 'v září', 'v červenci', 'v únoru'],
  [WINTER, 'Kdy začíná zima?', 'v prosinci', 'v říjnu', 'v březnu'],
  [SUMMER, 'Kdy jsou dny nejdelší?', 'v létě', 'v zimě', 'na podzim'],
  [[12], 'Kdy je Štědrý den?', '24. prosince', '31. prosince', '6. prosince'],
  [[12], 'Kolik svíček je na adventním věnci?', '4', '3', '7'],
  [[12], 'Kdy chodí Mikuláš?', '5. prosince večer', '1. ledna ráno', 'o Velikonocích'],
  [[12], 'Která ryba patří ke štědrovečerní večeři?', 'kapr', 'žralok', 'sleď'],
  [[12, 1], 'Kdy je Silvestr?', '31. prosince', '24. prosince', '1. ledna'],
  [[12, 1], 'Kdy je Nový rok?', '1. ledna', '31. prosince', '1. září'],
  [[12, 1], 'Kdo patří mezi tři krále?', 'Melichar', 'Mikuláš', 'Martin'],
  [[1], 'Kdy slavíme Tři krále?', '6. ledna', '6. prosince', '1. května'],
  [[2], 'Co si lidé oblékají o masopustu?', 'masky', 'plavky', 'pyžama'],
  [[3, 4], 'Kdy slavíme Velikonoce?', 'na jaře', 'na podzim', 'v zimě'],
  [[3, 4], 'Co se o Velikonocích barví?', 'vajíčka', 'kaštany', 'šišky'],
  [[3, 4], 'S čím se chodí na velikonoční koledu?', 's pomlázkou', 's lampionem', 's kytarou'],
  [[4], 'Kdy se pálí čarodějnice?', '30. dubna', '30. října', '1. ledna'],
  [[5], 'Ve kterém měsíci slavíme Den matek?', 'v květnu', 'v březnu', 'v září'],
  [[5, 6], 'Kdy je Den dětí?', '1. června', '1. září', '8. března'],
  [[9], 'Kdy začíná školní rok?', 'v září', 'v lednu', 'v červnu'],
  [[11], 'Co se peče na svatého Martina?', 'husa', 'kapr', 'beránek'],
  [[10, 11], 'Co lidé nosí na hroby o Dušičkách?', 'svíčky a květiny', 'pomlázky', 'balónky'],
  [[10], 'Co slavíme 28. října?', 'vznik Československa', 'Den dětí', 'Velikonoce'],
];

const rnd = (n) => Math.floor(Math.random() * n);
const pick = (list) => list[rnd(list.length)];
export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Vybere otázku, která v poslední době nebyla.
function fresh(list, key, seen) {
  const unseen = list.filter((x) => !seen.includes(key(x)));
  return pick(unseen.length ? unseen : list);
}

function wordQuestion(seen) {
  const raw = fresh(WORDS, (w) => w, seen);
  const [, before, letter, after] = raw.match(/^(.*)\[(.)\](.*)$/);
  const long = letter === 'í' || letter === 'ý';
  const soft = letter === 'i' || letter === 'í';
  const cons = (before.endsWith('ch') ? 'ch' : before.slice(-1)).toUpperCase();
  const i = long ? 'í' : 'i', y = long ? 'ý' : 'y';
  const hint = 'DTN'.includes(cons)
    ? `Řekni si to slovo nahlas. ${soft ? `Slyšíš měkké ${{ D: 'Ď', T: 'Ť', N: 'Ň' }[cons]}, proto píšeme ${i}.` : `Slyšíš tvrdé ${cons}, proto píšeme ${y}.`}`
    : `${cons} je ${soft ? 'měkká' : 'tvrdá'} souhláska. Po ní píšeme ${soft ? i : y}.`;
  return {
    id: raw,
    subject: 'cz',
    say: 'Které písmeno ve slově chybí?',
    big: `${before}_${after}`,
    full: before + letter + after,
    right: letter,
    options: [i, y],
    hint,
  };
}

function consonantQuestion() {
  const [kind, list] = pick(KINDS);
  const letter = pick(list);
  if (Math.random() < 0.5) {
    return { id: 'kind-' + letter, subject: 'cz', say: `Jaká je souhláska ${letter}?`, right: kind, options: KINDS.map((k) => k[0]), hint: LISTS };
  }
  const others = KINDS.filter((k) => k[0] !== kind).map((k) => pick(k[1]));
  return { id: 'which-' + letter, subject: 'cz', say: `Která souhláska je ${kind}?`, right: letter, options: shuffle([letter, ...others]), hint: LISTS };
}

function worldQuestion(list, seen) {
  const [, say, right, ...wrong] = fresh(list, (q) => q[1], seen);
  return { id: say, subject: 'pr', say, right, options: shuffle([right, ...wrong]), hint: 'Zkus to ještě jednou.' };
}

// Troje dveře v bludišti: dvakrát i/y ve slově a jednou tvrdé, měkké a obojetné souhlásky.
export function mazeQuestions(seen = []) {
  const first = wordQuestion(seen);
  return shuffle([first, wordQuestion([...seen, first.id]), consonantQuestion()]);
}

// Tři otázky na výlet. První se týká toho, co je zrovna za období a svátky.
export function tripQuestions(seen = [], month = new Date().getMonth() + 1) {
  const out = [worldQuestion(WORLD.filter((q) => q[0].includes(month)), seen)];
  while (out.length < 3) {
    const used = out.map((q) => q.id);
    out.push(worldQuestion(WORLD.filter((q) => !used.includes(q[1])), [...seen, ...used]));
  }
  return out;
}

// Chytání písmen: jaké souhlásky se chytají a které padají mezi nimi.
export function catchRound() {
  const [kind, good] = pick(KINDS);
  return { kind, good, bad: KINDS.filter((k) => k[0] !== kind).flatMap((k) => k[1]) };
}
export const kindOf = (letter) => KINDS.find((k) => k[1].includes(letter))[0];
// "Chytej tvrdé souhlásky"
export const kindPlural = { tvrdá: 'tvrdé', měkká: 'měkké', obojetná: 'obojetné' };

// Slova opačného významu do pexesa.
const OPPOSITES = [
  ['den', 'noc'], ['velký', 'malý'], ['starý', 'mladý'], ['teplo', 'zima'], ['nahoře', 'dole'], ['vysoký', 'nízký'],
  ['rychle', 'pomalu'], ['mokrý', 'suchý'], ['veselý', 'smutný'], ['plný', 'prázdný'], ['světlo', 'tma'], ['tvrdý', 'měkký'],
  ['začátek', 'konec'], ['daleko', 'blízko'], ['lehký', 'těžký'], ['otevřít', 'zavřít'], ['vpravo', 'vlevo'], ['hlasitý', 'tichý'],
  ['čistý', 'špinavý'], ['silný', 'slabý'], ['široký', 'úzký'], ['brzy', 'pozdě'], ['levný', 'drahý'], ['sladký', 'hořký'],
];
export const pairs = (n) => shuffle(OPPOSITES).slice(0, n);
