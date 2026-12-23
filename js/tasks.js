// Úkoly o péči, počítání a šetření. Plní se postupně, jeden po druhém.
// Za každý jsou koruny. Texty říkají, čeho dosáhnout, ne kam klepnout.
//
// event   = co ve hře musí nastat, aby byl úkol splněný
// times   = kolikrát se to musí stát (když chybí, stačí jednou)
// parts   = víc různých věcí, v libovolném pořadí
// resetOn = událost, po které se počítá znovu od nuly

export const SAVE_GOAL = 150; // kolik korun chce úkol o šetření

export const TASKS = [
  { id: 'feed', icon: 'fish', event: 'fed', text: (p) => `${p.name} má hlad. Kup v obchodě jídlo a dej ${p.g('jí', 'mu')} najíst.` },
  { id: 'pet', icon: 'heart', event: 'petted', text: (p) => `${p.name} se chce mazlit. Pohlaď ${p.g('ji', 'ho')}.` },
  { id: 'play', icon: 'yarn', event: 'played', text: (p) => `${p.name} se nudí. Zahrajte si spolu.` },
  { id: 'wash', icon: 'sponge', event: 'washed', text: (p) => `${p.name} potřebuje koupel. Šampon koupíš v obchodě.` },
  { id: 'sleep', icon: 'moon', event: 'slept', text: (p) => `Ulož ${p.acc} do pelíšku.` },
  { id: 'count3', icon: 'spark', event: 'solved', times: 3, text: () => `Vyřeš 3 příklady na první pokus. Počítá se v obchodě a na brigádě.` },
  { id: 'cz5', icon: 'spark', event: 'cz', times: 5, text: () => `Odpověz na 5 otázek z češtiny na první pokus. Najdeš je v bludišti.` },
  { id: 'pr5', icon: 'sun', event: 'pr', times: 5, text: () => `Odpověz na 5 otázek z prvouky na první pokus. Čekají na výletě.` },
  { id: 'fewcoins', icon: 'coin', event: 'paid-min', text: () => `Zaplať v obchodě co nejmenším počtem mincí.` },
  { id: 'allgood', icon: 'heart', event: 'all-good', text: () => `Postarej se o všechno: všech pět proužků nahoře musí být skoro plných.` },
  { id: 'dayplan', icon: 'sun', parts: ['fed', 'washed', 'played'], text: (p) => `Velká péče: ${p.name} potřebuje jídlo, koupel a hraní.` },
  { id: 'job', icon: 'icecream', event: 'job', text: (p) => `${p.name} si chce vydělat. Dokončete spolu brigádu. Najdeš ji v obchodě.` },
  { id: 'trip', icon: 'boot', event: 'trip', text: (p) => `Vezmi ${p.acc} na výlet a něco přineste.` },
  { id: 'newwear', icon: 'coin', event: 'bought', text: () => `Našetři si a kup v obchodě nové oblečení.` },
  { id: 'newroom', icon: 'coin', event: 'bought-room', text: () => `Kup v obchodě něco nového do pokojíčku.` },
  { id: 'count5', icon: 'spark', event: 'solved', times: 5, text: () => `Vyřeš 5 příkladů na první pokus.` },
  { id: 'save5', icon: 'coin', event: 'rich', text: () => `Šetři: měj najednou aspoň ${SAVE_GOAL} Kč.` },
  { id: 'streak5', icon: 'spark', event: 'solved', times: 5, resetOn: 'miss', text: () => `Vyřeš 5 příkladů v řadě bez chyby. Po chybě se počítá znovu.` },
  { id: 'cz10', icon: 'spark', event: 'cz', times: 10, resetOn: 'miss-cz', text: () => `Čeština bez chyby: 10 správných odpovědí v bludišti v řadě.` },
  { id: 'pr10', icon: 'sun', event: 'pr', times: 10, text: () => `Znáš rok? Odpověz na 10 otázek z prvouky na první pokus.` },
  { id: 'count10', icon: 'spark', event: 'solved', times: 10, text: () => `Velká výzva: vyřeš 10 příkladů na první pokus.` },
];

export function currentTask(done) {
  return TASKS.find((t) => !done.includes(t.id)) || null;
}

// ---------- Čekací úkoly ----------
// Nedají se splnit hned: až po nějaké době (minutes), nebo až další den (nextDay).
// Běží vedle obyčejných úkolů, vždy jen jeden.
// text = dokud se čeká, now = když už splnit jde ("Zítra ho umyj" by druhý den nedávalo smysl)
export const WAIT_TASKS = [
  { id: 'wait-food', minutes: 15, event: 'fed', text: (p) => `Vrať se za čtvrt hodiny a nakrm ${p.acc}.`, now: (p) => `Nakrm ${p.acc}.` },
  { id: 'wait-pet', minutes: 60, event: 'petted', text: (p) => `Za hodinu přijď ${p.acc} pohladit.`, now: (p) => `Pohlaď ${p.acc}.` },
  { id: 'wait-play', minutes: 180, event: 'played', text: (p) => `Za 3 hodiny si zase přijď hrát. ${p.name} se bude těšit.`, now: (p) => `Zahrajte si. ${p.name} se těší.` },
  { id: 'wait-hello', nextDay: true, event: 'cat-tap', text: (p) => `Zítra přijď ${p.acc} pozdravit.`, now: (p) => `Pozdrav ${p.acc}.` },
  { id: 'wait-wash', nextDay: true, event: 'washed', text: (p) => `Zítra ${p.acc} umyj.`, now: (p) => `Umyj ${p.acc}.` },
  { id: 'wait-sleep', nextDay: true, event: 'slept', text: (p) => `Zítra ${p.acc} ulož ke spánku.`, now: (p) => `Ulož ${p.acc} ke spánku.` },
  { id: 'wait-pet2', minutes: 30, event: 'petted', text: (p) => `Za půl hodiny přijď ${p.acc} zase pomazlit.`, now: (p) => `Pomazli ${p.acc}.` },
  { id: 'wait-count', minutes: 120, event: 'solved', times: 3, text: () => `Za 2 hodiny se vrať a vyřeš 3 příklady na první pokus.`, now: () => `Vyřeš 3 příklady na první pokus.` },
  { id: 'wait-feed2', nextDay: true, event: 'fed', times: 2, text: (p) => `Zítra ${p.acc} dvakrát nakrm.`, now: (p) => `Dvakrát ${p.acc} nakrm.` },
  { id: 'wait-coins', nextDay: true, event: 'paid-min', text: () => `Zítra zaplať v obchodě co nejmenším počtem mincí.`, now: () => `Zaplať v obchodě co nejmenším počtem mincí.` },
  { id: 'wait-count5', nextDay: true, event: 'solved', times: 5, text: () => `Zítra vyřeš 5 příkladů na první pokus.`, now: () => `Vyřeš 5 příkladů na první pokus.` },
  { id: 'wait-count10', nextDay: true, event: 'solved', times: 10, text: () => `Zítra tě čeká velká výzva: 10 příkladů správně na první pokus.`, now: () => `Velká výzva: vyřeš 10 příkladů na první pokus.` },
];

export const waitText = (task, x, ready) => (ready ? task.now : task.text)(x);

export function currentWait(done) {
  return WAIT_TASKS.find((t) => !done.includes(t.id)) || null;
}

// Kdy půjde čekací úkol splnit (since = kdy se objevil).
export function readyAt(task, since) {
  if (!task.nextDay) return since + task.minutes * 60000;
  const d = new Date(since);
  d.setDate(d.getDate() + 1);
  d.setHours(5, 0, 0, 0);
  return d.getTime();
}

// "v 15:20" nebo "zítra"
export function whenText(time, now = Date.now()) {
  const d = new Date(time);
  if (d.toDateString() !== new Date(now).toDateString()) return 'zítra';
  return `v ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}
