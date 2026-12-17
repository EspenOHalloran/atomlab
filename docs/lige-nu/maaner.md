# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), **L5** eftersyn og ydelse (xhigh, Opus i stedet for Fable).

## Senest lavet
**17. december 2026: Europas skygger** (Opus høj, jeres video 15. december, Iris Xe; koden i [kode/maaner-staa.md](../kode/maaner-staa.md) under "Lyset", tallene i [fakta-maaner-lys.md](../fakta-maaner-lys.md) under "Europa efter jeres video").
- **Regnet efter:** Skyggernes længde og retning er rigtige (kl. 16:56 står Solen 15,9° oppe, og højderne er lavet ud fra skyggerne i Galileos billede ved ca. 15°). Det, der var galt, var lyset og kontrasten.
- **Rettelsen (kun Europa):** mere lys fra den lyse is i skyggerne (`fyld` 0,08 → 0,13 med Galileos albedo 0,64, `omkring` 0,32 → 0,5 som view factor), de tegnede sprækker skrues ned ved lav sol (`dRo`, kontrasten vokser ellers med cot af Solens højde) og en blødere skyggekant (`KANT_BLØD_EUROPA`). Målt (Normal, 1280×800): skyggen kl. 16:56 ca. 30 → 47/255, stribe-nettet kl. 7 er væk, kl. 10 næsten uændret. Ingen målbar pris (få regneoperationer pr. pixel).
- **Træet** viser nu Jupiter åben med "Stå på månerne" under Forsøg på Europa (`visGruppe()` i `faenomenskaerm.js`). `maane-kig.mjs` lander nu selv.
- Før det: Titans dis set fra rummet (15. december 2026), nu i [historikken](../arkiv/historik/maaner.md).
## Næste
- **Jeres måling af Europas skygger** (linjen "Europas skygger" i [Ikke afprøvet](../ikke-afproevet.md)): Iris Xe og RTX, klokken 03-19, de tre tidsrum fra videoen. Er skyggerne stadig for mørke, kan `fyld` hæves lidt mere (et skøn), men så bliver det mere "øjet" end fysik.
- **Åbent punkt: den takkede kant langs bakkens store skygge på Enceladus** (jeres måling 14. december, landskabets skygge, ikke blokkenes). **Ikke rettet** i "Skyggerne glider jævnt". Kanten står stille under ▶, men følger højdekortet (2 m pr. pixel), så den bliver klatter på 2-4 m. Mulige rettelser (jeres go, ny session, Opus høj): en blødere aflæsning i lag 0 (fire opslag, "PR 3") eller fine detaljer på højden i skyggeberegningen tæt på. Jeres måling afgør det.
- **Jeres målinger** i [Ikke afprøvet](../ikke-afproevet.md): de rundere sten (RTX 4060 og Iris Xe), "Skyggerne glider jævnt" (RTX, Iris Xe og Tab A11).
- **L5: Eftersyn og ydelse** (Opus xhigh i stedet for Fable, ny session): Prompten står i drejebogens afsnit 17.
- **Til L5 (fra wow-runderne og Jorden tæt på):** L2: kloden blød mellem ca. 600 og 100 km under landingen (bue ca. 48 km oppe), skyggerne kantede set ovenfra. L3: søjlerne ens, sneen ligner stjerner på et stillbillede, Porcos kildetabel (2014), Saturn bredere end billedet på tablet på højkant. L4: den nære skråning til højre (lys og glat), væggene lidt "pelsede" (laves lagene om, rettes `STED_TITAN`). Jorden tæt på: søen ved Titans strand en lys kile på Tablet, Enceladus tæt på mest hvid sne.
- **Jeres måling af Titans dis** (linjen "Titans dis set fra rummet" i [Ikke afprøvet](../ikke-afproevet.md)): ser Titan ens ud i flybyen og fra kredsløb, og koster det noget?
- **Prøven** af "Under isen" (med flyveturen) og "Land med Huygens" med jeres søn (status **prøve**, [guide-proeven.md](../guide-proeven.md)). Det er jeres, ikke en session.
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen lige nu (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
