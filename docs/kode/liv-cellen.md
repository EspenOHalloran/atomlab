# Koden: Cellen i Liv

*Lavet 25. december 2026 (Liv PR 1 og PR 2 "Væsken og cellekernen", [reviewet](../review-liv.md)). Resten af Liv står i [liv.md](liv.md).*

- **`js/liv/cellen.js`, `lavCellen()`:** Tegningen `tegninger.celle` i `js/liv.js`. Den henter cellen fra Blender med `lavHentModel`, når den vises første gang, og viser den gamle (`lavCelle` i `celle.js`), hvis filen eller modulet mangler eller tager over 6 sekunder. `?celle=gammel` henter intet. `fra(retning)`: 'ind' (cellen kommer hel og åbner sig) eller 'ud' (fra cellekernen, åben med det samme). `ståFast()` er sand, når den nye står der. `ved(stråle, finger)` giver `{ id, punkt(v) }`. Introturen bruger Livs DNA og henter ikke cellen (`introKører()`).
- **`js/liv/celle-blender.js`, `hentCelle()`:** Netværket, Golgi og mitokondrierne fra `billeder/liv/celle.glb` (tablet: `celle-lille.glb`) og pladserne i `celle.json`, lavet af `billeder/liv/lav_celle.py`. Hinden, væsken inde i cellen, kernen med porer, de tynde rør, trådene, pakkerne, ribosomerne og snittet er kode. Alt er i cellens egne koordinater (radius 20, 1 µm = 2,35 enheder). **Hænger sammen:** `SNIT` 4, `KERNE` og `R_KERNE` står også i `lav_celle.py`.
- **Snittet:** `uSnit` går fra 21 (hel) til 4 (åben) på `ÅBN` 2,6 s. Det, der når over snittet, har `skåret` (discard og bagsider som snitflade). Resten har ingen af delene.
- **Kameraet** står stille ved cellen: `opdater` i `js/liv.js` sætter `autoRotateSpeed` til 0 og tilbage til `DREJ` 0,35 på de andre trin. `autoRotate` røres ikke, for turene slår den selv fra.
- **Navnene:** Et tryk i cellen, når man leger frit (`kanNavne`), giver et skilt (`js/liv/navneskilt.js`, `.liv-navn` i style.css) med navn og én sætning fra `CELLE_TING` i `js/data/liv/cellen.js`. Skiltet følger tingen og står under den, hvis det ellers dækker "Næste skridt". Små ting kan rammes lidt ved siden af (4 pixel med mus og 12 med finger). På turen zoomer et tryk på kernen stadig ind.

## Sådan er den gjort let til tablet
Målt 25. december 2026 uden grafikkort, efter alle andre tests, med `node tests/vaerktoejer/liv-tid.mjs tablet celle=gammel ""` (1340 × 800) og `pc` (1440 × 810). Kun forholdet tæller:

| | Den gamle, tablet | Den nye, tablet | Den gamle, pc | Den nye, pc |
|---|---|---|---|---|
| Hele billedet med glød | 146-150 ms | 171-175 ms (+17 %) | 224-236 ms | 270-283 ms (+21 %) |
| Kun scenen | 44-45 ms | 66-67 ms | 51-53 ms | 93-95 ms |
| Trekanter | 20.000 | 72.000 | 20.000 | 140.000 |
| Tegnekald | 20 | 19 | 20 | 19 |

*Skitsen var ca. 30 % tungere end den gamle på tablet (107.000 trekanter, målt tidligere samme dag i en anden kørsel). **Målt på rigtige skærme 25. december 2026** (tabellen i [sporets fil](../lige-nu/molekyler.md)): telefonen 120 billeder/s og 3,0 → 4,0 ms pr. billede, og Tab A11 74 → 67 billeder/s og 7,4 → 9,7 ms. Den private side med "Mål farten" (nr. 89 i [arkivet](../arkiv/ikke-afproevet-25-dec-2026.md)) tegner cellen på hele skærmen med samme skarphed og glød som AtomLabs trin Basis, men uden stjernehimmel, så den gamle celle er lidt billigere dér end i programmet.*

- **Støjen er ét opslag** i et 3D-billede på 32 × 32 × 32 tal i stedet for otte regnestykker pr. gang.
- **Rækkefølgen:** kernen først, så formerne, skålen og til sidst væsken bagved (`væske.sidst`). Så regnes det skjulte ikke.
- **Trekanter over snittet** ligger sidst i listen og springes over, når cellen er åben (`beskær`), og hindens rækker over snittet tegnes ikke (`under`).
- Skålens lys og væsken på ribosomerne regnes i punkterne. Pakkerne har færre trekanter.
- Materialerne er altid `transparent` og skifter kun blanding. Skiftede `transparent`, blev hver shader lavet to gange.

## Væsken bag alle Livs skærme (`js/liv/vaeske.js`, PR 2)
- **`lavVæske()`** laves og styres af `js/liv.js` (`{ vis(til), vælg(sted, mørkMidt), sidst(ja), opdater(dt) }`). Fire steder: `ude` (uden om cellen, med naboceller), `celle` (inde i cellen), `kerne` (inde i cellekernen, violet) og `plade`. `væskeSted()` i `js/liv.js` vælger: Cellen `ude`, Cellekernen `celle`, Kromosomet, Stigen, Atomerne, genet og Kopien `kerne`, ribosomet, proteinet og "Skift et bogstav" `celle`. I "Ud af cellekernen" skifter den fra violet til blågrøn undervejs (`udeAfKernen()` i `protein.js`).
- Hvert sted tegnes én gang til et billede på 512 × 256. Der tegnes kun de kugler, der har en vægt: én, og to eller flere oven i hinanden under et skift (`SKIFT` 0,8 s).
- **Himlen og rumstøvet** slukkes af `vis(true)` og tændes af `vis(false)` (`stopLiv` og introturen, der beholder stjernerne: `introKører()`).
- **Kontrasten:** Væsken er 80 % mørkere midt i billedet (`mørkMidt`), dog ikke ved cellen og cellekernen, der selv dækker midten. Klatterne (de svævende, slørede) ligger altid bag det, man ser på, og vises ikke uden om cellen.
- `sidst(true)`: Ved cellen og cellekernen tegnes væsken efter dem, kun hvor den ses. Ellers og under et skift tegnes den først.
- Støjen, lyset (`GLSL_LYS`, `lysFor`) og den faste tilfældighed er fælles for cellen, cellekernen og væsken.

## Cellekernen og skiftet (`js/liv/kernehinde.js`, PR 2)
- **`lavKernehinde(radius)`:** To kugler om de 46 tråde i `lavKerne`: en mørk bagside og en forside, der er næsten gennemsigtig på midten. `GLSL_PORE` er den samme som i cellens kerne, så porerne sidder de samme steder. Her slås de op i et terningkort (6 × 512 × 512), der males én gang.
- **`zoomKerne(n)`** i `js/liv.js`: Mellem cellen og cellekernen ligger de to kerner oven i hinanden hele vejen (0,9 s), og cellen vokser 20/7 gange. Kameraet bliver stående, i stedet for at hoppe som mellem de andre trin. `slutOvergang()` rydder også op, når et nyt tryk afbryder et skift (før kunne den gamle tegning blive stående).

**Kontrasten før og efter** (`node tests/vaerktoejer/liv-kontrast.mjs tablet`, forholdet mellem lyset i tegningen og bag den, uden for "Kopien" højst 8 % ned):

| | Før | Efter | | Før | Efter |
|---|---|---|---|---|---|
| Trådene i cellekernen | 7,5 | 6,9 | Bogstaverne ved genet | 5,8 | 5,6 |
| Kromosomet | 10,5 | 10,5 | Ribosomet | 5,2 | 5,0 |
| Stigen | 7,2 | 7,2 | Bogstaverne ved ribosomet | 3,5 | 3,4 |
| Atomerne | 8,3 | 8,1 | Bogstaverne i "Skift et bogstav" | 4,8 | 4,7 |
| Genet | 8,3 | 8,3 | Bogstaverne i Kopien | 4,3 (pc 5,2) | 3,8 (pc 5,2) |

**Farten før og efter** (`liv-ab.mjs tablet`, skiftevis i samme kørsel mod `main`, uden grafikkort, kun scenen uden glød og kantudglatning):

| Cellen | Cellekernen | Kromosomet | Stigen | Atomerne | Skift | Kopien | Pladen |
|---|---|---|---|---|---|---|---|
| +3 % | −5 til +2 % | −15 % | −29 % | +1 % | −18 % | −24 % | −15 % |

*Hele billedet med glød og kantudglatning: −10 til +3 % på de andre skærme. Cellekernen svinger fra −7 til +14 %. Uden kantudglatningen (FXAA) er den 10 % hurtigere end før. **Ikke målt på Tab A11.** De 46 tråde tegnes nu i ét kald i stedet for 46.*
