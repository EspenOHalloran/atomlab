# Prompt: Orkestrator (49)

*Forberedt af orkestrator (48), session_01VDmQu7CNSTSrDQJAqoe8SA, 25. december 2026 kl. ca. 22.45 dansk tid. **Model: Opus. Effort: medium.** (48) er led 1 af 8, så (49) bliver led 2.*

Navngiv chatten "Orkestrator (49)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_events`, `list_sessions`, `list_triggers`, `archive_session`, arkene med billeder og `git grep` i alle docs fylder meget. (48) nåede 184.000 på 45 minutter og skiftede ved ca. 235.000.

**Ved overtagelsen:** Bestil dine egne tjek (et almindeligt højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), send de kørende sessioner dit id, og bed så (48) slette sine. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Kører
1. **Skiltene i Batteriet** (session_01VDmQuBoasJ4yUmbs5A5ff4, `claude/batteri-skilte`, [prompten](prompt-batteri-skilte.md)): Brugeren så på **pc'en**, at bogstaver mangler i "− Grafit" og "Elektrolyt". Ikke genskabt i ca. 290 billeder uden et rigtigt grafikkort. Den laver skiltene skarpere (større lærred, tegnet på processoren) og **merger ikke, før brugerens svar er sendt til den** (se spørgsmålet nedenfor).
2. **Låsen L2a: trin 5** (session_01VDmQu89GgqcwAaLVg9ahrP, `claude/laasen-l2`, prompten `docs/prompt-kvantecomputer-laasen-2a2.md` på grenen): Trin 4 er bygget. Skitse og tekster er godkendt. PR'en tager trin 4 og 5 sammen, stadig kun med `?laas`. Sender et ark, før den merger.

`main` er fri og åbnes for én ad gangen: send "main er åben for dig" til den, der er klar.

Merget i aften: Låsen L1 (PR #1144, kun med `?laas`), Curie C8 (#1145, bogen er hel), batteriet fra Blender til alle (#1146), cellen i Liv (#1149) og Ørsteds overskrift "Midt i undervisningen" (#1150). Testen `opdagelser` er delt i `opdagelser` og `opdagelser-2` (Ørsted, Curie, Einstein og Bohr).

## Køen (højst tre arbejdssessioner ad gangen)
1. **Væsken i Liv** ([prompten](prompt-liv-vaeske.md)): **Start den med det samme**, en plads er fri.
2. **Låsen L2b** (`docs/prompt-kvantecomputer-laasen-2b.md`, kommer med L2a), når L2a er merget. Først en anmodning om `www.nsa.gov` med `update_environment` (brugerens svar nr. 5 i drejebogen: nyheden kun med NSA's egen side og en uafhængig kilde, ellers udelades den). Derefter L3.
3. **Blender, én ad gangen:** "Atomets toner", så "Gennem bakken" ([review-visuelt.md](review-visuelt.md) nr. 4) og til sidst Millers glasopstilling med en drejebog, brugeren ser først ([køen](plan-grafisk-loeft.md)). De to første kan ikke køre samtidig med Låsen (samme spor).
4. **Småting, gerne samlet** (Åbne punkter): Sort hul inde i Gåderne kan stadig fryse kort (`VENT_SHADERE` i `js/gaader/scene.js`), "Næste skridt" dækker pæren i batteriet på telefon på højkant, turens boks dækker "Metaloxid +" i batteriets trin 1 og 2 på pc, og Ørsteds batteri i trin 1 er skåret af på 640 × 360.

## Spørgsmål til brugeren, ét ad gangen
**Stillet kl. 23.18 dansk tid, ikke besvaret:** "Drej batteriet lidt på pc'en: Mangler de samme stykker af bogstaverne, eller flytter hullerne sig?" Samme stykker: fejlen er i skiltets eget billede, og sessionens forsøg hjælper nok. Flytter de sig: fejlen er i tegningen eller kantudjævningen. Svarer brugeren i den gamle chat, sender (48) det videre.

**Derefter:** introen på pc (før: 1.680 ms ved Gåderne, 548 ms ved bøgerne, 42 billeder/s ved det sorte hul; den første tur efter opdateringen tæller mest), og så kvantecomputeren og Låsen på Tab A11 (`?maal&laas#kvante`). Alle links står i [AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V). **Spørg ikke igen om:** demoen, cellen, batteriet, de fem spørgsmål om kvantecomputeren, lydknappen i introturen, Einsteins sætning og GPS-sætningen.

**Valgt af sessionerne eller orkestratoren, kan ændres af brugeren:** Curies link "Hvad vidste Marie Curie om det?", undersøgelsen fra 1995 som "måske" og citatets sprog som "et andet sprog" (fortalt brugeren), kvantecomputerens form og skilte i K2, afbryder og lampe i batteriets kreds hele tiden, og Låsens udseende og valgene til trin 1-5.

## Oversigterne
- **Burn down** ([Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`): opdateret kl. 21.20 dansk tid. Mangler: brugerens ja til cellen og batteriet (fjern de to rækker i "Venter på dig"), og at L1, C8, batteriet og cellen er færdige. Ret `OPGAVER`, `LOG` og `OPDATERET` med `edit_version`. De færdige rækker skal stå før de andre, for bjælken tæller rækkerne.
- **Linksamlingen** er opdateret med batteriet, kvantecomputeren og introen på pc. Mangler: Curies bog og Låsen (`?laas#kvante`).

## Version 1
Brugeren har lukket for nye emner efter kvantecomputeren og kryptering ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og [Før vi deler](foer-vi-deler.md). Carbonatomet i introturen, bogen om Lehmann og resten af det visuelle eftersyn startes ikke uden et ja. **Spørg, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges?

**Brugerens regler:** Blender er standard for ny grafik (skriv det i hver prompt). Lad intet stå stille på et svar om natten: vælg det forsigtige, skriv "valgt af orkestratoren, kan ændres af jer", og saml valgene til om morgenen. Nye spor, nye bøger og en ny Blender-model som standard venter altid på brugeren. Stopper tilladelsessystemet en merge, så spørg brugeren, og nævn grenen og `main`.
