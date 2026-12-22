# Prompt: Orkestrator, 22. december 2026 (9)

*Skrevet af orkestratoren (8), session_01VDmQuAvMtATxABYvFP9Zr8, ved ca. 250.000 tokens, opdateret kl. ca. 18.20 dansk tid. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-8.md](prompt-orkestrator-22dec-8.md). Orkestratoren bygger ikke selv. Startes helst af brugeren selv (så begynder kæden forfra), ellers af (8), som er led 2 af 8.*

Navngiv chatten "Orkestrator · 22. december (9)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, [orkestrator-status.md](orkestrator-status.md) og "Har fået go" i [koereplan.md](koereplan.md). **Spar på samtalen:** `list_events`, `get_session` og `list_triggers` fylder meget. Brug `limit` 3-5, og kun når en session er stille.

## Gør dette først
1. Bestil et almindeligt tjek (højst 50 minutter frem) og to sikkerhedstjek 5 og 35 minutter efter `resetsAt` (22. december kl. 20:00 UTC, slå den op igen).
2. Send de kørende sessioner dit id, og skriv til (8), at det er gjort, så den sletter sine tjek og arkiverer sig selv.
3. Se `git log origin/main`, og start det næste i køen.

## Kører (højst tre ad gangen)
- **Forløb · Plads i Værkstedet og Kosmos' forside** (fund 2 og 4 i [eftersyn-ture-ux.md](eftersyn-ture-ux.md)): session_01VDmQuBhnsUHsrDDthGRaBB, grenen `claude/vaerksted-og-kosmos`, startet kl. 16:57 UTC. Den ejer `js/vaerksted.js`, `js/kosmos.js`, `js/faenomenskaerm.js` og `js/paneler.js`. Prøven bliver nr. 22.

**Merget, mens (8) kørte:** Ture-kortet (#785), himlen (#791), Solens korona (#792, efter brugerens ja) og fanen med navn og det foldede panel (#794).

## Start med det samme
- **Småting · GitHub Actions, del 3** (Opus, høj, brugerens go 22. december 2026): `docs/prompt-github-actions-3.md` **på grenen `claude/github-actions`** (`source_revision` og `outcome_branch` sættes til den gren). De to første sessioner er stoppet, fordi de blev for lange, og alt er pushet. Røde tests: 26, så 13 af 92. Kørsel 51119238847 er i gang på `029b1102`, og et push af kode afbryder den.
- Giv den dette med: (1) `js/scene3d.js` er ændret, så testene (`TEST_HURTIG`) tager flere skridt pr. billede. (8) har læst ændringen, og uden `TEST_HURTIG` er regnestykket det samme som før. Den rører alle tests, så hele samlingen skal også være grøn i vores eget miljø før en merge. (2) `maaner-staa` "skiftet mod Europa" bestod på `main` (90 tjek), men er rød på grenen (18,7 mod 16): mål med og uden ændringen. (3) Ventetider må forlænges til 120 s på vilkårene i testværktøjet. Ingen andre grænser må ændres. (4) **Stop og meld, hvis den ikke er stabil efter denne session.** Så skal brugeren vælge, om prøven skal fortsætte (fx kun de stabile tests på GitHub), for den har allerede kostet to lange sessioner.

## Køen (alle med brugerens go)
1. Lampe og skygger på kvantebænken (3D 5, høj, linje 5 i køreplanen). Den kan tage den tredje plads, hvis den ikke deler filer med det, der kører.
2. Ankomsten på Mars, Jupiter og Saturn, når brugeren har set Jorden, og Big Bang, når brugeren har set Stjerneovnen.

## Venter på brugeren
- Prøverne i [ikke-afproevet.md](ikke-afproevet.md): nr. 17 og 13 (færre gæt, før PR 3-7), 18 (Ture-kortet), 19 (himlen), 20 (Solens korona), 21 (det foldede panel: finder sønnen fanen?), 14 (Big Bang), 5 (A4), 11, 12, 15 og 16.
- Fra P1 og P2: Planeten er ikke blevet større, kun fået mere plads. Brugeren er spurgt løst, om den skal fylde mere, og har ikke svaret.
- Smallere `--ændret` har intet go. Den tages op, når GitHub Actions er stabil.

## Husk
- **Merge uden at spørge** (brugerens ord 22. december 2026). Afviser tilladelsessystemet en merge, så gå ikke uden om det. Spørg brugeren om netop den.
- `used_tokens` fra `get_session` er tallet fra sessionens sidste afsluttede tur og kan være for lavt midt i en tur.
- Tjek en sessions tal for tests, før de gives videre til brugeren.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
