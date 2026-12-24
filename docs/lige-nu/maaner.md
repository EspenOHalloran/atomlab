# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), ✓ **L5** eftersyn og ydelse (17. december 2026, Opus xhigh i stedet for Fable).

## Senest lavet
**24. december 2026: Skiftet mellem kloden og landskabet i "Stå på månerne"** (det åbne punkt fra 22. december er lukket). Før og efter: [billedet](../skitser/maane-skiftet-24dec.jpg).
- **Svaret:** På Enceladus var der et lille spring, og det var det samme ved alle klokkeslæt, også ved ankomsten. Lys og farve var ens, men de fine streger flyttede sig ca. en kvart pixel i ét billede, mens kameraet næsten stod stille. Tydeligst ved kanten af en revne. På Europa var der næsten intet at se.
- **Årsagen:** Landskabet ligger op til ca. en halv km over klodens kugle, og kloden ses skråt. **Rettet:** Det ligger nu på kuglen, når det slås til, og rejser sig i løbet af de første sekunder.
- **Målt som på skærmen** (pixel, der ændrer sig over 8 af 255): Enceladus på pc ca. 3.600 → 380 og på tablet ca. 3.500 → 860, Europa 4-12 → 0. Op i kredsløb er det som ned. Tallene: [maaner-enceladus.md](../kode/maaner-enceladus.md).
- **Tests:** alle 48 berørte tests består. `maaner-staa` har fået to tjek, som fejler uden rettelsen.
- **Ikke afprøvet:** på en rigtig skærm. Målt i testbrowseren uden grafikkort.
- **Set, ikke rettet:** På Enceladus forsvinder den gule ring i ét hug, når man trykker på den, for landskabet dækker den. På Europa toner den ud. Forslag: lad landskabet tegne ringen, mens den toner ud (lille opgave, kræver et go).

## Næste
- **Jeres målinger:** Punkt 1 (målingen), detaljerne længere ud på Normal (Iris Xe) og 3 (skyggekanten, stenene og lyset) i [Ikke afprøvet](../ikke-afproevet.md) (de gamle linjer står i [arkivet](../arkiv/ikke-afproevet-maaner-dec-2026.md)). Jeres tal afgør, om spejlingen får færre skridt eller detaljerne kortere ud på Tablet.
- **Prøven** af "Stå på månerne" og af "Under isen" og "Land med Huygens" med jeres søn (status **prøve**, punkt 4 i Ikke afprøvet; de to andre står i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)). Det er jeres, ikke en session.
- **Åbent punkt: den takkede kant langs bakkens store skygge på Enceladus** (landskabets skygge). Mulige rettelser (jeres go, Opus høj): en blødere aflæsning i lag 0 eller fine detaljer på højden tæt på. Jeres måling afgør det.
- **Ikke rettet i L5 (vurderet):** kloden blød 600-100 km under Europas landing (ca. 1 s, kræver et detaljekort fra Galileos regionale mosaik), og L3/L4-punkterne (søjlerne, sneen, Titans skråning og vægge, jeres "ok"). Det fælles i Solsystemet (knapperne i toplinjen, tidsknappen på telefonen, begge paneler på tablet og emoji i bjælken) står i [Småting](smaating.md).
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
