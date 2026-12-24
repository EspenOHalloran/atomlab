# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), ✓ **L5** eftersyn og ydelse (17. december 2026, Opus xhigh i stedet for Fable).

## Senest lavet
**23. december 2026: Europas snoede streger er blevet til lige rygge** (status **prøve**, nr. 59 i Ikke afprøvet). Før og efter: [billedet](../skitser/europa-rygge-23dec.jpg).
- **Årsag:** Ryggene var højdekurver i støj, og de slynger og lukker sig ([rodårsagen](../erfaringer/rodaarsager-grafik.md)). **Rettet:** Hver ryg er sin egen linje i et bånd (`js/maaner/isrygge.js`, kun Europa).
- **Målt (testbrowseren, Normal):** Flimmer som før. Enceladus er pixel for pixel ens. Tiden pr. billede steg ca. 10 % ved 800 m (333 → 367 ms) og 4 % ved 200 m. Testbrowseren har intet grafikkort, så det **skal måles på Tab A11 og Iris Xe**.
- **Set på billeder:** Høj, tablet og telefon under landingen, stående mod højre, bagud og kl. 12 (tablet) og puslespillet (pc og telefon).
- **Set, ikke rettet:** De mørke pletter 400-100 m oppe er landskabets skygger af små knolde ved lav sol. **Rettet 23. december 2026 (sporet Solsystemet):** Puslespillets billede dækkede teksten og bjælken i laboratoriet (7 px på 1280 × 800, op til ca. 130 px på tablet og telefon på højkant). Nu står det altid over dem.
- Før det: detaljerne længere ud på Normal (22. december, venter på jeres måling, nr. 16), nu i [historikken](../arkiv/historik/maaner.md).

## Næste
- **I gang på grenen `claude/huygens-blender`: Huygens-sonden fra Blender** (`?huygens=blender`). Session 1 (24. december 2026) har lavet kildetjek, model og visning. Session 2 tager måling, test og sammenligning ([status og prompt](../prompt-huygens-blender-2.md)).
- **Jeres målinger:** Punkt 1 (målingen), detaljerne længere ud på Normal (Iris Xe) og 3 (skyggekanten, stenene og lyset) i [Ikke afprøvet](../ikke-afproevet.md) (de gamle linjer står i [arkivet](../arkiv/ikke-afproevet-maaner-dec-2026.md)). Jeres tal afgør, om spejlingen får færre skridt eller detaljerne kortere ud på Tablet.
- **Prøven** af "Stå på månerne" og af "Under isen" og "Land med Huygens" med jeres søn (status **prøve**, punkt 4 i Ikke afprøvet; de to andre står i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)). Det er jeres, ikke en session.
- **Åbent punkt: den takkede kant langs bakkens store skygge på Enceladus** (landskabets skygge). Mulige rettelser (jeres go, Opus høj): en blødere aflæsning i lag 0 eller fine detaljer på højden tæt på. Jeres måling afgør det.
- **Ikke rettet i L5 (vurderet):** kloden blød 600-100 km under Europas landing (ca. 1 s, kræver et detaljekort fra Galileos regionale mosaik), og L3/L4-punkterne (søjlerne, sneen, Titans skråning og vægge, jeres "ok"). Det fælles i Solsystemet (knapperne i toplinjen, tidsknappen på telefonen, begge paneler på tablet og emoji i bjælken) står i [Småting](smaating.md).
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen lige nu (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
