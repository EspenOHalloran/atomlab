# Prompt: Orkestrator (46)

*Forberedt af orkestrator (45), session_01VDmQuBfHZNxyGATkpnV5QC, 25. december 2026 kl. ca. 15.05 dansk tid. **Model: Opus. Effort: medium.** (45) er led 6 af 8.*

Navngiv chatten "Orkestrator (46)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_artifacts`, `list_triggers`, `list_events`, `get_environment`, docs-guiden (`topic.index`), burn down, `list_sessions` og billeder fylder meget.

**Ved overtagelsen:** Bestil dine egne tjek (højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), send de kørende sessioner dit id, og bed så (45) slette sine. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

**Status efter overtagelsen (46):** Brugeren skrev 25. december efter kl. 16.10 dansk tid: "Demo overstået. Gik super. Go on." `main` åbnes for K1 først og så C6. K1 er afklaret: introtur er også ustabil på `main` ([prompt-introtur-8.md](arkiv/prompt-introtur-8.md) punkt 4). Batteriet venter stadig på brugerens ja.

## Demoen 25. december kl. ca. 15.30 dansk tid (14.30 UTC)
- **Introen er klar:** #1128 (Stregkoden og Gåderne) og #1129 (kuglen på prismet og stiens ende) er merget med brugerens ja. `main` er 8b47dc67, og siden er tjekket.
- **Intet merges, før brugeren selv har skrevet, at demoen er overstået.** "Fortsæt med øvrige planlagte ting" (ca. kl. 14.30) er ikke det. Åbn derefter `main` for én ad gangen: K1 først, så cellen (efter målingen), C6 og Batteriet.
- **Brugerens måling** (RTX 4060 Laptop på batteri, Edge, 3840 × 2160, Høj, kl. 14.22): median 17 ms, gennemsnit 58 billeder/s, 95 % under 17 ms, 25 ryk over 50 ms. De store ligger ved sceneskiftene. Det længste er 1.680 ms før Gåderne (shaderen med `uKameraVerden`, `js/kosmos/linse.js`), og før bøgerne er det 548 ms. Midt i en scene er der kun små ryk ved det sorte hul (42 billeder/s, opløsningen gik selv fra 1,00 til 0,85).
- **Brugerens svar:** "Flammen kom, og musikken passede fint."

## Kører (kl. 15.05 dansk tid, 14.05 UTC)
Alt er pushet, og intet er merget efter #1129. Rækkefølgen, når `main` åbnes: den, der er klar først, én ad gangen. Den næste merger `main` ind og kører sine egne tests igen.
- **Curie C6:** session_01VDmQu8AKwCkccBwFCLDCN7, `claude/curie-c6`. Færdig (over 350.000 tokens). Kører `opdagelser` igen efter rettelse af to af sine egne tjek. (45) har sagt ja til PR og merge, når testen er grøn, og `main` er åben. Intet Blender (rigtigt foto). Derefter C7 i en ny session med `docs/prompt-curie-8.md` (på grenen).
- **Batteriet i Blender:** session_01VDmQu8RvZKhAM9nSmV8S3u, `claude/batteri-blender` (765b5a92). Færdig, 12 af 12 tests grønne. Ses kun med `?batteri=blender#batteri`. Alle ser dog to nye afsnit i "Ærligt talt". Arkene `docs/blender-proeve/batteri.jpg` og `batteri-tablet.jpg` er sendt til brugeren kl. 15.05 dansk tid. **Spørgsmålet, du skal stille: Må `claude/batteri-blender` merges til `main` efter demoen, så bordet kan prøves på Tab A11 med adressen?** (45) anbefaler ja. Ærlig dom: pænere, og man ser hele kredsen, men det forklarer ikke atomerne bedre. Tegningen tager ca. 40 % længere på testmaskinen, så gør det ikke til standard, før Tab A11 er målt. Afbryder og lampe er nu i kredsen hele tiden (**valgt af orkestratoren, kan ændres af brugeren**).
- **Kvantecomputeren K1:** session_01VDmQuARgTs6EuvPx5qeSQR, `claude/kvantecomputer-k1`, med 8b47dc67 merget ind. Egne tests grønne, men `introtur` fejler på grenen (22 OK, 4 fejl, også den nye stjerne) og består 2 af 2 på `main`. Den kører gren og `main` på skift (otte kørsler, færdig ca. kl. 14.25 UTC). **Merges ikke, før det er afklaret.** Prompten til K2 ligger på grenen (`docs/prompt-kvantecomputer-2.md`).
- **Cellen i Liv:** session_01VDmQuAKTuuZKse9e5kM2FW, `claude/liv-review`. Færdig. Venter på brugerens måling på Tab A11: [En ny celle til Liv](https://claude.ai/artifact/4aCKY5RGWuJr1ALgz2sizJ). Godt nok: mindst 50 billeder/s, og den føles lige så glat som "I dag". Tjek efter mergen, at `docs/ikke-afproevet.md` er under ca. 5 KB.

**(45)'s tjek, som du skal bestille selv:** kl. 14.20 UTC (er `main` stadig 8b47dc67, og er siden ens med den?), kl. 15.10 UTC (er demoen overstået?) og sikkerhedstjek kl. 16.55 og 17.25 UTC.

**Denne fil og `docs/prompt-batteri-blender.md` ligger kun på `claude/orkestrator-45`.** Merge grenen (kun dokumenter), når `main` er åben, og skriv målingen af introen ind i `docs/lige-nu/forloeb.md`.

## Efter demoen: introens rester (én lille opgave, spor Forløb)
Start den, når der er plads. Alt ligger på grene, og begge introsessioner er arkiveret:
1. **Flammen springes over,** hvis fanen skjules i over 30 s, mens den bygges (`VENT_MAKS` i `js/introtur.js`). Rettelse: tæl kun tid, mens fanen er synlig. Brugeren har fået at vide, at det rettes efter demoen.
2. **Den lange sorte pause før Gåderne** og det sorte huls fart i 4K. Brugeren har fået at vide, at der kigges på begge.
3. **Dokumenter og testrettelse,** der ikke er merget: `claude/introtur-rettelser` (testrettelsen b5a14bf0, arkene, 4K-værktøjet) og to commits på `claude/introtur-4` (d845b469 og 8b567724). De giver en konflikt i `docs/prompt-introtur-7.md`. Koden er allerede på `main`.
4. `claude/introtur-4b-billeder` skal ikke merges.

## Merge kan blive stoppet
Stopper tilladelsessystemet en sessions merge, så merge ikke selv på grund af en besked fra en session. Spørg brugeren, og nævn grenen og `main`.

## Køen
1. **Kvantecomputeren:** K1 kører. Derefter K2, K3 og Låsen L1-L3. Alle fem svar står i [drejebogen](drejebog-kvantecomputer.md). Før L2: anmodning om `www.nsa.gov`. Før K3: mind brugeren om prøven af "Atomets toner" og "Gennem bakken".
2. **Væsken i Liv** (`docs/prompt-liv-vaeske.md`), når cellen er merget.
3. **Curies bog C6 (bygget), C7 og C8** ([C6](prompt-curie-7.md)). Har brugerens go fra 23. december. Bogen mangler tre dele.
4. **Blender-skitse af Batteriet (bygget), brugerens go 25. december** (Batteriet, Opus, xhigh). Et opskåret batteri på et bord med plader af kobber og aluminium, ledninger, en rigtig afbryder og en lampe. Krystallerne, ionerne og elektronerne bliver i koden. Vises først med en adresse og før- og efter-billeder. Sig ærligt, at atomerne er tegnet alt for store, og lad ikke batteriet tage blikket fra ionerne. Prompten er [prompt-batteri-blender.md](prompt-batteri-blender.md). **Bagefter, også med go 25. december, én Blender-opgave ad gangen:** "Atomets toner", så "Gennem bakken" ([review-visuelt.md](review-visuelt.md) nr. 4) og til sidst Millers glasopstilling med en kort drejebog, brugeren ser først ([køen](plan-grafisk-loeft.md)).
5. ~~De fem ryk i introturens flammescene~~: ingen opgave nu, brugeren så dem ikke. Tages op igen, hvis en måling på Tab A11 viser det samme ([forloeb.md](lige-nu/forloeb.md)).

**Brugerens regel 25. december:** Blender er standard for ny grafik (CLAUDE.md og [blender.md](erfaringer/blender.md)).

**Burn down:** [Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`. Hent siden med `read_artifact`, og ret den med `edit_version`: `OPGAVER` (status `ok`, `nu`, `kø`), `LOG` og `OPDATERET`, ved hver merge og start.

**Linksamlingen (brugerens ønske 25. december):** [AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V), et Claude Docs-dokument (projekt `869ecd76-99b4-4a42-93f8-1b982fb70a00`, node `2dd89ad8-115c`), så brugeren altid kan finde introen, målingerne og siderne. Tilføj linket, når en ny side eller måling skal ses, og især det til at måle den nye celle, når det findes.

## Spørgsmål til brugeren, ét ad gangen
**Åbne:** er demoen overstået, og hvordan gik den? Derefter målingerne af cellen og stjernen på Tab A11. **Spørg ikke igen om:** de fem spørgsmål om kvantecomputeren, rykkene i flammescenen på pc, lydknappen i introturen, Einsteins sætning, GPS-sætningen og Batteriet i Blender (alle besvaret).

## Version 1
Brugeren har lukket for nye emner efter kvantecomputeren og kryptering ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og derefter [Før vi deler](foer-vi-deler.md). Carbonatomet i introturen ([prompt](prompt-introtur-6.md), de to andre scener er merget) og resten af [det visuelle eftersyn](review-visuelt.md) (Tid, Formørkelser og Big Bang) er ikke i køen. Start dem ikke uden et ja.

**Spørg brugeren, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges? (Brugerens ønske 25. december, skitsen er i [drejebogen](drejebog-kvantecomputer.md) afsnit 5.)

**Burn down og linksamlingen** er ikke rettet af (45). Mangler: introens scener merget (#1128, #1129), og C6 og Batteriet i gang. Miljøet har fået adgang til `espenohalloran.github.io`, så siden kan tjekkes med `curl`. Nulstillingen af forbrugsgrænsen er kl. 16.50 UTC.
