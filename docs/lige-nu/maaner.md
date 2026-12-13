# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), **L5** eftersyn og ydelse (xhigh, Opus i stedet for Fable).

## Senest lavet
**13. december 2026: Skyggerne glider, mens dagen går** (Opus høj, [prompten](../prompt-maalinger-rettelser.md) nr. 1, koden i [kode/landskab-kerne.md](../kode/landskab-kerne.md)).
- **Glidningen (opgave 2):** Hvert lag har nu ét skyggekort med fire kanaler. Det forrige og det nyeste blandes, mens det næste regnes, og Solens højde nu lægges til hvert billede. Målt i testbrowseren (måling 11): før sprang 1.600-5.300 pixel på én gang ca. hvert 16. billede, nu højst ca. 960 pr. billede og jævnt, og skyggen følger Solen inden for ca. 1 % (før dobbelt så meget skygge i lav sol). Mars er uændret (`glid` kun på månerne).
- **Rodårsagen til rykkene på Tab A11 (opgave 1) er ikke fundet:** I de rå linjer brugte hovedtråden kun 1-2 ms, så tiden går i grafikkortet. Måleren skriver nu ved hvert ryk, hvad skyggerne lavede i billedet, og har kontakterne "Skygger følger Solen" og "Skygger: vent på grafikkortet" (tiden pr. strimmel). Venter på jeres måling (Ikke afprøvet).
- Før det: Jorden tæt på og Højs løft 11. december 2026, nu i [historikken](../arkiv/historik/maaner.md).

## Næste
- **Jeres måling af skyggerne** på Tab A11, Iris Xe og RTX 4060 (linjen i [Ikke afprøvet](../ikke-afproevet.md)): glider de nu, og hvad siger måleren om rykkene på tabletten? Ud fra den rettes rodårsagen (en ny lille session). Bagefter prompt 4 (sten og blokke) i [prompt-maalinger-rettelser.md](../prompt-maalinger-rettelser.md): Europas blokke er for kantede, Enceladus' sten for ens, Titans sten gerne mere forskellige.
- **L5: Eftersyn og ydelse** (Opus xhigh i stedet for Fable, ny session): Prompten står i drejebogens afsnit 17. Fra L2's og L4's wow-runder er klintens skygge over den nederste halvdel (Europa) og plateauets sten, der lignede kratere (Titan), løst med Jorden tæt på.
- **Til L5 (fra L2's wow-runde, 7. december 2026):** kloden er blød mellem ca. 600 og 100 km under landingen (og ca. 48 km oppe ses en bue, hvor lagene går fra skarpt til blødt), og skyggerne er kantede set ovenfra (glattere siden 7. december 2026).
- **Til L5 (fra L4's wow-runde, 8. december 2026):** den nære skråning til højre ved kanten (lys og glat) og væggenes tekstur tæt på (lidt "pelset"). Laves lagene om, skal `STED_TITAN` rettes.
- **Til L5 (fra Jorden tæt på, 11. december 2026):** Søen ved Titans strand er en flad, lys kile på Tablet (også på `main`: kun himlen spejles, og nettet er groft dér). Enceladus tæt på er stadig mest hvid sne.
- **Til L5 (fra L3's wow-runde, 7. december 2026):** søjlerne ligner hinanden, sneen ligner stjerner på et stillbillede, og Porcos kildetabel (2014) bruges, hvis den kan læses. Saturn er bredere end billedet på tablet på højkant.
- **Prøven** af "Under isen" (med flyveturen) og "Land med Huygens" med jeres søn (status **prøve**, [guide-proeven.md](../guide-proeven.md)). Det er jeres, ikke en session.
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen lige nu (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
