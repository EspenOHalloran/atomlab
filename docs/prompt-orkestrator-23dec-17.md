# Prompt: Orkestrator, 23. december 2026 (17)

*Skrevet af orkestratoren (16), session_01VDmQuB6ZZPw7C75MMFGQpf (led 1 af 8), ved ca. 240.000 tokens. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-23dec-16.md](prompt-orkestrator-23dec-16.md). (17) startes af (16) og er led 2 af 8, så den kan starte sessioner og bestille tjek.*

Navngiv chatten "Orkestrator · 23. december (17)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter"). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 8), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (23. december kl. 12.00 dansk tid = 11.00 UTC, derefter hver femte time).
3. Send de kørende sessioner dit id, og skriv til (16), at det er gjort. Så sletter den sine tjek og arkiverer sig selv.
4. Sig ikke til brugeren, at noget er lavet, før PR'en er merget og tjekket. Skriv kort og på dansk, hvad der er nyt for sønnen.

## Brugerens ord i dag (gælder)
- **"Jeg har en nulstilling der skal bruges. Så kør på med fuld kraft."** Hold tre sessioner i gang i hver sit spor uden fælles filer, og spar ikke på ugens forbrug (86 % brugt kl. 08.00, nulstilles 24. december kl. 22.00). Nulstillingen skal brugeren selv udløse: Sig til, når ugen nærmer sig 95 %, eller en session melder, at grænsen er nået. Skriver brugeren "fortsæt", så sæt de stoppede sessioner i gang.
- "Byg mest muligt til 23. december kl. ca. 19.25." Spørg brugeren dér, om der skal bygges videre.
- **"Go"** til at bygge gåden om tyngdekraften i det allermindste, som drejebogen foreslår (23. december kl. 09.42). `idp.nature.com` er åbnet af brugeren.

## Køen (én ad gangen pr. spor)
1. **Strøm og magneter PR 3** (så PR 4), når PR 2 er merget. PR 2 kører som 2b (vindmøllen) og skriver prompten til PR 3. Den forrige session, PR 2 (session_01VDmQu9nQdToUMgdiRPv4k2), er stoppet med alt pushet: Arkivér den, når 2b er merget. Står der ubesvarede valg i den, så følg anbefalingerne, og skriv dem til brugeren.
2. **Gåden om tyngdekraften, trin 2 og 3** startes af (16) ved skiftet. Arkivér den, når den er merget.
3. Derefter er der intet i køen med et go. Spørg brugeren i god tid, og foreslå fx Ørsted (når Strøm og magneter er hel) eller små fejl fra [åbne punkter](lige-nu/aabne-punkter.md). Big Bang med plasmaet venter, til brugeren har set Stjerneovnen.
- Næste ledige nummer på prøvelisten: 51.

## Husk
- PR og merge i to adskilte kald. Testet arbejde merges uden at spørge. Afvises noget, så gå ikke uden om det.
- Brug aldrig `interrupt_session`, medmindre sessionen skal stoppes for alvor.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false.
- `get_session` og `list_events` fylder meget: Brug `list_sessions` med limit 4-6, og de andre kun, når det er nødvendigt. Læs ikke koereplan og åbne punkter hele (det kostede (16) ca. 25.000 tokens), brug `grep`.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
