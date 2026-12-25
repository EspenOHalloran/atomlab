# Koden: Introturen

*Startet 24. december 2026. Drejebogen er [drejebog-introtur.md](../drejebog-introtur.md). En film, der selv skifter mellem delene. Adresserne er `#introtur` (hele turen, `HEL`) og `#introtur:kort` (den korte udgave, `KORT`).*

## Filerne
- `js/introtur.js`: motoren. Hentes kun, når turen startes. `start({ kort, åbn })`, `stop()` og `testAdgang()`.
- `js/data/introtur.js`: scenerne (`KORT`, `HEL`, `LISTER`) og slutkortet (`SLUT`, med `veje` til "Hvor vil du hen?"). `HEL` genbruger de korte sceners felter med sin egen længde, tekst og kameravej. `tekster` deler en sætning i stykker, der kommer efter hinanden. Felterne er forklaret øverst i filen.
- `introtur.css`: stilarket, som motoren selv henter. Delenes "Henter …"-bjælke er væk (turen har sin egen linje). Delenes paneler er skjult, men har stadig deres plads, for delene måler på dem.
- `js/introflag.js`: `introKører()`. Mens den er sand, starter ingen ture (`starterSelv`), guider eller beskeder, og intet gemmes (`fremgang.js`, `guide.js`, "set" i `faenomenskaerm.js`, den sidste del i `main.js`, og panelerne i `paneler.js`: turen er ikke "første gang"). **Ny gemning i en del?** Så skal den også spørge `introKører()`. Testen sammenligner hele localStorage før og efter.

## Startkortet og hentningen på forhånd
- **Den første scene bygges bag startkortet** (`skift(0, tryk)`), så flammen tændes, lige når man trykker.
- Bagefter kører `hentPåForhånd()`: først delene, så de store billeder til Enceladus og Jorden, to ad gangen. Fænomenet siger selv hvilke (`introFiler()`, samlet af `faenomenskaerm.js`). `hentForud(url)` i `js/hentning.js` gemmer dem som blobs, og `hentBillede` og `hentBlob` bruger dem. De kommer først i grafikkortet i deres scene. `stop()` glemmer dem.
- **I turen hentes mindre:** Enceladus' klode i 2k (man ser den ikke fra isen) og ingen billeder til Månen ved Jorden (`lavMånen(r, { kort: false })`).
- **Nyt billede i en scene?** Skriv det ind i `introFiler`, ellers hentes det først i scenen. Målt 24. december 2026: Efter Start blev kun to små filer hentet, og intet to gange.

- **Grafikken (kun pc):** Turen låner et trin med `lånGrafik(trin)` i `js/grafiktrin.js`. Intet gemmes, og automatikken holder pause, så grafikken ikke skifter midt i filmen. Knapperne "Normal" og "Høj" skifter det lånte trin, og `stop()` giver brugerens valg tilbage (`lånGrafik(null)`). En del, der bygges bagefter, læser trinnet som ellers (`efterTrin`).
- **4K:** `højSkarphed` har på pc loftet 3 i Høj (før 2). Et 4K-fjernsyn, hvor Windows forstørrer til 300 %, melder 1280 × 720 med `devicePixelRatio` 3 og blev før tegnet i 2560 × 1440. Målt 24. december 2026: Normal giver stadig 2560 × 1440, Høj 3840 × 2160. Et billede af Saturn eller den nye stjerne i 4K kan ikke tages i testbrowseren: Uden grafikkort er scenen ikke klar inden `VENT_MAKS`.

## Et skift mellem to scener
1. `frys()` tegner én gang til og kopierer billedet til et lærred oven på scenen i samme tur (ellers er kopien sort). Kopien zoomer videre med kameraets fart.
2. `åbnSkærm(id, modul, sted)` i `main.js` lukker den gamle del og starter den nye uden at røre adressen. **Afvigelse fra drejebogen:** `location.replace` bruges ikke. Så tager "genindlæs" turen igen, og enhver anden adresse stopper den (`forladIntro`).
3. Delens dør, `tilIntro(scene)`, stiller scenen op.
4. Der ventes på dørens `klar()`, på shaderne til de dele, der ses, og på tre tegnede billeder. Efter 2,5 s vises "Henter …". Er scenen ikke klar efter `VENT_MAKS` (30 s), springes den over (den sidste vises, som den er). `log()` viser de tre tider i `dele`.
5. `afslør()` toner kopien, det hvide eller det sorte væk, og scenens ur starter.

## Dørene
`tilIntro(scene)` giver `{ klar?(), opdater?(dt, t), slut?(), kunSynligt? }`. `kunSynligt: true` siger, at intet skjult kommer frem i scenen, så dets shadere ikke skal laves (Enceladus gik fra 28 til 17 s i testbrowseren). `egneShadere: true`: Døren har selv lavet dem i `klar()`. I Kosmos og Solsystemet kalder `faenomenskaerm.js` fænomenets egen `intro(scene)`.

| Scene | Dør | Hvad den gør |
|---|---|---|
| Flammen | `js/ild.js` | Rummets lys skrues ned, billedet er sort i `mørkt` sekunder, og flammen tændes efter `tændes`. Bordet er det fra Blender (`?ildbord=gammel` giver det gamle, målene er de samme). `slut()` sætter lyset tilbage |
| DNA | `js/liv.js` | Atomerne med det samme (`gåTil('atomer')`), ingen toning til bånd |
| Stjernen | `js/fusion.js` | Tre låste heliumkerner bliver til carbon på faste tidspunkter (`møde`, `carbon`). Temperaturen stilles til 45, så farven er gylden, og de andre kerner ikke selv smelter sammen. De andre kerner starter ikke foran `NÆR` (kameraets side) og glider ud af midten, set fra kameraet (`gørPlads`), så de aldrig dækker carbonkernen. Glimtet er mindre og kortere end i Stjerneovnen. `slut()` sætter ovnen tilbage |
| Supernova | `js/kosmos/supernova.js` | Stjernen synker sammen og eksploderer efter `bum` sekunder, uden snit og lag. Scenen venter, til skyens kort er tegnet ([supernova.md](supernova.md)) |
| Sort hul | `js/kosmos/sorthul.js` | Skjuler navnene og venter på linsens shader (`klar`) |
| Ny stjerne | `js/kosmos/stjernefoedsel.js` | Skyen er faldet sammen i `fra` sekunder og står stille (`holdt`), til scenen begynder. Stjernen og planeterne laves skjult med det samme, så der ikke laves shadere midt i scenen. Stjernen tænder 15 s efter skyens start, altså efter 15 − `fra` sekunder. Uden tekster og kameraets egne ture (`iFilm`), med mindre prikker og svage stråler |
| Saturn | `js/kosmos/saturn.js` | Kameraet er bag Saturn, og vinklen fra Saturn til Solen vokser (`fri`, grader), så Solen kommer frem bag kanten og ud ved ringene. Ingen baner og navne, og månernes kort hentes ikke |
| Enceladus | `js/maaner/staamaaner.js` | Står på isen med det samme (`ståNu`) og løfter blikket (`blik`) |
| Bøgerne | `js/opdagelser.js` | Hylden i 3D fra `js/bog/intro-hylde.js` (nedenfor), som kun hentes til turen |
| Solopgang | `js/kosmos/jordkloden.js` | Kameraet hænger på natsiden. Tidspunktet er fast (24. december 2026 kl. 23 UTC), så Europa ligger i mørket. `dag: true` (hele turen): Bag slutkortet glider kameraet over Nordpolen til dagsiden på 11 sekunder |

## Bøgerne (`js/bog/intro-hylde.js`)
Kameraet glider bagud i tiden fra Bohr (1913) til Huygens (`x = 0`). Hans bog glider ud, åbner sig og blader til den ægte side 47 fra 1659, og hans egen tegning af Saturn rejser sig fra papiret og får farver. Tiderne (`UD`, `ÅBN`, `BLADE`, `BLÆK`, `REJS`, `FARVE`) passer til kameraets nøgler i `BOEGERNE` (`js/data/introtur.js`). Ændres de ene, skal de andre også. Teksten er væk efter 7,2 sekunder, så den ikke står oven på siden.
- **Skift til en model fra Blender:** `lavReol(ting, bøger)` er alt det, der står stille (planker, gamle bøger, årstal), og `lavBind(ting, b, billeder)` er én bog med `åbn(φ)`. Resten bruger kun målene `BRED`, `HØJ`, `TYK` og `AFSTAND`. Planken er `y = 0`, og omslagene vender mod `+z`.
- **Omslagene** tegnes på et lærred ud fra `byggede()` (portrættet i en oval, titlen, navnet og `stil`), så en ny bog kommer med af sig selv. Det andet billede har tre tal: højden (rød), ruheden (grøn) og metal (blå). Guldet er kun halvt metal, ellers er titlerne sorte, når der ikke er noget at spejle.
- **Få shadere:** Alle faste ting bruger `materiale()`, så de deler samme slags. De laves i `klar()`, mens hylden er skjult, og alle billeder lægges i grafikkortet (`ejer.billeder()`), så intet nyt laves midt i scenen (`tests/introtur-hylde.mjs`). `compile` får gruppen uden lamper (`udenLamper`), ellers tælles de to gange, og shaderne passer ikke ([målingen](../maalinger/introtur-iris-xe-2026-12-24.md)). Før ventede turen på ét materiale pr. billede (24 s i testbrowseren, nu 5-7 s).
- **Reolen tegnes sidst** (`g.renderOrder = 1` i `lavReol`), så det, der er skjult bag bøgerne, springes over. Billedet er helt ens, men ca. en tredjedel billigere.
- **Saturn (`lavSaturn`)** er en rigtig kugle og ring med stregerne fra et kobberstik. `uFlad` 1 er tegningen på papiret, og `uFarve` 1 er Saturn i farver. Målene i `TEGNING` er målt på billedet af siden. `udenTegning` lægger papirets farve over den trykte tegning, når den rejser sig.
- **Snydt med:** Til venstre for side 47 ligger side 16 (Saturn uden arme i januar 1656). I den rigtige bog er det side 46, som vi ikke har. Farverne og Cassinis deling i ringen kunne Huygens ikke se. Bindene er vores egne.
- **Bagefter** er hylden væk, og rummets lys og skygger er som før (`slut()`, tjekkes i testen).

## Slutkortet
Står nederst på Jordens mørke side (midt i billedet lå navnet oven i den lyse kant). Sætningen om de 9 kilo står i `SLUT`, og længden på startkortet regnes ud af scenerne. Hele turen slutter med "Hvor vil du hen?": knapperne har `data-gaa` (js/gaa.js) eller `data-hash`.

## I scene3d.js
- `verden.helSkærm`: billedet står midt på hele skærmen, uanset delens vindue.
- `verden.stille`: turens pause (`dt` er 0 for alt).

## Værktøjer
- `node tests/vaerktoejer/introtur-kig.mjs <scene> [pc|tablet|hoejkant|lille] [tidspunkter] [JSON til scenen]`: billeder af én scene. Flere kan køre samtidig. `ROLIG=1` foran er "reducer bevægelse". `MERE='&ildbord=gammel'` foran lægger noget til adressen.
- `node tests/vaerktoejer/introtur-film.mjs [størrelse]`: hele turen som billeder, ventetiderne, de hentede filer og et tjek for sorte blink. Med tre scener i `lille` tog den ca. et minut. Vælg listen med `LISTE=kort` foran `introtur-kig` og `introtur-ark` (ellers hele turen).
- `node tests/vaerktoejer/introtur-ark.mjs [pc|tablet|hoejkant|telefon] [rolig]`: hele turen i ét ark (startkortet, to billeder af hver scene og slutkortet) på 1-3 minutter. `rolig` er "reducer bevægelse". Tag det ark, før en ændret scene merges.

## Testen og testadgangen
- `tests/introtur.mjs` (16 tjek, ca. 70 s): hele turen med Høj fra startkortet til en af de ni knapper, at den nye stjerne tænder i scenen, at hylden har alle bøgerne og rydder op efter sig, og for den korte udgave hele turen fra Start til slutkortet, pause, næste og Stop midt i et skift, at intet gemmes, at midten er fri om carbonkernen, og at Ilds lys, Månen ved Jorden og Stå på månerne er som før bagefter.
- `atomlabTest.introtur` findes kun, mens turen er åben: `tilstand()` (`fase`: start, skifter, kører eller slut, `id`, `tid`, `stille`, `tekst`), `begynd(nr)`, `næste()`, `pause(til)`, `tilTid(t)` (spoler i scenen), `log()` (tiderne for hvert skift), `ider()`, `sekunder()` og `forhånd()` (alt er hentet).
