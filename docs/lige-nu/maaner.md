# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), **L5** eftersyn og ydelse (xhigh, Opus i stedet for Fable).

## Senest lavet
**14. december 2026: Sten og blokke på alle tre måner** (Opus medium, [prompten](../prompt-maalinger-rettelser.md) nr. 4, koden i [kode/maaner-jorden.md](../kode/maaner-jorden.md) under "Blokkene og stenene").
- **Jeres fund:** Europas blokke lignede slebne ædelsten, Enceladus' sten var for ens, Titans gerne mere forskellige. Nu otte former pr. måne (fine til de store, grove til de små), flere snit, buler og ruhed, slidte kanter, vippede og strakte for sig. Detaljen ligger i stenens egne koordinater og glider over kanterne. Lidt farve og lys pr. blok og flade, mørkere, hvor stenen møder jorden (og en plet på jorden). Titan: flere mellemstore, flade og aflange sten, lysere end sandet som på Huygens' billede.
- **Pris:** trekanter i hele billedet (Normal) Europa +2,4 %, Enceladus −6 %, Titan +0,4 %. Testbrowseren: se Ikke afprøvet (Iris Xe og RTX ikke målt).
- **Ikke ændret:** Bakkernes skygger. Fyldlyset fra isen omkring er ca. 10 % af den solbeskinnede jord (fysisk rimeligt, et skøn: isens albedo ca. 0,6 gange den del af omgivelserne, der ses og er i sol). Kun blokkene i en bakkes skygge får nu mindre (de lyste gråt). Et lysere fyld kræver et faktatjek med kilder (en ny lille session, hvis I vil).
- Før det: Skyggerne hopper ikke mere (14. december 2026), nu i [historikken](../arkiv/historik/maaner.md).

## Næste
- **Forslag (kræver jeres go): fyldlyset i bakkernes skygge** (fra Sten og blokke, 14. december 2026). Skyggerne på Europa er næsten sorte. Fyldlyset fra isen omkring er i dag ca. 10 % af den solbeskinnede jord, og sessionens skøn er 5-20 % (isens albedo ca. 0,6 gange den del af omgivelserne, der ses og er i sol). En lille session (Opus høj) med `/faktatjek` og kilder, før `0.2` i `omkring` i isverden.js ændres. Det er nok det, der giver mest synligt wow på Europa.
- **Jeres måling af skyggerne** (to linjer i [Ikke afprøvet](../ikke-afproevet.md)): RTX 4060 efter "Skyggerne hopper" (glider de nu kun én vej, og hvad koster blokkenes kort?) og Tab A11 (rykkene, linjen "skyggerne glider"). Ud fra den rettes rykkene på tabletten (en ny lille session). Prompt 4 (sten og blokke) er lavet.
- **L5: Eftersyn og ydelse** (Opus xhigh i stedet for Fable, ny session): Prompten står i drejebogens afsnit 17. Fra L2's og L4's wow-runder er klintens skygge over den nederste halvdel (Europa) og plateauets sten, der lignede kratere (Titan), løst med Jorden tæt på.
- **Til L5 (fra L2's wow-runde, 7. december 2026):** kloden er blød mellem ca. 600 og 100 km under landingen (og ca. 48 km oppe ses en bue, hvor lagene går fra skarpt til blødt), og skyggerne er kantede set ovenfra (glattere siden 7. december 2026).
- **Til L5 (fra L4's wow-runde, 8. december 2026):** den nære skråning til højre ved kanten (lys og glat) og væggenes tekstur tæt på (lidt "pelset"). Laves lagene om, skal `STED_TITAN` rettes.
- **Til L5 (fra Jorden tæt på, 11. december 2026):** Søen ved Titans strand er en flad, lys kile på Tablet (også på `main`: kun himlen spejles, og nettet er groft dér). Enceladus tæt på er stadig mest hvid sne.
- **Til L5 (fra L3's wow-runde, 7. december 2026):** søjlerne ligner hinanden, sneen ligner stjerner på et stillbillede, og Porcos kildetabel (2014) bruges, hvis den kan læses. Saturn er bredere end billedet på tablet på højkant.
- **Prøven** af "Under isen" (med flyveturen) og "Land med Huygens" med jeres søn (status **prøve**, [guide-proeven.md](../guide-proeven.md)). Det er jeres, ikke en session.
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen lige nu (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
