# Prompt: Alle tests på GitHub Actions, del 2 (gør prøven færdig)

*Skrevet 22. december 2026 af den første session, fordi samtalen var over 250.000 tokens. Spor: Småting, gren `claude/github-actions` (findes, med arbejdet på), én PR. Model: Opus, effort: høj. Kravene og prøven står i [prompt-github-actions.md](prompt-github-actions.md) og gælder stadig.*

**Læs:** De to nyeste punkter i [testværktøjet](erfaringer/testvaerktoejet.md), "Testene på GitHub" i `tests/README.md` og `.github/workflows/tests.yml`.

## Hvor langt det er
- Workflowfilen kan pushes og kører: seks job, to tests ad gangen, `--streng`. Seks job er valgt af orkestratoren.
- Første kørsel (id 51090968700): 26 af 92 røde. Anden (id 51100461949, skrifttypen stadig forkert, afbrudt af næste push): fire af seks job blev færdige på 21-27 min med 11 røde tests, 7 af dem også alene.
- Rettet siden: skrifttypen Inter, `grafik`, `opdagelser` (rullebjælken), `batteri-forloeb`, `ild-forloeb2`, `maaner-underisen` og `kosmos-nye`. Intet er slået fra, og ingen grænse er hævet.
- Set røde på GitHub, men ikke undersøgt: `kvante-bakken`, `pluto`, `vaerksted` (lampens glimt), `maaner-staa` ("intet synligt spring" 2,51 mod 2,5, og en tidsgrænse. Består her alene, 90 tjek), og fra første kørsel `gaader`, `beskeder`, `karrusel`, `stjerneovn`, `kvante-forloeb`, `asteroider-vesta` m.fl. Mange af dem er nok skrifttypen.

## Resten
1. Se den kørsel, der startede ved det sidste push på grenen. Kør de røde her alene og med `LANGSOMME_BILLEDER=300`, og ret dem ved årsagen.
2. Kør tre gange på den samme kode (`gh api -X POST repos/EspenOHalloran/atomlab/actions/runs/<id>/rerun`, eller et nyt push), efter at `main` er merget ind. Skriv tid pr. job og antal røde for hver.
3. Er den stabil: fjern grenen fra `push` i workflowfilen (linjen med "PRØVE"), kør `/faerdig`, merge, og se, at kørslen på `main` er grøn. Er den stadig ustabil, så merge ikke, men meld tallene og en anbefaling (orkestratorens svar 22. december 2026).
4. Meld tid pr. job, antal røde i de tre kørsler og en anbefaling om smallere `--ændret`. Ret status i `docs/lige-nu/smaating.md`.

Rør ikke `js/paneler.js`, `js/faenomenskaerm.js`, `js/turekort.js`, panelernes blok i `style.css`, `js/kosmos/solen.js` og `js/kosmos/korona.js`.
