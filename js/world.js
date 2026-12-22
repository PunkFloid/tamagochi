// Otázky z prvouky na výlet (2. třída): příroda, zvířata, počasí, zdraví a svátky.
// Každý řádek: otázka | správná odpověď | špatná | špatná. Před zobrazením se odpovědi zamíchají.

const lines = (text) => text.trim().split('\n').map((row) => row.split('|'));

// Celé roční období. Každá otázka musí dávat smysl i sama, občas se objeví i jindy během roku.
export const SEASONS = {
  winter: lines(`
Které roční období přijde po zimě?|jaro|léto|podzim
Který měsíc patří k zimě?|leden|červen|září
Kdy začíná zima?|v prosinci|v říjnu|v březnu
Který měsíc je první v roce?|leden|prosinec|březen
Který měsíc je poslední v roce?|prosinec|leden|listopad
Který měsíc je nejkratší?|únor|leden|srpen
Který měsíc přijde po lednu?|únor|březen|prosinec
Kdy jsou dny nejkratší?|v zimě|v létě|na jaře
Kdy začíná mrznout voda?|při 0 °C|při 20 °C|při 100 °C
Co vznikne, když voda zmrzne?|led|pára|déšť
Kolik cípů mívá sněhová vločka?|6|4|10
Co se stane se sněhem v teplé místnosti?|roztaje|zmrzne|shoří
Co visí v zimě ze střech?|rampouchy|šišky|lampiony
Co je jinovatka?|drobné krystalky ledu|teplý déšť|zimní pták
Jak se říká hustému sněžení se silným větrem?|vánice|bouřka|mlha
Čím se posype kluzký chodník?|pískem|moukou|listím
Kdo spí zimním spánkem?|ježek|srna|zajíc
Kdo přes zimu spí hlavou dolů?|netopýr|veverka|sova
Co dělá veverka v zimě?|hledá své zásoby|odletí na jih|spí až do jara
Kde přečká zimu žába?|v bahně nebo pod listím|v hnízdě na stromě|v ptačí budce
Který pták u nás zůstává přes zimu?|sýkora|vlaštovka|čáp
Který pták u nás přes zimu není?|vlaštovka|vrabec|sýkora
Čím krmíme ptáky v krmítku?|slunečnicovými semínky|čokoládou|solenými brambůrky
Kam sypeme v zimě zrní pro ptáky?|do krmítka|do hnízda|do rybníka
Co nosí myslivci v zimě srnkám do krmelce?|seno|šišky|ryby
Co chrání lišku před mrazem?|hustá srst|peří|šupiny
Podle čeho poznáme, že sněhem běžel zajíc?|podle stop|podle listí|podle peří
Který strom je zelený i v zimě?|smrk|bříza|lípa
Kterému jehličnatému stromu na zimu opadá jehličí?|modřínu|smrku|borovici
Co má smrk místo širokých listů?|jehličí|trny|peří
Co roste na smrku?|šišky|žaludy|kaštany
Proč je bříza v zimě holá?|listí na podzim opadalo|listí snědli ptáci|listí odnesl sníh
Co si v zimě oblékneme na ruce?|rukavice|šálu|ponožky
Co si v zimě dáme kolem krku?|šálu|čepici|opasek
Které boty se hodí do sněhu?|zimní boty|sandály|pantofle
Na čem sjíždíme zasněžený kopec?|na sáňkách|na lodi|na bruslích
Na čem se bruslí v zimě?|na ledě|na písku|na trávě
Který sport se hraje na ledě?|hokej|tenis|volejbal
Kdo má rozhodnout, jestli se smí na zamrzlý rybník?|dospělý|nejmladší dítě|nikdo
Co si dáme na hlavu při lyžování?|helmu|klobouk|korunku
Co mívá sněhulák místo nosu?|mrkev|okurku|jablko
Co nás v zimě zahřeje?|teplý čaj|zmrzlina|ledová voda
Kde je hodně vitaminu C?|v pomeranči|v rohlíku|v sušence
Co pomáhá, když máme rýmu?|odpočinek a čaj|běhání v mrazu|zmrzlina
Kam kýchneme, když nemáme kapesník?|do rukávu|do dlaně|na kamaráda
Které zvíře žije na ledu daleko na severu?|lední medvěd|velbloud|žirafa
Proč nosíme večer reflexní pásky?|aby nás řidiči viděli|aby nám bylo teplo|aby nás nebolely ruce
Čím se odklízí sníh z chodníku?|lopatou|konví|kladivem
Jak se jmenují nejvyšší české hory?|Krkonoše|Šumava|Beskydy
Co dělá medvěd v zimě?|většinu zimy prospí|odletí na jih|staví si hnízdo
Který pták na krmítku má červené bříško?|hýl|vrána|holub
Kde žijí tučňáci?|na jihu, kde je led|v českých lesích|na poušti`),
  spring: lines(`
Které roční období přijde po jaru?|léto|zima|podzim
Kdy začíná jaro?|v březnu|v lednu|v září
Který měsíc patří k jaru?|duben|srpen|listopad
Který měsíc přijde po březnu?|duben|květen|únor
Který měsíc je mezi dubnem a červnem?|květen|březen|červenec
Co se děje se dny na jaře?|prodlužují se|zkracují se|nemění se
Která květina kvete brzy na jaře?|sněženka|slunečnice|vlčí mák
Jakou barvu mívá petrklíč na louce?|žlutou|modrou|černou
Která jarní květina roste z cibulky?|tulipán|pampeliška|kopretina
Který keř kvete na jaře žlutě?|zlatý déšť|šeřík|rybíz
Co se objeví na jaře na vrbě?|kočičky|kaštany|šišky
Co na jaře vyroste z pupenů na větvích?|listy a květy|kořeny|houby
Co vyroste z květu třešně?|třešeň|jablko|šiška
Která část rostliny je v zemi?|kořen|květ|list
Co rostlina potřebuje k růstu?|vodu a světlo|sníh a mráz|tmu a hluk
Co zasadíme, aby vyrostla fazole?|semínko|kamínek|suchý list
Která květina se promění v chmýří?|pampeliška|tulipán|sněženka
Který strom má na jaře květy jako bílé svíčky?|kaštan|smrk|borovice
Kdy se k nám vracejí vlaštovky?|na jaře|v zimě|na podzim
Který pták klade vejce do cizích hnízd?|kukačka|čáp|sova
Který pták mívá hnízdo na komíně?|čáp|datel|sýkora
Z čeho si vlaštovka staví hnízdo?|z bláta|ze sněhu|z kamenů
Které mládě se vylíhne z vajíčka?|kuře|kotě|jehně
Jak se jmenuje mládě ovce?|jehně|kůzle|tele
Jak se jmenuje mládě krávy?|tele|hříbě|sele
Jak se jmenuje mládě koně?|hříbě|tele|štěně
Jak se jmenuje mládě husy?|house|kachně|kuře
Jak se jmenuje mládě prasete?|sele|jehně|kůzle
Jak se jmenuje mládě kozy?|kůzle|jehně|hříbě
Co se vylíhne z žabích vajíček?|pulec|housenka|kuře
Z čeho se vyvine motýl?|z housenky|z pulce|z mravence
Co sbírá včela z květů?|nektar a pyl|listí|kamínky
Kde bydlí včely?|v úlu|v mraveništi|v noře
Kolik nohou má beruška?|6|8|4
Kdo se na jaře probudí ze zimního spánku?|ježek|zajíc|srna
Kdo dělá na zahradě hromádky hlíny?|krtek|ježek|veverka
Proč jsou žížaly užitečné?|kypří půdu|chytají myši|dělají med
Jaké bývá počasí v dubnu?|každou chvíli jiné|pořád mrazivé|pořád horké
Březen, za kamna vlezem. Duben, ještě tam…|budem|půjdem|spíme
Co se může objevit, když prší a svítí slunce?|duha|hvězdy|vločky
Kolik barev má duha?|7|3|12
Čím zaléváme záhonek?|konví|košem|hráběmi
Čím se ryje záhon?|rýčem|nůžkami|konví
Co na jaře sejeme na záhon?|mrkev|pomeranče|houby
Kde hnízdí sýkora?|v ptačí budce|v noře|v úlu
Co mají ptáci na těle?|peří|srst|šupiny
Co si oblékneme do deště?|pláštěnku|plavky|kožich
Co musíme mít na hlavě při jízdě na kole?|helmu|čepici|nic
Koho hledáme na těle po hraní ve vysoké trávě?|klíště|mravence|šneka
Co uděláme, když v trávě najdeme malé srnče?|necháme ho být|odneseme ho domů|pohladíme ho
Který pták klepe zobákem do stromu?|datel|kos|vrabec
Který pták je černý a má žlutý zobák?|kos|vrána|datel`),
  summer: lines(`
Které roční období přijde po létu?|podzim|zima|jaro
Kdy začíná léto?|v červnu|v dubnu|v prosinci
Který měsíc patří k létu?|červenec|březen|listopad
Který měsíc přijde po červenci?|srpen|září|červen
Kolik měsíců trvají letní prázdniny?|2|4|6
Kolik dní má červenec?|31|30|28
Kdy jsou dny nejdelší?|v létě|v zimě|na podzim
Kdy se sklízí obilí?|v létě|v zimě|na jaře
Z čeho se mele mouka na chleba?|z obilí|z trávy|ze šišek
Který stroj sklízí obilí?|kombajn|bagr|jeřáb
Co patří mezi obilí?|pšenice|mrkev|jahoda
Která květina bývá vyšší než dítě?|slunečnice|sněženka|petrklíč
Jakou barvu má vlčí mák?|červenou|modrou|zelenou
Které ovoce roste v našem lese?|borůvky|banány|pomeranče
Které ovoce má pecku?|třešeň|jahoda|borůvka
Které ovoce roste na keři?|rybíz|švestka|meloun
Které ovoce dozraje na zahradě první?|jahody|švestky|hrušky
Která houba je jedovatá?|muchomůrka červená|hřib smrkový|liška
Co uděláme s houbou, kterou neznáme?|necháme ji v lese|ochutnáme ji|dáme ji psovi
Které zvíře žije v rybníce?|kapr|krtek|ježek
Čím dýchá ryba?|žábrami|plícemi|ploutvemi
Kdo bydlí v mraveništi?|mravenci|včely|žáby
Kdo plete sítě na mouchy?|pavouk|beruška|motýl
Kolik nohou má pavouk?|8|6|4
Který hmyz v létě ve tmě svítí?|světluška|komár|vážka
Kdo večer cvrká na louce?|cvrček|motýl|beruška
Kdo dělá med?|včela|moucha|komár
Kdo nám v létě saje krev?|komár|mravenec|beruška
Co má hlemýžď na zádech?|ulitu|peří|ostny
Kdo skáče po louce a má dlouhé zadní nohy?|kobylka|hlemýžď|žížala
Kde se ještěrka ráda vyhřívá?|na kameni|pod vodou|v mraveništi
Který had je u nás jedovatý?|zmije|užovka|žádný
Čeho si při bouřce všimneme dřív?|blesku|hromu|duhy
Kam se při bouřce nesmíme schovat?|pod osamělý strom|do domu|do auta
Čím si chráníme kůži před sluncem?|opalovacím krémem|zubní pastou|vodou
Co si dáme na hlavu na slunci?|klobouk|zimní čepici|nic
Co nejlépe zažene žízeň?|voda|slané brambůrky|zmrzlina
Kdy slunce nejvíc pálí?|v poledne|ráno|večer
Kam se v létě chodíme koupat?|na koupaliště|na kluziště|na sjezdovku
Co má mít ve vodě ten, kdo neumí plavat?|rukávky|batoh|boty
Co se stane s louží na slunci?|vypaří se|zmrzne|zezelená
Kde ráno vychází slunce?|na východě|na západě|na severu
Kde večer zapadá slunce?|na západě|na východě|na severu
V čem spíme ve stanu?|ve spacím pytli|v kufru|v batohu
Čím uhasíme táborák?|vodou|dřevem|papírem
Kde se smí rozdělat oheň?|na ohništi|v suchém lese|na poli s obilím
Jaká je voda v moři?|slaná|sladká|kyselá
Které moře je v Česku?|žádné|Černé moře|Baltské moře
Která řeka je v Česku nejdelší?|Vltava|Labe|Morava
Kam dáme na výletě odpadky?|do koše|do potoka|do trávy
Co se má udělat s přisátým klíštětem?|rychle ho vytáhnout|nechat ho být|polít ho čajem
Co je seno?|usušená tráva|mokrý písek|druh obilí
Která hvězda nás hřeje?|Slunce|Měsíc|Polárka`),
  autumn: lines(`
Které roční období přijde po podzimu?|zima|jaro|léto
Kdy začíná podzim?|v září|v červenci|v únoru
Který měsíc patří k podzimu?|říjen|květen|únor
Který měsíc přijde po září?|říjen|listopad|srpen
Který měsíc je mezi říjnem a prosincem?|listopad|září|leden
Co se děje se dny na podzim?|zkracují se|prodlužují se|nemění se
Kdy padá listí ze stromů?|na podzim|na jaře|v létě
Jaké barvy mívá listí na podzim?|žlutou a červenou|modrou a fialovou|bílou a šedou
Na kterém stromě rostou žaludy?|na dubu|na bříze|na lípě
Na kterém stromě rostou bukvice?|na buku|na smrku|na jabloni
Jaký obal má kaštan?|zelený a pichlavý|modrý a hladký|bílý a chlupatý
Které stromy na podzim shazují listí?|listnaté|jehličnaté|žádné
Který strom je listnatý?|javor|smrk|borovice
Který strom je jehličnatý?|borovice|bříza|dub
Který strom má bílou kůru?|bříza|dub|smrk
Co se stane se spadaným listím?|zetlí a bude z něj hlína|zkamení|zase vyroste na strom
Kam patří shrabané listí?|na kompost|do rybníka|do kontejneru na sklo
Které ovoce sklízíme na podzim?|jablka|třešně|jahody
Z čeho se vaří povidla?|ze švestek|z mrkve|z brambor
Kde roste hroznové víno?|na vinici|v lese|pod zemí
Co roste pod zemí?|brambory|okurky|rajčata
Z čeho se u nás vyrábí cukr?|z cukrové řepy|z pšenice|z okurek
U které zeleniny jíme kořen?|u mrkve|u rajčete|u hrášku
Která houba je jedlá?|hřib smrkový|muchomůrka červená|muchomůrka zelená
Do čeho sbíráme houby?|do košíku|do lahve|do peněženky
Jaké části má hřib?|klobouk a nohu|květ a list|kmen a větve
Kam na podzim odlétají vlaštovky?|do teplých krajin|na severní pól|do jeskyně
Který pták na podzim odlétá?|čáp|vrabec|straka
Kdo si na zimu schovává oříšky?|veverka|liška|srna
Na co se ježek na podzim chystá?|na zimní spánek|na let na jih|na stavbu hráze
Z čeho si ježek udělá pelíšek na zimu?|z listí|z kamenů|ze sněhu
Proč zvířata na podzim hodně jedí?|chystají se na zimu|nudí se|rostou jim křídla
Kdo na podzim v lese hlasitě troubí?|jelen|zajíc|liška
Kdo staví hráze na potoce?|bobr|jezevec|srna
Jakou srst mají zvířata na zimu?|hustší|žádnou|zelenou
Jak se říká mraku, který leží u země?|mlha|duha|rosa
Co pouštíme na podzim na provázku?|draka|loďku|vránu
Co potřebuje drak, aby létal?|vítr|déšť|mráz
Kde se nesmí pouštět drak?|u elektrických drátů|na louce|na prázdném poli
Jak se říká ranním kapkám na trávě?|rosa|kroupy|mlha
Co si obujeme do louží?|holínky|sandály|brusle
Co držíme v dešti nad hlavou?|deštník|lampion|batoh
Odkud padá déšť?|z mraků|ze Slunce|z Měsíce
Co měří teploměr?|teplotu|čas|délku
Kdy se hodiny mění na zimní čas?|na konci října|na začátku září|o Vánocích
Z čeho vyrobíme zvířátka se špejlemi?|z kaštanů|z vody|z písku
Kde přecházíme silnici?|na přechodu|v zatáčce|mezi auty
Kdy smíme na semaforu přejít?|na zelenou|na červenou|kdykoli
Kam se nejdřív podíváme před přecházením?|vlevo|nahoru|za sebe
Který pták loví v noci myši?|sova|sýkora|holub
Kdo má rezavou srst a huňatý ocas?|liška|zajíc|jezevec
Co se zavírá do sklenic na zimu?|okurky|listí|kaštany`),
};

// Svátky a dny, na které se ptáme jen kolem nich. od–do je měsíc a den (1224 = 24. prosince),
// u Velikonoc a masopustu počet dní od velikonoční neděle.
const HOLIDAYS = [
  { from: 1201, to: 1206, list: lines(`
Kdy chodí Mikuláš?|5. prosince večer|1. ledna ráno|o Velikonocích
Kdo chodí s Mikulášem?|anděl a čert|král a princ|vodník a víla
Co nosí Mikuláš hodným dětem?|sladkosti a ovoce|vysvědčení|pomlázku`) },
  { from: 1201, to: 1226, list: lines(`
Kdy je Štědrý den?|24. prosince|31. prosince|6. prosince
Kolik svíček je na adventním věnci?|4|3|7
Která ryba patří ke štědrovečerní večeři?|kapr|žralok|úhoř
Jak se říká čtyřem týdnům před Vánocemi?|advent|masopust|prázdniny
Kdo u nás nosí dárky na Štědrý den?|Ježíšek|Mikuláš|čert
Co se peče před Vánocemi?|cukroví|mazanec|koblihy
Jak se říká vánočním písním?|koledy|ukolébavky|pochody
Co se na Štědrý večer krájí, abychom uvnitř viděli hvězdičku?|jablko|brambora|cibule
Co se o Vánocích pouští po vodě?|lodičky ze skořápek|papíroví draci|balónky
Který strom bývá vánočním stromečkem?|jedle nebo smrk|bříza|dub
Který den přijde hned po Štědrém dnu?|1. svátek vánoční|Silvestr|Nový rok
Kde se podle vyprávění narodil Ježíšek?|v Betlémě|v Praze|v Římě
Kdy se řežou třešňové větvičky, kterým se říká barborky?|4. prosince|24. prosince|6. ledna`) },
  { from: 1226, to: 106, list: lines(`
Kdy je Silvestr?|31. prosince|24. prosince|1. ledna
Kdy je Nový rok?|1. ledna|31. prosince|1. září
Co bývá na Silvestra o půlnoci?|ohňostroj|východ slunce|vysvědčení
Kolik dní má rok, když není přestupný?|365|100|52
Kdo patří mezi tři krále?|Melichar|Mikuláš|Martin
Kdy slavíme Tři krále?|6. ledna|6. prosince|1. května
Co se na Tři krále píše křídou na dveře?|K + M + B|A + B + C|1 + 2 + 3`) },
  { from: 125, to: 205, list: lines(`
Co dostávají žáci v pololetí?|vysvědčení|dárky od Ježíška|pomlázku
O kolik je podle přísloví na Hromnice den delší?|o hodinu|o minutu|o celou noc`) },
  { from: 207, to: 214, list: lines(`
Kdy je svátek svatého Valentýna?|14. února|1. dubna|24. prosince
Který obrázek patří k Valentýnu?|srdce|dýně|čertík`) },
  { easter: true, from: -60, to: -46, list: lines(`
Co si lidé oblékají o masopustu?|masky|plavky|pyžama
Co se tradičně smaží o masopustu?|koblihy|kapr|palačinky s vejci
Kdy bývá masopust?|na konci zimy|v létě|na podzim`) },
  { from: 322, to: 328, list: lines(`
Kdo má svátek 28. března?|učitelé|hasiči|prvňáci`) },
  { from: 328, to: 403, list: lines(`
Co se dělá na apríla?|lidé si dělají legraci|zdobí se stromeček|pálí se oheň
Kdy je apríl?|1. dubna|1. ledna|1. září`) },
  { easter: true, from: -21, to: 1, list: lines(`
Kdy slavíme Velikonoce?|na jaře|na podzim|v zimě
Co se o Velikonocích barví?|vajíčka|kaštany|šišky
S čím se chodí na velikonoční koledu?|s pomlázkou|s lampionem|s kytarou
Z čeho se plete pomlázka?|z vrbových proutků|ze slámy|z vlny
Který den se chodí na velikonoční koledu?|v pondělí|ve středu|v sobotu
Které zvířátko se o Velikonocích peče z těsta?|beránek|kapr|ježek
Co se peče na Velikonoce?|mazanec|vánočka|koblihy
Jak se jmenuje pátek před Velikonocemi?|Velký pátek|Štědrý pátek|Zimní pátek
Hody, hody, doprovody, dejte vejce…|malovaný|vařený|veliký`) },
  { from: 412, to: 424, list: lines(`
Co slavíme 22. dubna?|Den Země|Den dětí|Silvestra
Jak pomůžeme přírodě?|třídíme odpad|necháme téct vodu|házíme odpadky do lesa
Do kterého kontejneru patří papír?|do modrého|do žlutého|do zeleného
Do kterého kontejneru patří plasty?|do žlutého|do modrého|do zeleného`) },
  { from: 423, to: 505, list: lines(`
Kdy se pálí čarodějnice?|30. dubna|30. října|1. ledna
Co se staví na návsi na konci dubna?|májka|vánoční strom|sněhulák
Pod kterým stromem se 1. května dává pusa?|pod rozkvetlou třešní|pod smrkem|pod palmou`) },
  { from: 501, to: 514, list: lines(`
Ve kterém měsíci slavíme Den matek?|v květnu|v březnu|v září
Který den v týdnu bývá Den matek?|neděle|pondělí|středa
Co si připomínáme 8. května?|konec války|začátek školy|vznik republiky`) },
  { from: 525, to: 603, list: lines(`
Kdy je Den dětí?|1. června|1. září|8. března
Kdo slaví 1. června?|děti|učitelé|hasiči`) },
  { from: 604, to: 612, list: lines(`
Kolik dní má podle přísloví pršet, když prší na Medarda?|40|7|100`) },
  { from: 612, to: 705, list: lines(`
Co dostanou žáci na konci června?|vysvědčení|aktovku|pomlázku
Kdy začínají letní prázdniny?|na začátku července|na začátku května|na konci srpna
Ve kterém měsíci je nejdelší den v roce?|v červnu|v srpnu|v prosinci`) },
  { from: 628, to: 706, list: lines(`
Kdo podle dějin přinesl našim předkům písmo?|Cyril a Metoděj|Mikuláš a čert|Kašpar a Melichar
Koho si připomínáme 6. července?|Jana Husa|svatého Martina|Mikuláše`) },
  { from: 822, to: 910, list: lines(`
Kdy začíná školní rok?|v září|v lednu|v červnu
Kdo jde v září poprvé do školy?|prvňáci|třeťáci|páťáci
Co nosíme do školy na zádech?|aktovku|kufr|košík`) },
  { from: 920, to: 930, list: lines(`
Kdo je patronem české země?|svatý Václav|svatý Mikuláš|svatý Martin
Co slavíme 28. září?|Den české státnosti|Den matek|Silvestra`) },
  { from: 1018, to: 1031, list: lines(`
Co slavíme 28. října?|vznik Československa|Den dětí|Velikonoce
Jaké barvy má česká vlajka?|bílou, červenou a modrou|bílou, zelenou a červenou|žlutou, modrou a bílou
Které zvíře je v českém státním znaku?|lev|medvěd|kůň
Co se vyřezává na Halloween?|dýně|chleba|cibule
Kdy je Halloween?|31. října|31. prosince|30. dubna`) },
  { from: 1026, to: 1105, list: lines(`
Co lidé nosí na hroby o Dušičkách?|svíčky a květiny|pomlázky|balónky
Kdy jsou Dušičky?|2. listopadu|2. února|24. prosince`) },
  { from: 1101, to: 1114, list: lines(`
Na čem podle pověsti přijíždí svatý Martin?|na bílém koni|na oslíkovi|na sáňkách
Co se peče na svatého Martina?|husa|kapr|beránek
Co má podle přísloví přivézt svatý Martin?|sníh|déšť|teplo
S čím chodí děti v průvodu na svatého Martina?|s lampiony|s pomlázkami|s vánočkou
Kdy má svátek svatý Martin?|11. listopadu|24. prosince|1. května`) },
  { from: 1110, to: 1118, list: lines(`
Co slavíme 17. listopadu?|Den boje za svobodu|Den dětí|Den Země`) },
];

// Velikonoční neděle (gregoriánský výpočet).
export function easter(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

// Otázky ke svátkům, které jsou zrovna blízko.
export function holidayQuestions(now = new Date()) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const date = (now.getMonth() + 1) * 100 + now.getDate();
  const fromEaster = Math.round((day - easter(now.getFullYear())) / 86400000);
  return HOLIDAYS.filter((h) => {
    const at = h.easter ? fromEaster : date;
    return h.from <= h.to ? at >= h.from && at <= h.to : at >= h.from || at <= h.to; // přes Nový rok
  }).flatMap((h) => h.list);
}
export const ALL_HOLIDAY = HOLIDAYS.flatMap((h) => h.list);
