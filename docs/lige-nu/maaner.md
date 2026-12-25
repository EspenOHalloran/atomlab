# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), ✓ **L5** eftersyn og ydelse (17. december 2026, Opus xhigh i stedet for Fable).

## Senest lavet
**25. december 2026: Den gule ring på Enceladus toner blødt ud** (jeres go). Før og efter: [billedet](../skitser/maane-ring-25dec.jpg).
- **Før:** Landskabet dækker kloden fra flyvningens første billede, og ringen blev kun tegnet på kloden, så den var væk i ét hug. **Nu** tegner landskabet den også, mens den toner ud. På den hvide is kan den ses i ca. 1,5 sekund.
- **Også rettet:** Ringen skiftede størrelse i det øjeblik, man trykkede (også på Europa), og den forsvandt i ét hug, når man rejste til en anden måne. Nu beholder den sin størrelse og toner ud på 0,8 sekund.
- **"Reducer bevægelse":** Ringen bliver stående, mens billedet toner til sort.
- **Test:** `maaner-staa` har fået et tjek for hver måne, og det på Enceladus fejler uden rettelsen.
- **Set, ikke rettet:** Når man kommer op i kredsløb igen, er ringen der med det samme uden at tone ind.
- **Ikke afprøvet:** på en rigtig skærm.

**Samme dag: Lamper, der blev talt to gange, når shaderne laves på forhånd.** Målt og rettet ét sted (`lavShadereFørst` i `js/solsystem/shadere.js`): Rejsen i tid, Solstormen og Land med Huygens laver ikke længere deres shadere igen i det første billede. Billederne er ens pixel for pixel. Svaret og tallene står i [Åbne punkter](aabne-punkter.md). Ikke målt: hvor meget det giver på jeres pc og tablet.

## Næste
- **Jeres målinger:** Punkt 1 (målingen), detaljerne længere ud på Normal (Iris Xe) og 3 (skyggekanten, stenene og lyset) i [arkivet over det, der ikke er afprøvet](../arkiv/ikke-afproevet-25-dec-2026.md) (de gamle linjer står i [arkivet](../arkiv/ikke-afproevet-maaner-dec-2026.md)). Jeres tal afgør, om spejlingen får færre skridt eller detaljerne kortere ud på Tablet.
- **Prøven** af "Stå på månerne" og af "Under isen" og "Land med Huygens" med jeres søn (status **prøve**, punkt F i [Ikke afprøvet](../ikke-afproevet.md); de to andre står i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)). Det er jeres, ikke en session.
- **Åbent punkt: den takkede kant langs bakkens store skygge på Enceladus** (landskabets skygge). Mulige rettelser (jeres go, Opus høj): en blødere aflæsning i lag 0 eller fine detaljer på højden tæt på. Jeres måling afgør det.
- **Ikke rettet i L5 (vurderet):** kloden blød 600-100 km under Europas landing (ca. 1 s, kræver et detaljekort fra Galileos regionale mosaik), og L3/L4-punkterne (søjlerne, sneen, Titans skråning og vægge, jeres "ok"). Det fælles i Solsystemet (knapperne i toplinjen, tidsknappen på telefonen, begge paneler på tablet og emoji i bjælken) står i [Småting](smaating.md).
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
