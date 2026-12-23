# Prompt: Orkestrator, 23. december 2026 (14)

*Skrevet af orkestratoren (13), session_01VDmQu9sgNoS3QkgWCKqAmW, ved ca. 200.000 tokens. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-13.md](prompt-orkestrator-22dec-13.md). **Skal startes af jer selv i en ny chat:** (13) er led 7 af 8, så en afløser startet af den kan ikke selv starte sessioner. Starter I den, begynder kæden forfra. Skriv bare: "Læs docs/prompt-orkestrator-23dec-14.md, og kør den."*

Navngiv chatten "Orkestrator · 23. december (14)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter"). Orkestratoren bygger ikke selv.

## Gør dette først
1. Slå forbruget op: `rate_limit_event` i `list_events` på en kørende session viser både `five_hour` og `seven_day`. `resetsAt` i `get_session` kan være **ugegrænsens**, så brug ikke den til sikkerhedstjekkene.
2. Bestil et almindeligt tjek (højst 50 minutter frem) og to sikkerhedstjek 5 og 35 minutter efter nulstillingen af 5-timers-grænsen.
3. Send de kørende sessioner dit id, og skriv til (13), at det er gjort. Så sletter den sine tjek og arkiverer sig selv. **Start ingen session, før I har aftalt, hvem der starter den** (fejlen i nat: to sessioner på `claude/lys-4b`).

## Målet og forbruget
Brugeren vil have bygget mest muligt til 23. december kl. ca. 19.25 dansk tid. Ugegrænsen (78 % brugt kl. 02.45) nulstilles først **24. december kl. 22.00 dansk tid**. Målt i nat: ca. 3 procentpoint af ugen pr. 40 minutter med tre sessioner. Gør det, der er i gang, færdigt, før nyt startes. Efter fristen startes intet nyt uden brugeren.

## Køen (én ad gangen pr. spor)
1. **Lys og farver PR 4b, del 2:** session_01VDmQuB9vU323C8K2r2e3rK, `claude/lys-4b`. Den står stille, til **brugeren selv** skriver "fortsæt" i dens chat (tilladelsessystemet afviser et go fra en anden session). Gå ikke uden om det med en ny session. Derefter Strøm og magneter PR 1.
2. **Newton N4** (gåden), når N3b er merget (prompten i [videnskabsfolkene.md](lige-nu/videnskabsfolkene.md)), så N5. Ikke samtidig med Færre gæt PR 7.
3. **Færre gæt PR 6 og 7,** når PR 5 er merget (prompten i [forloeb.md](lige-nu/forloeb.md)).
4. **Gåderne:** "Hvad var der før Big Bang?" (xhigh til fakta og drejebog, så en ny session til at bygge). Ingen prompt endnu.
5. **"Småt"** (punkt 6 i [koereplan.md](koereplan.md)). Big Bang med plasmaet venter, til I har set Stjerneovnen ([review-3d.md](review-3d.md)).
- Næste ledige nummer på prøvelisten: 42.

## Husk
- PR og merge i to adskilte kald. Testet arbejde merges uden at spørge. Afvises noget, så gå ikke uden om det.
- **Afbryd ikke en session med `interrupt_session`,** medmindre den skal stoppes for alvor: Den læses som brugerens stop, og kun brugeren kan sætte den i gang igen (set 23. december).
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
