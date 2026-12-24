# Koden: Introturen

*Byggetrin 1, startet 24. december 2026. Drejebogen er [drejebog-introtur.md](../drejebog-introtur.md). En film, der selv skifter mellem delene. Adressen er `#introtur:kort` (og `#introtur`, som viser det samme, til den hele tur er bygget).*

## Filerne
- `js/introtur.js`: motoren. Hentes kun, når turen startes. `start({ kort, åbn })`, `stop()` og `testAdgang()`.
- `js/data/introtur.js`: scenerne (`KORT`, `LISTER`) og slutkortet (`SLUT`). Felterne er forklaret øverst i filen.
- `introtur.css`: stilarket, som motoren selv henter. Delenes "Henter …"-bjælke er væk (turen har sin egen linje). Delenes paneler er skjult, men har stadig deres plads, for delene måler på dem.
- `js/introflag.js`: `introKører()`. Mens den er sand, starter ingen ture (`starterSelv`), guider eller beskeder, og intet gemmes (`fremgang.js`, `guide.js`, "set" i `faenomenskaerm.js`, den sidste del i `main.js`, og panelerne i `paneler.js`: turen er ikke "første gang"). **Ny gemning i en del?** Så skal den også spørge `introKører()`. Testen sammenligner hele localStorage før og efter.

## Startkortet og hentningen på forhånd
- **Den første scene bygges bag startkortet** (`skift(0, tryk)`), så flammen tændes, lige når man trykker.
- Bagefter kører `hentPåForhånd()`: først delene, så de store billeder til Enceladus og Jorden, to ad gangen. Fænomenet siger selv hvilke (`introFiler()`, samlet af `faenomenskaerm.js`). `hentForud(url)` i `js/hentning.js` gemmer dem som blobs, og `hentBillede` og `hentBlob` bruger dem. De kommer først i grafikkortet i deres scene. `stop()` glemmer dem.
- **I turen hentes mindre:** Enceladus' klode i 2k (man ser den ikke fra isen) og ingen billeder til Månen ved Jorden (`lavMånen(r, { kort: false })`).
- **Nyt billede i en scene?** Skriv det ind i `introFiler`, ellers hentes det først i scenen. Målt 24. december 2026: Efter Start blev kun to små filer hentet, og intet to gange.

## Et skift mellem to scener
1. `frys()` tegner én gang til og kopierer billedet til et lærred oven på scenen i samme tur (ellers er kopien sort). Kopien zoomer videre med kameraets fart.
2. `åbnSkærm(id, modul, sted)` i `main.js` lukker den gamle del og starter den nye uden at røre adressen. **Afvigelse fra drejebogen:** `location.replace` bruges ikke. Så tager "genindlæs" turen igen, og enhver anden adresse stopper den (`forladIntro`).
3. Delens dør, `tilIntro(scene)`, stiller scenen op.
4. Der ventes på dørens `klar()`, på shaderne til de dele, der ses, og på tre tegnede billeder. Efter 2,5 s vises "Henter …". Er scenen ikke klar efter `VENT_MAKS` (30 s), springes den over (den sidste vises, som den er). `log()` viser de tre tider i `dele`.
5. `afslør()` toner kopien, det hvide eller det sorte væk, og scenens ur starter.

## Dørene
`tilIntro(scene)` giver `{ klar?(), opdater?(dt, t), slut?(), kunSynligt? }`. `kunSynligt: true` siger, at intet skjult kommer frem i scenen, så dets shadere ikke skal laves (Enceladus gik fra 28 til 17 s i testbrowseren). I Kosmos og Solsystemet kalder `faenomenskaerm.js` fænomenets egen `intro(scene)`.

| Scene | Dør | Hvad den gør |
|---|---|---|
| Flammen | `js/ild.js` | Rummets lys skrues ned, billedet er sort i `mørkt` sekunder, og flammen tændes efter `tændes`. Bordet er det fra Blender (`?ildbord=gammel` giver det gamle, målene er de samme). `slut()` sætter lyset tilbage |
| DNA | `js/liv.js` | Atomerne med det samme (`gåTil('atomer')`), ingen toning til bånd |
| Stjernen | `js/fusion.js` | Tre låste heliumkerner bliver til carbon på faste tidspunkter (`møde`, `carbon`). Temperaturen stilles til 45, så farven er gylden, og de andre kerner ikke selv smelter sammen. De andre kerner starter ikke foran `NÆR` (kameraets side) og glider ud af midten, set fra kameraet (`gørPlads`), så de aldrig dækker carbonkernen. Glimtet er mindre og kortere end i Stjerneovnen. `slut()` sætter ovnen tilbage |
| Supernova | `js/kosmos/supernova.js` | Stjernen synker sammen og eksploderer efter `bum` sekunder, uden snit og lag. Scenen venter, til skyens kort er tegnet ([supernova.md](supernova.md)) |
| Sort hul | `js/kosmos/sorthul.js` | Skjuler navnene og venter på linsens shader (`klar`) |
| Enceladus | `js/maaner/staamaaner.js` | Står på isen med det samme (`ståNu`) og løfter blikket (`blik`) |
| Solopgang | `js/kosmos/jordkloden.js` | Kameraet hænger på natsiden. Tidspunktet er fast (24. december 2026 kl. 23 UTC), så Europa ligger i mørket |

## Slutkortet
Står nederst på Jordens mørke side (midt i billedet lå navnet oven i den lyse kant). Turens længde og sætningen om de 9 kilo står i `SLUT`.

## I scene3d.js
- `verden.helSkærm`: billedet står midt på hele skærmen, uanset delens vindue.
- `verden.stille`: turens pause (`dt` er 0 for alt).

## Værktøjer
- `node tests/vaerktoejer/introtur-kig.mjs <scene> [pc|tablet|hoejkant|lille] [tidspunkter] [JSON til scenen]`: billeder af én scene. Flere kan køre samtidig. `MERE='&ildbord=gammel'` foran lægger noget til adressen.
- `node tests/vaerktoejer/introtur-film.mjs [størrelse]`: hele turen som billeder, ventetiderne, de hentede filer og et tjek for sorte blink. Med tre scener i `lille` tog den ca. et minut.
- `node tests/vaerktoejer/introtur-ark.mjs [pc|tablet|hoejkant|telefon] [rolig]`: hele turen i ét ark (startkortet, to billeder af hver scene og slutkortet) på 1-3 minutter. `rolig` er "reducer bevægelse". Tag det ark, før en ændret scene merges.

## Testen og testadgangen
- `tests/introtur.mjs` (11 tjek, ca. 40 s): hele turen fra Start til slutkortet, pause, næste og Stop midt i et skift, at intet gemmes, at midten er fri om carbonkernen, og at Ilds lys, Månen ved Jorden og Stå på månerne er som før bagefter.
- `atomlabTest.introtur` findes kun, mens turen er åben: `tilstand()` (`fase`: start, skifter, kører eller slut, `id`, `tid`, `stille`, `tekst`), `begynd(nr)`, `næste()`, `pause(til)`, `tilTid(t)` (spoler i scenen), `log()` (tiderne for hvert skift), `ider()`, `sekunder()` og `forhånd()` (alt er hentet).
