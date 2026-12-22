# Prompt: Mål testenes tid, og kør de længste først

*Skrevet af orkestratoren 22. december 2026. Jeres go samme dag: "Ja, mål testene". Gælder kun trin 1. Spor Småting, Opus høj, én PR.*

> Spor Småting: Gør hele testsamlingen hurtigere uden at fjerne eller svække et eneste tjek. Læs denne fil, `tests/README.md`, `tests/koer-alle.mjs` og tjekliste F.

## Udgangspunktet (22. december 2026)
Hele samlingen tager ca. 37 min (89-90 tests, to ad gangen, 4 kerner). `tests/README.md` siger ca. 10. Tiden pr. test vises, men gemmes ikke.

## Opgaven
1. **Mål og gem** tiden pr. test i en fil i repoet, som `koer-alle.mjs` kan læse. Den må ikke give merge-konflikter eller ændre sig ved hver kørsel (fx kun med et særligt flag).
2. **Kør de længste først.** En ny test uden målt tid køres tidligt.
3. **Del de længste tests**, hvis én test holder hele kørslen oppe. Alle tjek skal med over: tæl dem før og efter.
4. **Mål tre ad gangen mod to**, hele samlingen, mindst to gange hver. Skift kun til tre, hvis det er klart hurtigere og ikke giver flere røde tests (`frigiv` og `overblik` er kendt røde under belastning).
5. Ret tallene i `tests/README.md`, og skriv før og efter i svaret og i erfaringerne om tests.

## Ikke med (intet go endnu)
Smallere valg i `--ændret` for de fælles filer (kræver en ny regel i CLAUDE.md) og GitHub Actions. Skriv gerne, hvad målingerne siger om dem. Ingen færre tjek, og ingen test springes over.

## Til sidst
Merge `main` ind, følg `/faerdig`, lav PR'en, og arkivér denne prompt.
