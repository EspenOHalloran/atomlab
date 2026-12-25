# Prompt: Orkestrator (42)

*Forberedt af orkestrator (41), session_01VDmQu8fC1fLkcEdvkt58QY, 25. december 2026 kl. ca. 10.10 dansk tid. **Model: Opus. Effort: medium.** Startes af (41) ved ca. 250.000 tokens (`get_session` på (41) viste depth 2 af 8). (41) retter "Kører" og "Spørgsmål" lige før skiftet.*

Navngiv chatten "Orkestrator (42)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_artifacts`, `list_triggers` og artefakt-guiden fylder meget. (41) nåede 200.000 tokens på få minutter ved at læse dem og store filer.

**Ved overtagelsen:** Bestil dine egne tjek (højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), send de kørende sessioner dit id, og bed så (41) slette sine. Højst tre sessioner ad gangen. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Kører (25. december kl. 10.07)
**Frist fra brugeren kl. 10.11: "Sørg for at Introen er helt færdig inden 5-timers vinduet nås"** (nulstilles kl. 12.50 dansk tid, 54 % brugt kl. 10.11). Skilte og skrift går derfor forud. Hylden og cellen er bedt om at pushe og holde pause. Send dem "Fortsæt, hvor du slap", når introen er merget. Brugerens app advarer også om, at ugens grænse kan rammes 26. december om aftenen (28 % brugt, nulstilles torsdag kl. 22).
**Status ved skiftet kl. 10.17:** Skilte, skrift og sætninger er pushet på `claude/introtur-skilte`, og sessionen kører tests og billeder. Svar på billederne med det samme. Den skal være merget senest kl. 12.15 dansk tid. Cellen har pushet og holder pause. Hylden er bedt om at holde pause, men havde ikke pushet kl. 10.16, så se efter, at den gør det og stopper.
**Når introen er merget:** arkivér den, ret burn down, og send hylden "Fortsæt, hvor du slap" sammen med GPS-rettelsen (spørgsmål 3 nedenfor) og cellen "Fortsæt, hvor du slap". Fortæl brugeren, at introen er færdig.
- **Introturens skilte og skrift:** session_01VDmQuAsA9Y5zHPm7FNCJoc, `claude/introtur-skilte`. Sender billeder og venter på orkestratorens svar før merge.
- **Hylden i Opdagelserne:** session_01VDmQu9jn7paoT7pNsbDYLB, `claude/hylden-opdagelser`. Sender et prøveark og venter på svar, før resten laves.
- **Cellen i Liv:** session_01VDmQu9v9TMfP8G7M2ScLuF, `claude/liv-review`. Stopper før merge, til brugeren har målt på Tab A11.
- **Færdige:** docken (#1098) og lyden (#1101). Ingen af dem er prøvet på en rigtig tablet, og ingen har hørt den korte turs musik (nr. 82).

## Køen
1-2. Skiltene og hylden kører (se ovenfor).
3. **Væsken i Liv** (`docs/prompt-liv-vaeske.md`), når cellen er merget.
4. **Curies bog C6, C7 og C8** ([C6](prompt-curie-7.md)). Har brugerens go fra 23. december. Bogen mangler tre dele.
5. **Drejebogen om kvantecomputeren og kryptering** ([prompt](prompt-kvantecomputer-drejebog.md), kun dokumenter, Opus, xhigh). Brugerens go 25. december: "Go til kvantecomputer og krypro." Kan tage enhver fri plads. Byg først, når brugeren har set drejebogen.
6. **Kog [Ikke afprøvet](ikke-afproevet.md) ned** fra ca. 80 til ca. 10 punkter, resten til arkivet (kun dokumenter, Småting, Opus, medium). Lovet brugeren 25. december. Kan tage enhver fri plads, helst når nr. 1-3 er merget.
7. **Blender-skitse af Batteriet, brugerens go 25. december** (Batteriet, Opus, xhigh, efter nr. 1 og 2). Et opskåret batteri på et bord med plader af kobber og aluminium, ledninger, en rigtig afbryder og en lampe. Krystallerne, ionerne og elektronerne bliver i koden. Vises først med en adresse og før- og efter-billeder. Sig ærligt, at atomerne er tegnet alt for store, og lad ikke batteriet tage blikket fra ionerne. Prompten er ikke skrevet. **Bagefter, også med go 25. december, én Blender-opgave ad gangen:** "Atomets toner", så "Gennem bakken" ([review-visuelt.md](review-visuelt.md) nr. 4) og til sidst Millers glasopstilling med en kort drejebog, brugeren ser først ( [køen](plan-grafisk-loeft.md)).

**Brugerens regel 25. december:** Blender er standard for ny grafik (CLAUDE.md og [blender.md](erfaringer/blender.md)).

**Burn down:** [Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`. Hent siden med `read_artifact`, og ret den med `edit_version`: `OPGAVER` (status `ok`, `nu`, `kø`), `LOG` og `OPDATERET`, ved hver merge og start.

**Linksamlingen (brugerens ønske 25. december):** [AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V), et Claude Docs-dokument (projekt `869ecd76-99b4-4a42-93f8-1b982fb70a00`, node `2dd89ad8-115c`), så brugeren altid kan finde introen, målingerne og siderne. Tilføj linket, når en ny side eller måling skal ses, og især det til at måle den nye celle, når det findes.

## Spørgsmål til brugeren, ét ad gangen
0. **Besvaret 25. december:** Skitsen af Batteriet skal i køen, og de andre Blender-forslag også.
1. **Besvaret 25. december:** Drejebogen om kvantecomputeren og kryptering har go (nr. 5 i køen).
2. **Besvaret 25. december: "ja, ret Einsteins sætning".** Sendt til hylde-sessionen, som tager den med i sin PR. Tjek, at den er med.
3. **Besvaret 25. december: "ja, ret GPS-sætningen alle tre steder"**, altså valg A: "Uden rettelse ville GPS måle afstanden til satellitterne ca. 10 km forkert efter en dag." i Einsteins bog, `js/kosmos/rumtid.js` (linje 18 og 46) og `js/data/ordbog.js` (578), og "Ærligt talt" siger, at prikken på kortet viser fejlen i afstanden, og at en modtager selv kan rette det meste ([eftersynet](eftersyn-boeger/einstein.md), fund 1). **Ikke sendt endnu:** Send den til hylde-sessionen sammen med "Fortsæt, hvor du slap", når introen er merget (egen commit, `/faktatjek`, tests for Einstein, Rumtid og Ordbogen).
4. **Besvaret 25. december: Ingen lydknap, mens introturen kører** ("Behøves ikke"). Spørg ikke igen.

## Version 1
Brugeren har lukket for nye emner efter kvantecomputeren og kryptering ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og derefter [Før vi deler](foer-vi-deler.md). De tre ekstra scener i introturen ([prompt](prompt-introtur-6.md)) og resten af [det visuelle eftersyn](review-visuelt.md) (Tid, Formørkelser og Big Bang) er ikke i køen. Start dem ikke uden et ja.
