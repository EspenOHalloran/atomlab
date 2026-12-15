# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), **L5** eftersyn og ydelse (xhigh, Opus i stedet for Fable).

## Senest lavet
**15. december 2026: Skyggerne glider jævnt, og kanterne er glatte** (Opus høj, koden i [kode/maaner-jorden.md](../kode/maaner-jorden.md) under "Skyggekortet", [erfaringen](../erfaringer/staa-paa-maaner-skygger.md)).
- **Rodårsagen til jeres målinger 14. december** (blink og klatter i bevægelse, takkede kanter, fint i stilstand): blokkenes skyggekort, ikke landskabets. Kortet stod vinkelret på Solen, så jorden gled hen over kortets pixel, mens Solen flyttede sig, og trappen langs kanterne gik forbi hver pixel. De små sten var kun få pixel store. Landskabets skygger stod stille under ▶ (målt), og 16 bit i stedet for 8 ændrede intet.
- **Rettelsen:** Kortet ligger nu på jorden (strålen følges ned til landskabet), så pixlerne står fast, og et skarpt felt tæt på (±12 m: Normal 1,2 cm, Høj 0,6 cm pr. pixel) og bløde opslag. Stenenes egne flader har deres eget lille kort vinkelret på Solen (ellers fik store blokke en takket side). Testbrowseren (Europa kl. 8, ▶, forstørret 4 gange): skyggerne bliver nu kortere om morgenen, som de skal (før voksede de), og det største hop på ét billede er 344 pixel mod 2.866. Ny test i `maaner-staa`.
- **Pris (skøn):** ca. +0,5-1 ms på Iris Xe, hukommelse Normal 36 MB og Høj 108 MB (før 20 og 80). Reserven i Normal (skygger, der står stille under ▶) var ikke nødvendig.
- **Testværktøjet:** `--ændret` kørte ikke måne-testene for ændringer i `js/maaner/` (rettet).
- Før det: Sten og blokke (14. december 2026), nu i [historikken](../arkiv/historik/maaner.md).
## Næste
- **Forslag (kræver jeres go): fyldlyset i bakkernes skygge** (fra Sten og blokke, 14. december 2026). Skyggerne på Europa er næsten sorte. Fyldlyset fra isen omkring er i dag ca. 10 % af den solbeskinnede jord, og sessionens skøn er 5-20 % (isens albedo ca. 0,6 gange den del af omgivelserne, der ses og er i sol). En lille session (Opus høj) med `/faktatjek` og kilder, før `0.2` i `omkring` i isverden.js ændres. Det er nok det, der giver mest synligt wow på Europa.
- **Jeres måling af skyggerne** (to linjer i [Ikke afprøvet](../ikke-afproevet.md)): RTX 4060 og Iris Xe efter "Skyggerne glider jævnt" (glider de jævnt, er kanterne glatte, og hvad koster det?) og Tab A11 (rykkene, linjen "skyggerne glider"). Næste session: "Måner · Rundere sten".
- **L5: Eftersyn og ydelse** (Opus xhigh i stedet for Fable, ny session): Prompten står i drejebogens afsnit 17. Fra L2's og L4's wow-runder er klintens skygge over den nederste halvdel (Europa) og plateauets sten, der lignede kratere (Titan), løst med Jorden tæt på.
- **Til L5 (fra L2's wow-runde, 7. december 2026):** kloden er blød mellem ca. 600 og 100 km under landingen (og ca. 48 km oppe ses en bue, hvor lagene går fra skarpt til blødt), og skyggerne er kantede set ovenfra (glattere siden 7. december 2026).
- **Til L5 (fra L4's wow-runde, 8. december 2026):** den nære skråning til højre ved kanten (lys og glat) og væggenes tekstur tæt på (lidt "pelset"). Laves lagene om, skal `STED_TITAN` rettes.
- **Til L5 (fra Jorden tæt på, 11. december 2026):** Søen ved Titans strand er en flad, lys kile på Tablet (også på `main`: kun himlen spejles, og nettet er groft dér). Enceladus tæt på er stadig mest hvid sne.
- **Til L5 (fra L3's wow-runde, 7. december 2026):** søjlerne ligner hinanden, sneen ligner stjerner på et stillbillede, og Porcos kildetabel (2014) bruges, hvis den kan læses. Saturn er bredere end billedet på tablet på højkant.
- **Prøven** af "Under isen" (med flyveturen) og "Land med Huygens" med jeres søn (status **prøve**, [guide-proeven.md](../guide-proeven.md)). Det er jeres, ikke en session.
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen lige nu (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
