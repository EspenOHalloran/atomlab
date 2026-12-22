# Prompt: Alle tests på GitHub Actions, del 4

*Skrevet 22. december 2026 af den tredje session. Spor: Småting, gren `claude/github-actions`, én PR. Model: Opus, effort: høj. Kravene står i [prompt-github-actions.md](prompt-github-actions.md) og gælder stadig.*

**Læs:** `tail -14 docs/erfaringer/testvaerktoejet.md` og "Testene på GitHub" i `tests/README.md`.

## Hvor langt det er
- Røde pr. kørsel: 26 (51090968700), 13 (51108425488), 8 (51119238847, 15-24 min pr. job). Årsagerne til de 8 står i testværktøjet. Syv er rettet, og `beskeder` er ikke fundet.
- Den næste kørsel startede ved pushet af rettelserne. Se resultatet først: `gh api "repos/EspenOHalloran/atomlab/actions/runs?branch=claude/github-actions&per_page=3"`.

## Resten
1. Ret det, der stadig er rødt, ved årsagen. `beskeder`: Loggen viser nu linjen for klikket.
2. `kvante-forloeb` linje 108 (`fase('så')` efter klikket på vandet) er rød her med `LANGSOMME_BILLEDER=300`, men bestod dér på GitHub. `gaader` linje 462 er heller ikke undersøgt.
3. Hele samlingen her (`node tests/koer-alle.mjs`) skal være grøn med `js/scene3d.js`, før der merges.
4. Tre grønne kørsler på den samme kode (`gh api -X POST repos/EspenOHalloran/atomlab/actions/runs/<id>/rerun`). Skriv tid og antal røde for hver.
5. Stabil: Merge `main` ind (behold begge rettelser i `tests/vaerksted.mjs`), fjern grenen fra `push` i workflowfilen (linjen med "PRØVE"), kør `/faerdig`, merge, og se, at kørslen på `main` er grøn. Ustabil: Merge ikke, og meld tallene og en anbefaling.

Vilkårene for ventetider (højst 120 s) står i testværktøjet. Ingen andre grænser må ændres, og ingen tests må slås fra eller gentages. Et push af kode afbryder en kørsel, så brug `[skip ci]` til ren dokumentation.
