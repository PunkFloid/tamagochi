# Moje kočička 🐱

Hra pro iPad ve stylu Tamagoči pro druhačku. Dítě se stará o kočičku, kocourka, fenku nebo pejska.
Učení je součástí péče a každý výsledek ve hře něco změní.

- Zvířátko nikdy neumře. Když se o něj nikdo nestará, je jen smutné a v bublince ukazuje, co potřebuje.
- Hra běží celá v iPadu, nepotřebuje internet, server ani účet.

## Jak se hraje

| Tlačítko | Co se děje | Co se učí |
|---|---|---|
| **Krmit** | Koupit jídlo v obchůdku: zaplatit mincemi a spočítat, kolik zbylo v pokladničce. | počítání do 100 |
| **Umýt** | Koupit šampon (vystačí na tři koupele) a vydrhnout zvířátko houbičkou. | počítání do 100 |
| **Brigáda** | Dílna na korálky: tři objednávky a výplata do pokladničky. Jde hrát kdykoli. | počítání do 100 |
| **Hrát** | Bludiště s dveřmi, chytání písmen a pexeso s opačnými slovy. | čeština: i/y, tvrdé, měkké a obojetné souhlásky, opačná slova |
| **Výlet** | Cesta krajinou podle ročního období. Na konci zvířátko něco najde. | prvouka: roční období a svátky |
| **Spát** | Zhasnout lampu a uložit zvířátko do pelíšku. | |

- Výsledky se píšou na číselné klávesnici. Po chybě přijde nápověda a obtížnost se přizpůsobuje.
- V pokladničce je nejvýš 100 Kč, takže se počítá pořád do sta. Když peníze na nákup nestačí, spočítá se, kolik chybí, a jde se na brigádu.
- Rozdělaný nákup i brigáda se pamatují. Odchodem se nic neztratí a hvězdičky se nedají získat dvakrát.
- Splněný úkol, příklad napoprvé nebo hra bez chyby je jeden dílek. Dva dílky jsou hvězdička.
- V okně **Úkoly** jsou tři záložky: úkoly (hlavní, čekací a tři dnešní, které se každý den mění),
  **Pokojíček** (věci, tapety, koberce a další za hvězdičky) a **Deník** (dny spolu, nálezy z výletů, odznaky).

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
| `js/care.js` | Krmení, hlazení, mytí, spánek a lampa |
| `js/lessons.js`, `js/mathgen.js` | Obchůdek a brigáda, příklady a ceny |
| `js/games.js`, `js/maze.js` | Bludiště, chytání písmen a pexeso |
| `js/trip.js` | Výlet |
| `js/quiz.js` | Otázky z češtiny a prvouky, slova do pexesa |
| `js/overlay.js` | Společná obrazovka pro nákup, hry a výlet |
| `js/tasks.js`, `js/daily.js` | Texty hlavních, čekacích a dnešních úkolů |
| `js/progress.js`, `js/rewards.js` | Postup v úkolech, hvězdičky, odměny |
| `js/panels.js` | Okna: úkoly, pokojíček, deník, skříň |
| `js/room.js` | Věci do pokojíčku, tapety a jejich ceny |
| `js/clothes.js` | Oblečení a jeho ceny |
| `js/diary.js` | Odznaky a nálezy z výletů |
| `js/scene.js`, `js/animals.js`, `js/bath.js` | Kreslení pokojíčku, zvířátek a koupelny |
| `js/seasons.js`, `js/xmas.js`, `js/sun.js` | Roční období, svátky, Vánoce, den a noc |
| `js/icons.js`, `js/px.js` | Ikony, barvy a pomůcky pro pixelovou grafiku |
| `js/kinds.js` | Kočka a pes, holka a kluk: české tvary slov |
| `js/view.js`, `js/ui.js` | Ukazatele, tlačítka, hlášky, přetahování |
| `js/setup.js`, `js/parent.js`, `js/limit.js` | První spuštění, rodičovské nastavení, denní limit |
| `js/sound.js` | Zvuky (vyrábí se ve hře, žádné soubory) |
| `sw.js` | Aby webová verze fungovala bez internetu |
| `tests/` | Automatické zkoušky |

Snadné úpravy:
- **Rychlost, jak ubývají potřeby:** `js/pet.js`, řádek `DECAY_PER_HOUR`.
- **Texty úkolů:** `js/tasks.js` a `js/daily.js`. **Otázky:** `js/quiz.js`.
- **Ceny:** jídlo a šampon `js/mathgen.js`, pokojíček `js/room.js`, oblečení `js/clothes.js`.

Když přidáš nový soubor, připiš ho do seznamu `FILES` v `sw.js` a zvyš číslo v `CACHE`.

### Automatické zkoušky

Po každém nahrání na GitHub se samy spustí zkoušky (záložka **Actions**). Zkontrolují příklady, otázky, bludiště
i převod staré uložené hry a pak projdou celou hru v prohlížeči naležato i nastojato.
Na počítači: `npm test` a `npm run test:hra` (co je k tomu potřeba, je na začátku `tests/hra.js`).

### Začít hru znovu

V okně **Úkoly** podrž 3 vteřiny **Začít úplně znovu** a potvrď.

---

## 2. etapa (zatím není hotová)

Návštěvy mezi zvířátky přes internet a hra na iPhonu. Hra je na to připravená:
každé zvířátko má své `id` a zařízení své `deviceId`.

## Denní limit

Limit je **vypnutý**, dokud ho nezapneš. Po zapnutí zvířátko po 30 minutách hraní za den usne a hra se do zítřka zastaví. Počítá se jen čas, kdy je hra vidět
a někdo se jí za poslední minutu dotkl. Rozdělaná hra nebo příklad se nechá dokončit.

Limit změníš v okně **Úkoly** (nebo na obrazovce se spícím zvířátkem): podrž **Pro rodiče** 3 vteřiny a vyřeš
příklad na násobení. Tam je přepínač zapnuto/vypnuto, výběr 15, 30, 45 nebo 60 minut a jde dnes přidat 15 minut.
**Začít úplně znovu** limit nesmaže.

## Proměny během roku

Podle data v iPadu se mění barva zdi a výhled z okna (sníh, jarní a podzimní déšť, padající listí, motýlci).
Kolem svátků přibude výzdoba: Silvestr a Nový rok, Valentýn, Velikonoce, čarodějnice, Den dětí,
začátek školy a Halloween. O Vánocích (1. 12. – 6. 1.) stojí v domečku stromeček a za úkoly a příklady
na něm a okolo přibývají ozdoby, mezi nimi i čepička pro zvířátko.

## Skříň

Za 3 splněné dílky se v pokojíčku objeví skříň. Oblečení se v ní kupuje za hvězdičky
(mašle, kšiltovka a obojek jsou zadarmo). Koupené oblečení se dá kdykoli měnit.
