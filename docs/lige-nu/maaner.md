# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), ✓ **L5** eftersyn og ydelse (17. december 2026, Opus xhigh i stedet for Fable).

## Senest lavet
**24. december 2026: Alle får Huygens-sonden fra Blender** (jeres svar samme dag: "Det kører glat på Tab A11, giv Huygens til alle").
- **Skiftet:** Uden noget i adressen er det den nye sonde. `?huygens=gammel` viser de enkle former, som også er nødløsningen, hvis filen ikke kan hentes.
- **Cassini gløder ikke længere,** hverken her eller i "Under isen": Farverne er mørkere og mere matte. Før og efter: [billedet](../blender-proeve/huygens-cassini.jpg).
- **Et langsomt net:** Kommer modul og fil ikke på 6 sekunder, vises den gamle sonde. Før kunne "Næste ›" gå videre til trin 2 uden en sonde.
- **Teksterne:** "Ærligt talt" siger, at antallet af fliser og skjoldets og dækslets farver er vores gæt. "For nørder" siger, at folien brændte og blev revet af (ESA).
- Dommen og tallene: [plan-grafisk-loeft.md](../plan-grafisk-loeft.md#huygens-sonden-dommen-24-december-2026). Koden: [maaner-huygens.md](../kode/maaner-huygens.md).

## I gang: skiftet mellem kloden og landskabet (stoppet 24. december 2026, grenen `claude/maaner-skiftet`)
*Punktet står i [åbne punkter](aabne-punkter.md). Stoppet af orkestratoren (introturen fik pladsen). Intet i programmet er ændret, ingen tests er kørt, og punktet er ikke afgjort.*
- **`skiftPrøve` måler ikke det, man ser:** Den tegner uden tonekurven og eksponeringen (0,3 i kredsløb), så 16-34 af 255 er ikke forskellen på skærmen. `tests/vaerktoejer/maane-skift.mjs` tegner med dem (syntakstjekket, men ikke kørt igen, efter at den blev flyttet hertil).
- **Foreløbigt** (pc, Normal, 1280 × 720, [billedet](../maaner-skiftet-foreloebig.jpg): kloden, landskabet og forskellen gange 4, ovenfra Enceladus kl. 10, 6,6 og 7,3 og Europa kl. 6,6): På Enceladus er der op til 72-87 af 255 i enkelte pixel, **også ved ankomstens klokke**, men middel med fortegn er ca. 0. Der ses intet spring i lys eller farve, kun fine streger i kortet, der flytter sig en smule. Årsagen er ikke fundet. På Europa kl. 6,6 er det højst 12 og kun i 774 pixel, for stedet står helt oppe i billedets kant.
- **Mangler:** Europa kl. 7,3-8, Enceladus kl. 8-9 og 16-17,5, tablet, flyvningen op, og at se de to billeder skifte på samme sted (blinker stregerne?). Først derefter afgøres det, om noget skal rettes.

## Næste
- **Jeres målinger:** Punkt 1 (målingen), detaljerne længere ud på Normal (Iris Xe) og 3 (skyggekanten, stenene og lyset) i [Ikke afprøvet](../ikke-afproevet.md) (de gamle linjer står i [arkivet](../arkiv/ikke-afproevet-maaner-dec-2026.md)). Jeres tal afgør, om spejlingen får færre skridt eller detaljerne kortere ud på Tablet.
- **Prøven** af "Stå på månerne" og af "Under isen" og "Land med Huygens" med jeres søn (status **prøve**, punkt 4 i Ikke afprøvet; de to andre står i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)). Det er jeres, ikke en session.
- **Åbent punkt: den takkede kant langs bakkens store skygge på Enceladus** (landskabets skygge). Mulige rettelser (jeres go, Opus høj): en blødere aflæsning i lag 0 eller fine detaljer på højden tæt på. Jeres måling afgør det.
- **Ikke rettet i L5 (vurderet):** kloden blød 600-100 km under Europas landing (ca. 1 s, kræver et detaljekort fra Galileos regionale mosaik), og L3/L4-punkterne (søjlerne, sneen, Titans skråning og vægge, jeres "ok"). Det fælles i Solsystemet (knapperne i toplinjen, tidsknappen på telefonen, begge paneler på tablet og emoji i bjælken) står i [Småting](smaating.md).
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
