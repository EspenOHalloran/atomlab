# Lige nu: Småting

**Orkestratoren:** status, køen og natten til 19. november står i [orkestrator-status.md](../orkestrator-status.md).

*Spor i [oversigten](../lige-nu.md) til små rettelser på tværs, tests, dokumenterne og arbejdsgangen. Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i [arkiv/historik/smaating.md](../arkiv/historik/smaating.md). Højst ca. 5 KB. Sidst opdateret: 6. december 2026 (Gåderne uden ryk ved åbningen).*

**Senest lavet (6. december 2026): Gåderne uden ryk ved åbningen** (startet af orkestratoren, jeres go). Rykket på 129 ms fra jeres måling 4. december kom ved åbningen af Gåderne fra menuen ("Det, ingen ved endnu" er menukortets tekst), ikke ved et gådekort. Skinnens lampe med det sorte hul startede linsens shadere i baggrunden, men blev tegnet i det første billede, så hovedtråden ventede alligevel. Nu tegnes lampen først, når shaderne er klar (højst 1 s), når browseren kan oversætte i baggrunden (Chrome på pc og tablet). Testbrowseren kan ikke, så dér er alt som før (målt med det nye `tests/vaerktoejer/maal-gaader-start.mjs`: samme 6 shadere, og skinnen ses lige så hurtigt). Nyt tjek i `tests/gaader.mjs`. Venter på jeres måling (Ikke afprøvet). De 2-3 andre nye shadere ved åbningen (`MeshStandard`, lyspølene) laves stadig i det første billede, og de er små på et grafikkort.

**Næste i grafik (forslag, hver med sit eget go):** (a) og en del af (b) er lavet (se ovenfor). Tilbage: det, jeres måling af Stå på Mars viser, sænkes på touch, og (c) Solens granuler billigere på touch.

**Derefter i grafik:** G3 del 2 (Stjerneovnen, Jorden eller Kosmos), hver med sit eget go. Prompten til Stjerneovnen står øverst i [historikken](../arkiv/historik/smaating.md).

## Næste i Gåderne
Alle fem kort fra G4 og Planet 9 har deres scene (G4c Sort hul 20. november 2026, jeres go efter målingen med 74 billeder/s). Næste: jeres prøve af Sort hul på tabletten med lyd og `?maal#gaader` (se Ikke afprøvet). Så gåde 6, mørk energi eller "før Big Bang" efter køreplanen, hver med sit eget go. Gåderne skarpere (18. november 2026) står nu i historikken. **Målt med `?maal#gaader` i testbrowseren (20. november 2026, uden grafikkort, kun til sammenligning, pc 1280×800):** Sort hul trin 1 1,8 billeder/s (efter gættet 2,0), dykket 2,3, horisonten 2,0 og LISA 3,3, mod Planet 9 ca. 3 og skinnen 3,4. Det er linsen, der koster (som 18. november). Linsens shader blev lavet igen (127 ms), da testen gik direkte ind i kortet og ud til skinnen. Går man ind fra skinnen, deler lampen og scenen den. De rigtige tal skal måles på tabletten (Ikke afprøvet).

## Venter på jer
**Gættene (jeres input 4. december 2026):** "Nogle gange er det uklart, om flere af svarene er rigtige … jeg synes ikke, det er helt smidigt, at man skal svare på de spørgsmål." Optalt: 83 af 102 trin i turene har et gæt, 10 af dem med et svar som "Delvist", og alle 21 trin i Gåderne kræver et gæt. **Forslag (ikke besluttet, drøftes med jer):** et gæt bliver kun, hvor (a) svaret overrasker, (b) kun ét svar er rigtigt, og (c) man bagefter ser svaret i scenen, typisk 1-2 pr. tur. De andre trin fortæller i stedet (Så og "Hvorfor …?" som nu), og Gåderne får "Næste ›" uden gæt (B2). En regel i stilguiden B4, og en gennemgang af alle ture, én del pr. PR.
