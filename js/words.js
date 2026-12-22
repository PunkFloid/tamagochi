// Slova do pexesa. Čisté funkce a texty, bez stránky.
// Každý řádek je jedna "rodina" významu. Na stole je z rodiny vždy jen jedna dvojice,
// takže se karty nedají spárovat dvěma způsoby. Žádné slovo nesmí být ve dvou rodinách.

// Opačný význam (antonyma): dvojice jsou uvnitř rodiny oddělené čárkou.
const OPPOSITES = [
  'den noc', 'velký malý, obrovský drobný', 'starý mladý', 'nový obnošený', 'teplo zima, horký studený',
  'nahoře dole, nahoru dolů, horní dolní', 'vysoký nízký', 'rychlý pomalý, rychle pomalu', 'mokrý suchý', 'veselý smutný, smích pláč, smát_se plakat',
  'plný prázdný', 'světlo tma, světlý tmavý', 'tvrdý měkký', 'začátek konec, začít skončit, první poslední', 'daleko blízko, daleký blízký',
  'lehký těžký, snadný obtížný', 'otevřít zavřít, odemknout zamknout', 'vpravo vlevo, pravý levý', 'hlasitý tichý, hluk ticho, křičet šeptat', 'čistý špinavý',
  'silný slabý', 'široký úzký', 'brzy pozdě', 'levný drahý', 'sladký hořký',
  'dlouhý krátký', 'tlustý hubený', 'hluboký mělký', 'dobrý špatný, hodný zlý', 'ano ne',
  'uvnitř venku, dovnitř ven', 'vpředu vzadu, dopředu dozadu, přední zadní', 'nad pod', 'před za', 's bez',
  'přijít odejít, příchod odchod', 'přijet odjet, přílet odlet', 'koupit prodat', 'dát vzít, půjčit vrátit', 'najít ztratit',
  'vstávat lehat, usnout probudit_se', 'stát sedět', 'mluvit mlčet', 'pamatovat zapomenout', 'ptát_se odpovídat, otázka odpověď',
  'zapnout vypnout', 'rozsvítit zhasnout', 'obléct svléct, obout zout', 'stavět bourat', 'zvednout položit',
  'naplnit vylít', 'nadechnout vydechnout', 'přidat ubrat, sčítat odčítat, plus minus', 'více méně, hodně málo, mnoho trochu', 'vyhrát prohrát, výhra prohra',
  'pravda lež', 'přítel nepřítel', 'válka mír', 'jaro podzim', 'východ západ',
  'sever jih', 'ráno večer', 'vždy nikdy', 'všechno nic, všichni nikdo', 'tady tam, sem pryč',
  'zdravý nemocný, zdraví nemoc', 'odvážný bázlivý, statečný zbabělý', 'pilný líný', 'chytrý hloupý', 'bohatý chudý',
  'hladový sytý, hlad sytost', 'ostrý tupý', 'hladký drsný', 'rovný křivý', 'kulatý hranatý',
  'volný těsný', 'stejný jiný', 'sám spolu', 'krásný ošklivý', 'živý mrtvý',
];

// Stejný nebo podobný význam (synonyma): z rodiny se vyberou dvě slova.
const SAME = [
  'hezký pěkný krásný půvabný', 'chlapec kluk hoch', 'dívka holka děvče', 'maminka máma matka', 'tatínek táta otec',
  'babička bábinka', 'děda dědeček', 'dům stavení barák', 'pokoj místnost světnice', 'cesta silnice',
  'auto automobil vůz', 'letadlo aeroplán', 'pes pejsek hafan', 'kočka kočička číča micka', 'kůň koník oř',
  'les hvozd', 'potok říčka bystřina', 'louka lučina', 'kopec vrch pahorek', 'obloha nebe',
  'liják slejvák lijavec', 'vichr vichřice', 'oheň plamen', 'jídlo pokrm strava', 'chléb chleba',
  'brambory zemáky erteple', 'knedlík knedla', 'bonbon cukrátko', 'zákusek dezert moučník', 'hrnek hrneček šálek',
  'míč balon', 'kniha knížka', 'obrázek malba kresba', 'písnička píseň popěvek',
  'pohádka báchorka', 'práce dřina', 'kamarád přítel parťák', 'učitel kantor', 'lékař doktor',
  'policista strážník', 'král panovník vládce', 'obličej tvář líce', 'ústa pusa', 'břicho bříško pupík',
  'mluvit povídat hovořit', 'říct povědět sdělit', 'křičet ječet řvát', 'plakat brečet fňukat', 'smát_se chechtat_se řehtat_se',
  'dívat_se koukat_se hledět', 'jít kráčet šlapat', 'běžet utíkat uhánět pelášit', 'skákat hopsat', 'spát dřímat chrupat',
  'jíst papat baštit', 'pracovat dělat makat', 'začít zahájit spustit', 'skončit přestat',
  'pomoc podpora', 'uklízet gruntovat', 'bát_se strachovat_se', 'mít_rád milovat', 'dostat obdržet',
  'vidět spatřit zahlédnout', 'veselý radostný rozjařený', 'smutný nešťastný sklíčený', 'rychlý hbitý svižný', 'pomalý loudavý',
  'velký ohromný obrovský', 'malý drobný maličký', 'hodný laskavý milý', 'zlý protivný', 'chytrý bystrý moudrý',
  'hloupý pošetilý', 'statečný odvážný udatný', 'líný lenivý', 'pilný pracovitý snaživý', 'hubený štíhlý vychrtlý',
  'tlustý silný obézní', 'tichý nehlučný', 'studený chladný', 'horký vřelý', 'mokrý vlhký promočený',
  'špinavý ušpiněný umazaný', 'unavený ospalý znavený', 'hned okamžitě ihned', 'náhle najednou znenadání', 'opět znovu zase',
  'asi možná snad', 'velmi moc hodně', 'pořád stále neustále', 'jenom pouze', 'určitě jistě zajisté',
  'legrace sranda zábava', 'strach obava', 'radost štěstí', 'dárek dar', 'peníze prachy',
  'boty obuv střevíce', 'oblečení šaty oděv', 'čepice čapka', 'postel lůžko pelech', 'bláto bahno',
];

// Podtržítko drží pohromadě slovo se "se".
const words = (s) => s.split(' ').map((w) => w.replaceAll('_', ' '));
export const WORD_SETS = {
  opposites: OPPOSITES.map((line) => line.split(', ').map((p) => words(p))),
  same: SAME.map(words),
};

const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

// Číslo rodiny s předponou, aby si hra pamatovala, co už bylo.
const idOf = (kind, family) => `${kind}:${String(family[0]).split(',')[0]}`;

// n dvojic do jedné hry. seen = rodiny z minulých her; ty přijdou na řadu až po ostatních.
export function pairs(kind, n, seen = []) {
  const order = shuffle(WORD_SETS[kind]).sort((a, b) => seen.lastIndexOf(idOf(kind, a)) - seen.lastIndexOf(idOf(kind, b)));
  return order.slice(0, n).map((family) => ({
    id: idOf(kind, family),
    words: kind === 'same' ? shuffle(family).slice(0, 2) : shuffle(family)[0],
  }));
}
