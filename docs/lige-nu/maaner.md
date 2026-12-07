# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** (lavet 20. november 2026, [drejebog-maaner.md](../drejebog-maaner.md)): ét forløb "Under isen" (Europa og Enceladus, snit og tavle) og ét lille "Land med Huygens" (Titan), efter skabelonen fra [drejebog-tycho.md](../drejebog-tycho.md) og [drejebog-kvantefysik.md](../drejebog-kvantefysik.md), med den røde tråd, Forløb-klodsen og "Hvordan ved vi det?".
2. **Byg "Under isen"** i to trin: ✓ M2 (snittet, lupen, magnetfeltet, trin 1-2, 20. november 2026) og ✓ M3 (fontænerne, tavlen, trin 3-5, links, 20. november 2026).
3. ✓ **Flyveturen gennem fontænen** (M4, Cassini, trin 2 af første handling, 20. november 2026).
4. ✓ **Byg "Land med Huygens"** (den lille udgave) i to trin: ✓ M5a (nedstigningen og billederne fra luften, 21. november 2026) og ✓ M5b (landingen, kanal A og B, 21. november 2026).
5. **Stå på månerne** (jeres ønske 6. december 2026: "opprioritere at lande på månerne. Og virkelig give den gas med flot 3d", og jeres krav samme dag: "Den skal sidde der. Altså fortælling, ui/ux og 3d skal være i top. Hvis de betyder xhigh eller max så er det sådan det skal være."). ✓ **Drejebogen** (lavet 6. december 2026, Opus xhigh, [drejebog-maaner-landing.md](../drejebog-maaner-landing.md)): én tur i 6 trin på Europa (Conamara Chaos), Enceladus (Damascus Sulcus) og ved Titans sø Ligeia Mare (Vid Flumina), med wow-gennemgang pr. trin, UI/UX på alle størrelser, fortællingen, data og ærlighed, ydelse og prompterne. Byggetrinene (et go pr. trin): ✓ **L1** kernen og isen på Europa (xhigh, 6. december 2026), ✓ **L2** landingen og Europa-turen (xhigh, 6.-7. december 2026), ✓ **L3** Enceladus (xhigh, 7. december 2026), **L4** Titan (**max**), **L5** eftersyn og ydelse (xhigh, Opus i stedet for Fable).

## Senest lavet
**7. december 2026: L3, Enceladus** (Opus xhigh, status **prøve**). "Stå på månerne" kan nu rejse mellem Europa og Enceladus (bjælken "Europa" og "Enceladus", og turens trin 3), og "🧍 Stå på Enceladus ›" ved Enceladus åbner direkte dér.
- **Stedet:** på kanten af Damascus Sulcus, ca. 5 km fra enden mod Saturn (`lav_enceladus.py`). Kl. 10 står Solen på tværs af revnen: den fjerne væg i skygge, fontænerne i modlys.
- **Himlen:** Saturn 29,3° bred (ca. 56 fuldmåner) ca. 15,5° oppe mod 337° med ringene som en tynd streg, ringenes skygge og svagt ringskær på natsiden. Solen bag Saturn ved ca. kl. 12,7 (2026).
- **Fontænerne:** søjler, et gardin og gnister, kraftigst længst fra Saturn (Hedman m.fl. 2013), banetegningen, hoppet (ca. 39 m og 52 s) og trin 3-4.
- Detaljer: [kode/maaner-staa.md](../kode/maaner-staa.md), [erfaringer/staa-paa-maaner.md](../erfaringer/staa-paa-maaner.md). Det forrige: [historikken](../arkiv/historik/maaner.md).

## Næste
- **Til L5 (fra L2's wow-runde, orkestratoren 7. december 2026):** kloden er blød mellem ca. 600 og 100 km under landingen (kortet er 1,2 km pr. punkt, og ingen regional Galileo-mosaik dækker Conamara), skyggerne er kantede set ovenfra (puslespillet og vejen ned igen; skyggekortene gemmer nu afstanden til kanten og er glattere, Småting 7. december 2026, se om det er nok), og klintens skygge fylder den nederste halvdel, når man står (L1's klokkeslæt 6,6).
- **L4: Titan** (Opus, effort **max**, ny session): Prompten står i drejebogens afsnit 17. L4 skriver kernesætning A og opsamlingen for alle tre måner og lægger "Titan" i bjælken (`MÅNE_KNAP`, `PÅ_MÅNEN`).
- **Til L5 (fra L3's wow-runde, godkendt af orkestratoren 7. december 2026):** isblokkene er runde og bløde (Cassini viser kantede), søjlerne ligner hinanden, sneen ligner stjerner på et stillbillede, Tab A11 er ikke målt ved Enceladus, og Porcos kildetabel (2014) bruges, hvis den kan læses. Saturn er bredere end billedet på tablet på højkant.
- **Prøven** af "Under isen" (med flyveturen) og "Land med Huygens" med jeres søn (status **prøve**, [guide-proeven.md](../guide-proeven.md)). Det er jeres, ikke en session.
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen lige nu (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
