# Prompt: Orkestrator (58)

*Forberedt af orkestrator (57), session_01VDmQuAWFZ9WQyidggg8yGj, 31. december 2026. **Model: Opus. Effort: medium.** (57) er led 2 af 8 og kan selv starte (58). (58) startes, når (57) når 250.000 tokens.*

Navngiv chatten "Orkestrator (58)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_events`, `get_session`, `read_artifact`, `git branch -r` og `lige-nu.md` fylder mest.

**Ved overtagelsen:** Kører der noget, så bestil et tjek og to sikkerhedstjek (ellers ingen). Send dit id til chatten om prøven herunder og til (57). Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

**Ugegrænsen** blev nulstillet 31. december kl. 22 dansk tid.

## Lige nu (1. januar 2027 kl. 00.15)
- **Volt og ampere PR 1 er merget** (#1234, [planen](arkiv/plan-volt.md), valg 1-10 kan ændres af brugeren). Linket til Tab A11 (`?maal#volt`) og fem ting at se efter er sendt til brugeren (punkt V i [ikke-afproevet.md](ikke-afproevet.md)). **PR 2 ([prompt-volt-2.md](prompt-volt-2.md), ny session, Opus, xhigh) bygges først, når brugeren har set PR 1 og siger go.** Alle svar står i [drejebogen](drejebog-volt.md).
- **Olympus Mons, prøve 3 (ud over kanten) er merget** (#1240, [dommen](plan-olympus-film.md), [prompten](arkiv/prompt-olympus-kanten.md)). Klippet er sendt til brugeren 1. januar 2027 sammen med ét spørgsmål: Skal hele filmen laves? (58) anbefaler ja, men først efter version 1, og at begynde med klippevæggen tæt på. **Brugerens svar: "Kan den laves 1 session ad gangen? Så må du gerne fortsætte."** Filmen er delt i fire sessioner (planen). Session 1 kører ([prompten](arkiv/prompt-olympus-film-1.md)). Start den næste, når den forrige er merget, og send brugeren hvert klip. Før session 4 spørges om pladsen og lyden.
- **Målinger på Tab A11:** en Sonnet-session, som brugeren selv skriver i ([prompten](arkiv/prompt-maalinger-a11.md)). Skub den ikke i gang. Den melder, når Volt og ampere er målt.
- **Merget:** Hakkene del 2 (#1236: Ild og kasserne i "Pilen på kuglen", ikke Supernova og Neptun) og testen `kvante` (#1237: testen var gammel, koden var rigtig). **Når brugeren har prøvet Volt og ampere, så giv punkt W** i [ikke-afproevet.md](ikke-afproevet.md) (to målinger på Tab A11, ca. 4 minutter, lovet brugeren).
- **Målingerne på Tab A11 er færdige** (#1226, [tallene](maalinger/version-1-2026-12.md)): ingen hak af betydning på Europa og Mars.

## Status
- **Triton er merget** (#1214, del 1 og 2): banen med to pile, besøget, gejserne (kun med "Neptun i 1989"), Neptuns flyby med seks stop og Uranus' runde ikon. Gejserne er i rigtig størrelse og derfor tynde streger på en tablet (kan ændres af jer). Farten på Tab A11 er målt 30. december og er fin efter indlæsningen (punkt U). Pluto har stadig 🤍: Brugeren er spurgt i (55), om det også skal være rundt (ikke besvaret, anbefaling: behold det, fordi Pluto har et hjerte).
- **Iapetus er merget** (#1212). Formen er delvis tegnet (står i "Ærligt talt"), og farten på Tab A11 er målt 30. december og er fin (punkt T).
- **Chats, brugeren selv taler med (skub dem ikke i gang):** Målingerne (session_01VDmQuADQ3f78FygnDtCue5) er arkiveret og afløst af "Prøven · Målinger 2" (se "Lige nu"). Prøven med sønnen (session_01VDmQuBSnjMeJMchBhnvze2). Prøven venter på "Dit første atom": Hvor stoppede eller tøvede han første gang?
- **Merget af (55):** Iapetus (#1212), Millers bord og bakteriepladen fra Blender til alle (#1205), hakkene på månerne og Mars (#1206) og kendte fejl (#1208).

## Brugerens svar hos (55)
- "Ja": Millers bord og bakteriepladen fra Blender er det, alle ser.
- "Lad Introen være som den er": Ret ikke hak i introturen.
- "Ja" (29. december): **Proteinet og ribosomet (Liv PR 3) venter til efter version 1.** Skriv først prompten dér, efter [review-liv.md](review-liv.md) PR 3 (Opus xhigh).

## Brugerens input hos (56)
- **Volt, ampere og watt** (30.-31. december): Brugerens ønske, med undtagelse fra lukningen til version 1. "Ja, byg første del" og "Start volt og ampere". Fem PR'er i alt.
- **Bedre grafik af sig selv på en kraftig tablet** (30. december): kun noteret i [ideer.md](ideer.md).
- **Filmen over Olympus Mons:** Brugeren sagde 1. januar 2027 ja til prøveklip 3 (se "Lige nu"). Hele filmen (ca. 3-4 sessioner og 11 timers regnetid, skøn) er anbefalet at vente, til klippet er set.

## Venter på brugeren
1. **Målingerne på Tab A11 er færdige** (se "Lige nu"). Punkt R, T og U mangler kun "Med din søn".
2. **Prøven med sønnen.** (55) har foreslået fem krav til version 1: introturen, forsiden, "Dit første atom", "Hvor kommer strømmen fra?" og kvanteturene. Brugeren har ikke svaret på forslaget.

## Køen
1. Volt og ampere PR 2, når brugeren siger go.
2. Rettelser fra prøven.
3. Låsen L3 (eftersyn af begge kvanteture), når sønnen har prøvet dem. Det er den sidste opgave på burn down.
4. Hele testsamlingen, før version 1 kaldes færdig.
- **Små fund, der ikke haster:** Batteriets skilte om køen ligger oven i hinanden på telefonen i trin 1, og testen `strom-blender` har samme svaghed, som `batteri-blender` havde (begge i [åbne punkter](lige-nu/aabne-punkter.md)).

## Spørgsmål til senere, ét ad gangen
- Filmen over Olympus Mons ([planen](plan-olympus-film.md)): hele filmen, hvor den skal bo, længden og lyden (spørgsmålene nederst i planen), når prøve 3 er set.
- Adgang til `www.nsa.gov` til én sætning i Låsens "Ærligt talt".
- Når version 1 er færdig: Skal det store 3D-forløb om sammenfiltring bygges?

## Oversigterne
- **Burn down** ([Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`): 28 af 29 færdige (kun Låsen L3 mangler). Ret `OPGAVER`, `LOG` og `OPDATERET` med `edit_version`.
- **Linksamlingen** ([AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V), et Claude Doc) mangler Curies bog, Låsen og Atomets toner.

## Regler, der er lette at glemme
- Der er lukket for nye emner, til version 1 er prøvet ([køreplanen](koereplan.md)). Kendte fejl må orkestratoren selv sætte i gang. Nye spor, nye bøger og en ny Blender-model som standard venter altid på brugeren.
- Blender er standard for ny grafik (skriv det i hver prompt).
- Et ja, der sendes videre, tæller ikke i en session, hvor tilladelsessystemet har afvist noget. Afvises en merge, så gå ikke uden om det.
- Om natten: Lad intet stå stille på et svar. Vælg det forsigtige, skriv "valgt af orkestratoren, kan ændres af jer", og saml valgene til om morgenen.
