# Lige nu: Forløb

*Spor i [oversigten](../lige-nu.md), startet 11. november 2026 i E2. Hører til Serie 1 og 2 i [køreplanen](../koereplan.md): Forløb-klodsen, "Dit første atom", byggeklodserne med budgettet for panelerne og Rejsen. Forløbene i Liv, Molekyler og Tid bygges i deres egne spor med klodsen herfra. Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i `docs/arkiv/historik/forloeb.md`. Højst ca. 5 KB.*

**Senest lavet (29. november 2026): M8, opsamlingerne til Kosmos, Solsystemet og Opdagelserne** ([planen](../plan-mindre-paa-skaermen.md) afsnit 3g-3h og punkt 7):
- **Ni nye opsamlinger:** Rejsen i tid, Hvordan kan det ske?, Rundt om Solen, Land med Huygens, Under isen og de fire bøger (Saturns ører, Den nye stjerne, Himlens ur, Lige hurtigt for alle). Nu har alle 19 ture kortet "Det så du" midt i scenen. I Opdagelserne lå kortet skjult, til klodsen lagde det i bogen (`.opd-rum`).
- **Faktatjek:** 43 påstande (Sonnet fandt kilderne, Opus vurderede). Ni rettet, fx Saturns ring "fra kant til kant" (ikke "bred"), bakterierne ved varme kilder (ikke dyrene) og Dragonfly "efter planen". Fem nye fælder.
- **Tavlen i "Under isen" på telefonen (punkt 7):** I trin 4 er den foldet, mens man gætter og flyver, og står over scenen, når der er kort at lægge. Linjen bliver i kolonnen, så scenen er 342 px høj i stedet for 80-200 px. Tablet og pc er som før.
- **Test:** `forloeb` tjekker opsamlingen i alle 19 ture og kortet i 17 af dem på 844×390 og 768×1024. `forloeb-plads` måler tavlen i trin 4.

**Pause i M8 (29. november 2026, orkestratoren: ugens forbrug er næsten brugt op):** Alt er bygget og pushet på grenen `claude/forloeb-m8`, men **ikke merget, og der er ingen PR endnu**. Testene: Den første kørsel af `--ændret` (72 tests) var grøn, bortset fra seks tests, der læste "Det så du" i linjen. De er rettet til at læse kortet (`læsSlutKort`) og bestod alene. Efter den sidste merge af `main` (PR #495) er kørslen startet igen og stoppet efter 4 tests på grund af pausen. **Der mangler:** Merge `main` ind, kør `node tests/koer-alle.mjs --ændret` i baggrunden, og hvis den er grøn: PR, merge og meld "færdig: Forløb · M8" til orkestratoren. Prompt til en ny session: *"Spor Forløb · M8, sidste skridt: Gren claude/forloeb-m8. Merge main ind, kør node tests/koer-alle.mjs --ændret i baggrunden, ret det, der fejler, og lav så PR og merge. Læs docs/lige-nu/forloeb.md (Pause i M8)."* (Opus, medium.)

**Status "prøve"** (venter på prøven med sønnen, [guide-proeven.md](../guide-proeven.md)): **"Dit første atom"**. Kernesætningen og de tre spørgsmål står i drejebogen (punkt 1 og 5).

**Næste:** Prøven med sønnen. Bagefter i en ny session: *"Her er prøven fra i aften: …"* (Opus, medium). Der må bygges videre imens: Klodsen findes nu, så Liv, Molekyler og Tid kan få deres forløb i deres egne spor. I dette spor er det næste Serie 2 nr. 5 (byggeklodserne og budgettet for panelerne), som først skal have en kort plan, når Serie 1 er prøvet.
**Prøven 28. november 2026:** "Dit første atom" virker. Begge rettelser er lavet samme dag (se [historikken](../arkiv/historik/forloeb.md)).

**Næste fra E20:** Fund 1, 5 og 7 hører med til Serie 2 nr. 5 ([noterne](../fable/E20-ux-nyt-noter.md), afsnit 3 og 4). Grebene "Det ved jeg nu" og "Dit atom i menuen" ([E20-ux-nyt.md](../fable/E20-ux-nyt.md), "Wow" i dag) kan tages ét ad gangen bagefter, hvis I vil (noterne, afsnit 4).

**Næste (jeres ønske 29. november 2026):** Ret de andre ture efter stilguidens B20 ("Sådan forklarer et trin": først hvad der sker, en handling, der peger på et mærke, små mærker i scenen, Så med resultat, hvorfor og navn, og et "Hvorfor …?" ved det svære). Én tur ad gangen i en ny session (Opus høj), fx Dit første atom og Når atomer mødes først. Sammen med en introduktion i trin 1 (jeres ønske og valg 29. november 2026): Kun første gang og kun i trin 1 står én kort linje over spørgsmålet om antal trin, hvad turen handler om, og at man bagefter leger frit (eller kan trykke Udforsk selv nu). Intet nyt kort, intet ekstra tryk.

**Spørgsmål til jer:** ingen.
