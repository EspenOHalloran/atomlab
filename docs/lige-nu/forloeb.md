# Lige nu: Forløb

*Spor i [oversigten](../lige-nu.md), startet 11. november 2026 i E2. Hører til Serie 1 og 2 i [køreplanen](../koereplan.md): Forløb-klodsen, "Dit første atom", byggeklodserne med budgettet for panelerne og Rejsen. Forløbene i Liv, Molekyler og Tid bygges i deres egne spor med klodsen herfra. Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i `docs/arkiv/historik/forloeb.md`. Højst ca. 5 KB.*

**Senest lavet (25. december 2026, efter demoen): Introens rester** (status prøve, [opgaven](../arkiv/prompt-introtur-8.md)):
- **Den lange sorte pause før Gåderne:** Lysbøjningens shader blev lavet på forhånd i en forkert udgave, så siden frøs, mens den rigtige blev lavet (1.680 ms hos jer). Det skete også før det sorte hul, og når man går direkte til Sort hul eller Gåderne. Nu er udgaven rigtig, og i turen laves de to store shadere i baggrunden fra den anden scene. I en efterligning af en Windows-pc: før 2 × 2,7 s frys, nu 0, og skiftet til Gåderne tog 1,5 s i stedet for 5,1.
- **Bøgerne** (548 ms): Siderne og træet pakkes ud uden for hovedtråden, og ens billeder deles. De 59 billeder tog 393 ms i stedet for 513 i testbrowseren. Resten er omslagene.
- **Det sorte hul i Høj:** 41 % mindre arbejde pr. billede (målt i testbrowseren) med samme billede.
- **Flammen** springes ikke mere over, hvis fanen er skjult, mens den bygges.
- **Gåderne uden for turen:** Er shaderen ikke klar, ses kun et svagt skær med navnet "Sorte huller", til hullet kommer frem (højst 20 s). Resten virker imens. Før frøs siden.
- **Farten på jeres pc er først kendt, når I har målt igen:** https://espenohalloran.github.io/atomlab/?maal#introtur

**Introturen er på `main`** (#1128 og #1129), også stregkoden og gåderne, og blev vist ved demoen 25. december: **"Demo overstået. Gik super."** Turen er 174 s. Den mangler vejen ind i kroppen (cellen, kernen, carbonatomet), som venter på et go ([prompt-introtur-6.md](../prompt-introtur-6.md)).

**Målt på jeres pc lige før demoen (25. december 2026 kl. 14.22 dansk tid, før rettelserne ovenfor):** RTX 4060 Laptop på batteri, Edge, 3840 × 2160, Høj: median 17 ms, gennemsnit 58 billeder/s, 95 % under 17 ms, 25 ryk over 50 ms. De store lå ved sceneskiftene (Gåderne 1.680 ms, bøgerne 548 ms). Midt i en scene var der kun små ryk ved det sorte hul (42 billeder/s, opløsningen gik selv fra 1,00 til 0,85). I skrev: "Flammen kom, og musikken passede fint." Målingen i 3440 × 1440 samme formiddag står i [historikken](../arkiv/historik/forloeb.md). **Tab A11 er ikke målt.**

**Næste:** Færre gæt er færdig og venter på prøverne (nr. 13, 17, 27, 33, 41, 43 og 45). Ingen ny PR i den. Det næste i sporet er Serie 2 nr. 5 (nedenfor), når Serie 1 er prøvet.

**Næste for jer:** Prøv de tre ture og et gådekort (nr. 13 og 17 i [Ikke afprøvet](../arkiv/ikke-afproevet-25-dec-2026.md)) og en af kemiens ture (nr. 27) "Prikker bliver til striber" (nr. 33) og en af turene i Liv (nr. 41), Rummet (nr. 43) og Bøgerne (nr. 45). Nr. 21 (fanen) afgør, om højre panel også skal starte foldet i andre dele. Rækkefølgen står i [køreplanen](../koereplan.md).

**Status "prøvet 6. december 2026 på tabletten" (delvist):** **"Dit første atom"** virker. Trin 5 viste ikke H og He (sønnen gik i stå, [proeven-svar-2026-12.md](../proeven-svar-2026-12.md)), **rettet samme dag** (se ovenfor). Venter på en ny prøve af trin 5 (Ikke afprøvet). Ikke prøvet endnu: "næste dags" spørgsmål. Kernesætningen og de tre spørgsmål står i drejebogen (punkt 1 og 5).

**Næste:** Prøven med sønnen. Bagefter i en ny session: *"Her er prøven fra i aften: …"* (Opus, medium). Der må bygges videre imens: Klodsen findes nu, så Liv, Molekyler og Tid kan få deres forløb i deres egne spor. I dette spor er det næste Serie 2 nr. 5 (byggeklodserne og budgettet for panelerne), som først skal have en kort plan, når Serie 1 er prøvet.
**Prøven 28. november 2026:** "Dit første atom" virker. Begge rettelser er lavet samme dag (se [historikken](../arkiv/historik/forloeb.md)).

**Næste fra E20:** Fund 1, 5 og 7 hører med til Serie 2 nr. 5 ([noterne](../fable/E20-ux-nyt-noter.md), afsnit 3 og 4). Grebene "Det ved jeg nu" og "Dit atom i menuen" ([E20-ux-nyt.md](../fable/E20-ux-nyt.md), "Wow" i dag) kan tages ét ad gangen bagefter, hvis I vil (noterne, afsnit 4).

**B20 er færdig (30. november 2026):** Alle 19 ture følger stilguidens B20 og har introduktionen i trin 1 ([plan-b20-ture.md](../plan-b20-ture.md), session 1-8). Næste i sporet er prøven med sønnen og Serie 2 nr. 5 (ovenfor).

**Spørgsmål til jer:** ingen lige nu.

**Færre gæt i turene (jeres go 22. december 2026: "Byg færre gæt"):** ja til valg 1-7 og nej til 8 i [planen](../arkiv/plan-faerre-gaet.md). PR 1-4 er lavet 22. december 2026 og PR 5-7 den 23.
