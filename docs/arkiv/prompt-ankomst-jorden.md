# Prompt: Ankomst til Jorden fra natsiden (3D-reviewets forslag 4)

**Lavet 22. december 2026** (del A og B i én PR). Koden er beskrevet i [ankomst.md](../kode/ankomst.md).

*Spor Småting, 22. december 2026. Opus, effort høj. Chatten hedder "Småting · 3D 4: Ankomst til Jorden". Fortsæt på grenen `claude/himmel-og-ankomst`, hvor del A (1a, himlen) ligger færdig, men ikke merget. Merge `main` ind først.*

**Læs:** forslag 4 og afsnit 4 i [review-3d.md](../review-3d.md), C1 i [stilguiden](../stilguide.md), "Ydelse" i [retning.md](../retning.md) og tjekliste [E](../tjeklister/e-animation-grafik-kamera.md) (kun punkterne om kamera, `ROLIG` og pause).

**Opgaven (brugerens go 22. december 2026):** Første gang man åbner Jorden, kommer kameraet ind over natsiden, randen lyser op, og så svinger det om på dagsiden og ender præcis, hvor det gør i dag. 4-5 sekunder. Et tryk eller en tast springer over. Med `ROLIG` sker det ikke, og næste gang åbner den som nu. Ture, links direkte til et sted på Jorden og pause virker som før. Mars, Jupiter og Saturn skal kunne få det bagefter med få linjer, men slå det kun til på Jorden. "Første gang" (altid eller pr. besøg) vælger sessionen selv og skriver det. Ny gemt data kræver en linje i [gemte-data.md](../kode/gemte-data.md).

**Det, del A fandt ud af (læst i koden, ikke prøvet):**
- Jordens skærm er `js/kosmos/jordkloden.js`. `js/kosmos/jorden.js` er kun kloden (`lavJorden`, `lavMånen`).
- Slutstedet: `kamera` i `jordkloden.js` giver `retning: startRetning` (regnet i `lav` ud fra Danmark og Solen) og `radius`. `vælg` i `js/faenomenskaerm.js` kalder `stilKamera(f.kamera)` efter `lav`, og den sætter kameraet `radius * 7` væk og lader `passerTil` zoome ind (`verden.målAfstand`).
- `solRetning` i `jordkloden.js` er retningen mod Solen. Kameraets rejse (`rejse.flyv`, `rejse.flyver`) bruges, når man går til Månen.
- `kørKameraTur` i `js/faenomenskaerm.js` kører også under pause (kameraet må flyve, mens tiden står).
- En mulighed er et lille modul for sig (fx `js/solsystem/ankomst.js`), som kloden selv kalder i sit billede. Så skal `js/faenomenskaerm.js` måske slet ikke røres.

**Filer:** `js/faenomenskaerm.js`, `js/solsystem.js`, `js/forloeb.js` og `js/opdagelser.js` ejes af spor Forløb, til orkestratoren skriver, at Forløb er merget. Rør dem ikke før.

**Før merge:** Svar på wow-spørgsmålet i C1 for både himlen og ankomsten, med billeder (ankomsten som en række billeder gennem de 4-5 sekunder), og forbedr mindst én gang. Et kort punkt i [ikke-afproevet.md](../ikke-afproevet.md) om begge dele: menuen og Det periodiske system må ikke være langsommere (`?maal`, 30 s med fingre på skærmen), himlen må ikke være kedelig, og ankomsten ses på tablet og pc. Nye tjek i `tests/jorden.mjs` (slutstedet er det samme som før, et tryk springer over, `ROLIG`, anden gang, link til Månen). Hele testsamlingen én gang til sidst i baggrunden, fordi `js/scene3d.js` er ændret. Én PR for begge dele, og `/faerdig`.

**Del A, resultatet (til PR'en):** Set i testbrowseren på pc (1280×800) før og efter: menuen, Det periodiske system, Stjerneovnen og Sort hul. Saturn og Gåderne kun efter. Ikke set på tablet eller telefon, og hastigheden er ikke målt. Målt i samme punkt i Det periodiske system: før (0, 2, 106), nu (14, 11, 25). *Wow-spørgsmålet, ærligt:* Himlen alene får nok ikke en 13-årig til at sige wow, men den ligner ikke længere en fejl i skærmen. Øjeblikket er de få klare stjerner med farve og glorie. Forbedret to gange: først blev himlen for tom og stjernerne for svage, så blev de klare større og lysere, og til sidst dæmpet lidt, så de ikke ligner noget i Stjerneovnen. Det store kommer med Mælkevejen (1b). `tonekurve`, `roeg`, `system`, `kosmos` og `grafik` er grønne. Hele samlingen er ikke kørt.
