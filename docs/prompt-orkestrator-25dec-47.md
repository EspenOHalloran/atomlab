# Prompt: Orkestrator (47)

*Forberedt af orkestrator (46), session_01VDmQu9UPA6UnmN2zX4vtoK, 25. december 2026 kl. ca. 18.25 dansk tid. **Model: Opus. Effort: medium.** (46) er led 7 af 8, og led 8 kan ikke bestille tjek. **Brugeren skal derfor selv starte (47) i en ny chat** (så er den led 1). (46) beholder sine tjek, til (47) har bestilt sine egne.*

Navngiv chatten "Orkestrator (47)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_artifacts`, `list_triggers`, `list_events`, `get_environment`, docs-guiden, burn down, `list_sessions` og billeder fylder meget.

**Ved overtagelsen:** Bestil dine egne tjek (højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`, næste nulstilling er kl. 21.50 UTC), send de kørende sessioner dit id, og bed så (46) slette sine. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Status
- **Demoen er overstået.** Brugeren: "Demo overstået. Gik super. Go on." `main` er åben for én ad gangen. Send "main er åben for …" til den næste, når den forrige er merget.
- **Merget 25. december efter demoen:** K1 (#1130, kun `?kugle#kvante`), idéerne og prompterne (#1131) Curie C6 (#1132) og Batteriet i Blender (#1133, kun `?batteri=blender#batteri`). Batteriet gøres først til standard efter målingen og brugerens ja (lille opgave, `?batteri=gammel` skal give det gamle). Måling på Tab A11: [nyt bord](https://espenohalloran.github.io/atomlab/?maal&batteri=blender#batteri) og [gammelt](https://espenohalloran.github.io/atomlab/?maal#batteri).

## Kører
1. **Curie C7:** session_01VDmQuA1k485rr9NeyTGYU1, `claude/curie-c7`. Bygget, arket er godkendt, og `main` er åben for den fra kl. 18.48 dansk tid. Derefter C8 i en ny session (`docs/prompt-curie-9.md`).
2. **Introens rester er merget** (#1134). Venter på brugerens måling på pc'en: https://espenohalloran.github.io/atomlab/?maal#introtur (vælg Høj på startkortet, se hele turen, tryk Kopiér). Før: 1.680 ms ved Gåderne, 548 ms ved bøgerne, 42 billeder/s ved det sorte hul. Den første tur efter opdateringen er den vigtigste måling (browseren gemmer shaderne). Rest til Småting: Scenen Sort hul inde i Gåderne kan stadig fryse kort (`VENT_SHADERE` i `js/gaader/scene.js`).
3. **Kvantecomputeren K3b:** session_01VDmQu9GZX5QnxsQgY3FaNA (startet kl. 19.05 dansk tid, `claude/kvantecomputer-k3`, `docs/prompt-kvantecomputer-3b.md` på grenen). Hele turen i 5 trin og laboratoriet er bygget. Mangler: faktatjek, hele testsamlingen, billeder, dokumenter og arket til orkestratoren. Gør turen synlig for alle (`?kugle` er væk på grenen), så se arket før merge, og åbn først `main` efter C7. **Magne-kortet er afgjort (valgt af orkestratoren, kan ændres af brugeren):** kun det, der er læst i en kilde, ikke "2027" fra et søgeresultat. Vil brugeren have det med, så anmod om `qunorth.com` og `quantum.microsoft.com`. Måling af K2 på Tab A11: https://espenohalloran.github.io/atomlab/?maal&kugle#kvante (virker, til K3 er merget).
4. **Cellen i Liv:** session_01VDmQuAKTuuZKse9e5kM2FW, `claude/liv-review`. Venter på brugerens måling på Tab A11: [En ny celle til Liv](https://claude.ai/artifact/4aCKY5RGWuJr1ALgz2sizJ). Godt nok: mindst 50 billeder/s, og lige så glat som "I dag". Tjek efter mergen, at `docs/ikke-afproevet.md` er under ca. 5 KB.

**Valgt af orkestratoren, kan ændres af brugeren:** maskinens form i K2 og skiltet med "grader over det koldeste, noget kan blive" (og °C på de to øverste plader), og at afbryder og lampe er i batteriets kreds hele tiden.

## Køen (højst tre arbejdssessioner ad gangen)
1. **Curie C8,** når C7 er merget. Tag linket fra Bohrs svarsedler til "to qubits" med (ønsket af K3, ligger i Videnskabsfolkenes filer), når K3 er merget.
2. **Låsen L1-L3**, når K3 er merget ([drejebogen](drejebog-kvantecomputer.md)). Før L2: anmodning om `www.nsa.gov`. Brugeren er mindet om prøven af "Atomets toner" og "Gennem bakken" (én gang, 25. december).
3. **Væsken i Liv** ([prompten](prompt-liv-vaeske.md)), når cellen er merget.
4. **Blender, én ad gangen, efter Batteriet, go 25. december:** "Atomets toner", så "Gennem bakken" ([review-visuelt.md](review-visuelt.md) nr. 4) og til sidst Millers glasopstilling med en kort drejebog, brugeren ser først ([køen](plan-grafisk-loeft.md)). Må ikke køre samtidig med K3, for begge er i sporet Kvantefysik.

**Nye idéer fra brugeren 25. december** (kun noteret i [ideer.md](ideer.md), ikke i version 1): flyv med Ingenuity på Mars, og spænding, strømstyrke, effekt og Ohms lov i 3D.

## Spørgsmål til brugeren, ét ad gangen
**Åbne:** målingen af cellen på Tab A11, og derefter batteriet, introen på pc og kvantecomputeren. **Spørg ikke igen om:** demoen, merge af batteriet, de fem spørgsmål om kvantecomputeren, lydknappen i introturen, Einsteins sætning og GPS-sætningen.

## Mangler
- **Burn down** ([Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`): `read_artifact` og så `edit_version` af `OPGAVER`, `LOG` og `OPDATERET`. Mangler introens scener (#1128, #1129), K1, C6 og det, der er merget siden.
- **Linksamlingen** ([AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V), Claude Docs, projekt `869ecd76-99b4-4a42-93f8-1b982fb70a00`, node `2dd89ad8-115c`): tilføj batteriets adresse og de nye målinger.

## Version 1
Brugeren har lukket for nye emner efter kvantecomputeren og kryptering ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og [Før vi deler](foer-vi-deler.md). Carbonatomet i introturen og resten af det visuelle eftersyn startes ikke uden et ja. **Spørg, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges?

**Brugerens regler:** Blender er standard for ny grafik (skriv det i hver prompt). Lad intet stå stille på et svar om natten: vælg det forsigtige, skriv "valgt af orkestratoren, kan ændres af jer", og saml valgene til om morgenen. Nye spor, nye bøger og en ny Blender-model som standard venter altid på brugeren. Stopper tilladelsessystemet en merge, så spørg brugeren, og nævn grenen og `main`.
