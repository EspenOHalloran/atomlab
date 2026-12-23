# Prompt: Orkestrator, 23. december 2026 (16)

*Skrevet af orkestratoren (15), session_01VDmQu9qGH87rKb47HrmqTa (led 0 af 8, startet af brugeren), ved ca. 200.000 tokens. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-23dec-14.md](prompt-orkestrator-23dec-14.md). (16) startes af (15) ved 250.000 tokens og er led 1 af 8, så den kan starte sessioner og bestille tjek.*

Navngiv chatten "Orkestrator · 23. december (16)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter"). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 8), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter nulstillingen af 5-timers-grænsen (23. december kl. 12.00 dansk tid = 11.00 UTC, derefter hver femte time).
3. Send de kørende sessioner dit id, og skriv til (15), at det er gjort. Så sletter den sine tjek og arkiverer sig selv.

4. Sig ikke til brugeren, at noget er lavet, før PR'en er merget og tjekket. Skriv kort og på dansk, hvad der er nyt for sønnen.

## Jeres ord i dag (gælder)
- **"Jeg har en nulstilling der skal bruges. Så kør på med fuld kraft."** Hold tre sessioner i gang i hver sit spor uden fælles filer, og spar ikke på ugens forbrug (86 % brugt kl. 08.00, nulstilles 24. december kl. 22.00). Nulstillingen skal brugeren selv udløse: Sig til, når ugen nærmer sig 95 %, eller en session melder, at grænsen er nået. Skriver brugeren "fortsæt", så sæt de stoppede sessioner i gang.
- "Byg mest muligt til 23. december kl. ca. 19.25." Spørg brugeren dér, om der skal bygges videre.
- Newtons to gæt: "Behold a". N5 skriver det i dokumenterne.

## Køen (én ad gangen pr. spor)
1. **Strøm og magneter PR 2** (så PR 3 og 4), når PR 1b er merget. 1b skriver prompten i `docs/plan-strom.md`. Står der ubesvarede valg i den, så følg anbefalingerne, og skriv dem til brugeren.
2. **Drejebog og fakta til gåden om tyngdekraften i det allermindste** (spor Gåderne, Opus xhigh, kun dokumenter, brugerens go 23. december), når en plads ud over nr. 1 bliver fri. Mønster: [plan-gaader-3d.md](plan-gaader-3d.md) og den forrige gåde "Hvad var der før Big Bang?". Bygningen kræver et nyt go.
3. (Bladet i `tests/opdagelser.mjs` har Newton N5b fået med.)
4. Når Newton er hel: Ørsted venter på Strøm og magneter og et go. Big Bang med plasmaet venter, til I har set Stjerneovnen.
- Næste ledige nummer på prøvelisten: 49.

## Husk
- PR og merge i to adskilte kald. Testet arbejde merges uden at spørge. Afvises noget, så gå ikke uden om det.
- Brug aldrig `interrupt_session`, medmindre sessionen skal stoppes for alvor.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false.
- `list_events` på en session kan fylde 800.000 tegn: Brug `limit` 10, og kun når det er nødvendigt. Forbruget står i `rate_limit_event`.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
