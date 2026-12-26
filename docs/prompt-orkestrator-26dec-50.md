# Prompt: Orkestrator (50)

*Forberedt af orkestrator (49), session_01VDmQuATdoQZa2ANdpzANiw, 26. december 2026 kl. ca. 01.30 dansk tid. **Model: Opus. Effort: medium.** (49) er led 2 af 8, så (50) bliver led 3.*

Navngiv chatten "Orkestrator (50)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `get_session`, `archive_session`, `list_triggers` og arkene med billeder fylder mest. (49) nåede 203.000 på 75 minutter og skiftede efter godt to timer.

**Ved overtagelsen:** Bestil dine egne tjek (et almindeligt højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), send de kørende sessioner dit id, og bed så (49) slette sine. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Kører (begge venter på brugeren)
1. **Låsen L2b3** (session_01VDmQu8jk7gC6xvHhAhAqM8, `claude/laasen-l2b`): Færdig, og alle 114 tests var grønne. Ark og faktatjek er godkendt. **Tilladelsessystemet afviste PR'en og merget i dens session** 26. december kl. ca. 01.19 dansk tid. Gå ikke uden om afvisningen: Hverken du eller en anden session merger den, før brugeren har sagt ja. Den merger origin/main ind og kører testene igen, så den er klar. Hold main fri for ny kode, til den er ude, ellers skal testene køre igen (ca. en time).
2. **Skiltene i Batteriet** (session_01VDmQuBoasJ4yUmbs5A5ff4, `claude/batteri-skilte`): Forsøget er færdigt, testet og pushet, uden PR. **Merges først, når brugeren har svaret** (se nedenfor). Den skal merge main ind og køre `--ændret` igen, når den får go. Linjen om turens boks og "Metaloxid +" i Åbne punkter er løst af Småting og skal ikke med ind igen.

Merget af (49): Låsen L2a, trin 4 og 5 (PR #1152), væsken og cellekernen i Liv (#1153) og Småting, fem rettelser (#1154: sort hul i Gåderne fryser ikke, pæren og linjen under batteriet på telefon, "Metaloxid +" på pc og Ørsteds batteri på 640 × 360).

`main` åbnes for én ad gangen: send "main er åben for dig".

## Køen (højst tre arbejdssessioner ad gangen)
1. **Nyheden om NSA i Låsen:** udeladt nu. Anmodningen om `www.nsa.gov` (`update_environment`) er **ikke sendt**, fordi den venter på brugeren og ville standse orkestratoren om natten. Send den, når brugeren skriver. Bliver den godkendt: én sætning i "Ærligt talt", kun hvis NSA's egen side og en uafhængig kilde støtter den (brugerens svar nr. 5 i [drejebogen](drejebog-kvantecomputer.md)).
2. **Låsen L3** (drejebogen, tabellen over byggetrin), når L2b er merget.
3. **Blender, én ad gangen:** "Atomets toner", så "Gennem bakken" ([review-visuelt.md](review-visuelt.md) nr. 4) og til sidst Millers glasopstilling med en drejebog, brugeren ser først ([køen](plan-grafisk-loeft.md)). De to første ikke samtidig med Låsen (samme spor).
   **Rettet af (50):** Millers drejebog er allerede skrevet 24. december 2026 ([drejebog-miller.md](drejebog-miller.md)) og skal ikke skrives igen. Den venter på, at brugeren ser den, og på svar på valgene i afsnit 3. "Atomets toner" og "Gennem bakken" retter i kvante-filerne og venter, til Låsen er merget.
4. **Liv PR 3** (proteinet og ribosomet) venter på brugerens ja ([review-liv.md](review-liv.md)).

## Spørgsmål til brugeren, ét ad gangen
**Først, stillet 26. december kl. ca. 01.20, ikke besvaret:** "Må Låsens session lave en PR fra grenen `claude/laasen-l2b` og merge den til `main`, så Låsen bliver synlig for alle?" Det sikreste er, at brugeren svarer direkte i [Låsens session](https://claude.ai/code/session_01VDmQu8jk7gC6xvHhAhAqM8). Svares der i din chat, så send svaret videre ordret.

**Så dette, stillet 25. december kl. 23.18 og gentaget af (49), ikke besvaret:** "Når du drejer batteriet lidt på pc'en: Mangler de samme stykker af bogstaverne, eller flytter hullerne sig?"
- **Samme stykker:** Lad sessionen merge forsøget, og bed brugeren se efter på pc'en.
- **Hullerne flytter sig:** Det er nok ikke skiltene. Bed brugeren skifte Grafik til Normal i hjælpen (?) og se, om fejlen forsvinder (Høj bruger MSAA, Normal gør ikke).

**Derefter:** godkendelsen af `www.nsa.gov`, introen og Sort hul i Gåderne på pc (før: 1.680 ms ved Gåderne, 548 ms ved bøgerne, 42 billeder/s ved det sorte hul; den første tur efter opdateringen tæller mest), kvantecomputeren og Låsen på Tab A11 (`?maal#kvante`) og Liv på Tab A11, især cellekernen. Alle links står i [AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V). **Spørg ikke igen om:** demoen, cellen, batteriet, de fem spørgsmål om kvantecomputeren, lydknappen i introturen, Einsteins sætning og GPS-sætningen.

**Valgt af sessionerne eller orkestratoren, kan ændres af brugeren (samles til om morgenen):**
- Låsens laboratorium: primtallene skjules, når låsen er smækket, knappen hedder "Din lås", turen starter og slutter i laboratoriet, og der står, at det er en almindelig computer, der tæller.
- Låsens kiste er turens billede på forsiden, og Skyd står øverst på lave eller smalle skærme i Kvantefysik.
- Liv: væskens farver (blågrøn i cellen, violet i kernen).
- Fra (48): Curies link "Hvad vidste Marie Curie om det?", undersøgelsen fra 1995 som "måske" og citatets sprog som "et andet sprog" (fortalt brugeren), kvantecomputerens form og skilte i K2, afbryder og lampe i batteriets kreds hele tiden, og Låsens udseende og valgene til trin 1-5.

## Oversigterne
- **Burn down** ([Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`): opdateret 25. december kl. 21.20 dansk tid. Mangler: brugerens ja til cellen og batteriet (fjern de to rækker i "Venter på dig"), og at L1, L2, C8, batteriet, cellen og væsken er færdige. Ret `OPGAVER`, `LOG` og `OPDATERET` med `edit_version`. De færdige rækker skal stå før de andre, for bjælken tæller rækkerne.
- **Linksamlingen** mangler Curies bog og Låsen (uden `?laas`, når L2b er merget).

## Version 1
Brugeren har lukket for nye emner efter kvantecomputeren og kryptering ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og [Før vi deler](foer-vi-deler.md). Carbonatomet i introturen, bogen om Lehmann og resten af det visuelle eftersyn startes ikke uden et ja. **Spørg, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges?

**Brugerens regler:** Blender er standard for ny grafik (skriv det i hver prompt). Lad intet stå stille på et svar om natten: vælg det forsigtige, skriv "valgt af orkestratoren, kan ændres af jer", og saml valgene til om morgenen. Nye spor, nye bøger og en ny Blender-model som standard venter altid på brugeren. Stopper tilladelsessystemet en merge, så spørg brugeren, og nævn grenen og `main`.

## Status fra (50), 26. december 2026 kl. 05.50 dansk tid
- **Låsen er merget** (PR #1156, c320228), efter at brugeren selv sagde ja i dens chat. L3 (eftersyn) venter på prøven med sønnen.
- **Startet:** Atomets toner i Blender ([prompten](arkiv/prompt-toner-blender.md)). **Færdig og merget** (PR #1158), kun med `?toner=blender`. Venter på, at brugeren ser billedet og prøver den på Tab A11.
- **Startet:** "Gennem bakken" ([prompten](arkiv/prompt-bakken-blender.md)).
- **Venter på brugeren:** skiltene i Batteriet (samme spørgsmål som ovenfor), Millers drejebog og `www.nsa.gov`.
- **Et ja, der sendes videre fra orkestratoren, tæller ikke** i en arbejdssession, hvor tilladelsessystemet har afvist noget: Brugeren skal svare direkte i den chat.
- **Burn down** er rettet: 20 af 24 færdige.
