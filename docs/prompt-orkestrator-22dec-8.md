# Prompt: Orkestrator, 22. december 2026 (8)

*Skrevet af orkestratoren (7), session_01VDmQuAsHqhtNFExjtoJQWf, ved ca. 203.000 tokens, kl. ca. 15.05 dansk tid. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-7.md](prompt-orkestrator-22dec-7.md). Orkestratoren bygger ikke selv. Startes helst af brugeren selv (så begynder kæden forfra), ellers af (7), som er led 1 af 8.*

Navngiv chatten "Orkestrator · 22. december (8)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, [orkestrator-status.md](orkestrator-status.md) og "Har fået go" i [koereplan.md](koereplan.md). **Spar på samtalen:** `list_events`, `get_session` og `list_triggers` fylder meget. Brug `limit` 3-5, og kun når en session er stille.

## Gør dette først
1. Bestil et almindeligt tjek (højst 50 minutter frem) og to sikkerhedstjek 5 og 35 minutter efter `resetsAt` (22. december kl. 15:00 UTC, slå den op igen).
2. Send de kørende sessioner dit id, og skriv til (7), at det er gjort, så den sletter sine tjek og arkiverer sig selv.
3. Se `git log origin/main`, og start det næste i køen.

## Kører (højst tre ad gangen)
- **Forløb · Ture-kortet:** session_01VDmQu7BLgoCeSqEVNsSdhw, PR #785, brugeren har sagt ja. Testene kører igen efter en merge af `main`, færdige ca. 14:25 UTC. Den merger selv.
- **Solsystemet · Solens korona (3D 2):** session_01VDmQuBgQmi1YtZj4EyvRc6, grenen `claude/solens-korona`, over 350.000 tokens. **Ikke merget:** Tilladelsessystemet afviste PR og merge to gange, og brugeren er spurgt i chatten. Brugeren har ikke svaret endnu. Sessionen meldte først 34 grønne tests, men det var forkert: 46 af 47 er grønne, og `opdagelser` havde 2 fejl, som køres igen alene. **Merge kun, når brugeren har sagt ja til netop denne, og `opdagelser` er forklaret eller grøn.** Teksterne er kun tjekket mod søgeuddrag.
- **Småting · Mælkevejen fra et rigtigt kort (3D 1b):** session_01VDmQuB8vgFX1H9n8S6wEVG, grenen `claude/maelkevejen-kort`. Brugeren har åbnet www.cosmos.esa.int, så vilkårene for Hipparcos og Tycho-2 kan læses. Stjernefilen kommer kun med, hvis vilkårene tillader det. PR'en merges ikke, før stjernerne er afklaret.

## Køen (alle med brugerens go)
1. Når Ture-kortet er merget: P1 og P2 (Forløb, høj, linje 3 i køreplanen). P2 rører panelerne i Solsystemet, så tjek først, at den ikke retter i de samme filer som koronaen.
2. Når Mælkevejen er merget: [GitHub Actions](prompt-github-actions.md) (Småting, høj, jeres go 22. december 2026).
3. Så resten af linje 4 og 5.

## Venter på brugeren
- Ja eller nej til merge af Solens korona.
- Prøverne i [ikke-afproevet.md](ikke-afproevet.md): nr. 17 og 13 (færre gæt, før PR 3-7), nr. 14 (Big Bang), nr. 5 (A4), nr. 11 (Mars, Jupiter og Saturn), 12, 15 og 16, og nr. 18, når koronaen er merget.

## Husk
- **Merge uden at spørge** (brugerens ord 22. december 2026). Afviser tilladelsessystemet en merge, så gå ikke uden om det, heller ikke fra din egen session. Spørg brugeren om netop den.
- Tjek en sessions tal for tests, før de gives videre til brugeren (koronaens var forkerte).
- Klokkeslæt til brugeren er dansk tid (UTC+1).
