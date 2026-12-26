# Prompt: Orkestrator (52)

*Forberedt af orkestrator (51), session_01VDmQuBbEiTVKdoG2gabuH9, 26. december 2026 kl. ca. 12.30 dansk tid og rettet ved skiftet kl. ca. 17.40. **Model: Opus. Effort: medium.** (51) er led 4 af 8, så (52) bliver led 5.*

Navngiv chatten "Orkestrator (52)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `get_session`, `archive_session`, `list_triggers` og `lige-nu.md` fylder mest.

**Ved overtagelsen:** Bestil dine egne tjek (et almindeligt højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), men kun hvis noget kører. Send de sessioner, der står under "Kører", dit id. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Kører
1. **Olympus Mons-filmen, prøve 2** (session_01VDmQu9U64N6DBNajFDXuo7, `claude/olympus-film-proeve-2`, xhigh, startet 26. december kl. 17.38 dansk tid): åbningen med hele bjerget i morgengry og sten tæt på. Den venter på at få dit id. Den merger selv (kun dokumenter, prøvefiler og scripts). Rendering tager timer, så stilhed er normalt. Når den er færdig: se billederne selv, vis dem med `SendUserFile`, og stil spørgsmål 2 nedenfor.
2. **Skiltene i Batteriet** (session_01VDmQuBoasJ4yUmbs5A5ff4, `claude/batteri-skilte`): færdig og pushet uden PR, venter på brugerens svar nedenfor. Merger main ind og kører `--ændret` igen, når den får go.

**Færdigt hos (51):** Atomets toner og Gennem bakken fra Blender til alle (PR #1162, brugerens ja) og Uranus' flyby med syv stop, nordpolen og Ariel (PR #1163, brugerens ja) og den første prøve af Olympus Mons-filmen (PR #1165, vist til brugeren).

**Et ja, der sendes videre, tæller ikke** i en session, hvor tilladelsessystemet har afvist noget. Brugeren skal svare direkte i den chat. Afvises en merge, så gå ikke uden om det.

## Brugerens ønske: Olympus Mons
- 26. december: "Ville det være muligt at lave en super fed flyby af Olympus mons I blender? Super flot, super realistisk?" Inspirationen er sangen "Bird Dream of the Olympus Mons" af Pixies. "Det skal være flot og rigtig fedt. Og lærerigt." Musik og tekst må ikke bruges eller citeres.
- "Xhigh eller max er ok til Olympus mons." (51) har sagt: xhigh som udgangspunkt, max kun ved et svært problem, og så siges det til brugeren.
- **Prøve 1** ([planen](plan-olympus-film.md)): Klippet og skrænten er bedst, siden ligner klitter. Efter den spurgte (51): "Skal jeg få lavet én prøve til af Olympus Mons, med åbningen med hele bjerget og sten tæt på?" Brugeren svarede "Ja" 26. december.
- **Der er kun ja til prøve 2.** Hele filmen er en undtagelse fra "lukket for nye emner" og kræver brugerens ja. En film på 45 s er regnet til ca. 12 timers rendering og ca. 12 MB til tablet, uden sten. (51) har anbefalet 45 s, hvis åbningen lykkes, og ellers at stoppe.

## Spørgsmål til brugeren, ét ad gangen
1. **Stillet flere gange, ikke besvaret:** "Når du drejer batteriet lidt på pc'en: Mangler de samme stykker af bogstaverne hele tiden, eller flytter hullerne sig?" *Samme stykker:* lad sessionen merge, og bed brugeren se efter. *Hullerne flytter sig:* det er nok ikke skiltene. Bed brugeren skifte Grafik til Normal i hjælpen (?) og se, om det forsvinder.
2. **Når prøve 2 er vist:** Skal hele filmen laves? Derefter ét ad gangen: hvor den skal bo, længden og lyden (planens "Spørgsmål til jer").
3. **Millers drejebog** ([drejebog-miller.md](drejebog-miller.md)): valgene i afsnit 3, og adgang til `dosequis.colorado.edu`.
4. Adgang til `www.nsa.gov` (`update_environment`) til én sætning i Låsens "Ærligt talt".
5. Liv PR 3 ([review-liv.md](review-liv.md)).

**Prøver brugeren skal lave:** Uranus' flyby på Tab A11 (er turen for lang?), introen og Sort hul på pc, og kvantecomputeren, Låsen og Liv på Tab A11 ([Ikke afprøvet](ikke-afproevet.md)).

**Valgene, der skal fortælles brugeren,** står samlet i [prompten til (50)](prompt-orkestrator-26dec-50.md) under "Valgt af sessionerne eller orkestratoren".

## Køen
1. Filmen over Olympus Mons, hvis brugeren siger ja.
2. Millers glasopstilling, når drejebogen er godkendt (2-3 PR'er).
3. Låsen L3 (eftersyn af begge ture), når sønnen har prøvet dem.

## Oversigterne
- **Burn down** ([Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`): 22 af 24 færdige, ikke rettet af (51). Ret `OPGAVER`, `LOG` og `OPDATERET` med `edit_version`. De færdige rækker skal stå først.
- **Linksamlingen** ([AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V), et Claude Doc) mangler Curies bog, Låsen og Atomets toner.

## Version 1
Der er lukket for nye emner ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og [Før vi deler](foer-vi-deler.md). **Spørg, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges?

**Brugerens regler:** Blender er standard for ny grafik (skriv det i hver prompt). Lad intet stå stille på et svar om natten: vælg det forsigtige, skriv "valgt af orkestratoren, kan ændres af jer", og saml valgene til om morgenen. Nye spor, nye bøger og en ny Blender-model som standard venter altid på brugeren.
