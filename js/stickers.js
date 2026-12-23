// Album samolepek z výletů: z každého výletu je jedna nová, vyhraje se uhodnutou hádankou. Bez stránky.
// season = kdy se hledá nejdřív (null = kdykoli). Obrázky jsou v icons.js a icons-album.js.

import { season } from './seasons.js';

export const GROUPS = [['animal', 'Zvířata'], ['nature', 'Příroda'], ['holiday', 'Svátky']];
export const STICKERS = {
  // zvířata
  hedgehog: { name: 'ježek', group: 'animal', season: 'autumn', riddle: 'Mám bodliny a v nebezpečí se stočím do klubíčka.' },
  squirrel: { name: 'veverka', group: 'animal', season: 'autumn', riddle: 'Skáču po stromech, mám huňatý ocásek a schovávám si oříšky.' },
  ladybug: { name: 'beruška', group: 'animal', season: 'summer', riddle: 'Jsem malý červený brouk s černými tečkami.' },
  butterfly: { name: 'motýl', group: 'animal', season: 'summer', riddle: 'Dřív jsem byl housenka. Teď mám barevná křídla.' },
  bee: { name: 'včela', group: 'animal', season: 'spring', riddle: 'Létám z květu na květ a dělám med.' },
  snail: { name: 'šnek', group: 'animal', season: 'spring', riddle: 'Nosím domeček na zádech a lezu moc pomalu.' },
  frog: { name: 'žába', group: 'animal', season: 'spring', riddle: 'Kvákám u rybníka a umím daleko skočit.' },
  fox: { name: 'liška', group: 'animal', season: null, riddle: 'Mám zrzavý kožich a bydlím v noře. V pohádkách jsem chytrá.' },
  owl: { name: 'sova', group: 'animal', season: null, riddle: 'Ve dne spím. V noci houkám a lovím myši.' },
  hare: { name: 'zajíc', group: 'animal', season: null, riddle: 'Mám dlouhé uši a rychle běhám po poli.' },
  deer: { name: 'jelen', group: 'animal', season: null, riddle: 'Žiju v lese a na hlavě mám velké parohy.' },
  tit: { name: 'sýkorka', group: 'animal', season: 'winter', riddle: 'Jsem malý pták se žlutým bříškem. V zimě létám do krmítka.' },
  swallow: { name: 'vlaštovka', group: 'animal', season: 'spring', riddle: 'Stavím si hnízdo z bláta a ocásek mám jako vidličku.' },
  stork: { name: 'čáp', group: 'animal', season: 'spring', riddle: 'Mám dlouhý červený zobák a hnízdo na komíně.' },
  duck: { name: 'kachna', group: 'animal', season: null, riddle: 'Plavu na rybníku a volám káč, káč.' },
  mole: { name: 'krtek', group: 'animal', season: 'summer', riddle: 'Bydlím pod zemí a na louce dělám hromádky hlíny.' },
  bat: { name: 'netopýr', group: 'animal', season: 'summer', riddle: 'Létám v noci a spím hlavou dolů.' },
  spider: { name: 'pavouk', group: 'animal', season: 'autumn', riddle: 'Mám osm nohou a předu sítě.' },
  // příroda
  cone: { name: 'šiška', group: 'nature', season: 'winter', riddle: 'Rostu na smrku nebo na borovici a schovávám semínka.' },
  feather: { name: 'pírko', group: 'nature', season: 'winter', riddle: 'Jsem lehoučké a ztratil mě nějaký pták.' },
  stone: { name: 'kamínek', group: 'nature', season: 'winter', riddle: 'Jsem tvrdý a hladký. Obrousila mě voda v potoce.' },
  snowdrop: { name: 'sněženka', group: 'nature', season: 'spring', riddle: 'Mám bílý květ a někdy kvetu ještě na sněhu.' },
  dandelion: { name: 'pampeliška', group: 'nature', season: 'spring', riddle: 'Kvetu žlutě a potom je ze mě chmýří, do kterého se fouká.' },
  clover: { name: 'čtyřlístek', group: 'nature', season: 'spring', riddle: 'Jsem zelený, mám čtyři lístky a prý nosím štěstí.' },
  tulip: { name: 'tulipán', group: 'nature', season: 'spring', riddle: 'Rostu z cibulky a můj květ vypadá jako pohárek.' },
  shell: { name: 'mušle', group: 'nature', season: 'summer', riddle: 'Najdeš mě na pláži u moře.' },
  strawberry: { name: 'jahoda', group: 'nature', season: 'summer', riddle: 'Jsem červená a sladká. Rostu nízko u země.' },
  cherries: { name: 'třešně', group: 'nature', season: 'summer', riddle: 'Visíme na stromě po dvou a uvnitř máme pecku.' },
  sunflower: { name: 'slunečnice', group: 'nature', season: 'summer', riddle: 'Jsem vysoká a žlutá. Uprostřed mám spoustu semínek.' },
  wheat: { name: 'klas', group: 'nature', season: 'summer', riddle: 'Rostu na poli. Z mých zrníček se mele mouka.' },
  chestnut: { name: 'kaštan', group: 'nature', season: 'autumn', riddle: 'Jsem hnědý a lesklý. Děti ze mě dělají zvířátka.' },
  acorn: { name: 'žalud', group: 'nature', season: 'autumn', riddle: 'Rostu na dubu a mám čepičku.' },
  leaf: { name: 'barevný list', group: 'nature', season: 'autumn', riddle: 'Na podzim změním barvu a spadnu ze stromu.' },
  toadstool: { name: 'muchomůrka', group: 'nature', season: 'autumn', riddle: 'Mám červený klobouk s bílými tečkami a jsem jedovatá.' },
  boletus: { name: 'hřib', group: 'nature', season: 'autumn', riddle: 'Mám hnědý klobouk. Houbaři mě rádi dávají do košíku.' },
  apple: { name: 'jablko', group: 'nature', season: 'autumn', riddle: 'Mám slupku a jadřinec. Dělá se ze mě mošt a štrúdl.' },
  // svátky
  stocking: { name: 'punčocha', group: 'holiday', season: 'winter', riddle: 'Visím za oknem a čekám, co do mě dá Mikuláš.' },
  candle: { name: 'svíčka', group: 'holiday', season: 'winter', riddle: 'Stojím na adventním věnci a každou neděli nás hoří víc.' },
  gingerbread: { name: 'perníček', group: 'holiday', season: 'winter', riddle: 'Voním medem a kořením a zdobí mě bílá poleva.' },
  xmastree: { name: 'stromeček', group: 'holiday', season: 'winter', riddle: 'Lidé mě ozdobí a pod moje větve dají dárky.' },
  carp: { name: 'kapr', group: 'holiday', season: 'winter', riddle: 'Mám šupiny a na Štědrý den bývám k večeři.' },
  comet: { name: 'vánoční hvězda', group: 'holiday', season: 'winter', riddle: 'Zářím nad betlémem a mám dlouhý ocas.' },
  firework: { name: 'ohňostroj', group: 'holiday', season: 'winter', riddle: 'Na Silvestra vyletím k nebi a rozzářím se.' },
  kings: { name: 'koruna', group: 'holiday', season: 'winter', riddle: 'Nosí mě Kašpar, Melichar a Baltazar.' },
  valentine: { name: 'valentýnka', group: 'holiday', season: 'winter', riddle: 'Jsem přání se srdíčkem. Posílají si mě zamilovaní.' },
  egg: { name: 'kraslice', group: 'holiday', season: 'spring', riddle: 'Jsem vajíčko pomalované na Velikonoce.' },
  whip: { name: 'pomlázka', group: 'holiday', season: 'spring', riddle: 'Jsem upletená z vrbových proutků a chodí se se mnou na koledu.' },
  lamb: { name: 'beránek', group: 'holiday', season: 'spring', riddle: 'Upečou mě z těsta a sedím na velikonočním stole.' },
  witchhat: { name: 'čarodějnický klobouk', group: 'holiday', season: 'spring', riddle: 'Jsem černý a špičatý. Nosí mě ta, co létá na koštěti.' },
  pumpkin: { name: 'dýně', group: 'holiday', season: 'autumn', riddle: 'Na Halloween do mě vyříznou obličej a dovnitř dají světýlko.' },
};

const IDS = Object.keys(STICKERS);
const mix = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Která samolepka se dnes hledá: taková, která ještě chybí, nejdřív z tohoto ročního období.
// Album, kde už nic nechybí, dá kteroukoli.
export function pickSticker(owned, now = new Date()) {
  const missing = IDS.filter((id) => !owned.includes(id));
  const here = season(now);
  const rank = (id) => (STICKERS[id].season === here ? 0 : STICKERS[id].season ? 2 : 1);
  return mix(missing.length ? missing : IDS).sort((a, b) => (missing.length ? rank(a) - rank(b) : 0))[0];
}

// Hádanka s obrázky. Ostatní možnosti jsou ze stejné skupiny, ať se musí číst.
export function riddle(id) {
  const { name, group, riddle: text } = STICKERS[id];
  const others = mix(IDS.filter((x) => x !== id && STICKERS[x].group === group)).slice(0, 2);
  const options = mix([id, ...others]);
  return {
    id: `riddle-${id}`, subject: 'pr', say: `Hádanka: „${text}“ Kdo nebo co to je?`, right: name,
    options: options.map((x) => STICKERS[x].name), pics: options, hint: 'Přečti si hádanku ještě jednou.',
  };
}

// Hádanky po cestě, na konci výletu je ta o samolepce.
export const otherRiddles = (id, n) => mix(IDS.filter((x) => x !== id)).slice(0, n).map(riddle);
