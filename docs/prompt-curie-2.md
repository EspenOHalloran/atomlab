# Prompt: Curies bog, C1 Forsiden

*Skrevet 24. december 2026 af sessionen "Curie: fakta og drejebog". Spor Videnskabsfolkene. **Model: Opus. Effort: høj.** Lille trin, én PR. Jeres go til hele bogen kom 23. december 2026. Byggeriet venter ikke på valgene i drejebogens afsnit 16: Uden et svar gælder anbefalingen.*

**Brugt 24. december 2026.** Forsiden er lavet, og næste er [C2](prompt-curie-3.md).

Navngiv chatten "Videnskabsfolkene · Curie C1: Forsiden". Ny gren `claude/curie-c1` fra `main`. Tjek først, at C1 ikke er lavet (`git ls-tree origin/main js/data/opdagelser/curie.js`). Kan ikke køre samtidig med en anden session i sporet.

## Læs
- [drejebog-curie.md](drejebog-curie.md) afsnit 1-4, 11, 15 og 16. Resten er til de næste trin.
- [lige-nu/videnskabsfolkene.md](lige-nu/videnskabsfolkene.md) og B1 i [kode/opdagelser-bohr.md](kode/opdagelser-bohr.md) som mønster (forsiden, "på vej", vignetten og hylden). Ø1 i [kode/opdagelser-oersted.md](kode/opdagelser-oersted.md) om skriften (`stil.skriftfiler`).

## Byg
1. **Bogen på hylden:** `curie` i `js/data/opdagelser.js` får `titel` ("Stenen, der strålede for meget"), `bygget`, `portræt`, `stil` (afsnit 3, `SKRIFT_1800` med `rygSkrift` og `skriftfiler` som `oersted`) og `tekster`. Uden `forløb` og `scene` (de kommer i C2). `spørgsmål` bliver, som det er, men kommentaren om, at det er foreløbigt, slettes.
2. **Hylden med ni bøger:** Kun Lehmann er tilbage som grå ryg. Regn bredderne om i `style.css`, som B1 beskriver.
3. **Forsiden:** ny `js/data/opdagelser/curie.js` med `FORSIDE` (med `påVej`, til turen findes) og `OPSLAG` (kun forsiden), og vignetten i `js/bog.js`: en krystal på en plade og en måler, hvis viser står helt ude. **Ingen glød og ingen anden sten:** Det er turens svar.
4. **Skriften:** Tjek, at é, è, à, ê og ç er i `fonts/atomlab-bodoni.woff2` og kursiven (de franske citater i C5 og C7). Mangler de, så lav filen igen med `lav_skrift.py`.
5. **Portrættet:** `lav_portraet.py curie` efter Commons `File:Marie Curie c1920.jpg` (Henri Manuel, død 11. september 1947, fri siden 2018). Læs licenslinjen igen, og skriv den i `billeder/biblioteket/KILDER.md`.
6. **Test:** `tests/opdagelser.mjs` (hylden, forsiden, at teksten ikke røber svaret). Skærmbilleder af hylden og forsiden på pc, tablet på højkant, 844 × 390 og 375 × 667.

## Ejer
`js/data/opdagelser.js` (rækken `curie`), `js/data/opdagelser/curie.js`, vignetten i `js/bog.js`, Opdagelsernes blok i `style.css`, `billeder/biblioteket/`, `fonts/` (kun hvis tegn mangler) og `tests/opdagelser.mjs`.

**Rør ikke:** `js/vaerksted.js`, `js/reaktor.js`, `js/lys.js`, `js/data/fakta.js`, `js/data/hvorfor.js`, `js/data/citater.js` og `js/scene3d.js`. Linkene kommer først i C8. Andre sessioner kan arbejde med Mars og Blender-modellerne.

## Pas på
- `/faktatjek` på forsidens tekst mod [faktafilen](fakta-videnskabsfolk/curie.md): Hun var 30 år i april 1898. Skriv ikke, at hun opdagede strålingen (det gjorde Becquerel), og nævn ikke polonium og radium på forsiden.
- Tallene tages fra faktafilens tabel, aldrig fra OCR-teksten.
- Wikimedia svarer 429, når flere filer hentes lige efter hinanden. Vent 45-60 sekunder, og prøv igen i baggrunden.
- Skriv prompten til C2 (turens trin 1-2, **effort xhigh**) til sidst: `docs/prompt-curie-3.md`.
