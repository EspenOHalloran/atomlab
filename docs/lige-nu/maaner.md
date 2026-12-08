# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d", og "fortælling, ui/ux og 3d skal være i top"). ✓ **Drejebogen** (lavet 6. december 2026, Opus xhigh, [drejebog-maaner-landing.md](../drejebog-maaner-landing.md)): én tur i 6 trin på Europa (Conamara Chaos), Enceladus (Damascus Sulcus) og ved Titans sø Ligeia Mare (Vid Flumina). Byggetrinene (et go pr. trin): ✓ **L1** kernen og isen på Europa (xhigh, 6. december 2026), ✓ **L2** landingen og Europa-turen (xhigh, 6.-7. december 2026), ✓ **L3** Enceladus (xhigh, 7. december 2026), ✓ **L4** Titan (max, 7.-8. december 2026), **L5** eftersyn og ydelse (xhigh, Opus i stedet for Fable).

## Senest lavet
**8. december 2026: L4, Titan** (Opus max, status **prøve**). Turen har nu alle seks trin og tre måner, og "🧍 Stå ved Titans søer ›" ved Titan og i "Land med Huygens" åbner direkte ved Titan.
- **Stedet:** kanten af kløften Vid Flumina (ca. 300 m dyb), ca. 1 km før floden løber ud i en bugt af havet Ligeia Mare, lagt efter Cassinis radarkort (USGS, 351 m) og de målte dybder (`lav_titan.py`). "🌊 Ned til søen" går ned til stranden ved bugten.
- **Faldet** (14 s) gennem disen med lag, man falder igennem, og jorden dukker frem ca. 30 km oppe. Disen regnes langs synslinjen. Med "reducer bevægelse" tones der over.
- **Søen af metan** i landskabets shader: Fresnel, himlen og kysten spejlet (kysten kun på pc), bunden svagt i lavt vand og ringe fra plask og regn. Isklumpen synker (ca. 0,6 m/s), og lupen viser den på bunden. Regnen kun i laboratoriet.
- **Turen:** trin 5 (hvad er søerne lavet af?) og 6 (hvad sker der med is i søen?), "Det så du" med kernesætning A og opsamlingen for alle tre måner.
- Detaljer: [kode/maaner-titan.md](../kode/maaner-titan.md), [erfaringer/staa-paa-maaner.md](../erfaringer/staa-paa-maaner.md). Det forrige: [historikken](../arkiv/historik/maaner.md).

## Næste
- **L5: Eftersyn og ydelse** (Opus xhigh i stedet for Fable, ny session): Prompten står i drejebogens afsnit 17.
- **Til L5 (fra L2's wow-runde, orkestratoren 7. december 2026):** kloden er blød mellem ca. 600 og 100 km under landingen (kortet er 1,2 km pr. punkt, og ingen regional Galileo-mosaik dækker Conamara), skyggerne er kantede set ovenfra (puslespillet og vejen ned igen; skyggekortene gemmer nu afstanden til kanten og er glattere, Småting 7. december 2026, se om det er nok), og klintens skygge fylder den nederste halvdel, når man står (L1's klokkeslæt 6,6).
- **Til L5 (fra L4's wow-runde, 8. december 2026):** Den nære skråning til højre ved kanten er lys og glat, kløftens vægge er lidt "pelsede" tæt på, og Titan og Tab A11 er ikke målt (spejlingen er slået fra på tabletten). Laves lagene om, skal `STED_TITAN` rettes (se kode/maaner-titan.md).
- **Til L5 (fra L3's wow-runde, godkendt af orkestratoren 7. december 2026):** isblokkene er runde og bløde (Cassini viser kantede), søjlerne ligner hinanden, sneen ligner stjerner på et stillbillede, Tab A11 er ikke målt ved Enceladus, og Porcos kildetabel (2014) bruges, hvis den kan læses. Saturn er bredere end billedet på tablet på højkant.
- **Prøven** af "Under isen" (med flyveturen) og "Land med Huygens" med jeres søn (status **prøve**, [guide-proeven.md](../guide-proeven.md)). Det er jeres, ikke en session.
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen lige nu (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
