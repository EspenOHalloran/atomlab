# Prompt: Orkestrator, 22. december 2026 (8)

*Skrevet af orkestratoren (7), session_01VDmQuAsHqhtNFExjtoJQWf, ved ca. 250.000 tokens, kl. ca. 15.35 dansk tid. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-7.md](prompt-orkestrator-22dec-7.md). Orkestratoren bygger ikke selv. Startes helst af brugeren selv (så begynder kæden forfra), ellers af (7), som er led 1 af 8.*

Navngiv chatten "Orkestrator · 22. december (8)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, [orkestrator-status.md](orkestrator-status.md) og "Har fået go" i [koereplan.md](koereplan.md). **Spar på samtalen:** `list_events`, `get_session` og `list_triggers` fylder meget. Brug `limit` 3-5, og kun når en session er stille.

## Gør dette først
1. Bestil et almindeligt tjek (højst 50 minutter frem) og to sikkerhedstjek 5 og 35 minutter efter `resetsAt` (22. december kl. 15:00 UTC, slå den op igen).
2. Send de kørende sessioner dit id, og skriv til (7), at det er gjort, så den sletter sine tjek og arkiverer sig selv.
3. Se `git log origin/main`, og start det næste i køen.

## Kører (højst tre ad gangen)
- **Forløb · Ture-kortet:** session_01VDmQu7BLgoCeSqEVNsSdhw, PR #785, brugeren har sagt ja. Kl. 14:29 UTC: `main` er merget ind, og 3 røde tests køres igen én ad gangen (ca. 15 min). Den merger selv, når de er grønne eller forklaret.
- **Solsystemet · Solens korona (3D 2):** session_01VDmQuBgQmi1YtZj4EyvRc6, grenen `claude/solens-korona` (d6e167a3), over 350.000 tokens og færdig. **Ikke merget og ingen PR:** Tilladelsessystemet afviste det to gange ("Undermining Oversight"). Brugeren er spurgt i chatten hos (7), men **har ikke svaret. Spørg igen i din første status, og merge kun efter et ja til netop denne.** Tests: 47 valgt, 46 grønne, og `opdagelser` (2 fejl under belastning) er grøn alene, 165 OK. Teksterne er kun tjekket mod søgeuddrag. Billede: `docs/review-3d/2-solen-lavet.jpg` på grenen. Efter et ja: merge `main` ind, tjek konflikter, lav PR og merge, og arkivér sessionen.
- **Småting · Test og merge himlen (3D 1b):** session_01VDmQuBnbM7M7qAhqUD1Nqx, grenen `claude/maelkevejen-kort`. Mælkevejen (NASA og Gaia) og de 2.529 klareste stjerner (kun Hipparcos, CC BY-NC 3.0 IGO, læst på ESA's side) er bygget. Den kører hele samlingen, ser de sidste billeder, faktatjekker og merger selv.

## Køen (alle med brugerens go)
1. Når Ture-kortet er merget: P1 og P2 (Forløb, høj, linje 3 i køreplanen). P2 rører panelerne i Solsystemet, så tjek først, at den ikke retter i de samme filer som koronaen.
2. Når himlen er merget: [GitHub Actions](prompt-github-actions.md) (Småting, høj, jeres go 22. december 2026).
3. Så resten af linje 4 og 5.

## Venter på brugeren
- Ja eller nej til merge af Solens korona.
- Prøverne i [ikke-afproevet.md](ikke-afproevet.md): nr. 17 og 13 (færre gæt, før PR 3-7), nr. 14 (Big Bang), nr. 5 (A4), nr. 11 (Mars, Jupiter og Saturn), 12, 15 og 16, og nr. 18, når koronaen er merget.

## Husk
- **Merge uden at spørge** (brugerens ord 22. december 2026). Afviser tilladelsessystemet en merge, så gå ikke uden om det, heller ikke fra din egen session. Spørg brugeren om netop den.
- `used_tokens` fra `get_session` er tallet fra sessionens sidste afsluttede tur og kan være meget for lavt midt i en tur. Tro på sessionens egen melding.
- En sessions beskeder kan krydse dine. Start først en afløser, når den gamle har bekræftet, at den er stoppet.
- Tjek en sessions tal for tests, før de gives videre til brugeren (koronaens var forkerte).
- Klokkeslæt til brugeren er dansk tid (UTC+1).
