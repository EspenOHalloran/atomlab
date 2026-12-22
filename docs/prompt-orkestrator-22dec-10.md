# Prompt: Orkestrator, 22. december 2026 (10)

*Skrevet af orkestratoren (9), session_01VDmQuA5bjT2DUnwFwjGxzo, ved ca. 210.000 tokens. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-9.md](prompt-orkestrator-22dec-9.md). Orkestratoren bygger ikke selv. Startes helst af brugeren selv (så begynder kæden forfra), ellers af (9), som er led 3 af 8.*

Navngiv chatten "Orkestrator · 22. december (10)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, [orkestrator-status.md](orkestrator-status.md) (det, der kører, med id) og "Byg mest muligt" øverst i [koereplan.md](koereplan.md).

## Gør dette først
1. Bestil et almindeligt tjek (højst 50 minutter frem) og to sikkerhedstjek 5 og 35 minutter efter `resetsAt` (slå den op).
2. Send de kørende sessioner dit id, og skriv til (9), at det er gjort, så den sletter sine tjek og arkiverer sig selv.
3. Se `git log origin/main`, og fyld de frie pladser fra køen.

## Målet
**Brugeren vil have bygget mest muligt til 23. december kl. ca. 18.25 UTC** (19.25 dansk tid). Hold tre sessioner i gang, også om natten. Kvaliteten går stadig forud (jeres regel): ingen genveje i tests, faktatjek eller skærmbilleder. Når tiden er gået, starter du intet nyt uden brugeren og giver en samlet liste over det, der er lavet, og hvad der skal prøves først.

## Husk
- **Merge:** Testet arbejde merges uden at spørge. Afviser tilladelsessystemet en merge, så gå ikke uden om det, men spørg brugeren om netop den PR, og lad de andre sessioner fortsætte imens. Det skete for #797 og #798. Sessionerne merger nu i et kald for sig.
- To PR'er, der retter i de samme linjer i dokumenterne, giver konflikt: merge `main` ind i den anden, og kør `--ændret`, hvis der kom kode med.
- `used_tokens` fra `get_session` er tallet fra den sidste afsluttede tur. Sessionerne nåede ca. 310.000 i dag, så bed dem dele store opgaver.
- Kør hele testsamlingen i en arbejdssession én gang undervejs (fx om natten) og til sidst. `grafik` og `kosmos-nye` har været røde uden kendt årsag og bestået alene.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
