// Úkoly, které učí ovládat iPad. Plní se postupně, jeden po druhém.
// Za každý je hvězdička a nová ozdoba do domečku.
//
// event  = co ve hře musí nastat, aby byl úkol splněný
// hint   = jakou nápovědu ukáže ručička, když dítě chvíli neví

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
    text: (p) => `Klepni na Krmit. Pak chyť rybičku prstem a dones ji ${p.dat} k pusince.`,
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
    text: () => `Klepni na Hrát a pak 5× klepni na klubíčko.`,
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
    text: (p) => `Klepni na Umýt a drhni ${p.acc} houbičkou, dokud nebude ${p.g('čistá', 'čistý')}.`,
    event: 'washed',
    hint: 'wash',
  },
  {
    id: 'sleep',
    icon: 'moon',
    text: (p) => `Klepni na Spát. Pak podrž prst na ${p.loc}, dokud neusne.`,
    event: 'slept',
    hint: 'sleep',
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
