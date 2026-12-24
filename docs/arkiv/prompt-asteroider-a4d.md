# Prompt: Asteroidebæltet A4, del 4 (dokumenter, hele samlingen og PR)

*Skrevet 24. december 2026 af A4c (som lavede faktatjek, turbilledet, links, testen og sporets egne dokumenter). Spor Solsystemet, Opus, xhigh. Navn: "Solsystemet · Asteroidebæltet A4d: PR". Grenen: `claude/asteroider-a4` (fortsæt på den, `git fetch` og merge `origin/main` ind først). Én PR for hele A4. Brugeren gav go til hele A4 23. december 2026, så der skal ikke spørges, før der arbejdes. Hold samtalen under 250.000 tokens: Der er kun lidt tilbage.*

> Læs: CLAUDE.md-læsekortet, docs/lige-nu/solsystemet.md, denne fil, docs/kode/asteroider-tur.md og tjekliste A. Læs ikke faktagrundlaget eller drejebogen igen: Faktatjekket er lavet. Brug `cut -c1-200` på `docs/kode/*.md`.

## Lavet i A4c
- **Merge:** Forsiden B (#956) er med.
- **Faktatjek** af alle turens tekster, mod faktagrundlaget og med websøgning. Rettet, også på siderne fra A1 og A3: 3:1-hullet er "et af de tydeligste" (ikke "det største", talt i JPL's data), noget af saltet kom "nok" fra ca. 40 km nede (det meste i den store plet kom fra et lag lige under krateret), "meget af stenen smeltede" på Vesta, "Mange forskere tror ... Andre tror" om bæltets gamle masse, "godt en tredjedel" om kuglen, og Psyche ("I 2029 når rumsonden Psyche frem ... hvor der nok er meget metal"). Striberne står i "Ærligt talt" inde i bæltet.
- **Links:** Ordbogens Asteroidebælte og Meteorit, og hjælpen i `index.html` med knappen til turen. Overblikket, Mars og Jupiter pegede allerede ind.
- **Turbilledet** `billeder/ture/asteroidebaeltet.jpg` (bæltet med Solen i midten) og linjen i `lav_ture.py`. `ANTAL_TURE` er 33.
- **`tests/asteroider-tur.mjs`** (15 tjek, ca. 35 s, alle OK), linjerne i `tests/koer-alle.mjs`, `tests/README.md` og `tests/docs/`.
- **Set:** 892×412 trin 1-5 (ikke lupen og slutningen), alt i orden. **Prøvet:** turen med `ROLIG` trin 1-4 og slaget (lupen med `ROLIG` er ikke set), pause under slaget, og slaget og lupen i laboratoriet (i testen).
- **Dokumenter:** `docs/kode/asteroider-tur.md`, `docs/erfaringer/asteroider.md`, fælderne og faktagrundlaget. "Stå på Ceres" og Psyche stod allerede i `docs/ideer.md`.

## Det, der mangler
1. **`karrusel` havde én fejl:** "tablet: ingen konsolfejl" (`Cannot read properties of undefined (reading 'complete')`), mens tre andre browsere kørte. Den kommer fra `klar(b)` i `js/turekort.js` (Forsiden B, ikke turens kode): Et billede i båndet i "Overrask mig" mangler i `billeder`. Det er ikke undersøgt videre. Kør testen alene. Fejler den stadig, så find årsagen, ellers skriv den under Åbne punkter.
2. **Billeder:** 1280×800 og 1920×1080 af trin 4-5 og slutningen, og lupen på 892×412 (`TOUCH=1 node tests/vaerktoejer/asteroider-tur.mjs 1280x800 <mappe> vesta,ceres,slut`, i baggrunden, ca. 5 min).
3. **Fælles dokumenter** (efter merge af `main`): oversigten i `docs/kode.md` (linje til `kode/asteroider-tur.md`), sporets fil (den er over 5 KB: flyt "Senest lavet" om Årstiderne til historikken, og fjern "I gang" og A4-teksterne), køreplanen, `docs/ikke-afproevet.md` **nr. 76** nederst i samme form som nr. 75 (turen med jeres søn, og at Vesta og Ceres, nr. 5, ikke er set af jer endnu, med målepakken til Tab A11 og `?maal`: bæltet, dykket med striberne, takten, slaget og Occator), en linje i `docs/plan-fable.md`, og kryds ved A4 i drejebogen med valgene ("valgt af orkestratoren 2026-12-24, kan ændres af jer": to gæt, egen lupe, takten kører selv, wow-runden, ingen Blender).
4. **Hele testsamlingen** én gang i baggrunden (timeout 3600000, aldrig `--help`), `/faerdig`, PR og merge med `gh api` i to kald, tjek `.merged`, og send orkestratoren besked. `strom` og `maaner-underisen` kan fejle ét tjek under belastning: Kør dem alene, og skriv det ærligt.
