# Prompt: Orkestrator (48)

*Forberedt af orkestrator (47), session_01VDmQu8Paf2yE6mCZhd1bnw, 25. december 2026 kl. ca. 21.56 dansk tid. **Model: Opus. Effort: medium.** (47) er startet af brugeren (led 0 af 8), så (47) kan selv starte (48).*

Navngiv chatten "Orkestrator (48)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_artifacts`, `list_triggers`, `list_events`, `get_environment`, docs-guiden (`topic.index`, brug den ikke til en lille rettelse), `git log --merges` over et døgn, `git grep` i alle docs, `list_sessions` og billeder fylder meget. (47) nåede 190.000 på en halv time af den grund.

**Ved overtagelsen:** Bestil dine egne tjek (højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`; nulstilling kl. 21.50 UTC og derefter ca. hver 5. time, slå op), send de kørende sessioner dit id, og bed så (47) slette sine. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Kører
1. **Curie C8 "Om Curie"** (session_01VDmQu8PpJ5pe3fewcoJjJn, `claude/curie-c8`, [prompten](prompt-curie-9.md)): deler først testen `opdagelser` i to og tager linket fra Bohrs svarsedler til kuglen med. Så er bogen hel.
2. **Låsen L1c: test og merge** (session_01VDmQu7GZxLbpb7y6DQ6NZW, `claude/laasen-l1`, prompten `docs/prompt-kvantecomputer-laasen-1c.md` på grenen). Modellerne, scenen og trin 1-3 er lavet i L1 og L1b (arkiveret). Én PR for alle tre. Turen ses kun med `?laas`. Skitsen og valgene til trin 1-3 er godkendt af orkestratoren, kan ændres af brugeren.
3. **Cellen i Liv: merges** (session_01VDmQu8LB2RumAAcDARvJQY, `claude/liv-review`): Målt og godkendt på Tab A11 25. december ("Ja, det var Tab A11, og den føltes lige så glat"; i dag 74 billeder/s, den nye 67). **Den har fået "main er åben for dig"** og merger selv, når `--ændret` er bestået. Tallet 2258 × 1020 er rigtigt for Tab A11 (målesiden ganger skarpheden op til hele skærmens antal punkter).

`main` er åben for én ad gangen. Send "main er åben for dig" til den næste (C8 eller L1c), når cellen er merget.

## Køen (højst tre arbejdssessioner ad gangen)
1. **Låsen L2, så L3**, når L1c er merget. Prompten til L2 skriver L1c. **Før L2:** anmodning om `www.nsa.gov` med `update_environment` ("Jeres svar" nr. 5). **Del L2 i to fra starten** (modeller og scene, så test, faktatjek og merge): L1 og L1b nåede hver ca. 300.000 tokens på under en halv time.
2. **Batteriet fra Blender til alle** ([prompten](arkiv/prompt-batteri-standard.md), Opus, medium): brugerens ja 25. december ("Ja, det nye er pænere og lige så glat"). Start den på den første frie plads.
3. **Væsken i Liv** ([prompten](prompt-liv-vaeske.md)), når cellen er merget.
4. **Blender, én ad gangen** (go 25. december): "Atomets toner", så "Gennem bakken" ([review-visuelt.md](review-visuelt.md) nr. 4) og til sidst Millers glasopstilling med en kort drejebog, brugeren ser først ([køen](plan-grafisk-loeft.md)). De to første er i sporet Kvantefysik og kan ikke køre samtidig med Låsen. Brugeren bør prøve dem først.
5. **Småting:** Scenen Sort hul inde i Gåderne kan stadig fryse kort (`VENT_SHADERE` i `js/gaader/scene.js`).

## Spørgsmål til brugeren, ét ad gangen
**Åbne:** introen på pc (før: 1.680 ms ved Gåderne, 548 ms ved bøgerne, 42 billeder/s ved det sorte hul; den første tur efter opdateringen tæller mest), og derefter kvantecomputeren på Tab A11. Alle links står i [AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V). **Spørg ikke igen om:** demoen, cellen, batteriet, de fem spørgsmål om kvantecomputeren, lydknappen i introturen, Einsteins sætning og GPS-sætningen.

**Valgt af orkestratoren, kan ændres af brugeren:** maskinens form i K2 og skiltet med "grader over det koldeste, noget kan blive" (og °C på de to øverste plader), at afbryder og lampe er i batteriets kreds hele tiden, og Låsens udseende og valgene til trin 1-3 (står i 1b- og 1c-prompten).

## Oversigterne
- **Burn down** ([Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`): opdateret kl. 21.20 dansk tid (15 færdige, 9 tilbage). Mangler: brugerens ja til cellen og batteriet, og de to rækker i "Venter på dig" fjernes. Ret `OPGAVER`, `LOG` og `OPDATERET` med `edit_version`. De færdige rækker skal stå før de andre, for bjælken tæller rækkerne.
- **Linksamlingen** er opdateret med batteriet, kvantecomputeren og introen på pc.

## Version 1
Brugeren har lukket for nye emner efter kvantecomputeren og kryptering ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og [Før vi deler](foer-vi-deler.md). Carbonatomet i introturen og resten af det visuelle eftersyn startes ikke uden et ja. **Spørg, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges?

**Brugerens regler:** Blender er standard for ny grafik (skriv det i hver prompt). Lad intet stå stille på et svar om natten: vælg det forsigtige, skriv "valgt af orkestratoren, kan ændres af jer", og saml valgene til om morgenen. Nye spor, nye bøger og en ny Blender-model som standard venter altid på brugeren. Stopper tilladelsessystemet en merge, så spørg brugeren, og nævn grenen og `main`.
