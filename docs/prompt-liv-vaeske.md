# Prompt: Liv PR 2, væsken og cellekernen

***Brugt og færdig 25. december 2026** (status i [molekyler.md](lige-nu/molekyler.md)).* *Skrevet 25. december 2026. Brugerens ja samme dag: "Ja, byg cellen og væsken ind i Liv". **Startes først, når PR 1 (den nye celle) er merget.** Model: Opus. Effort: høj. Spor: Molekyler. Gren: en ny fra `main`.*

Navngiv chatten "Molekyler · Liv: væsken og cellekernen". Læs `docs/review-liv.md` (tabellen over skærmene og "Opdelingen"), `docs/kode/liv-cellen.md`, `docs/kode/liv.md`, `docs/erfaringer/blender.md`, `docs/fakta-liv/cellen.md` og tjekliste D, E, E3 og F.

**Blender: nej.** Væsken og cellekernen er shadere og bevæger sig.

1. **Væsken bag alle skærme i Liv** i stedet for stjernerne: cellekernen, kromosomet, stigen, atomerne, Fra opskrift til protein, Kopien og Pladen (Begyndelsen har sit eget vand, rør den kun, hvis det er let). Flyt baggrunden i `js/liv/celle-blender.js` (`bagBillede` og `bag`) til sin egen fil, fx `js/liv/vaeske.js`, og brug den begge steder. Naboceller hører kun til uden om cellen: Inde i kernen er væsken violet og uden celler. Den må ikke tage lyset fra DNA'et og bogstaverne: Mål kontrasten før og efter.
2. **Sluk stjernehimlen** (`visHimmel`), når væsken dækker, og tænd den igen, når Liv forlades. Så bliver skærmene lettere og ikke tungere. Rumstøvet ("støv" i `scene3d.js`) skal passe til væsken eller være væk.
3. **Cellekernen** (`lavKerne` i `js/liv/celle.js`): porer og hinde som kernen i den nye celle, så zoomet passer sammen. De 46 farvede tråde bliver, som de er. Turens tryk på en tråd og skiltet "Helt tæt på en tråd" skal virke.
4. **Skiftet fra cellen til kernen:** Farven og porerne skal ligne hinanden i det øjeblik, de toner over. Se det i billeder midt i skiftet, ind og ud.
5. **Introturens DNA-scene** bruger Livs atomer. Den skal se ud som nu (med stjerner), medmindre orkestratoren siger andet. Rør ikke `js/introtur.js` og `js/data/introtur.js`.
6. **Ydelse:** `node tests/vaerktoejer/liv-tid.mjs` for cellen, og mål kernen og stigen før og efter på samme måde. Ingen skærm må blive tungere på tablet.
7. **"Ærligt talt":** Ret sætningen om farverne og om, at cellekernen er tegnet tom, hvis tegningen ændrer det. `/faktatjek`.
8. **Tests:** 5-8 tjek i `tests/liv-celle.mjs` eller `tests/liv.mjs`: væsken er der på hvert trin, himlen er slukket og tændes igen, introturen er uændret, kernen kan trykkes på, hukommelsen vokser ikke.

Før- og efterbilleder af alle skærmene med `node tests/vaerktoejer/liv-billeder.mjs [pc|tablet|telefon]`. Hold dig til Liv. PR 3 (proteinet og ribosomet) venter på jeres ja.
