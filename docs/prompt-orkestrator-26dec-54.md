# Prompt: Orkestrator (54)

*Forberedt af orkestrator (53), session_01VDmQu9Gw5hzWeahusAwxm6, 26. december 2026 kl. ca. 22.25 dansk tid. **Model: Opus. Effort: medium.** (53) er led 6 af 8, så (54) bliver led 7. Led 8 kan ikke bestille tjek, så (54) skal beholde sine tjek, til brugeren selv starter en ny orkestrator.*

Navngiv chatten "Orkestrator (54)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_events` (altid `limit` 10 eller mindre), `get_environment` og `update_environment` (svaret viser hele listen over domæner tre gange), `get_session` og `lige-nu.md` fylder mest.

**Ved overtagelsen:** Bestil dine egne tjek (et almindeligt højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`). Send sessionerne under "Kører" dit id. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

**Ugegrænsen:** 75 % var brugt 26. december kl. ca. 17.40 dansk tid. Den nulstilles 31. december kl. 22.

## Kører
1. **Skiltene i Batteriet** (session_01VDmQuBoasJ4yUmbs5A5ff4, `claude/batteri-skilte`). Brugeren skrev selv "Dæmp skæret" dér kl. 22.16, og det tages med. Den merger selv. **Når den er merget:** skriv det til målesessionen, så den spørger, om et stykke af "i" i "Skillevæg" stadig mangler på pc'en (Ctrl+F5). Spørg ikke selv også. Hjælper rettelsen ikke, er skrifttypen (Segoe UI på Windows) den næste mistanke, ikke undersøgt.
2. **Ordbogen** (session_01VDmQuBa5moHzfkXnnedNfZ, `claude/ordbog-betahenfald`, spor Småting, high, [prompt](prompt-ordbog-betahenfald.md)). Vis brugeren de færdige tekster.
3. **Miller PR 1** (session_01VDmQu7LgWfXjXr18DG8Cb5, `claude/miller-1`, spor Molekyler, xhigh, [prompt](arkiv/prompt-miller-1.md)). `dosequis.colorado.edu` er åbnet.
4. **Prøven med sønnen** (session_01VDmQuBSnjMeJMchBhnvze2, Opus medium, [prompt](prompt-proeven-soen.md)) og **Målingerne** (session_01VDmQuADQ3f78FygnDtCue5, Sonnet medium, [prompt](prompt-maalinger.md)). Brugeren taler med dem direkte, så de skal **ikke** skubbes i gang, når de er stille. De sender fund: læg rettelserne i køen. De tæller ikke som arbejdssessioner.

"Se introen" er merget (PR #1173), vist til brugeren og arkiveret.

## Brugerens svar 26. december kl. ca. 22.20
"1) gå med din anbefaling 2) start en session med konkrete spørgsmål du gerne vil have svar på. 1 ad gangen. 3) Lav en konkret session (evt sonnet) til at instruere mig og modtage måling / feedback. 4) hvad er det med forbedringer af Liv? Det kan vi da evt tage med hvis det ikke er alt for stort."
- 1 er Miller (alle fem valg efter anbefalingen). 4: Liv PR 4 (lille) er taget med i køen.

## Spørgsmål til brugeren, ét ad gangen
1. **Stillet 26. december kl. ca. 22.25:** "Skal proteinet og ribosomet (Liv PR 3) bygges efter 31. december, eller skal de vente til efter version 1?" (anbefaling: efter 31. december). Ved ja: skriv prompten efter [review-liv.md](review-liv.md) PR 3 (Opus xhigh).
2. Filmen over Olympus Mons: stillet kl. 20.10, ikke besvaret. Anbefalingen er at vente, til version 1 er prøvet ([planen](plan-olympus-film.md)). Der er ikke ja til mere end prøve 1 og 2. Spørg først igen, når version 1 er prøvet.
3. Adgang til `www.nsa.gov` til én sætning i Låsens "Ærligt talt".

**Valgene, der skal fortælles brugeren,** står i [prompten til (50)](prompt-orkestrator-26dec-50.md) under "Valgt af sessionerne eller orkestratoren".

## Køen
1. Miller PR 2 (Blender) og PR 3 (indgangen i turen), hver sin session, når PR 1 er merget.
2. Liv PR 4 ([prompt](prompt-liv-4.md)), når Miller er færdig (samme spor).
3. Rettelser fra prøverne og målingerne. De går forud for Liv.
4. Låsen L3 (eftersyn af begge kvanteture), når sønnen har prøvet dem.
5. Liv PR 3, kun ved ja.

**Et ja, der sendes videre, tæller ikke** i en session, hvor tilladelsessystemet har afvist noget. Brugeren skal svare direkte i den chat. Afvises en merge, så gå ikke uden om det.

## Oversigterne
- **Burn down** ([Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`): 23 af 26 færdige. Ret `OPGAVER`, `LOG` og `OPDATERET` med `edit_version`. De færdige rækker skal stå først.
- **Linksamlingen** ([AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V), et Claude Doc) mangler Curies bog, Låsen og Atomets toner.

## Version 1
Der er lukket for nye emner ([køreplanen](koereplan.md)). Når køen er tom, kommer resten af prøverne og [Før vi deler](foer-vi-deler.md). **Spørg, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges?

**Brugerens regler:** Blender er standard for ny grafik (skriv det i hver prompt). Lad intet stå stille på et svar om natten: vælg det forsigtige, skriv "valgt af orkestratoren, kan ændres af jer", og saml valgene til om morgenen. Nye spor, nye bøger og en ny Blender-model som standard venter altid på brugeren.
