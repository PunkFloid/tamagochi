# Moje kočička 🐱

Hra pro iPad ve stylu Tamagoči pro druhačku. Dítě se stará o kočičku, kocourka, fenku nebo pejska.
Učení je součástí péče a každý výsledek ve hře něco změní.

- Zvířátko nikdy neumře. Když se o něj nikdo nestará, je jen smutné a v bublince ukazuje, co potřebuje.
- Hra běží celá v iPadu, nepotřebuje internet, server ani účet.

## Jak se hraje

| Tlačítko | Co se děje | Co se učí |
|---|---|---|
| **Krmit** | Vybrat ze zásob jídlo, mlíčko nebo pamlsky. Číslo na tlačítku říká, kolik porcí je doma. | |
| **Umýt** | Vydrhnout zvířátko houbičkou. Číslo na tlačítku říká, na kolik koupelí je šampon. | |
| **Obchod** | Nákup balíčků do zásoby: sečíst košík a zaplatit mincemi, nebo spočítat, kolik zbude. Je odtud vchod na **brigádu** (zmrzlinárna: Emča stojí ve stánku, zákazník si řekne o příchuť, a potom se hra dívá Emčinýma očima: zeptá se na kornoutek nebo kelímek, nabere, řekne cenu, dostane peníze a vrátí mincemi). Záložky nahoře vedou k věcem do pokojíčku a k oblečení: klepnutí je ukáže, kupují se tlačítkem. | počítání do 100 |
| **Hrát** | Bludiště s dveřmi (první je jednoduché, ve druhém vedou některé dveře do slepé uličky, od třetího se hledá i klíč k východu; v odbočkách leží mince za 5 Kč a pamlsek), chytání písmen, pexeso s antonymy a synonymy, obrázkové sudoku, skákání po obláčcích se slovy napsanými správně a s chybou (jen i/y po tvrdých a měkkých souhláskách) a detektiv: někdo snědl zvířátku pamlsek a podle stop se hledá viník. Po třech dohraných kolech stejné hry za sebou zvířátko řekne, že už ho nebaví: karta zešedne, dokud se nedohraje jiná hra (nebo do druhého dne). | čeština: i/y, tvrdé, měkké a obojetné souhlásky, antonyma a synonyma, čtení s porozuměním |
| **Výlet** | Cesta krajinou podle ročního období. Na zastávkách jsou otázky a hádanky, za poslední hádanku je samolepka do alba. | prvouka: roční období a svátky |
| **Spát** | Zhasnout lampu a uložit zvířátko do pelíšku. | |

- Výsledky se píšou na číselné klávesnici. Po chybě přijde nápověda a obtížnost se přizpůsobuje.
- Ve hře je jedna měna, koruny. Za úkol, hru bez chyby a výlet bez chyby je 10 Kč, brigáda vynese 28 až 45 Kč.
  Utrácí se za zásoby, věci do pokojíčku a oblečení.
- Košík se vejde do 100 Kč a z větší částky se platí stokorunou, takže se počítá pořád do sta.
  Když peníze nestačí, spočítá se, kolik chybí, a jde se na brigádu.
- Rozdělaný nákup i brigáda se pamatují. Odchodem se nic neztratí ani se nedá získat dvakrát.
- Vydělat jde vždycky, i s limity. Na jídlo a šampon si tak dítě vydělá kdykoliv.
- Po výletě je zvířátko hodně špinavé a potřebuje umýt. Jde to hned, i když je s limity už unavené.
- Na výletě jsou otázky k právě probíhajícímu ročnímu období (přes 50 ke každému) a k blízkým svátkům.
  Asi každá desátá je odjinud. Otázka se vrátí, až když dojdou ostatní.
- V okně **Úkoly** jsou tři záložky: úkoly (hlavní, čekací a tři dnešní, které se každý den mění),
  **Cíle** (poháry, album samolepek, stálí hosté) a **Deník** (dny spolu, odznaky).
- Po špatné odpovědi v bludišti a na výletě se chvíli nedá odpovídat, aby se nevyplatilo hádat.

---

## Aplikace na iPad (přes Xcode)

1. Na Macu otevři `ios/Kocicka.xcodeproj` v Xcode.
2. Klikni vlevo na projekt **Kocicka** → **Signing & Capabilities** → **Team**: vyber svůj vývojářský účet.
3. Připoj iPad kabelem, zapni na něm **Nastavení → Soukromí a zabezpečení → Režim pro vývojáře**.
4. Nahoře v Xcode vyber svůj iPad a klikni na ▶︎.

Po úpravě hry stačí znovu kliknout na ▶︎. S placeným účtem vydrží aplikace asi rok.

---

## Webová verze

Hra jde spustit i jako web přes GitHub Pages, teď ale zapnutá není. Zapíná se v repozitáři:
**Settings** → **Pages** → **Deploy from a branch** → `main` a `/ (root)`.
Aplikace a web mají každý své vlastní uložení.

---

## Jak něco upravit (ve VS Code)

1. Ve VS Code: **Command Palette** (Cmd+Shift+P) → **Git: Clone** → vlož `https://github.com/PunkFloid/tamagochi`.
2. Uprav soubor, ulož, vlevo v **Source Control** napiš popis změny, klikni **Commit** a pak **Sync Changes**.
3. Do aplikace na iPadu se změna dostane až novým sestavením v Xcode (▶︎).

Vyzkoušet na počítači: otevři složku ve VS Code, v Terminálu spusť `python3 -m http.server 8000`
a v prohlížeči otevři http://localhost:8000. (Prostý dvojklik na `index.html` nestačí.)

### Co je kde

| Soubor | Co v něm je |
|---|---|
| `index.html`, `style.css` | Kostra stránky a vzhled |
| `js/main.js` | Zapojení tlačítek a čas, který každou vteřinu běží |
| `js/state.js`, `js/storage.js` | Uložená hra, její záloha a převod starších verzí |
| `js/pet.js` | Pravidla péče: jak rychle ubývá jídlo, spánek… a kdy je zvířátko smutné |
| `js/care.js` | Krmení, hlazení, česání kartáčem, mytí, spánek a lampa |
| `js/shop.js`, `js/wares.js` | Obchod, placení a zásoby |
| `js/lessons.js`, `js/mathgen.js` | Příklady, mince a ceny |
| `js/job.js`, `js/stand.js`, `js/people.js` | Brigáda ve zmrzlinárně, kresby stánku a zákazníků |
| `js/games.js` | Nabídka her |
| `js/game-maze.js`, `js/maze.js` | Bludiště |
| `js/game-catch.js` | Chytání písmen |
| `js/game-pairs.js`, `js/words.js` | Pexeso a jeho slova |
| `js/game-sudoku.js`, `js/sudoku.js` | Obrázkové sudoku a jeho zadání |
| `js/game-clouds.js` | Skákání po obláčcích (slova jsou v `js/quiz.js`) |
| `js/game-detective.js`, `js/clues.js` | Detektiv a jeho hádanky |
| `js/game-end.js`, `js/question.js` | Konec hry s odměnou a otázka s tlačítky |
| `js/trip.js` | Výlet |
| `js/quiz.js` | Otázky z češtiny a výběr otázek na výlet |
| `js/world.js` | Otázky z prvouky podle období a svátků |
| `js/overlay.js` | Společná obrazovka pro nákup, hry a výlet |
| `js/tasks.js`, `js/daily.js` | Texty hlavních, čekacích a dnešních úkolů |
| `js/goals.js`, `js/goals-tab.js`, `js/complete.js` | Velké cíle, jejich záložka a kompletní zvířátko |
| `js/stickers.js`, `js/icons-album.js` | Samolepky do alba, jejich hádanky a obrázky |
| `js/pace.js` | Opakování úkolů a omrzelá hra |
| `js/progress.js`, `js/rewards.js` | Postup v úkolech, peníze, odměny |
| `js/panels.js` | Okno s úkoly a deníkem |
| `js/catalog.js` | Věci do pokojíčku a oblečení v obchodě |
| `js/girl.js` | Holčička s vodítkem na výletě |
| `js/room.js` | Věci do pokojíčku, tapety a jejich ceny |
| `js/clothes.js` | Oblečení a jeho ceny |
| `js/diary.js` | Odznaky |
| `js/scene.js`, `js/animals.js`, `js/bath.js` | Kreslení pokojíčku, zvířátek a koupelny |
| `js/seasons.js`, `js/xmas.js`, `js/sun.js` | Roční období, svátky, Vánoce, den a noc |
| `js/gifts.js`, `js/unwrap.js` | Štědrovečerní dárky a jejich rozbalení |
| `js/icons.js`, `js/px.js` | Ikony, barvy a pomůcky pro pixelovou grafiku |
| `js/kinds.js` | Kočka a pes, holka a kluk: české tvary slov |
| `js/view.js`, `js/ui.js` | Ukazatele, tlačítka, hlášky, přetahování |
| `js/ticker.js` | Časování kreslení, ať iPad mezi snímky odpočívá |
| `js/setup.js`, `js/parent.js`, `js/limit.js` | První spuštění, rodičovské nastavení, denní režim |
| `js/emca.js`, `js/emca-read.js`, `ios/Kocicka/EmcaLink.swift` | Propojení s Emčiným dnem (nesplněné úkoly zkracují hraní) |
| `js/sound.js` | Zvuky (vyrábí se ve hře, žádné soubory) |
| `sw.js` | Aby webová verze fungovala bez internetu |
| `tests/` | Automatické zkoušky |

Snadné úpravy:
- **Rychlost, jak ubývají potřeby:** `js/pet.js`, řádek `DECAY_PER_HOUR`.
- **Texty úkolů:** `js/tasks.js` a `js/daily.js`. **Otázky:** prvouka `js/world.js`, čeština `js/quiz.js`.
- **Ceny:** jídlo a šampon `js/mathgen.js`, pokojíček `js/room.js`, oblečení `js/clothes.js`.

Když přidáš nový soubor, připiš ho do seznamu `FILES` v `sw.js` a zvyš číslo v `CACHE`.

### Automatické zkoušky

Po každém nahrání na GitHub se samy spustí zkoušky (záložka **Actions**). Zkontrolují příklady, otázky, bludiště
i převod staré uložené hry a pak projdou celou hru v prohlížeči naležato i nastojato.
Na počítači: `npm test` a `npm run test:hra` (co je k tomu potřeba, je na začátku `tests/hra.js`).

Průchod hrou je rozdělený na sedm částí, které na GitHubu běží naráz. Jednu část spustíš `CAST=2 npm run test:hra`.
Když přidáš další, připiš ji i do `.github/workflows/zkousky.yml`.

### Začít hru znovu

V okně **Úkoly** podrž 3 vteřiny **Začít úplně znovu** a potvrď.

---

## 2. etapa (zatím není hotová)

Návštěvy mezi zvířátky přes internet a hra na iPhonu. Hra je na to připravená:
každé zvířátko má své `id` a zařízení své `deviceId`.

## Limity (denní režim)

Hra má dva režimy: **Bez limitů** (výchozí) a **S limity**. Přepíná je rodič: okno **Úkoly** → podržet
**Pro rodiče** 3 vteřiny → vyřešit násobení. **Začít úplně znovu** nastavení nesmaže. S limity platí:

- **Přes den (9:00–19:30):** 10 minut otevřené hry (vkuse i po částech) unaví zvířátko ze 100 na 0. Pak jde jen spát.
  Hodina spánku doplní 0 na 100, kratší spánek jen část. Koupat se před ním nemusí.
  Před spaním jde ještě jednou do obchodu, dokud se z něj neodejde. Na brigádu odtud nejde. Po vyspání je další cesta zase volná.
- **Zavřená hra přes den:** co z limitu chybí, se během 90 minut od zavření rovnoměrně doplní do plného limitu.
  Když z 15 minut zbývá 10, je to za 45 minut 12,5 a za 90 minut 15. Úplně unavené zvířátko se tak nedoplní, to musí spát.
- **Pozdní denní spánek:** od 17:30 se doplní čím dál míň, těsně před 19:30 nejvýš na 50. V 19:30 zvířátko vstane.
- **Večer (od 19:30):** jde jen koupel a po ní spánek. Když došel šampon, jde ho koupit v obchodě a případně si na něj vydělat na brigádě.
  Únava klesá tak, aby byla ve 21:00 na nule.
- **Noc:** spí se do 9:00, 12 hodin spánku doplní 0 na 100. Po předčasném vzbuzení má zvířátko jen to, co naspalo.
  Do 6:00 pak jde zase jen spát, od 6:00 si může hrát, dokud mu síly stačí.
- Když se večer hra jen zavře, zvířátko po 21:00 usne samo.
- Rozdělaná hra se nechá ještě 2 minuty dohrát.

Všechna čísla jsou nahoře v `js/limit.js`.

### Propojení s Emčiným dnem

Jen v aplikaci na iPadu a jen s limity. Zapíná se ve stejném rodičovském nastavení a přihlašuje se dětským účtem.
Hra si z Emčina dne jen čte, co dnes chybí splnit (povinnosti i přepínatelné úkoly), nic tam nezapisuje:

- Všechno splněné: zvířátko vydrží 15 minut hraní místo 10. Každý nesplněný úkol ubere 5 minut.
- Tři a víc nesplněných úkolů: hra se otevře, ale nejde v ní nic (ani spánek, mytí a hlazení), dokud Emča něco nesplní.
  Otevře se jen okno Úkoly, kde je i rodičovské nastavení. Večer od 19:30 platí koupel a spánek jako jindy.
- Když se stav během dne změní, odehrané minuty zůstanou a přepočítá se jen zbytek. Hodina spánku platí dál.
- Při nemoci se žádný úkol nepočítá, takže platí 15 minut.
- Když se dnešní úkoly ještě nepodařilo načíst (třeba bez internetu), platí běžných 10 minut.

Úkoly se načtou po otevření hry a po návratu do ní. Při hraní se pak čtou po 5 minutách, když něco chybí, a po 10, když je
vše splněné (dokud se dnešní stav nenačetl, po 2 minutách). Čísla jsou nahoře v `js/emca.js`.
Skript `js/emca-read.js` čte nástěnku emca-app, takže při změně jejího vzhledu ho je potřeba zkontrolovat.

## Velké cíle a kompletní zvířátko

Zvířátko je kompletní, až jsou splněné tři velké cíle. Postup je v okně **Úkoly**, záložka **Cíle**:

- **Poháry:** v každé ze šesti her je za 10 výher bronzový, za 25 stříbrný a za 50 zlatý pohár. S každým pohárem jsou kola těžší
  (víc písmen, dvojic, skoků, případů a dveří, dvě a tři malá sudoku za sebou). Výhra je kolo nejvýš s jednou až dvěma chybami.
- **Album:** z každého výletu je jedna nová samolepka z 50 (zvířata, příroda, svátky), nejdřív z právě probíhajícího období.
  Na další výlet se jde až po umytí.
- **Stálí hosté:** každého z 24 zákazníků zmrzlinárny je potřeba obsloužit 10krát. Od třetí návštěvy chtějí tři kopečky.

Žádné hodiny se nepočítají a nic se nezamyká, peníze ani úkoly nemají denní strop a oblečení jde koupit, kdykoli na něj dítě vydělá.
Cíle jsou tak velké, že je ani rychlé dítě bez jediné chyby nesplní dřív než asi za 11 hodin čistého hraní. Hlídá to zkouška v `npm test`.
Čísla jsou nahoře v `js/goals.js`. Splněné úkoly se vrací na zopakování po dvou hodinách (`js/pace.js`).

Když jsou cíle splněné, hra oznámí, že je zvířátko kompletní. Dítě pak pokračuje s ním, nebo si založí nové.
Kompletní zvířátko zůstane v deníku a jeho hra se uloží do alba. Volba nového zvířátka je později i v deníku.

## Proměny během roku

Podle data v iPadu se mění barva zdi a výhled z okna (sníh, jarní a podzimní déšť, padající listí, motýlci).
Kolem svátků přibude výzdoba: Silvestr a Nový rok, Valentýn, Velikonoce, čarodějnice, Den dětí,
začátek školy a Halloween. O Vánocích (1. 12. – 6. 1.) stojí v domečku stromeček a za odměny
na něm a okolo přibývají ozdoby, mezi nimi i čepička pro zvířátko.

Na Štědrý den 24. 12. v 17:30 se pod stromečkem objeví dva zářící dárky a třetí v punčoše.
Po klepnutí se rozbalí: je v nich dražší věc do pokojíčku, dražší oblečení a drobnost, vždy taková,
kterou dítě ještě nemá. Zůstanou, dokud je neotevře, a otevřít jdou i se zapnutými limity.

## Skříň

Po třech odměnách se v pokojíčku objeví skříň. Oblečení se v ní kupuje za koruny
(mašle, kšiltovka a obojek jsou zadarmo). Koupené oblečení se dá kdykoli měnit.
