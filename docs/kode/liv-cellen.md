# Koden: Cellen i Liv

*Lavet 25. december 2026 (Liv PR 1, [reviewet](../review-liv.md)). Resten af Liv står i [liv.md](liv.md).*

- **`js/liv/cellen.js`, `lavCellen()`:** Tegningen `tegninger.celle` i `js/liv.js`. Den henter cellen fra Blender med `lavHentModel`, når den vises første gang, og viser den gamle (`lavCelle` i `celle.js`), hvis filen eller modulet mangler eller tager over 6 sekunder. `?celle=gammel` henter intet. `fra(retning)`: 'ind' (cellen kommer hel og åbner sig) eller 'ud' (fra cellekernen, åben med det samme). `ståFast()` er sand, når den nye står der. `ved(stråle, finger)` giver `{ id, punkt(v) }`. Introturen bruger Livs DNA og henter ikke cellen (`introKører()`).
- **`js/liv/celle-blender.js`, `hentCelle()`:** Netværket, Golgi og mitokondrierne fra `billeder/liv/celle.glb` (tablet: `celle-lille.glb`) og pladserne i `celle.json`, lavet af `billeder/liv/lav_celle.py`. Hinden, væsken, kernen med porer, de tynde rør, trådene, pakkerne, ribosomerne og snittet er kode. Alt er i cellens egne koordinater (radius 20, 1 µm = 2,35 enheder). **Hænger sammen:** `SNIT` 4, `KERNE` og `R_KERNE` står også i `lav_celle.py`.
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

*Skitsen var ca. 30 % tungere end den gamle på tablet (107.000 trekanter, målt tidligere samme dag i en anden kørsel). **Målt på rigtige skærme 25. december 2026** (tabellen i [sporets fil](../lige-nu/molekyler.md)): telefonen 120 billeder/s og 3,0 → 4,0 ms pr. billede, og en enhed til (ikke bekræftet som Tab A11) 74 → 67 billeder/s og 7,4 → 9,7 ms. Den private side med "Mål farten" (nr. 89 i [arkivet](../arkiv/ikke-afproevet-25-dec-2026.md)) tegner cellen på hele skærmen med samme skarphed og glød som AtomLabs trin Basis, men uden stjernehimmel, så den gamle celle er lidt billigere dér end i programmet.*

- **Stjernehimlen slukkes** (`visHimmel` i `js/stjernehimmel.js`), når væsken dækker den helt. Mælkevejen kostede 21 af 76 ms, selv om den ikke kunne ses. Cellen tænder den igen, når den toner ud eller forlades.
- **Støjen er ét opslag** i et 3D-billede på 32 × 32 × 32 tal i stedet for otte regnestykker pr. gang.
- **Rækkefølgen:** kernen først, så formerne, skålen og til sidst væsken bagved. Så regnes det skjulte ikke.
- **Trekanter over snittet** ligger sidst i listen og springes over, når cellen er åben (`beskær`), og hindens rækker over snittet tegnes ikke (`under`).
- Skålens lys og væsken på ribosomerne regnes i punkterne. Pakkerne har færre trekanter.
- Materialerne er altid `transparent` og skifter kun blanding. Skiftede `transparent`, blev hver shader lavet to gange.
