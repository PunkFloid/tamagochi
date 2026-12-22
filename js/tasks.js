// Úkoly, které učí ovládat iPad. Plní se postupně, jeden po druhém.
// Za každý je hvězdička a nová ozdoba do domečku.
//
// event  = co ve hře musí nastat, aby byl úkol splněný
// hint   = jakou nápovědu ukáže ručička, když dítě chvíli neví
// times  = kolikrát se to musí stát (když chybí, stačí jednou)

const ALL_TASKS = [
  {
    id: 'tap',
    icon: 'hand',
    text: (p) => `Klepni prstem na ${p.acc}.`,
    event: 'cat-tap',
    hint: 'tap-cat',
  },
  {
    id: 'feed',
    icon: 'fish',
    text: (p) => `Klepni na Krmit, spočítej a nakup. Pak chyť ${p.food} prstem a dones ji ${p.dat} k pusince.`,
    event: 'fed',
    hint: 'feed',
  },
  {
    id: 'pet',
    icon: 'heart',
    text: (p) => `Pohlaď ${p.acc}: přejížděj prstem po ${p.loc} sem a tam.`,
    event: 'petted',
    hint: 'swipe-cat',
  },
  {
    id: 'play',
    icon: 'yarn',
    text: (p) => `Klepni na Hrát a pak 5× klepni na ${p.toy}.`,
    event: 'played',
    hint: 'play',
  },
  {
    id: 'double',
    icon: 'hand',
    text: (p) => `Klepni dvakrát rychle za sebou na ${p.acc}. Uvidíš, co se stane!`,
    event: 'cat-double',
    hint: 'double-cat',
  },
  {
    id: 'wash',
    icon: 'sponge',
    text: (p) => `Klepni na Umýt, kup šampon a drhni ${p.acc} houbičkou, dokud nebude ${p.g('čistá', 'čistý')}.`,
    event: 'washed',
    hint: 'wash',
  },
  {
    id: 'sleep',
    icon: 'moon',
    text: (p) => `Zhasni lampu a klepni na Spát. Pak podrž prst na ${p.loc}, dokud neusne.`,
    event: 'slept',
    hint: 'sleep',
  },
  {
    id: 'wake',
    icon: 'sun',
    text: (p) => `${p.name} spí. Klepni na Vzbudit.`,
    event: 'woke',
    hint: 'wake',
  },
  {
    id: 'stats',
    icon: 'hand',
    text: () => `Klepni nahoře na některý proužek. Dozvíš se, co znamená.`,
    event: 'stat-tap',
    hint: 'stats',
  },
  {
    id: 'sound',
    icon: 'soundOn',
    text: () => `Vypni zvuk tlačítkem s reproduktorem a zase ho zapni.`,
    event: 'sound-on',
    hint: 'sound',
  },
  {
    id: 'list',
    icon: 'star',
    text: () => `Klepni nahoře na Úkoly, prohlédni si je a klepni na Zavřít.`,
    event: 'list-closed',
    hint: 'list',
  },
  {
    id: 'count3',
    icon: 'spark',
    text: () => `Vyřeš 3 příklady správně na první pokus. Dostaneš je, když budeš krmit nebo mýt.`,
    event: 'solved',
    times: 3,
    hint: 'feed',
  },
  {
    id: 'feed2',
    icon: 'fish',
    text: (p) => `Nakrm ${p.acc} dvakrát.`,
    event: 'fed',
    times: 2,
    hint: 'feed',
  },
  {
    id: 'coins',
    icon: 'star',
    text: () => `Zaplať v obchůdku mincemi přesně tolik, kolik to stojí.`,
    event: 'paid',
    hint: 'feed',
  },
  {
    id: 'play2',
    icon: 'yarn',
    text: (p) => `${p.name} si chce pořádně zařádit. Zahraj si ${p.g('s ní', 's ním')} dvakrát.`,
    event: 'played',
    times: 2,
    hint: 'play',
  },
  {
    id: 'count5',
    icon: 'spark',
    text: () => `Vyřeš 5 příkladů správně na první pokus.`,
    event: 'solved',
    times: 5,
    hint: 'feed',
  },
  {
    id: 'wash2',
    icon: 'sponge',
    text: (p) => `${p.name} se zase válel${p.g('a', '')} v prachu. Umyj ${p.acc}.`,
    event: 'washed',
    hint: 'wash',
  },
  {
    id: 'count10',
    icon: 'spark',
    text: () => `Velká výzva: vyřeš 10 příkladů správně na první pokus.`,
    event: 'solved',
    times: 10,
    hint: 'feed',
  },
  {
    id: 'rotate',
    icon: 'spark',
    text: () => `Otoč iPad! Když ho držíš naležato, otoč ho nastojato. Nebo naopak.`,
    event: 'rotated',
    hint: null,
  },
  {
    id: 'install',
    icon: 'star',
    text: () => `Přidej si hru na plochu: nahoře klepni na Sdílet (čtvereček se šipkou nahoru) a vyber „Přidat na plochu“. Pak hru spusť z plochy.`,
    event: 'standalone',
    hint: null,
  },
];

// V aplikaci na iPadu (window.nativeApp) se úkol s přidáním na plochu vynechá.
export const TASKS = ALL_TASKS.filter((t) => !(window.nativeApp && t.id === 'install'));

export function currentTask(done) {
  return TASKS.find((t) => !done.includes(t.id)) || null;
}

// ---------- Čekací úkoly ----------
// Nedají se splnit hned: až po nějaké době (minutes), nebo až další den (nextDay).
// Běží vedle obyčejných úkolů, vždy jen jeden.
export const WAIT_TASKS = [
  { id: 'wait-food', minutes: 15, event: 'fed', hint: 'feed', text: (p) => `Vrať se za čtvrt hodiny a nakrm ${p.acc}.` },
  { id: 'wait-pet', minutes: 60, event: 'petted', hint: 'swipe-cat', text: (p) => `Za hodinu přijď ${p.acc} pohladit.` },
  { id: 'wait-play', minutes: 180, event: 'played', hint: 'play', text: (p) => `Za 3 hodiny si zase přijď hrát. ${p.name} se bude těšit.` },
  { id: 'wait-hello', nextDay: true, event: 'cat-tap', hint: 'tap-cat', text: (p) => `Zítra ${p.acc} pozdrav: klepni na ${p.g('ni', 'něj')}.` },
  { id: 'wait-wash', nextDay: true, event: 'washed', hint: 'wash', text: (p) => `Zítra ${p.acc} umyj.` },
  { id: 'wait-sleep', nextDay: true, event: 'slept', hint: 'sleep', text: (p) => `Zítra ${p.acc} ulož ke spánku.` },
  { id: 'wait-pet2', minutes: 30, event: 'petted', hint: 'swipe-cat', text: (p) => `Za půl hodiny přijď ${p.acc} zase pomazlit.` },
  { id: 'wait-count', minutes: 120, event: 'solved', times: 3, hint: 'feed', text: () => `Za 2 hodiny se vrať a vyřeš 3 příklady na první pokus.` },
  { id: 'wait-feed2', nextDay: true, event: 'fed', times: 2, hint: 'feed', text: (p) => `Zítra ${p.acc} dvakrát nakrm.` },
  { id: 'wait-coins', nextDay: true, event: 'paid', hint: 'feed', text: () => `Zítra zaplať v obchůdku mincemi přesně tolik, kolik to stojí.` },
  { id: 'wait-count5', nextDay: true, event: 'solved', times: 5, hint: 'feed', text: () => `Zítra vyřeš 5 příkladů na první pokus.` },
  { id: 'wait-count10', nextDay: true, event: 'solved', times: 10, hint: 'feed', text: () => `Zítra tě čeká velká výzva: 10 příkladů správně na první pokus.` },
];

export function currentWait(done) {
  return WAIT_TASKS.find((t) => !done.includes(t.id)) || null;
}

// Kdy bude čekací úkol jde splnit (since = kdy se objevil).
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
