# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), **L5** eftersyn og ydelse (xhigh, Opus i stedet for Fable).

## Senest lavet
**15. december 2026: Rundere sten** (Opus høj, jeres fund 14. december "stadig for kantede, både på Iris Xe og RTX", koden i [kode/maaner-jorden.md](../kode/maaner-jorden.md) under "Formerne" og "Opløsningen").
- **Rodårsagen:** formerne havde kun 80 eller 180 trekanter (dokumentet sagde 320), snittene var skarpe og fulgte trekanternes kanter, og Europa blev skygget 80 % fladt pr. flade med ±7 % lys pr. flade. Så lignede de polyedre tæt på, og Titans småsten havde et omrids med ca. 12 kanter.
- **Rettelsen:** Formen regnes nu af retningen med bløde snit (kanterne rundes over 7-16 % af stenen på Europa, to brud skarpere, 18-30 % på Enceladus, 20-32 % på Titan), normalen af selve formen, og hver form findes i 4 opløsninger (Høj 5: 80 til 8.000 trekanter). Hver blok får sin efter størrelsen på skærmen (kikkerten med, kun i synsfeltet), og skyggekortet regnes med de samme net.
- **Pris (testbrowseren, Normal 1280×800):** blokkenes trekanter Europa 87.100 → ca. 213.000 (hele billedet +17 %), Enceladus +15 %, Titan +2 %, tegnekald 35 → 58. Ingen ny hukommelse til skyggekortene. Iris Xe og RTX ikke målt (Ikke afprøvet).
- Før det: Skyggerne glider jævnt (15. december 2026), nu i [historikken](../arkiv/historik/maaner.md).
## Næste
- **Åbent punkt: den takkede kant langs bakkens store skygge på Enceladus** (jeres måling 14. december, landskabets skygge, ikke blokkenes). **Ikke rettet** i "Skyggerne glider jævnt". Kanten står stille under ▶, men følger højdekortet (2 m pr. pixel), så den bliver klatter på 2-4 m. Mulige rettelser (jeres go, ny session, Opus høj): en blødere aflæsning i lag 0 (fire opslag, "PR 3") eller fine detaljer på højden i skyggeberegningen tæt på. Jeres måling afgør det.
- **Forslag (kræver jeres go): fyldlyset i bakkernes skygge** (14. december 2026). Skyggerne på Europa er næsten sorte (fyldlys ca. 10 % af den solbeskinnede jord, skøn 5-20 %). En lille session (Opus høj) med `/faktatjek`, før `0.2` i `omkring` i isverden.js ændres. Nok det mest synlige wow på Europa.
- **Jeres måling af de rundere sten** (RTX 4060 og Iris Xe, linjen "rundere sten" i [Ikke afprøvet](../ikke-afproevet.md)): for bløde, popper de, og hvad koster det?
- **Jeres måling af skyggerne** (to linjer i [Ikke afprøvet](../ikke-afproevet.md)): RTX 4060 og Iris Xe efter "Skyggerne glider jævnt" (glider de jævnt, er kanterne glatte, og hvad koster det?) og Tab A11 (rykkene, linjen "skyggerne glider").
- **L5: Eftersyn og ydelse** (Opus xhigh i stedet for Fable, ny session): Prompten står i drejebogens afsnit 17.
- **Til L5 (fra wow-runderne og Jorden tæt på):** L2: kloden blød mellem ca. 600 og 100 km under landingen (bue ca. 48 km oppe), skyggerne kantede set ovenfra. L3: søjlerne ens, sneen ligner stjerner på et stillbillede, Porcos kildetabel (2014), Saturn bredere end billedet på tablet på højkant. L4: den nære skråning til højre (lys og glat), væggene lidt "pelsede" (laves lagene om, rettes `STED_TITAN`). Jorden tæt på: søen ved Titans strand en lys kile på Tablet, Enceladus tæt på mest hvid sne.
- **Prøven** af "Under isen" (med flyveturen) og "Land med Huygens" med jeres søn (status **prøve**, [guide-proeven.md](../guide-proeven.md)). Det er jeres, ikke en session.
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen lige nu (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
