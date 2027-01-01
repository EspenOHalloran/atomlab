# Prompt: Orkestrator (60)

*Forberedt af orkestrator (59), session_01VDmQu9Mi5Z3ihgG15wnms9, 1. januar 2027. **Model: Opus. Effort: medium.** (59) er led 4 af 8 og kan selv starte (60). (60) startes, når (59) når 250.000 tokens.*

Navngiv chatten "Orkestrator (60)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_events`, `get_session`, `list_sessions`, `git branch -r`, `plan-olympus-film.md`, målefilen og `orkestrator-status.md` fylder mest. Brug `grep` og `cut`.

**Ved overtagelsen:** Kører der noget, så bestil et tjek og to sikkerhedstjek (ellers ingen). Send dit id til de kørende sessioner og til (59). Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Lige nu (1. januar 2027 kl. 20.45)
- **Kører:** Solsystemet · Olympus-filmen 3b: siden regnes, session_01VDmQuAfHXNiLEGK1C4HPRA (gren `claude/olympus-film-3b`, [prompten](prompt-olympus-film-3b.md)). Siden er tidligst færdig ca. kl. 1 i nat. Session 3 (session_01VDmQuAvGvp7XnnUoQboVq7, #1255 merget) regner åbningen færdig ca. kl. 22.35: arkivér den bagefter. Send brugeren begge klip.
- **Færdige klip, sendt til brugeren 1. januar, ingen af dem er besvaret endnu:** klippevæggen (kl. 13.50, #1247 og #1249), op over kanten (kl. 17.30) og sletten (kl. 20.40, begge #1253). Brugerens go til hele filmen: "Kan den laves 1 session ad gangen? Så må du gerne fortsætte." ([planen](plan-olympus-film.md)). Billederne gemmes på grenen `claude/olympus-film-billeder`, som aldrig merges.
- **Session 4 (samlingen):** Pladsen er besvaret 1. januar: "Ja, læg den ved Olympus Mons på Mars" (med en knap, man selv trykker på). Lyden er også besvaret: "Ja, rolig lyd med svag vind og dybe toner" (følger lydindstillingen i AtomLab). **Start session 4, så snart 3b er merget** (også om natten).
- **Volt og ampere:** PR 1 er målt (#1243, "Jeg synes det var super"). **PR 2 (bremsen og watt) er merget** (#1246) efter brugerens "Byg næste del". Linket og fire ting at se efter er sendt til brugeren 1. januar kl. ca. 10.30 (punkt X i [ikke-afproevet.md](ikke-afproevet.md)). Ikke besvaret endnu. **PR 3 (derhjemme, [prompten](prompt-volt-3.md)) kører:** session_01VDmQuBYZVQwz2VdepDoAFh (Opus xhigh), startet kl. 22.30 efter brugerens "Start også forløbet med watt eller hvad der var". Kommer der fund om PR 2, så send dem dertil.
- **Ild og kasserne er målt** (#1243): 509 ms (før 498) og 181 ms (før 220). Brugeren: "Jeg så ingen hak". Målesessionen er arkiveret.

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
- **Filmen over Olympus Mons:** ja til hele filmen 1. januar 2027 (se "Lige nu").

## Venter på brugeren
1. **Målingerne på Tab A11 er færdige** (se "Lige nu"). Punkt R, T og U mangler kun "Med din søn".
2. **Prøven med sønnen.** (55) har foreslået fem krav til version 1: introturen, forsiden, "Dit første atom", "Hvor kommer strømmen fra?" og kvanteturene. Brugeren har ikke svaret på forslaget.

## Køen
1. Volt og ampere PR 4, efter et nyt go. Olympus-filmen, session 3-4.
2. Rettelser fra prøven.
3. Låsen L3 (eftersyn af begge kvanteture), når sønnen har prøvet dem. Det er den sidste opgave på burn down.
4. Hele testsamlingen, før version 1 kaldes færdig.
- **Små fund, der ikke haster:** Batteriets skilte om køen ligger oven i hinanden på telefonen i trin 1, og testen `strom-blender` har samme svaghed, som `batteri-blender` havde (begge i [åbne punkter](lige-nu/aabne-punkter.md)).

## Spørgsmål til senere, ét ad gangen
- Filmen over Olympus Mons ([planen](plan-olympus-film.md)): pladsen og lyden er besvaret. Længden er sat til 45 sekunder.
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
