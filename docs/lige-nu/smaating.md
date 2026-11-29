# Lige nu: Småting

**Orkestratoren:** status, køen og natten til 19. november står i [orkestrator-status.md](../orkestrator-status.md).

*Spor i [oversigten](../lige-nu.md) til små rettelser på tværs, tests, dokumenterne og arbejdsgangen. Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i [arkiv/historik/smaating.md](../arkiv/historik/smaating.md). Højst ca. 5 KB. Sidst opdateret: 29. november 2026 (Kortkøen).*

**Senest lavet (29. november 2026): Kortkøen** (startet af orkestratoren, del af "små kendte fejl og ydelse"). Et billede, der frigives, mens det venter i kortkøen, lukkes nu (`ImageBitmap.close`) i `trin` i `js/solsystem/kortkoe.js` og lægges aldrig i grafikkortet bagefter. Før blev det kun lukket, hvis et stort kort var halvt lagt ind. To nye tjek i `tests/strimler.mjs` (fejlede før rettelsen). Ny rodårsag og et punkt i tjekliste E. "Fanen frøs ved Jezero" kan måske hænge sammen med det, men det er ikke målt (står i punktet). **Næste her:** jeres måling af Stå på Mars på Tab A11 (Ikke afprøvet), så det, der koster mest, sænkes på touch. Derefter (c) Solens granuler på touch. **Husk fra BepiColombo:** Tjek efter 10. december, om de to sonder blev skilt, og ret teksten i `js/data/sider/merkur.js` igen (lille opgave her).

**Næste i grafik (forslag, hver med sit eget go):** (a) og en del af (b) er lavet (se ovenfor). Tilbage: det, jeres måling af Stå på Mars viser, sænkes på touch, og (c) Solens granuler billigere på touch.

**Derefter i grafik:** G3 del 2 (Stjerneovnen, Jorden eller Kosmos), hver med sit eget go. Prompten til Stjerneovnen står øverst i [historikken](../arkiv/historik/smaating.md).

**Næste efter E20:** Rettelserne i [prompt-e20-rettelser.md](../prompt-e20-rettelser.md): A (Gåderne) er lavet. B (tilbage-knappen) venter på jeres prøve på tabletten (se prompten) her i Småting. C (Opdagelserne) tages med H3 i Videnskabsfolkene, og D (grundstoffet flyver hjem) i Forløb. Begge kan starte nu, for forløbet som sti er merget.
**Prøven 28. november 2026:** Tilbage-knappen (E20 B) er husket af faren som "virker fint", så B er ikke nødvendig, medmindre en ny prøve viser en fejl ([proeven-svar-2026-11.md](../proeven-svar-2026-11.md), afsnit 1b). "?"-knapperne og Gåderne (Antistof, skinnen, Sort hul) er ikke prøvet endnu.

**Næste i Gåderne:** Prøven med jeres søn ([guide-proeven.md](../guide-proeven.md)): Kan han sige kernesætningen om Antistof, og vil han flyve ind i de andre? Prøv også skinnen på tabletten, og mål med `?maal` (se [ikke-afproevet.md](../ikke-afproevet.md)). Alle fem kort fra G4 har nu deres scene (G4c Sort hul 20. november 2026).

**Næste:** 10a er færdig, så parallelle sessioner er billigere igen (de rører ikke længere skærmenes start i `main.js`). 10b (egen HTML og CSS pr. skærm) sker gradvist, først med Molekyler. Faktagrundlagene kan køre parallelt ([prompt-faktagrundlag.md](../prompt-faktagrundlag.md), én session pr. emne).

- **Tyngdekraften som gåde (jeres idé 16. november 2026): Fable har svaret** i [E19-tyngdekraft.md](../fable/E19-tyngdekraft.md). **Jeres svar samme dag (afsnit 9):** Det, I hele tiden har ment, er "hvorfor krummer stof rumtiden?", og gåden venter måske. Fables vurdering: I har ikke overset noget (teorien siger *at*, ikke hvorfor), spørgsmålet bor bedst i Rumtid først, og et kort i Gåderne ("Hvordan virker tyngdekraften i det allermindste?", med jeres spørgsmål øverst i "Hvad ved vi ikke?") afgøres efter Kvantefysik forløb 1. Pladsen og listen på 10 venter med. **Spørgsmålet i Rumtid er bygget 17. november 2026** (se "Senest lavet"). Gåden står på listen i [plan-gaader-3d.md](../plan-gaader-3d.md) (efter Kvantefysik forløb 1).

## Næste i Gåderne
Alle fem kort fra G4 og Planet 9 har deres scene (G4c Sort hul 20. november 2026, jeres go efter målingen med 74 billeder/s). Næste: jeres prøve af Sort hul på tabletten med lyd og `?maal#gaader` (se Ikke afprøvet). Så gåde 6, mørk energi eller "før Big Bang" efter køreplanen, hver med sit eget go. Gåderne skarpere (18. november 2026) står nu i historikken. **Målt med `?maal#gaader` i testbrowseren (20. november 2026, uden grafikkort, kun til sammenligning, pc 1280×800):** Sort hul trin 1 1,8 billeder/s (efter gættet 2,0), dykket 2,3, horisonten 2,0 og LISA 3,3, mod Planet 9 ca. 3 og skinnen 3,4. Det er linsen, der koster (som 18. november). Linsens shader blev lavet igen (127 ms), da testen gik direkte ind i kortet og ud til skinnen. Går man ind fra skinnen, deler lampen og scenen den. De rigtige tal skal måles på tabletten (Ikke afprøvet).
