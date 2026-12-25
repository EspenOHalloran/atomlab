# Prompt: Liv PR 1, det sidste før merge

*Skrevet 25. december 2026, da orkestratoren (41) satte sessionen på pause (introturen gik forud). Model: Opus. Effort: medium (høj, hvis cellen skal gøres lettere). Spor: Molekyler. Gren: `claude/liv-review` (alt er pushet). **Stop før merge, til brugeren har målt på Tab A11.***

Navngiv chatten "Molekyler · Liv: cellen gøres færdig". Læs `docs/kode/liv-cellen.md` og "Senest lavet" i `docs/lige-nu/molekyler.md`. Læs ikke reviewet igen.

**Status:** Koden er færdig. `liv-celle` (18 tjek) og `liv-forloeb` (22) består. `--ændret` vælger næsten hele samlingen (`js/stjernehimmel.js` og Ordbogen er fælles) og blev stoppet undervejs: 8 tests bestod (himmel, roeg, lys-blender, lys, strom-blender, kvante-blender, huygens-blender, strom), og ingen fejlede.

## Før målingen på tabletten
1. Merge `origin/main` ind, og kør hele `--ændret` i baggrunden (ca. 30-40 min).
2. Mål bagefter, ikke samtidig: `node tests/vaerktoejer/liv-tid.mjs tablet celle=gammel ""` og det samme med `pc`. Skriv tallene i `docs/kode/liv-cellen.md` i stedet for mellemtallene.
3. **Den private side** (https://claude.ai/artifact/4aCKY5RGWuJr1ALgz2sizJ) viser stadig skitsen. Udkastet med knappen "Mål farten" ligger i `docs/review-liv/maaleside/` og er **ikke prøvet**. Skriv tabellen ind ved `@@TABEL@@`, og prøv siden lokalt med `lib/`, `billeder/liv/celle*`, `js/liv/celle.js`, `js/liv/celle-blender.js`, `js/hentning.js` og sidens egen `js/scene3d.js` (hentes med `read_file`). Læg den op med `publish_files` (patch), og fjern `js/liv/celle-ny.js`. Slet mappen `maaleside` igen.
4. Se et billede på pc og telefon efter de sidste ændringer (`node tests/vaerktoejer/liv-billeder.mjs`).
5. Skriv til orkestratoren med før- og eftertal, og at nr. 88 i `docs/ikke-afproevet.md` kan prøves. Vent.

## Når tallene fra Tab A11 er kommet
1. Skriv tallene fra Tab A11 i `docs/kode/liv-cellen.md`.
2. **Mindst 50 billeder/s:** Merge `origin/main` ind, kør `--ændret` igen, hvis merget ændrede kode, lav PR'en med `gh api`, og merge den, når testene er bestået. PR'ens linje om Blender: "ja til netværket, Golgi og mitokondrierne, nej til resten, fordi det bevæger sig".
3. **Under 50:** Spørg orkestratoren, og prøv i denne rækkefølge, med ét billede og én måling efter hver: de tynde blå rør væk på tablet (`rørnet`, 4.600 trekanter), færre ribosomer, kernens `DYBDER` fra 3 til 2, mitokondriernes åbne udgaver lavet med færre folder (ikke bare færre trekanter, for så bliver de til klumper).
4. Flyt nr. 88 i `docs/ikke-afproevet.md` til det, der kan prøves i programmet, og ret `docs/lige-nu/molekyler.md`. Næste session er `docs/prompt-liv-vaeske.md`.
