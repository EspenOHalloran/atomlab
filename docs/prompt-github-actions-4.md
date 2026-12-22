# Prompt: Alle tests på GitHub Actions, del 4

*Skrevet 22. december 2026 af den tredje session. Spor: Småting, gren `claude/github-actions`, én PR. Model: Opus, effort: høj. Kravene står i [prompt-github-actions.md](prompt-github-actions.md) og gælder stadig.*

**Læs:** `tail -14 docs/erfaringer/testvaerktoejet.md` og "Testene på GitHub" i `tests/README.md`.

## Hvor langt det er
- Røde pr. kørsel: 26 (51090968700), 13 (51108425488), 8 (51119238847, 15-24 min pr. job). Årsagerne til de 8 står i testværktøjet. Rettelserne er med i kørslen nedenfor.
- Kørsel 51126013049 på `c267426` (med rettelserne): **7 røde af 92, 13-27 min pr. job.** Kun `byg-molekyler`, `stjerneovn`, `gaader` og `kosmos-nye` er nye i forhold til kørslen før. `maaner-staa`, `asteroider-vesta`, `kvante-forloeb` og `stjerneovn-mus` bestod.

| Rød | Hvad loggen siger | Bestod alene |
|---|---|---|
| `opdagelser` | Ligningen med 50 %: 428 px i en kasse på 401 px (ét opslag, så ikke bladet). Bladet er der stadig, når testen læser. Rullebjælken: "mere" er 1 ved bunden | nej |
| `kosmos-nye` | "Ny stjerne": fase 5 ved t = 20,48. **Også rød her** i hele samlingen (t = 20,57), men bestod alene her | nej |
| `kvante-bakke` | Mærker oven i hinanden på 892×412, også i kørslen før. Ikke genskabt her | ja |
| `byg-molekyler` | Et træk på et tomt sted drejer ikke billedet | ja |
| `stjerneovn` | Ovnen passes ikke ind på den drejede tablet | ja |
| `gaader` | Skærmbilledet på linje 780 nåede 30 s | ja |
| `beskeder` | Klikket på linje 143 (`.ut-bladr button`) nåede 30 s | ja |

## Resten
1. Ret det, der stadig er rødt, ved årsagen. `beskeder`: Klikket er på linje 143 (det andet tryk på `.ut-bladr button`).
2. `kvante-forloeb` linje 108 (`fase('så')` efter klikket på vandet) er rød her med `LANGSOMME_BILLEDER=300`, men bestod dér på GitHub. `gaader` linje 462 er heller ikke undersøgt.
3. Hele samlingen her på `c267426`: 91 af 92 i første forsøg (30,2 min). `kosmos-nye` fejlede og bestod alene. Mistænk `TEST_SKRIDT` og den nye `waitForTimeout` i `tests/hjaelp.mjs` først (ikke undersøgt). Samlingen (`node tests/koer-alle.mjs`) skal være helt grøn med `js/scene3d.js`, før der merges.
4. Tre grønne kørsler på den samme kode (`gh api -X POST repos/EspenOHalloran/atomlab/actions/runs/<id>/rerun`). Skriv tid og antal røde for hver.
5. Stabil: Merge `main` ind (behold begge rettelser i `tests/vaerksted.mjs`), fjern grenen fra `push` i workflowfilen (linjen med "PRØVE"), kør `/faerdig`, merge, og se, at kørslen på `main` er grøn. Ustabil: Merge ikke, og meld tallene og en anbefaling.

Vilkårene for ventetider (højst 120 s) står i testværktøjet. Ingen andre grænser må ændres, og ingen tests må slås fra eller gentages. Et push af kode afbryder en kørsel, så brug `[skip ci]` til ren dokumentation.
