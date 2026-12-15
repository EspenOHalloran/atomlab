# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), **L5** eftersyn og ydelse (xhigh, Opus i stedet for Fable).

## Senest lavet
**15. december 2026: Titans dis set fra rummet** (Opus høj, jeres fund samme dag på Iris Xe, koden i [kode/maaner-titan.md](../kode/maaner-titan.md) under "Disen udefra").
- **Rodårsagen:** Flybyen og "Stå på månerne" tegnede disen hver for sig. I flybyen var kuglen en skarp skive, og den løse dis udenom faldt med 60 km's skalahøjde fra jorden, så den var næsten væk ved 150 km, og det blå lag ved 500 km stod alene med en bred sort ring imellem. Fra kredsløb regnede kloden og himlen med forskellige normaler lige ved den faste kant, så kuglen sås som en skive inde i disen.
- **Rettelsen:** Én fælles funktion, `titanUde` i `js/solsystem/atmosfaere.js`, bruges af flybyens skal, kloden og himlen. Disen er uigennemsigtig langs kanten op til 250 km (tegnet: ca. 300 km målt i ultraviolet lys, lidt lavere i synligt), bliver blødt tyndere opad (60 km), har en smal stribe med mindre dis ved ca. 455 km og det tynde, svage, blålige lag ved 500 km (West m.fl. 2018). Jorden ses kun med "Under disen".
- Ny tekst i Saturn › Titan: "Hvad er den blå ring?" og Ærligt talt. Værktøjet `tests/vaerktoejer/titan-dis.mjs` tager billederne før og efter.
- Før det: Fyldlyset i skyggerne (15. december 2026), nu i [historikken](../arkiv/historik/maaner.md).
## Næste
- **Åbent punkt: den takkede kant langs bakkens store skygge på Enceladus** (jeres måling 14. december, landskabets skygge, ikke blokkenes). **Ikke rettet** i "Skyggerne glider jævnt". Kanten står stille under ▶, men følger højdekortet (2 m pr. pixel), så den bliver klatter på 2-4 m. Mulige rettelser (jeres go, ny session, Opus høj): en blødere aflæsning i lag 0 (fire opslag, "PR 3") eller fine detaljer på højden i skyggeberegningen tæt på. Jeres måling afgør det.
- **Jeres måling af de rundere sten** (RTX 4060 og Iris Xe, linjen "rundere sten" i [Ikke afprøvet](../ikke-afproevet.md)): for bløde, popper de, og hvad koster det?
- **Jeres måling af skyggerne** (to linjer i [Ikke afprøvet](../ikke-afproevet.md)): RTX 4060 og Iris Xe efter "Skyggerne glider jævnt" (glider de jævnt, er kanterne glatte, og hvad koster det?) og Tab A11 (rykkene, linjen "skyggerne glider").
- **L5: Eftersyn og ydelse** (Opus xhigh i stedet for Fable, ny session): Prompten står i drejebogens afsnit 17.
- **Til L5 (fra wow-runderne og Jorden tæt på):** L2: kloden blød mellem ca. 600 og 100 km under landingen (bue ca. 48 km oppe), skyggerne kantede set ovenfra. L3: søjlerne ens, sneen ligner stjerner på et stillbillede, Porcos kildetabel (2014), Saturn bredere end billedet på tablet på højkant. L4: den nære skråning til højre (lys og glat), væggene lidt "pelsede" (laves lagene om, rettes `STED_TITAN`). Jorden tæt på: søen ved Titans strand en lys kile på Tablet, Enceladus tæt på mest hvid sne.
- **Jeres måling af Titans dis** (linjen "Titans dis set fra rummet" i [Ikke afprøvet](../ikke-afproevet.md)): ser Titan ens ud i flybyen og fra kredsløb, og koster det noget?
- **Prøven** af "Under isen" (med flyveturen) og "Land med Huygens" med jeres søn (status **prøve**, [guide-proeven.md](../guide-proeven.md)). Det er jeres, ikke en session.
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen lige nu (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
