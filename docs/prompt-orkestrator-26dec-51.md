# Prompt: Orkestrator (51)

*Forberedt af orkestrator (50), session_01VDmQu9vjBgj9bmBDaMPt5Q, 26. december 2026 kl. ca. 06.30 dansk tid og rettet ved skiftet. **Model: Opus. Effort: medium.** (50) er led 3 af 8, så (51) bliver led 4.*

Navngiv chatten "Orkestrator (51)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `get_session`, `archive_session`, `list_triggers` og oversigtsfilen `lige-nu.md` fylder mest. Grenlisten fra den første `git fetch` skal ikke skrives ud.

**Ved overtagelsen:** Bestil dine egne tjek (et almindeligt højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), men kun hvis noget kører. (50) har slettet alle sine tjek. Send skiltene i Batteriet dit id. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Kører
1. **Ingen bygger lige nu.** Gennem bakken er færdig og merget (PR #1160), kun med `?bakke=blender`.
2. **Skiltene i Batteriet** (session_01VDmQuBoasJ4yUmbs5A5ff4, `claude/batteri-skilte`): færdig og pushet uden PR, venter på brugerens svar nedenfor. Merger main ind og kører `--ændret` igen, når den får go.

Færdigt hos (50): Låsen (PR #1156, brugeren sagde selv ja i dens chat) og Atomets toner (#1158, kun med `?toner=blender`).

**Et ja, der sendes videre, tæller ikke** i en session, hvor tilladelsessystemet har afvist noget. Brugeren skal svare direkte i den chat. Afvises en merge, så gå ikke uden om det.

## Spørgsmål til brugeren, ét ad gangen
0. **Stillet sidst, 26. december:** Brugeren spurgte "Indeholder uranus' flyby alle relevante stop". Svaret var: ja, næsten. De fem stop (månerne, året, Miranda i 1986, ringene og Uranus' skygge) dækker det vigtigste, men **nordpolens lyse kappe** er det eneste sted i Uranus' liste, turen springer over. Spørgsmålet er: "Skal Uranus' flyby have et sjette stop ved nordpolen?" Anbefaling: ja, som stop 2 (i dag), før stoppet, der kører året tilbage til 1986. Teksten findes i `STED_STOP.nordpol` i `js/data/sider/uranus.js`. Det er en lille PR i sporet Solsystemet: tjek flybyens test, og at turen ikke bliver for lang. Titania og Ariel er med vilje ikke stop. **Byg det ikke uden et ja.** Vent med spørgsmålene nedenfor, til det er besvaret.
1. **Stillet flere gange, ikke besvaret:** "Når du drejer batteriet lidt på pc'en: Mangler de samme stykker af bogstaverne hele tiden, eller flytter hullerne sig?" *Samme stykker:* lad sessionen merge, og bed brugeren se efter. *Hullerne flytter sig:* det er nok ikke skiltene. Bed brugeren skifte Grafik til Normal i hjælpen (?) og se, om det forsvinder.
2. **Skal alle have Atomets toner fra Blender?** (stillet sammen med nr. 3, ikke besvaret) Billedet er sendt. Anbefaling: ja, hvis https://espenohalloran.github.io/atomlab/?maal&toner=blender&forloeb=toner#kvante kører glat på Tab A11. Hakker den, så behold kun den dæmpede trappe. Skiftet er en lille PR.
3. **Skal alle have Gennem bakken fra Blender?** Billedet er sendt. Samme anbefaling og samme lille PR: https://espenohalloran.github.io/atomlab/?maal&bakke=blender&forloeb=bakken#kvante. Hakker den, så behold kun bakken af lys.
4. **Millers drejebog** ([drejebog-miller.md](drejebog-miller.md), skrevet 24. december): valgene i afsnit 3, og adgang til `dosequis.colorado.edu`.
5. Adgang til `www.nsa.gov` (`update_environment`) til én sætning i Låsens "Ærligt talt".
6. Liv PR 3 ([review-liv.md](review-liv.md)).

**Prøver brugeren skal lave:** Introen og Sort hul på pc, og kvantecomputeren, Låsen og Liv på Tab A11 ([Ikke afprøvet](ikke-afproevet.md)). (50) har anbefalet at begynde på prøverne nu med punkt A.
**Spurgt og besvaret 26. december:** "Kunne atomerne i atomværkstedet have gavn af blender?" Svaret var nej: kuglerne flytter sig, og skyen er en shader. Et billede af det, der ser fladt ud, er velkomment.

**Valgene, der skal fortælles brugeren,** står samlet i [prompten til (50)](prompt-orkestrator-26dec-50.md) under "Valgt af sessionerne eller orkestratoren".

## Køen
1. Skiftet til alle for Atomets toner og Gennem bakken efter brugerens ja.
2. Millers glasopstilling, når drejebogen er godkendt (2-3 PR'er).
3. Låsen L3 (eftersyn af begge ture), når sønnen har prøvet dem.

## Oversigterne
- **Burn down** ([Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`): rettet kl. 07.20, 22 af 24 færdige. Ret `OPGAVER`, `LOG` og `OPDATERET` med `edit_version`. De færdige rækker skal stå først.
- **Linksamlingen** ([AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V), et Claude Doc, rettes med Claude Docs-værktøjerne) mangler Curies bog, Låsen og Atomets toner.

## Version 1
Der er lukket for nye emner ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og [Før vi deler](foer-vi-deler.md). **Spørg, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges?

**Brugerens regler:** Blender er standard for ny grafik (skriv det i hver prompt). Lad intet stå stille på et svar om natten: vælg det forsigtige, skriv "valgt af orkestratoren, kan ændres af jer", og saml valgene til om morgenen. Nye spor, nye bøger og en ny Blender-model som standard venter altid på brugeren.
