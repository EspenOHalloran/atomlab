# Prompt: Orkestrator (53)

*Forberedt af orkestrator (52), session_01VDmQuAN3hFuuyRk6JL9vAM, 26. december 2026 kl. ca. 21.20 dansk tid og rettet ved skiftet kl. ca. 22.20. **Model: Opus. Effort: medium.** (52) er led 5 af 8, så (53) bliver led 6.*

Navngiv chatten "Orkestrator (53)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `get_session`, `list_events`, `archive_session`, `list_triggers` og `lige-nu.md` fylder mest.

**Ved overtagelsen:** Bestil dine egne tjek (et almindeligt højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), men kun hvis noget kører. Send de sessioner, der står under "Kører", dit id. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

**Ugegrænsen:** Den gav advarsel 26. december (75 % brugt kl. ca. 17.40 dansk tid) og nulstilles 31. december kl. 22 dansk tid. Start ikke noget stort før da, medmindre brugeren beder om det.

## Kører
1. **Knappen "Se introen" på forsiden** (session_01VDmQu8TGQnztN6A1aheMng, `claude/intro-knap`, high, spor Småting, startet 26. december kl. 21.15 dansk tid). Brugeren spurgte: "Skal der egentlig være et link til Introen fra forsiden?" og svarede "Ja lav den" på: en lille, rolig knap, der starter hele turen, ingen selvstart, og et link i hjælpen under "Om AtomLab". Den merger selv. Når den er færdig: vis et skærmbillede, og ret burn down.
   *Kl. 21.24 dansk tid:* bygget og pushet. Hele testsamlingen kører (ca. 30 min), derefter PR og merge. Der var ingen PR kl. 22.15, så spørg den, hvis den stadig er stille.
2. **Skiltene i Batteriet** (session_01VDmQuBoasJ4yUmbs5A5ff4, `claude/batteri-skilte`): Brugeren svarede selv i den chat kl. ca. 22.14 med tre billeder og ordene "nu ser der anderledes ud, men stadig forkert". (52) har set billederne: Det samme stykke af "i" i "Skillevæg" mangler i alle tre. (52) har givet go til at merge, når testene er grønne. Rettelsen er et forsøg, til brugeren har set den på sin pc. Hjælper den ikke, er skrifttypen (Segoe UI på Windows) den næste mistanke, ikke undersøgt.

**Færdigt hos (52):** Olympus Mons, prøve 2: åbningen (PR #1167) og stenene (PR #1168). Begge er vist til brugeren.

**Et ja, der sendes videre, tæller ikke** i en session, hvor tilladelsessystemet har afvist noget. Brugeren skal svare direkte i den chat. Afvises en merge, så gå ikke uden om det.

## Brugerens ønske: Olympus Mons
- 26. december: "Ville det være muligt at lave en super fed flyby af Olympus mons I blender? Super flot, super realistisk?" Inspirationen er sangen "Bird Dream of the Olympus Mons" af Pixies. "Det skal være flot og rigtig fedt. Og lærerigt." Musik og tekst må ikke bruges eller citeres.
- "Xhigh eller max er ok til Olympus mons." (51) har sagt: xhigh som udgangspunkt, max kun ved et svært problem, og så siges det til brugeren.
- **Prøve 1 og 2 er lavet** ([planen](plan-olympus-film.md)). Åbningen og stenene er gode nok til filmen. 45 sekunder er regnet til ca. 11 timer og ca. 28 MB.
- **Der er ikke ja til mere.** Hele filmen er en undtagelse fra "lukket for nye emner". (52) har anbefalet at vente, til version 1 er prøvet, og derefter først at lave et kort prøveklip, der flyver lavt over stenene og ud over kanten.

## Spørgsmål til brugeren, ét ad gangen
1. **Stillet 26. december kl. ca. 20.10, ikke besvaret:** "Skal filmen vente, til version 1 er prøvet, eller vil du have prøveklippet nu?" (anbefaling: vent). Siger brugeren ja til filmen: hvor den skal bo, længden, lyden og det blå bånd (planens "Spørgsmål til jer").
2. **Batteriet, når rettelsen er merget:** "Mangler der stadig et stykke af 'i' i Skillevæg på pc'en?" (Ctrl+F5 først). Spørg ikke mere, om hullerne flytter sig: det er besvaret med billeder.
3. **Millers drejebog** ([drejebog-miller.md](drejebog-miller.md)): valgene i afsnit 3, og adgang til `dosequis.colorado.edu`.
4. Adgang til `www.nsa.gov` (`update_environment`) til én sætning i Låsens "Ærligt talt".
5. Liv PR 3 ([review-liv.md](review-liv.md)).

**Prøver brugeren skal lave:** Uranus' flyby på Tab A11 (er turen for lang?), introen og Sort hul på pc, og kvantecomputeren, Låsen og Liv på Tab A11 ([Ikke afprøvet](ikke-afproevet.md)).

**Valgene, der skal fortælles brugeren,** står samlet i [prompten til (50)](prompt-orkestrator-26dec-50.md) under "Valgt af sessionerne eller orkestratoren".

## Køen
1. **Betahenfald, alfahenfald og den svage kernekraft i ordbogen** ([prompten](prompt-ordbog-betahenfald.md), Opus, high). Brugeren sagde "Ja" 26. december kl. ca. 22.07. Bagefter bad brugeren om, at det også forklares, hvorfor det hedder alfa og beta (står i prompten). **Ikke startet.** Start den, når `claude/intro-knap` er merget (samme spor), og vis brugeren de færdige tekster.
2. Millers glasopstilling, når drejebogen er godkendt (2-3 PR'er).
3. Låsen L3 (eftersyn af begge ture), når sønnen har prøvet dem.
4. Filmen over Olympus Mons, kun hvis brugeren siger ja.

## Oversigterne
- **Burn down** ([Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`): 22 af 25 færdige, rettet af (52) 26. december kl. 21.20. Ret `OPGAVER`, `LOG` og `OPDATERET` med `edit_version`. De færdige rækker skal stå først.
- **Linksamlingen** ([AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V), et Claude Doc) mangler Curies bog, Låsen og Atomets toner.

## Version 1
Der er lukket for nye emner ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og [Før vi deler](foer-vi-deler.md). **Spørg, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges?

**Brugerens regler:** Blender er standard for ny grafik (skriv det i hver prompt). Lad intet stå stille på et svar om natten: vælg det forsigtige, skriv "valgt af orkestratoren, kan ændres af jer", og saml valgene til om morgenen. Nye spor, nye bøger og en ny Blender-model som standard venter altid på brugeren.
