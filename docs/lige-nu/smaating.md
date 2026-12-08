# Lige nu: Småting

**Orkestratoren:** status, køen og natten til 19. november står i [orkestrator-status.md](../orkestrator-status.md).

*Spor i [oversigten](../lige-nu.md) til små rettelser på tværs, tests, dokumenterne og arbejdsgangen. Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i [arkiv/historik/smaating.md](../arkiv/historik/smaating.md). Højst ca. 5 KB. Sidst opdateret: 8. december 2026 (rettelser efter afprøvningen 8. december).*

**Senest lavet (8. december 2026): Rettelser efter jeres afprøvning 8. december** ([prompten](../prompt-rettelser-8dec.md), startet af orkestratoren). Asteroidebæltet (#653): knappen i "Vælg et sted" virker fra overblikket, og "Jupiters takt" går ½ år i sekundet (⏩ et år). Måner (#659): liv og metan ved Titan, "Ned til søen" over klippen, navnene i Ordbogen og rigtig størrelse i "Under isen" (status i [maaner.md](maaner.md)). Tid (i #659): tvillingens spørgsmål siger "når du kommer hjem". Lille PR (grenen `rettelser-8dec-lysur`): "lysur" er prikket i Einsteins rundtur, og kernesætningerne i programmet står i du-form (seks ture, regel i stilguiden C4). **Alle tre er merget 8. december 2026** (den lille PR's nummer står i historikken på GitHub).

**Næste (fra orkestratoren 8. december 2026, ikke lavet):** Et link "Se lysuret ›" fra Einsteins rundtur (trin 2, `mere`) til scene 2 (Lysuret) i "Hvordan kan det ske?" (`js/kosmos/tidhvorfor.js`). Det kræver to ting, der ikke findes: et felt pr. trin i Forløb-klodsen (`js/forloeb.js`, i dag findes kun `før` for hele turen) og en adresse til scene 2 (fx `#kosmos:tidhvorfor:lysur`). Lysuret er allerede prikket og forklaret i Ordbogen. Model: Opus, effort medium.

**Næste i grafik (forslag, hver med sit eget go):** (a) og en del af (b) er lavet (se ovenfor). Tilbage: det, jeres måling af Stå på Mars viser, sænkes på touch, og (c) Solens granuler billigere på touch.

**Derefter i grafik:** G3 del 2 (Stjerneovnen, Jorden eller Kosmos), hver med sit eget go. Prompten til Stjerneovnen står øverst i [historikken](../arkiv/historik/smaating.md).

## Næste i Gåderne
Alle fem kort fra G4 og Planet 9 har deres scene (G4c Sort hul 20. november 2026, jeres go efter målingen med 74 billeder/s). Næste: jeres prøve af Sort hul på tabletten med lyd og `?maal#gaader` (se Ikke afprøvet). Så gåde 6, mørk energi eller "før Big Bang" efter køreplanen, hver med sit eget go. Gåderne skarpere (18. november 2026) står nu i historikken. **Målt med `?maal#gaader` i testbrowseren (20. november 2026, uden grafikkort, kun til sammenligning, pc 1280×800):** Sort hul trin 1 1,8 billeder/s (efter gættet 2,0), dykket 2,3, horisonten 2,0 og LISA 3,3, mod Planet 9 ca. 3 og skinnen 3,4. Det er linsen, der koster (som 18. november). Linsens shader blev lavet igen (127 ms), da testen gik direkte ind i kortet og ud til skinnen. Går man ind fra skinnen, deler lampen og scenen den. De rigtige tal skal måles på tabletten (Ikke afprøvet).

## Venter på jer
**Gættene (jeres input 4. december 2026):** "Nogle gange er det uklart, om flere af svarene er rigtige … jeg synes ikke, det er helt smidigt, at man skal svare på de spørgsmål." Optalt: 83 af 102 trin i turene har et gæt, 10 af dem med et svar som "Delvist", og alle 21 trin i Gåderne kræver et gæt. **Forslag (ikke besluttet, drøftes med jer):** et gæt bliver kun, hvor (a) svaret overrasker, (b) kun ét svar er rigtigt, og (c) man bagefter ser svaret i scenen, typisk 1-2 pr. tur. De andre trin fortæller i stedet (Så og "Hvorfor …?" som nu), og Gåderne får "Næste ›" uden gæt (B2). En regel i stilguiden B4, og en gennemgang af alle ture, én del pr. PR.
