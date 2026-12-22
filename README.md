# Moje kočička 🐱

Hra pro iPad ve stylu Tamagoči. Dítě se stará o kočičku (nebo kocourka): krmí, hladí, hraje si, uspává a myje.
Přitom plní úkoly o péči, počítání a šetření. Úkoly říkají, čeho dosáhnout, ne kam klepnout.
Každý splněný úkol a každý příklad napoprvé je jeden dílek. Dva dílky jsou hvězdička a nová ozdoba do domečku.

Počítání do 100 je součástí péče (2. třída): před krmením dítě spočítá, kolik jídla potřebuje, a koupí ho v obchůdku s mincemi.
Před mytím kupuje šampon (vystačí na tři koupele). Po chybě přijde nápověda a obtížnost se přizpůsobuje.

Před hraním jsou čtyři otázky: dvě z češtiny (tvrdé, měkké a obojetné souhlásky) a dvě z prvouky
(roční období a svátky, přednostně ty, které jsou zrovna teď). Pak si jde třikrát hrát. Otázky jsou v `js/quiz.js`.

- Zvířátko nikdy neumře. Když se o něj nikdo nestará, je jen smutné a v bublince ukazuje, co potřebuje.
- Hra běží celá v iPadu, nepotřebuje server ani účet. Stav se ukládá v Safari (localStorage).
- Funguje i bez internetu, jakmile se jednou načte.

**Hra běží tady:** https://punkfloid.github.io/tamagochi/

---

## Zvířátka a úkoly

Na začátku si dítě vybere kočku nebo pejska, holku nebo kluka, barvu a jméno. Jiné zvířátko jde vybrat po **Začít úplně znovu** (v okně Úkoly, podržet 3 vteřiny).
Holka má mašli, řasy, růžový pelíšek a vyšší hlas. Kluk má kšiltovku, obojek, modrý pelíšek a hlubší hlas.
Kromě obyčejných úkolů jsou i **čekací**: dají se splnit až za čtvrt hodiny, za hodinu, za tři hodiny nebo další den.

---

## Jak hru dostat na iPad

1. Na iPadu otevři v **Safari** adresu https://punkfloid.github.io/tamagochi/
2. Nahoře vpravo klepni na **Sdílet** (čtvereček se šipkou nahoru).
3. Vyber **Přidat na plochu** a potvrď **Přidat**.
4. Na ploše je teď ikonka **Kočička**. Spouštěj hru vždy přes ni: poběží přes celou obrazovku jako opravdová aplikace.

> Pozor: hra uložená na ploše a hra otevřená v Safari mají každá své vlastní uložení.
> Dcera by proto měla hrát vždy z ikonky na ploše.

Zvuk: když hra mlčí, zkontroluj, že iPad nemá ztlumený zvuk a že v horní liště hry je reproduktor bez křížku.

---

## Aplikace na iPad (přes Xcode)

1. Na Macu otevři `ios/Kocicka.xcodeproj` v Xcode.
2. Klikni vlevo na projekt **Kocicka** → **Signing & Capabilities** → **Team**: vyber svůj vývojářský účet.
3. Připoj iPad kabelem, zapni na něm **Nastavení → Soukromí a zabezpečení → Režim pro vývojáře**.
4. Nahoře v Xcode vyber svůj iPad a klikni na ▶︎.

Po úpravě hry stačí znovu kliknout na ▶︎. S placeným účtem vydrží aplikace asi rok.

---

## Jak hru zveřejnit na GitHub Pages (jednou, na začátku)

GitHub Pages je zdarma hosting přímo z tohoto repozitáře. Nastavení je jednorázové:

1. Na GitHubu otevři repozitář **tamagochi** → **Settings** → vlevo **Pages**.
2. V části **Build and deployment** vyber **Source: Deploy from a branch**.
3. Jako **Branch** vyber `main` a složku `/ (root)`, klikni **Save**.
4. Za 1–2 minuty bude hra na adrese `https://punkfloid.github.io/tamagochi/`.

Repozitář musí být **veřejný** (Public), jinak Pages zdarma nefungují.

---

## Jak něco upravit (ve VS Code)

1. Ve VS Code: **Command Palette** (Cmd+Shift+P) → **Git: Clone** → vlož `https://github.com/PunkFloid/tamagochi`.
2. Uprav soubor, ulož, vlevo v **Source Control** napiš popis změny, klikni **Commit** a pak **Sync Changes**.
3. Za minutu–dvě je změna na webu. Na iPadu hru zavři a znovu otevři (případně dvakrát), aby se načetla nová verze.

Vyzkoušet na počítači: otevři složku ve VS Code, v Terminálu spusť `python3 -m http.server 8000`
a v prohlížeči otevři http://localhost:8000. (Prostý dvojklik na `index.html` nestačí.)

### Co je kde

| Soubor | Co v něm je |
|---|---|
| `index.html` | Kostra stránky: horní lišta, domeček, tlačítka, okno s pojmenováním |
| `style.css` | Barvy, rozložení na výšku i na šířku, animace |
| `js/main.js` | Hlavní logika: co dělají tlačítka a dotyky, hlášky, nápověda |
| `js/pet.js` | Pravidla péče: jak rychle ubývá jídlo, spánek… a kdy je kočička smutná |
| `js/kinds.js` | Kočka a pes, holka a kluk: české tvary slov, jídlo, hračka |
| `js/animals.js` | Obrázky kočky a psa |
| `js/tasks.js` | Seznam úkolů (texty jdou snadno měnit) |
| `js/scene.js` | Pixelový obrázek domečku a kočičky, barvy srsti, ozdoby za hvězdičky |
| `js/px.js` | Barvy, ikonky a pomůcky pro pixelovou grafiku |
| `fonts/` | Pixelové písmo Press Start 2P (s licencí) |
| `js/sound.js` | Zvuky (vyrábí se v prohlížeči, žádné soubory) |
| `js/storage.js` | Ukládání hry |
| `js/limit.js` | Denní limit hraní |
| `js/math.js`, `js/mathgen.js` | Počítání a obchůdek při péči, příklady (úrovně obtížnosti) |
| `js/social.js` | Příprava na 2. etapu (návštěvy), zatím nic nedělá |
| `sw.js` | Aby hra fungovala bez internetu |

Snadné úpravy:
- **Rychlost, jak kočičce ubývají potřeby:** `js/pet.js`, řádek `DECAY_PER_HOUR`.
- **Texty úkolů:** `js/tasks.js`.
- **Barvy srsti:** `js/animals.js`, `FUR`.

Když přidáš nový soubor, připiš ho do seznamu `FILES` v `sw.js` a zvyš číslo v `CACHE` (např. `kocicka-v3`).

### Začít hru znovu

V horní liště klepni na hvězdičku a dole na **Začít úplně znovu**.

---

## 2. etapa (zatím není hotová)

Návštěvy mezi zvířátky přes internet a hra na iPhonu. Hra je na to připravená:
každé zvířátko má své `id`, zařízení své `deviceId`, zvířátek může být víc a v `js/social.js` je místo pro napojení na server.

## Denní limit

Limit je **vypnutý**, dokud ho nezapneš. Po zapnutí zvířátko po 30 minutách hraní za den usne a hra se do zítřka zastaví. Počítá se jen čas, kdy je hra vidět
a někdo se jí za poslední minutu dotkl. Rozpočítaný příklad se nechá dokončit.

Limit změníš v okně **Úkoly** (nebo na obrazovce se spícím zvířátkem): podrž **Pro rodiče** 3 vteřiny a vyřeš
příklad na násobení. Tam je přepínač zapnuto/vypnuto, výběr 15, 30, 45 nebo 60 minut a jde dnes přidat 15 minut.
**Začít úplně znovu** limit nesmaže.

## Proměny během roku

Podle data v iPadu se mění barva zdi a výhled z okna (sníh, jarní a podzimní déšť, padající listí, motýlci).
Kolem svátků přibude výzdoba: Silvestr a Nový rok, Valentýn, Velikonoce, čarodějnice, Den dětí,
začátek školy a Halloween. O Vánocích (1. 12. – 6. 1.) stojí v domečku stromeček a za úkoly a příklady
na něm a okolo přibývají ozdoby, mezi nimi i čepička pro zvířátko.

## Šatník

Za 3 splněné dílky se v pokojíčku objeví skříň. Oblečení se v ní kupuje za hvězdičky
(mašle, kšiltovka a obojek jsou zadarmo). Koupené oblečení se dá kdykoli měnit.
