# Prompt: Orkestrator, 22. december 2026 (12)

*Skrevet af orkestratoren (11), session_01VDmQu7XY78yxnrK7BxoWpz, ved ca. 205.000 tokens. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-11.md](prompt-orkestrator-22dec-11.md). Orkestratoren bygger ikke selv. (11) er led 5 af 8, så startes den af (11), er den led 6. Starter brugeren den selv, begynder kæden forfra.*

Navngiv chatten "Orkestrator · 22. december (12)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, [orkestrator-status.md](orkestrator-status.md) (det, der kører, med id) og "Byg mest muligt" øverst i [koereplan.md](koereplan.md). Læs ikke andet, før det skal bruges.

## Gør dette først
1. Bestil et almindeligt tjek (højst 50 minutter frem) og to sikkerhedstjek 5 og 35 minutter efter `resetsAt` (slå den op).
2. Send de kørende sessioner dit id, og skriv til (11), at det er gjort, så den sletter sine tjek og arkiverer sig selv.
3. Se `git log origin/main` og de åbne PR'er, og fyld de frie pladser fra køen.

## Målet
**Brugeren vil have bygget mest muligt til 23. december kl. ca. 19.25 dansk tid** (18.25 UTC). Hold tre sessioner i gang, også om natten. Ingen genveje i tests, faktatjek eller skærmbilleder. Når tiden er gået, starter du intet nyt uden brugeren og giver en samlet liste over det, der er lavet, og hvad der skal prøves først.

## Venter på brugerens ja (spurgt i (11)'s chat, ikke besvaret, da dette blev skrevet)
- **PR #808** (Færre gæt PR 3, `claude/faerre-gaet-3`) og **PR #806** (Gåde 6, `claude/gaade-6`): Tilladelsessystemet afviste mergen i begge sessioner. De merges først, når brugeren har sagt ja til netop dem. #806 havde en konflikt med main i `tests/docs/gaader-og-opdagelser.md`, som session_01VDmQu98YKT2RL7ZL89gNrF løser, når der er sagt ja. Begge sessioner venter og må ikke arkiveres før mergen.
- **Newtons to gæt:** A (de nye) er bygget. Vil brugeren have B, skiftes teksten i `js/data/forloeb/newton.js`.

## Næste i køen
- **Når Lys PR 2 er merget:** Lys PR 3 "Laboratoriet" (prompten står i [plan-lys.md](plan-lys.md)).
- **Når Newton N2 er merget:** N3 (`docs/prompt-newton-3.md`, xhigh). Ikke samtidig med "Færre gæt PR 7".
- **Når #808 er merget:** Færre gæt PR 4 (Kvante og Batteri, prompten i `docs/lige-nu/forloeb.md`).
- **Når #806 er merget:** gåden om mørk energi ([plan-gaader-3d.md](plan-gaader-3d.md)).
- **Når Ankomsten er merget, eller en plads er fri, og de andre venter:** Big Bang med plasmaet (3D 7, [review-3d.md](review-3d.md), Kosmos) eller "Småt" (punkt 6 i køen).
- Næste numre til prøvelisten: 32 og frem.

## Husk
- **Merge:** Testet arbejde merges uden at spørge. Afviser tilladelsessystemet en merge, så gå ikke uden om det, men spørg brugeren om netop den PR, og lad de andre fortsætte.
- **Store sessioner:** De når 260.000-330.000 tokens på 10-20 minutter. Del opgaverne, og lad sessionen skrive en prompt til resten på sin gren. En session, der kun mangler tests og merge, må gøre færdig.
- En session med `SESSION_STATUS_IDLE` og bucket `WORKING` venter på tests i baggrunden (op til 45 minutter). Den er ikke gået i stå.
- `list_events` og `get_session` fylder meget. Brug dem kun, når det er nødvendigt.
- En anmodning til miljøet (`update_environment`) sendes, når brugeren er til stede, ikke om natten.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
