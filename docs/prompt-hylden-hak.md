# Prompt: Hakkene ved boghylden i introturen (usynlige rettelser)

*Skrevet 24. december 2026 af orkestrator (38). **Model: Opus. Effort: xhigh** (fejlen er ikke fundet endnu, og hylden må ikke ændre udseende). Spor: Småting, fordi lydsessionen har sporet Forløb. Gren: `claude/hylden-hak` fra `origin/main`.*

**Brugerens ja (24. december kl. ca. 23.34):** "Ret hylden usynligt" og "Ret hakkene", på spørgsmålet, om hylden må få de usynlige rettelser, når den ser ud præcis som nu. **Kravet:** Hylden må ikke laves meget om eller blive synligt mindre pæn.

## Læs
[Målingen](maalinger/introtur-iris-xe-2026-12-24.md), [kode/introtur.md](kode/introtur.md), `js/bog/intro-hylde.js` (mest `byg()` fra lampen og ned), `shadere` i `js/introtur.js` og kantudglatningen i `js/scene3d.js` (`forvarmSMAA`, `skiftKanter`). Søg efter shadere i `docs/erfaringer/`, og læs tjekliste E.

## Opgaven
1. **Find årsagen først.** Fire shadere (diffuse/opacity/transmissionMapTransform, MeshStandard, uSynlig/uPapir og uSynlig/uPapir/uPol) laves midt i scenen, selv om `klar()` skulle have lavet dem. Se, hvilke programmer der kommer til efter `klar()` (`renderer.info.programs` og deres `cacheKey`), og hvad der skiller dem fra dem, der blev lavet før. Skriv årsagen ned.
2. **Gør dem færdige, før scenen vises.** Ventetiden før scenen må ikke blive mærkbart længere. Mål den før og efter.
3. **Skiftet SMAA → FXAA** gav et hak på 105 ms. Lav FXAA klar på forhånd, så skiftet ikke laver nye shadere midt i turen. Koster det hukommelse eller tid på resten af AtomLab, så lad det kun gælde introturen, eller lad det være og skriv hvorfor.
4. **Mål, hvad grafikkortet bruger tiden på** i hylden (skygger, spejlinger, teksturer, anisotropi), så godt det kan lade sig gøre her, og skriv det i målingens fil. **Ret det ikke:** Brugerens ja gælder kun hakkene. Er der noget, der kan spares uden at det ses, så foreslå det til orkestratoren.

## Bevis, at den ser ud som før
Tag billeder før og efter på de samme tidspunkter (hylden, bogen på vej ud, åben bog, Saturn over siden) i pc- og tabletstørrelse, med fast `tid`, og sammenlign dem pixel for pixel. Støvet og lampens blafren skal stå ens. Kan de ikke blive ens, så stop, og spørg orkestratoren med billederne.

## Rør ikke
`js/introtur.js`, `js/data/introtur.js`, `js/lyd.js`, `js/fusion.js`, `docs/lige-nu/forloeb.md` og `tests/introtur.mjs` hører til lydsessionen, som kører samtidig. Kan fejlen kun rettes i en af dem, så skriv det til orkestratoren i stedet. Du ejer `js/bog/intro-hylde.js` og stykket om kantudglatning i `js/scene3d.js`.

## Færdig
Et lille tjek i en egen test (ingen nye shadere, mens hylden vises), `node tests/koer-alle.mjs --ændret`, `/faerdig`, PR og merge. Skriv status i `docs/lige-nu/smaating.md` og et punkt i Ikke afprøvet: Brugeren måler hylden igen på Iris Xe med "Nulstil", når hylden kommer. Skriv ærligt, at hakkene ikke kan måles rigtigt her.
