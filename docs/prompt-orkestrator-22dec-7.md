# Prompt: Orkestrator, 22. december 2026 (7)

*Skrevet af orkestratoren (6), session_01VDmQuBSmz5TXuRVqGxyUVM, ved ca. 200.000 tokens, kl. ca. 13.25 dansk tid. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-6.md](prompt-orkestrator-22dec-6.md). Orkestratoren bygger ikke selv. Startes helst af brugeren selv (så begynder kæden af sessioner forfra), ellers af (6), som er led 0 af 8.*

Navngiv chatten "Orkestrator · 22. december (7)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, [orkestrator-status.md](orkestrator-status.md) og "Har fået go" i [koereplan.md](koereplan.md). **Spar på samtalen:** `list_events` på en orkestrator eller en arbejdssession fylder meget (brug `limit` 5). Læs ikke skitserne igen, hvis brugeren har svaret.

## Gør dette først
1. Bestil et almindeligt tjek (højst 50 minutter frem) og to sikkerhedstjek 5 og 35 minutter efter `resetsAt` (22. december kl. 15:00 UTC).
2. Send de kørende sessioner dit id, og skriv til (6), at det er gjort, så den sletter sine tjek og arkiverer sig selv.
3. Se `git log origin/main`, og start det næste i køen.

## Kører (højst tre ad gangen)
- **Forløb · Ture-kortet færdigt (Portalen):** session_01VDmQuAByDEis976khTCeUq, grenen `claude/ture-kortet`. Bygget, testene kører. **Brugeren har fået billederne kl. ca. 13.25, og der merges først efter et ja.** Send svaret til sessionen. Valgt af orkestratoren: "Nulstil alt" sletter også guider og beskeder (bekræftes først), og atomet bag navnet "Ture" på pc flyttes eller dæmpes.
- **Forløb · Færre gæt PR 1:** session_01VDmQu7PioqJv3qQJWg8AWA. Ejer `js/forloeb.js` og teksterne i `js/data/forloeb/`. Bagefter prøver brugeren de tre ture, før PR 3-7 bygges.
- **Småting · Testenes tid (trin 1):** session_01VDmQu9FW1pJnBZAi2rEZKq, grenen `claude/test-tid`. To ad gangen: 44,1 min, 90 af 90 består. Tre ad gangen måles. Bagefter vil brugeren have tallene og en anbefaling om smallere valg og GitHub Actions.

## Køen (alle med brugerens go)
Fra linje 3 under "Har fået go: eftersynet og 3D-reviewet" i [koereplan.md](koereplan.md):
1. Når Testenes tid er færdig: Solens korona, buer og zoom (3D 2, Småting, xhigh).
2. Når begge Forløb-sessioner er merget: P1 og P2 (Forløb, høj).
3. Så linje 4 og 5.

## Venter på brugeren
Ja eller nej til portalen. Prøverne i [ikke-afproevet.md](ikke-afproevet.md): nr. 14 (afgør Big Bang), nr. 5 (afgør A4), nr. 11 (afgør Mars, Jupiter og Saturn), 12, 13, 15 og 16.

## Husk
- Jeres valg 22. december 2026: Portalen, og ordet "tur" beholdes.
- Afviser tilladelsessystemet en merge, så gå ikke uden om det. Sig det til brugeren.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
