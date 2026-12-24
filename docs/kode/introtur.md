# Koden: Introturen

*Byggetrin 1, startet 24. december 2026. Drejebogen er [drejebog-introtur.md](../drejebog-introtur.md). En film, der selv skifter mellem delene. Adressen er `#introtur:kort` (og `#introtur`, som viser det samme, til den hele tur er bygget).*

## Filerne
- `js/introtur.js`: motoren. Hentes kun, når turen startes. `start({ kort, åbn })`, `stop()` og `testAdgang()`.
- `js/data/introtur.js`: scenerne (`KORT`, `LISTER`) og slutkortet (`SLUT`). Felterne er forklaret øverst i filen.
- `introtur.css`: stilarket, som motoren selv henter. Delenes paneler er skjult, men har stadig deres plads, for delene måler på dem.
- `js/introflag.js`: `introKører()`. Mens den er sand, starter ingen ture (`starterSelv`), guider eller beskeder, og intet gemmes (`fremgang.js`, `guide.js`, "set" i `faenomenskaerm.js`, den sidste del i `main.js`).

## Et skift mellem to scener
1. `frys()` tegner én gang til og kopierer billedet til et lærred oven på scenen i samme tur (ellers er kopien sort). Kopien zoomer videre med kameraets fart.
2. `åbnSkærm(id, modul, sted)` i `main.js` lukker den gamle del og starter den nye uden at røre adressen. **Afvigelse fra drejebogen:** `location.replace` bruges ikke. Så tager "genindlæs" turen igen, og enhver anden adresse stopper den (`forladIntro`).
3. Delens dør, `tilIntro(scene)`, stiller scenen op.
4. Der ventes på dørens `klar()`, på shaderne til hele scenen og på tre tegnede billeder, højst `VENT_MAKS` (9 s).
5. `afslør()` toner kopien, det hvide eller det sorte væk, og scenens ur starter.

## Dørene
`tilIntro(scene)` giver `{ klar?(), opdater?(dt, t), slut?() }`. I Kosmos og Solsystemet kalder `faenomenskaerm.js` fænomenets egen `intro(scene)`.

| Scene | Dør | Hvad den gør |
|---|---|---|
| DNA | `js/liv.js` | Atomerne med det samme (`gåTil('atomer')`), ingen toning til bånd |
| Stjernen | `js/fusion.js` | Tre låste heliumkerner bliver til carbon på faste tidspunkter (`møde`, `carbon`). Temperaturen stilles til 45, så farven er gylden, og de andre kerner ikke selv smelter sammen. `slut()` sætter ovnen tilbage |
| Supernova | `js/kosmos/supernova.js` | Stjernen synker sammen og eksploderer efter `bum` sekunder, uden snit og lag |
| Sort hul | `js/kosmos/sorthul.js` | Skjuler navnene |
| Enceladus | `js/maaner/staamaaner.js` | Står på isen med det samme (`ståNu`) og løfter blikket (`blik`) |
| Solopgang | `js/kosmos/jordkloden.js` | Kameraet hænger på natsiden. Tidspunktet er fast (24. december 2026 kl. 23 UTC), så Europa ligger i mørket |

## I scene3d.js
- `verden.helSkærm`: billedet står midt på hele skærmen, uanset delens vindue.
- `verden.stille`: turens pause (`dt` er 0 for alt).

## Værktøjer
- `node tests/vaerktoejer/introtur-kig.mjs <scene> [pc|tablet|hoejkant|lille] [tidspunkter] [JSON til scenen]`: billeder af én scene. Flere kan køre samtidig.
- `node tests/vaerktoejer/introtur-film.mjs [størrelse]`: hele turen som billeder, ventetiderne, de hentede filer og et tjek for sorte blink. Med tre scener i `lille` tog den ca. et minut.
