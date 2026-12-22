# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), ✓ **L5** eftersyn og ydelse (17. december 2026, Opus xhigh i stedet for Fable).

## Senest lavet
**21. december 2026: Europas skygger, sidste forsøg** (Opus xhigh, plan A, jeres go 21. december: [prompten](../prompt-europa-skygger.md) og [fortsættelsen](../prompt-europa-skygger-2.md)), kontrolleret og merget 22. december. Status: **godkendt af jer 22. december 2026** ("skyggerne på europa er fine nu").
- **Årsagen:** Lyset i skyggen var ens på alle flader, så skyggen blev én flad, mørk farve og lignede et hul.
- **Rettelsen (kun Europa):** Lyset i skyggen kommer fra den solbeskinnede is på den modsatte side af Solen, så bakkernes form og sprækkerne ses. Skyggerne er ca. dobbelt så lyse, og blokkenes skygger bliver blødere og lysere længere væk. Snyderiet står i "Ærligt talt".
- **De sidste fejl er rettet:** pletterne kl. 16, de sorte pinde kl. 6.36 og den sorte kant bag sten på skråninger. Skyggerne springer heller ikke længere med ▶ (pixel, der vender, på 40 billeder: 171 mod 35.182 på main).
- **Falske skygger væk (22. december, valgt af orkestratoren, kan ændres af jer, egen commit 0f0a743):** Holdt op mod stenenes nøjagtige skyggekort var der store, grå skygger, hvor der ingen er (kl. 16 og 17 mod øst, kl. 06.36 mod Jupiter). Skyggen er nu højst 5 gange stenens højde. Forkert jord kl. 17 mod øst: 1,8 % mod 16,1 % før. **Ikke løst:** Kl. 06.36 mangler to rigtige skygger, og kl. 16 er to for korte ([åbne punkter](aabne-punkter.md)).
- **Fundet undervejs:** Sten over ca. 10 m væk kastede ingen skygge. Rettet på Europa, ikke på Enceladus og Titan ([åbne punkter](aabne-punkter.md)). De to ser ud som før.
- **Pris:** ens på pc med ▶ (3.160 mod 3.213 ms for to billeder i testbrowseren). Skyggekortet fylder 13 MB mere på Normal og 53 MB mere på Høj. Tablet lige ned ca. 4-6 % mere. Koden: [maaner-staa.md](../kode/maaner-staa.md) "Lyset" og [maaner-jorden.md](../kode/maaner-jorden.md).
- Før det: L5, eftersyn og ydelse (17. december 2026), nu i [historikken](../arkiv/historik/maaner.md).

## Næste
- **Jeres målinger:** Punkt 1 (målingen), 2 (Europas skygger) og 3 (skyggekanten, stenene og lyset) i [Ikke afprøvet](../ikke-afproevet.md) (de gamle linjer står i [arkivet](../arkiv/ikke-afproevet-maaner-dec-2026.md)). Jeres tal afgør, om spejlingen får færre skridt eller detaljerne kortere ud på Tablet.
- **Prøven** af "Stå på månerne" og af "Under isen" og "Land med Huygens" med jeres søn (status **prøve**, punkt 4 i Ikke afprøvet; de to andre står i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)). Det er jeres, ikke en session.
- **Åbent punkt: den takkede kant langs bakkens store skygge på Enceladus** (landskabets skygge). Mulige rettelser (jeres go, Opus høj): en blødere aflæsning i lag 0 eller fine detaljer på højden tæt på. Jeres måling afgør det.
- **Ikke rettet i L5 (vurderet):** kloden blød 600-100 km under Europas landing (ca. 1 s, kræver et detaljekort fra Galileos regionale mosaik), og L3/L4-punkterne (søjlerne, sneen, Titans skråning og vægge, jeres "ok"). Det fælles i Solsystemet (knapperne i toplinjen, tidsknappen på telefonen, begge paneler på tablet og emoji i bjælken) står i [Småting](smaating.md).
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen lige nu (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
