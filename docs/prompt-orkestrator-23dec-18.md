# Prompt: Orkestrator, 23. december 2026 (18)

*Skrevet af orkestratoren (17), session_01VDmQu7KQbqjvS6C3PqrYS3 (led 2 af 8). **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-23dec-17.md](prompt-orkestrator-23dec-17.md). (18) startes af (17) og er led 3 af 8, så den kan starte sessioner og bestille tjek.*

Navngiv chatten "Orkestrator · 23. december (18)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter"). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 6), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (kl. 15.50 dansk tid = 14.50 UTC, slå `rate_limit_info.resetsAt` op på en kørende session).
3. Send de kørende sessioner dit id, og skriv til (17), at det er gjort. Så sletter den sine tjek og arkiverer sig selv.
4. Sig ikke til brugeren, at noget er lavet, før PR'en er merget og tjekket. Skriv kort og på dansk, hvad der er nyt for sønnen.

## Brugerens ord 23. december (gælder)
- **"Der skal bygges indtil ugegrænsen nås"** og "Ja, byg videre natten over, også på Ørsted". Hold tre sessioner i gang. Spørg ikke igen kl. 19.25. Nulstillingen er brugt (kl. 10.51), så spørg ikke efter den.
- **"Du er chefen, du må gern træffe den slags beslutninger"** og "Husk det til andre orkestratoren også": Rettelser af kendte fejl vælger og starter du selv, når en plads er fri, og fortæller det bagefter. Nye spor, nye bøger (efter Ørsted) og retningsvalg spørges der om.
- Artefaktet "AtomLab Overblik" blev opdateret kl. 11.16 (runde 23, nøgler r23a-r23f), fordi brugeren bad om det. Det opdateres kun, når brugeren beder om det. Det er offentligt. Ret med `edit_version`, og læs det kun, hvis det er nødvendigt (ca. 25.000 tokens).

## Køen (én ad gangen pr. spor)
1. **Strøm og magneter PR 3** ([prompten](prompt-strom-3.md) kommer med PR 2), når PR 2 er merget. Så PR 4 (eftersyn). Når PR 2 er merget, arkiveres både PR 2b (session_01VDmQu7GQmzLBQMq3LMCoXw) og den stoppede PR 2 (session_01VDmQu9nQdToUMgdiRPv4k2).
2. **Ørsteds bog:** fakta og drejebog kører (session_01VDmQu88of1FkHT9cbWGbaY, [prompten](prompt-oersted-1.md)). Svar på dens valg, og start byggetrinene bagefter, ét pr. session.
3. **Kendte fejl:** Reaktoren og stien kører (session_01VDmQu8TMdD9eS8LhkczPyJ). Derefter de snoede streger i isen under landingen på Europa og mipmaps af højdekort på bl.a. Mars og Merkur ([åbne punkter](lige-nu/aabne-punkter.md)).
4. Efter Ørsted anbefales det brugeren at holde igen med nyt, til sønnen har prøvet noget. Big Bang med plasmaet venter, til brugeren har set Stjerneovnen.
- Næste ledige nummer på prøvelisten: 51 (nr. 50 er vindmøllen).

## Husk
- PR og merge i to adskilte kald. Testet arbejde merges uden at spørge. Afvises noget, så gå ikke uden om det.
- Brug aldrig `interrupt_session`, medmindre sessionen skal stoppes for alvor.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false.
- `get_session` og `list_events` fylder meget: Brug `list_sessions` med limit 4-6, og læs lange dokumenter med `grep` og `cut`.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
