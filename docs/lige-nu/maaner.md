# Spor: Måner (Land på måner og månerne med mulige betingelser for liv)

*Startet 20. november 2026 (jeres ønske i gennemgangen i Småting: "Land på måner" får sit eget spor, så vi får taget hul på den). Et eget spor, fordi Solsystemet-sporet har Venus, S3b og Mars L2 i kø, og kun én session ad gangen må arbejde i et spor. Sporet læser fra Solsystemet (`js/solsystem/`, `js/kosmos/`), men ejer sine egne filer (`js/maaner*.js`, `js/maaner/`, `js/data/maaner/`) og rører kun Solsystemets filer med et go. Højst ca. 5 KB.*

**Grundlaget:** [fakta-maaner-liv.md](../fakta-maaner-liv.md) (Europa, Enceladus, Titan og Huygens' landing) og koereplanens afsnit "Planen efter planeterne" (Land på måner). **Jeres svar 12. november 2026 (Ja til anbefalingerne, afsnit 9 i faktafilen) gælder stadig:** Kernesætningen er forslag 1 ("Under isen på Europa og Enceladus er der et hav …, men ingen har endnu kunnet se efter, om der er liv"). Første handling er **snittet gennem Europa og Enceladus med tavlen med de tre ting** (vand, energi og stoffer, grøn = målt, gul = regnet eller gættet, grå = ukendt). **"Land med Huygens"** (nedstigningen spolet frem, ESA's billeder med credit) er det næste lille trin bagefter. Flyveturen gennem fontænen er trin 2 af første handling.

## Planen (et go før hvert trin)
1. ✓ **Drejebogen** ([drejebog-maaner.md](../drejebog-maaner.md), 20. november 2026), **"Under isen"** (M2-M3), **flyveturen gennem fontænen** (M4) og **"Land med Huygens"** (M5a-b), alle lavet 20.-21. november 2026.
2. **Stå på månerne** (jeres ønske 6. december 2026: "virkelig give den gas med flot 3d"). ✓ **Drejebogen** ([drejebog-maaner-landing.md](../drejebog-maaner-landing.md)), ✓ **L1-L4** (Europa, landingen og turen, Enceladus og Titan, 6.-8. december 2026), ✓ **Jorden tæt på** (11.-12. december 2026), ✓ **L5** eftersyn og ydelse (17. december 2026, Opus xhigh i stedet for Fable).

## I gang
**23. december 2026: De snoede streger på Europa** (gren `claude/europa-streger`, ingen PR endnu, en ny session gør det færdigt). Før og efter: [billedet](../skitser/europa-rygge-23dec.jpg).
- **Årsag:** Ryggene var `1 - |2 · støj - 1|`, altså højdekurver i støj, og de slynger og lukker sig. **Rettet:** hver ryg er sin egen linje i et bånd (`js/maaner/isrygge.js`, brugt i mellemskalaen i `isverden.js`, kun Europa).
- **Målt på den endelige kode (testbrowseren, Normal):** 1.200-100 m og stående set på 1280 × 800. Flimmer som før (anden forskel 0,47 mod 0,48 ved 800 m, 0,71 mod 0,70 ved 400 m). Enceladus pixel for pixel ens ved 800 og 100 m. Tid pr. billede 333 → 367 ms ved 800 m og 367 → 383 ms ved 200 m (uden grafikkort, så kun forholdet tæller).
- **Kun set, før de smalle rygge blev tonet tidligere ud:** Tablet (3.000, 800 og 200 m) og stående mod højre, bagud, med kikkert og kl. 12.
- **Mangler:** `--ændret` er ikke kørt. Trinnet Høj, telefon og puslespillet er ikke set. Dokumenter: `kode/maaner-staa.md` (Mellemskalaen), `maaner-staa-test.md` (værktøjet `nedtur-hoejder.mjs`), `kode.md` (ny fil), erfaringerne (linjen "Rygge af støj" i `staa-paa-maaner.md` og rodårsagerne), åbne punkter (linjen om de snoede streger) og prøven, nr. 59. Så merge `main`, `/faerdig`, PR.
- **Set, ikke rettet:** De mørke pletter 400-100 m oppe er landskabets skygger af små knolde ved lav sol, ikke støjen (de er der også med `UDEN=langt`).
- **Punkt 2, striberne på Mount Sharp,** er ikke begyndt.

## Senest lavet
**22. december 2026: Detaljerne længere ud på Normal** (jeres go samme dag, [prompten](../arkiv/prompt-normal-afstand.md)). Status: **venter på jeres måling på Iris Xe** (Ikke afprøvet). Koster den over 1 ms, rulles den tilbage.
- **Hvad:** Normal får den kantede støj fra Høj på bakkerne 20-1.000 m væk, så de har flader og knæk i stedet for at være glatte. Flisen længere ud blev prøvet og valgt fra (højst 0,9 % af billedet mod støjens 8 %). Valgt af orkestratoren 22. december 2026, kan ændres af jer.
- **Hvor det ses:** Europa, når man drejer væk fra Jupiter. Næsten intet på Enceladus, intet på Titan. Tablet og Høj er uændrede.
- **Kontakten** "Detaljer længere ud" i måleren (`?maal`). Koden: [maaner-jorden.md](../kode/maaner-jorden.md), før og efter: [billedet](../skitser/normal-afstand-22dec.jpg).
- Før det: Europas skygger (21.-22. december 2026, **godkendt af jer**), nu i [historikken](../arkiv/historik/maaner.md).

## Næste
- **Jeres målinger:** Punkt 1 (målingen), detaljerne længere ud på Normal (Iris Xe) og 3 (skyggekanten, stenene og lyset) i [Ikke afprøvet](../ikke-afproevet.md) (de gamle linjer står i [arkivet](../arkiv/ikke-afproevet-maaner-dec-2026.md)). Jeres tal afgør, om spejlingen får færre skridt eller detaljerne kortere ud på Tablet.
- **Prøven** af "Stå på månerne" og af "Under isen" og "Land med Huygens" med jeres søn (status **prøve**, punkt 4 i Ikke afprøvet; de to andre står i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)). Det er jeres, ikke en session.
- **Åbent punkt: den takkede kant langs bakkens store skygge på Enceladus** (landskabets skygge). Mulige rettelser (jeres go, Opus høj): en blødere aflæsning i lag 0 eller fine detaljer på højden tæt på. Jeres måling afgør det.
- **Ikke rettet i L5 (vurderet):** kloden blød 600-100 km under Europas landing (ca. 1 s, kræver et detaljekort fra Galileos regionale mosaik), og L3/L4-punkterne (søjlerne, sneen, Titans skråning og vægge, jeres "ok"). Det fælles i Solsystemet (knapperne i toplinjen, tidsknappen på telefonen, begge paneler på tablet og emoji i bjælken) står i [Småting](smaating.md).
- Små løse ender: Linket "Land med sonden Huygens ›" i Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.

## Spørgsmål til jer
Ingen lige nu (drejebogens seks spørgsmål er besvaret af orkestratoren 6. december 2026, afsnit 18).
