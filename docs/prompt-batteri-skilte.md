# Prompt: Skiltene i Batteriet mangler dele af bogstaverne

*Skrevet 25. december 2026 af orkestrator (48). Spor: Batteriet. **Model: Opus. Effort: høj** (årsagen er ukendt). Én lille PR. Ny gren `claude/batteri-skilte` fra `origin/main`.*

Navngiv chatten "Batteriet · Skiltene mangler bogstaver".

**Brugerens fund (25. december 2026, med et skærmbillede):** "er denne tekst i batteriet rettet? der mangler noget af bogstaverne". Skiltene under kassen, set lige forfra på det nye bord: I "− Grafit" mangler det meste af "afi", i "Elektrolyt" et stykke af "yt", og "Metaloxid +" har små hak. Der ses vandrette og lodrette bidder uden bogstav. Fejlen var ikke kendt.

**Set af orkestratoren:** I testbrowseren (1500 × 850, turens trin 1, kameraet skråt) er skiltene hele, men takkede i kanten. Fejlen er altså ikke genskabt. Skiltene er sprites fra `lavSkilt` i `js/batteri.js` (30 px skrift i et lærred på 64 px, `depthTest: false`, `renderOrder: 3`), så bordet burde ikke kunne dække dem.

**Gør:**
1. Genskab fejlen først: kameraet lige forfra, også "Udforsk selv", Høj og Mellem grafik, med og uden kantudjævningen, forskellige størrelser og skarpheder, og både det nye bord og `?batteri=gammel`. Gæt ikke på årsagen.
2. Ret årsagen, og gør samtidig teksten skarp (fx et større lærred). Skriften må ikke fylde mere, og `tekstBredde` og `skilteStørrelse` skal stadig passe.
3. Se alle skiltene i Batteriet på pc, tablet og telefon. Bruger andre dele den samme slags skilte med den samme fejl, så skriv dem under Åbne punkter, og ret dem ikke her.
4. Kan fejlen ikke genskabes, så ret ikke i blinde: skriv til orkestratoren, hvad der er prøvet, og hvad brugeren skal svare på.

Slut med `/faerdig` og et før- og efterbillede.
