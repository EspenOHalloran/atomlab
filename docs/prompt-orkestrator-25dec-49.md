# Prompt: Orkestrator (49)

*Forberedt af orkestrator (48), session_01VDmQu7CNSTSrDQJAqoe8SA, 25. december 2026 kl. ca. 22.45 dansk tid. **Model: Opus. Effort: medium.** (48) er led 1 af 8, så (49) bliver led 2.*

Navngiv chatten "Orkestrator (49)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_events`, `list_sessions`, `list_triggers`, `archive_session`, arkene med billeder og `git grep` i alle docs fylder meget. (48) nåede 184.000 på 45 minutter.

**Ved overtagelsen:** Bestil dine egne tjek (et almindeligt højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), send de kørende sessioner dit id, og bed så (48) slette sine. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Kører
1. **Cellen i Liv: merges** (session_01VDmQu8LB2RumAAcDARvJQY, `claude/liv-review`): Godkendt af brugeren. **Den har "main er åben for dig".** Tre røde tests skal være grønne først: `liv-celle` (trykket på Golgi, testen er rettet), `opdagelser` (Huygens-klik, belastet maskine) og `kosmos` ("supernova: kortet med trådene frigives", 17 → 20). Den henter `main` ind og kører dem igen.

Merget i aften: Låsen L1 (PR #1144, kun med `?laas`), Curie C8 (PR #1145, bogen er hel) og batteriet fra Blender til alle (PR #1146). Testen `opdagelser` er delt i `opdagelser` og `opdagelser-2` (Ørsted, Curie, Einstein og Bohr).

## Køen (højst tre arbejdssessioner ad gangen)
1. **Låsen L2** ([prompten](prompt-kvantecomputer-laasen-2.md)), delt fra starten: **L2a** (trin 4-5, modeller og scene) og **L2b** (laboratoriet, opsamlingen, nyheden, frem for alle). Først en anmodning om `www.nsa.gov` med `update_environment` (brugerens svar nr. 5 i drejebogen: nyheden kun med NSA's egen side og en uafhængig kilde, ellers udelades den). Derefter L3.
2. **Ørsteds overskrift**, kun hvis brugeren siger ja (se nedenfor).
3. **Væsken i Liv** ([prompten](prompt-liv-vaeske.md)), når cellen er merget.
4. **Blender, én ad gangen:** "Atomets toner", så "Gennem bakken" ([review-visuelt.md](review-visuelt.md) nr. 4) og til sidst Millers glasopstilling med en drejebog, brugeren ser først ([køen](plan-grafisk-loeft.md)). De to første kan ikke køre samtidig med Låsen (samme spor).
5. **Småting:** Scenen Sort hul inde i Gåderne kan stadig fryse kort (`VENT_SHADERE` i `js/gaader/scene.js`). "Næste skridt" dækker pæren i batteriet på telefon på højkant (Åbne punkter).

## Spørgsmål til brugeren, ét ad gangen
**Stillet og ikke besvaret:** Brugeren spurgte, hvad "Midt i timen" betyder hos Ørsted (undervisningstimen). Skal den rettes til "Midt i undervisningen", med "Ørsted er i gang med at undervise." først i trin 1? Stederne: `js/data/forloeb/oersted.js` (trin `kreds`), fanen `s1` i `js/data/opdagelser/oersted.js`, og testene, der nu ligger i `opdagelser-2.mjs`. Overskriften skal kunne være på en telefon.

**Derefter:** introen på pc (før: 1.680 ms ved Gåderne, 548 ms ved bøgerne, 42 billeder/s ved det sorte hul; den første tur efter opdateringen tæller mest), og så kvantecomputeren og Låsen på Tab A11 (`?maal&laas#kvante`). Alle links står i [AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V). **Spørg ikke igen om:** demoen, cellen, batteriet, de fem spørgsmål om kvantecomputeren, lydknappen i introturen, Einsteins sætning og GPS-sætningen.

**Valgt af sessionerne eller orkestratoren, kan ændres af brugeren:** Curies link "Hvad vidste Marie Curie om det?", undersøgelsen fra 1995 som "måske" og citatets sprog som "et andet sprog" (fortalt brugeren), kvantecomputerens form og skilte i K2, afbryder og lampe i batteriets kreds hele tiden, og Låsens udseende og valgene til trin 1-3.

## Oversigterne
- **Burn down** ([Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`): opdateret kl. 21.20 dansk tid. Mangler: brugerens ja til cellen og batteriet (fjern de to rækker i "Venter på dig"), og at L1, C8 og batteriet er færdige. Ret `OPGAVER`, `LOG` og `OPDATERET` med `edit_version`. De færdige rækker skal stå før de andre, for bjælken tæller rækkerne.
- **Linksamlingen** er opdateret med batteriet, kvantecomputeren og introen på pc. Mangler: Curies bog og Låsen (`?laas#kvante`).

## Version 1
Brugeren har lukket for nye emner efter kvantecomputeren og kryptering ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og [Før vi deler](foer-vi-deler.md). Carbonatomet i introturen, bogen om Lehmann og resten af det visuelle eftersyn startes ikke uden et ja. **Spørg, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges?

**Brugerens regler:** Blender er standard for ny grafik (skriv det i hver prompt). Lad intet stå stille på et svar om natten: vælg det forsigtige, skriv "valgt af orkestratoren, kan ændres af jer", og saml valgene til om morgenen. Nye spor, nye bøger og en ny Blender-model som standard venter altid på brugeren. Stopper tilladelsessystemet en merge, så spørg brugeren, og nævn grenen og `main`.
