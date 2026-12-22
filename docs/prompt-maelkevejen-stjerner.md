# Prompt: Himlens rigtige stjerner (3D-reviewet 1b, del 2)

*Skrevet 22. december 2026 af sessionen, der lavede Mælkevejen. Model: Opus, effort høj. Spor: Småting. Gren: `claude/maelkevejen-kort` (byg videre på den, én PR for hele 1b). Navn på chatten: "Småting · 3D-review 1b del 2: De rigtige stjerner".*

```
Spor: Småting. Opgave: 3D-reviewets nr. 1b, del 2: de klare stjerner på deres rigtige pladser, så man kan finde Orion.

Mælkevejen er lavet på grenen claude/maelkevejen-kort. Merge ikke PR'en, før stjernerne er afklaret (orkestratoren, 22. december 2026).
Læs: docs/lige-nu/smaating.md, billeder/himmel/KILDER.md, js/stjernehimmel.js, js/data/himmelkugle.js, tests/himmel.mjs og tjekliste E og F.

1. Vilkårene: Vent på, at orkestratoren har fået www.cosmos.esa.int åbnet. Læs vilkårene for Hipparcos og Tycho-2, og skriv dem i KILDER.md. Er de ikke klare, så stop og skriv til orkestratoren. Gæt ikke.
2. Stjernerne: NASA's hiptyc_2020_8k.exr (51 MB, samme sted og samme projektion som Mælkevejen, se lav_maelkevejen.py) har kun de klare stjerner. Lav en lille liste (retning, lysstyrke, farve) med et værktøj i billeder/himmel/, ca. lige så mange som nu (1.260 på touch, 2.520 på pc). Tegn dem i lavStjerner i stedet for de tilfældige, med himmelRetning og uden plads (kun retning, som kuglen med Mælkevejen). Forstærk forskellen på klare og svage, så stjernebillederne kan kendes, og sig det ærligt.
3. Tjek mod mindst tre stjernebilleder i tests/himmel.mjs (Orion, Karlsvognen, Sydkorset): pladserne på listen inden for ca. 0,1°.
4. Linsen ved det sorte hul (js/kosmos/linse.js) laver selv sine stjerner. De må gerne blive tilfældige, men skriv det i "Ærligt talt".
5. Ret teksten i menuens hjælp ("stjernerne foran den står tilfældigt") og KILDER.md, brug /faktatjek, og skriv i docs/foer-vi-deler.md, hvis noget om vilkårene er åbent.
6. Mål igen med ?maal, tag skærmbilleder på pc, tablet og telefon, kør --ændret (det bliver hele samlingen), /faerdig, PR og merge. Send orkestratoren stien til et før og efter-billede.
```
