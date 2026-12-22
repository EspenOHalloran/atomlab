# Prompt: Orkestrator, 22. december 2026 (9)

*Skrevet af orkestratoren (8), session_01VDmQuAvMtATxABYvFP9Zr8, ved ca. 205.000 tokens, kl. ca. 17.15 dansk tid. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-8.md](prompt-orkestrator-22dec-8.md). Orkestratoren bygger ikke selv. Startes helst af brugeren selv (så begynder kæden forfra), ellers af (8), som er led 2 af 8.*

Navngiv chatten "Orkestrator · 22. december (9)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, [orkestrator-status.md](orkestrator-status.md) og "Har fået go" i [koereplan.md](koereplan.md). **Spar på samtalen:** `list_events`, `get_session` og `list_triggers` fylder meget. Brug `limit` 3-5, og kun når en session er stille.

## Gør dette først
1. Bestil et almindeligt tjek (højst 50 minutter frem) og to sikkerhedstjek 5 og 35 minutter efter `resetsAt` (22. december kl. 20:00 UTC, slå den op igen).
2. Send de kørende sessioner dit id, og skriv til (8), at det er gjort, så den sletter sine tjek og arkiverer sig selv.
3. Se `git log origin/main`, og start det næste i køen.

## Kører (højst tre ad gangen)
- **Forløb · P1 og P2** (fanen med navn, højre panel foldet i Solsystemet): session_01VDmQuAg5Q2zbG2cuckNPYC, grenen `claude/fane-og-panel`. Kode, tests og dokumenter er pushet kl. 15:22 UTC, og `main` med koronaen er merget ind. Testkørslen startede kl. ca. 15:21 UTC og skulle tage 30 min, men den havde ikke meldt sig kl. 16:14, så den er rykket. Ca. 345.000 tokens: Går den i stå, så lad en ny session køre testene og merge.
- **Småting · GitHub Actions:** session_01VDmQu8o62dZCHZZSrS2znd, grenen `claude/github-actions`. Første kørsel: 26 af 92 røde, 15 også alene (skrifttypen Inter manglede, og maskinen er 1,3-2,7 gange langsommere). Anden kørsel (seks job, valgt af orkestratoren) startede kl. 15:48 UTC. Den kører også de røde her på samme `main` for at skille miljø fra ægte fejl. Rettelser til testene `opdagelser` og `grafik` ligger på grenen. Den må ikke merge en workflow, der er rød hver gang.

**Merget siden (8) startede:** Ture-kortet (#785), himlen (#791) og Solens korona (#792, efter brugerens ja).

## Køen (alle med brugerens go)
1. Når P1 og P2 er merget: fund 2 og 4 i [eftersyn-ture-ux.md](eftersyn-ture-ux.md), plads i Værkstedet og Kosmos' forside (Forløb, høj, linje 4 i køreplanen). De retter i `js/faenomenskaerm.js` og `style.css` og må ikke køre samtidig med P1 og P2.
2. Lampe og skygger på kvantebænken (3D 5, høj, linje 5). Tjek først, at den ikke deler filer med det, der kører.
3. Ankomsten på Mars, Jupiter og Saturn, når brugeren har set Jorden, og Big Bang, når brugeren har set Stjerneovnen.

## Venter på brugeren
- Prøverne i [ikke-afproevet.md](ikke-afproevet.md): nr. 17 og 13 (færre gæt, før PR 3-7), 18 (Ture-kortet), 19 (himlen), 20 (Solens korona), 21 (det foldede panel, når P1 og P2 er merget), 14 (Big Bang), 5 (A4), 11, 12, 15 og 16.
- Smallere `--ændret` har intet go. Den tages op, når GitHub Actions er stabil.

## Husk
- **Merge uden at spørge** (brugerens ord 22. december 2026). Afviser tilladelsessystemet en merge, så gå ikke uden om det. Spørg brugeren om netop den.
- `used_tokens` fra `get_session` er tallet fra sessionens sidste afsluttede tur og kan være for lavt midt i en tur.
- Tjek en sessions tal for tests, før de gives videre til brugeren.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
