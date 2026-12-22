# Prompt: Orkestrator, 22. december 2026 (11)

*Skrevet af orkestratoren (10), session_01VDmQu9NAcKUJ42y6x4KHvL, ved ca. 202.000 tokens. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-10.md](prompt-orkestrator-22dec-10.md). Orkestratoren bygger ikke selv. (10) er led 4 af 8, så startes den af (10), er den led 5. Starter brugeren den selv, begynder kæden forfra.*

Navngiv chatten "Orkestrator · 22. december (11)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, [orkestrator-status.md](orkestrator-status.md) (det, der kører, med id) og "Byg mest muligt" øverst i [koereplan.md](koereplan.md). Læs ikke andet, før det skal bruges.

## Gør dette først
1. Bestil et almindeligt tjek (højst 50 minutter frem) og to sikkerhedstjek 5 og 35 minutter efter `resetsAt` (slå den op).
2. Send de kørende sessioner dit id, og skriv til (10), at det er gjort, så den sletter sine tjek og arkiverer sig selv.
3. Se `git log origin/main`, og fyld de frie pladser fra køen.

## Målet
**Brugeren vil have bygget mest muligt til 23. december kl. ca. 19.25 dansk tid** (18.25 UTC). Hold tre sessioner i gang, også om natten. Kvaliteten går stadig forud: ingen genveje i tests, faktatjek eller skærmbilleder. Når tiden er gået, starter du intet nyt uden brugeren og giver en samlet liste over det, der er lavet, og hvad der skal prøves først.

## Næste i køen
- **Når Kosmos' forside er merget:** skriv til Lys og farver (de to linjer i `js/paneler.js` og så hele testsamlingen), og start "Færre gæt PR 3" i Forløb ([plan-faerre-gaet.md](plan-faerre-gaet.md)).
- **Når Lys PR 1 er merget:** Lys PR 2, prompten står i `docs/plan-lys.md` på grenen `claude/lys-1`.
- **Når gåde 6 er merget:** næste gåde (mørk energi, [plan-gaader-3d.md](plan-gaader-3d.md)).
- **Er en plads fri, og sporene optaget:** Newtons drejebog (Videnskabsfolkene, kun dokumenter).
- Næste numre til prøvelisten: 27 og frem.

## Husk
- **Merge:** Testet arbejde merges uden at spørge. Afviser tilladelsessystemet en merge, så gå ikke uden om det, men spørg brugeren om netop den PR, og lad de andre fortsætte.
- **Store sessioner:** De første sessioner på Lys og farver nåede 270.000-380.000 tokens på under en halv time. Del store opgaver, før de startes. En session, der kun mangler tests og merge, må gøre færdig, selvom den er over grænsen.
- `get_session` på en kørende session kan vise `used_tokens: 0`. Tallet er først rigtigt, når turen er slut.
- **En anmodning til miljøet** (`update_environment`) kan holde orkestratoren fast, til brugeren svarer. Send den, når brugeren er til stede, ikke om natten.
- Artefaktet "AtomLab Overblik" opdateres kun, når brugeren beder om det.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
