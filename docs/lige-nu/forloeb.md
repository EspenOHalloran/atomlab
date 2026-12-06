# Lige nu: Forløb

*Spor i [oversigten](../lige-nu.md), startet 11. november 2026 i E2. Hører til Serie 1 og 2 i [køreplanen](../koereplan.md): Forløb-klodsen, "Dit første atom", byggeklodserne med budgettet for panelerne og Rejsen. Forløbene i Liv, Molekyler og Tid bygges i deres egne spor med klodsen herfra. Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i `docs/arkiv/historik/forloeb.md`. Højst ca. 5 KB.*

**Senest lavet (6. december 2026): "Dit første atom" trin 5 på tabletten** (jeres prøve samme dag, sønnen gik i stå):
- **Rodårsagen:** "Kun grafik" huskes for hver skærm (`atomlabPaneler`), og `#vaerksted.kun-grafik > .panel { display: none }` skjulte det lille periodiske system i trin 5, selv om turen viste det. Knappen er skjult under turen, så den kunne ikke slås fra. Ikke størrelsen: Ved 800×1280, 1280×800 og på telefonen stod tabellen, når "Kun grafik" var slået fra.
- **Rettet i `style.css`:** Reglerne for "Kun grafik" og de foldede paneler skjuler aldrig det, en tur viser (`:not(.fl-vis)`), i alle dele. Det stillede spørgsmål (`.fl-spurgt`) er 15 px på tablet og pc (før 14). Testen `forloeb` tjekker trin 5 med "Kun grafik".
- **Set, ikke rettet:** På en tablet på langs med lav højde (ca. 1000×520) får scenen næsten ingen plads i trin 5 (tabellen er 265 px og linjen 181 px). Atomet ses bag tabellen. Ret det, hvis prøven viser, at det generer.

**Status "prøvet 6. december 2026 på tabletten" (delvist):** **"Dit første atom"** virker. Trin 5 viste ikke H og He (sønnen gik i stå, [proeven-svar-2026-12.md](../proeven-svar-2026-12.md)), **rettet samme dag** (se ovenfor). Venter på en ny prøve af trin 5 (Ikke afprøvet). Ikke prøvet endnu: "næste dags" spørgsmål. Kernesætningen og de tre spørgsmål står i drejebogen (punkt 1 og 5).

**Næste:** Prøven med sønnen. Bagefter i en ny session: *"Her er prøven fra i aften: …"* (Opus, medium). Der må bygges videre imens: Klodsen findes nu, så Liv, Molekyler og Tid kan få deres forløb i deres egne spor. I dette spor er det næste Serie 2 nr. 5 (byggeklodserne og budgettet for panelerne), som først skal have en kort plan, når Serie 1 er prøvet.
**Prøven 28. november 2026:** "Dit første atom" virker. Begge rettelser er lavet samme dag (se [historikken](../arkiv/historik/forloeb.md)).

**Næste fra E20:** Fund 1, 5 og 7 hører med til Serie 2 nr. 5 ([noterne](../fable/E20-ux-nyt-noter.md), afsnit 3 og 4). Grebene "Det ved jeg nu" og "Dit atom i menuen" ([E20-ux-nyt.md](../fable/E20-ux-nyt.md), "Wow" i dag) kan tages ét ad gangen bagefter, hvis I vil (noterne, afsnit 4).

**B20 er færdig (30. november 2026):** Alle 19 ture følger stilguidens B20 og har introduktionen i trin 1 ([plan-b20-ture.md](../plan-b20-ture.md), session 1-8). Næste i sporet er prøven med sønnen og Serie 2 nr. 5 (ovenfor).

**Spørgsmål til jer:** ingen.
