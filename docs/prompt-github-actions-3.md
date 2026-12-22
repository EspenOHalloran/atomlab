# Prompt: Alle tests på GitHub Actions, del 3 (gør prøven færdig)

*Skrevet 22. december 2026 af den anden session, fordi samtalen var over 250.000 tokens. Spor: Småting, gren `claude/github-actions` (findes, med arbejdet på), én PR. Model: Opus, effort: høj. Kravene og prøven står i [prompt-github-actions.md](prompt-github-actions.md) og gælder stadig.*

**Læs:** De fire nyeste punkter i [testværktøjet](erfaringer/testvaerktoejet.md) (`tail -8`), "Testene på GitHub" i `tests/README.md` og `.github/workflows/tests.yml`.

## Hvor langt det er
- Røde tests pr. kørsel: 26 (51090968700), så 13 (51108425488, 16-36 min pr. job, 7 også røde alene). `main` med #794 er merget ind bagefter.
- Rettet siden, men **ikke bekræftet på GitHub**: `js/scene3d.js` (spillet følger uret i testene), `vaerksted`, `kvante-bakken`, `pluto`, `saturn`, `asteroider-vesta`, `asteroider-ceres`, `forloeb-plads`, `maaner-huygens` og `maaner-staa` (skyggerne aflæses pr. skridt). `kvante-bakken` var rød én gang (trin 3) med tre tests ad gangen og langsomme billeder, men bestod alene. `forloeb-plads` er ikke kørt her efter rettelsen, og `maaner-staa` har én rød (se nedenfor). Loggen viser nu også, hvor i testen en ventetid løb ud.
- `js/scene3d.js` er fælles for alt. Hele samlingen er ikke kørt med ændringen, så den kørsel, der startede ved det sidste push, er den første prøve af den.

## Resten
1. **Se kørsel 51119238847 (startet 22. december 2026 kl. 17.10 UTC på `029b110`).** Er noget rødt, som før var grønt, så mistænk `TEST_SKRIDT` i `js/scene3d.js` først.
2. **Kendte røde uden kendt årsag:**
   - `opdagelser`: syv tjek af Einsteins ligninger, også rød alene, og den nåede 15 min med en anden test ved siden af. Skrifttyperne til bøgerne ligger i `fonts/`, og `fc-match` giver det samme på GitHub som her for de seks navne, loggen viser. Testen skriver nu knappernes mål, ligningens overskud og de hentede skrifttyper ud. Er det skrifttypen, så læg den ind i workflowfilen, og bekræft det med en kørsel.
   - `gaader` og `kvante-forloeb`: røde her med `LANGSOMME_BILLEDER=300` efter rettelsen (klikket på `kunStof`, linje 462, og en `waitForFunction` på 20 s). Uden bremsen er de ikke prøvet.
   - `maaner-staa`: "skiftet mod Europa" er nu også rød her (89 OK, 1 fejl, kørt på `029b110` uden bremse): forskel 2,31 (højst 2,5) og maks 18,7 (højst 16). På GitHub var det 2,51 og 14. Også tallene med vægten 0 skifter (14,9 her, 18,2 på GitHub), selv om højden er præcis den samme (2.003,6 km), så noget andet i billedet er forskelligt, fx Solens stilling, kameraet eller kortet. Det er ikke afgjort, om det er testen, programmet eller `TEST_SKRIDT`. Mål de tre ved `skiftPrøve` i flere kørsler, før noget rettes, og hæv ikke grænsen. Skyggerne pr. skridt bestod. Ventetiden, der løb ud i kørsel 51108425488, er ikke fundet.
   - `sti` ("Gåderne › Antistof", rød på `main` i en anden session): bestod her 2 gange og i kørsel 51108425488. Testen venter højst 5 s på flyvningen, så årsagen er nok slowmotion. Ikke bevist. Punktet står i Åbne punkter.
3. **Ventetider** må forlænges til højst 120 s på de vilkår, der står i testværktøjet. Ingen andre grænser må ændres, og ingen tests må slås fra eller gentages.
4. **Tre kørsler på den samme kode** (`gh api -X POST repos/EspenOHalloran/atomlab/actions/runs/<id>/rerun`). Skriv tid pr. job og antal røde for hver.
5. **Er den stabil:** Fjern grenen fra `push` i workflowfilen (linjen med "PRØVE"), kør `/faerdig`, merge, og se, at kørslen på `main` er grøn. Er den ustabil, så merge ikke, men meld tallene og en anbefaling.
6. Meld tid pr. job, antal røde og en anbefaling om smallere `--ændret`. Ret status i `docs/lige-nu/smaating.md`.

**Et push af kode afbryder en kørsel.** Skriv `[skip ci]` i commit-beskeden, når en kørsel skal gøres færdig. En Forløb-session (Værkstedet og Kosmos' forside) kører samtidig og ejer `js/vaerksted.js`, `js/kosmos.js`, `js/faenomenskaerm.js` og `js/paneler.js`.
