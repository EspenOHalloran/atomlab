# Faktatjek: Liv-turene efter stilguidens B20 (29. november 2026)

*Opskriften i dig, Hvad står der i opskriften? og Kopien ([plan-b20-ture.md](../plan-b20-ture.md), session 3). Kun de nye eller ændrede påstande. Fælderne i [fakta-faelder-liv.md](../erfaringer/fakta-faelder-liv.md) er læst først. Tjekket af Opus selv (16 påstande).*

| # | Påstand (tur, trin) | Vurdering | Kilde |
|---|---|---|---|
| 1 | Cellekernen er ca. 6 tusindedele af en millimeter bred (Opskriften 2, `mere`) | OK (ret sikker) | Wikipedia "Cell nucleus" (ca. 6 µm, Lodish), allerede i [dna-stigen.md](dna-stigen.md) |
| 2 | Tråden (DNA) er ca. 2 milliontedele af en millimeter tyk (Opskriften 2) | OK | OpenStax Biology 14-2 ("diameter … 2 nm"), [dna-stigen.md](dna-stigen.md) |
| 3 | Den er viklet om små kugler af protein som tråd på en spole, og spolerne er pakket tæt (Opskriften 2) | OK | Wikipedia "Nucleosome" (DNA viklet om otte histoner, "thread wrapped around a spool"), Cox m.fl. kap. 10 (histon-oktamerer). "Pakket tæt" uden at sige hvordan (30-nm-fiberen er omstridt) |
| 4 | A og G er store, T og C små, og en stor og en lille passer i stigens bredde (Opskriften 3) | OK | OpenStax 14-2, [dna-stigen.md](dna-stigen.md) |
| 5 | A–T holder fast med to små bindinger, G–C med tre (Opskriften 3) | OK | OpenStax 14-2 (hydrogenbindinger) |
| 6 | "Andre par passer dårligt" (Opskriften 3) | OK, bevidst ikke "kan ikke" | Fælden om G–T (wobble-par) |
| 7 | 4 × 4 × 4 = 64 ord (Ordene 1, `mere`) | OK (regnet) | – |
| 8 | 444 delt med 3 er 148 ord (Ordene 3, svar) | OK (regnet). Så siger allerede, at det sidste er stop (147) | HBB i `js/data/liv/gener.js` |
| 9 | Ord 7: glutaminsyre blev til valin (Ordene 4, svar) | OK | GAG → GTG, som `skiftIForløb` og [dna-opskriften.md](dna-opskriften.md) |
| 10 | Et skift kan give stop for tidligt, så kæden bliver for kort (Ordene 4, svar) | OK | Trin 5 viser det (AAG → TAG) |
| 11 | Klippes stigen over, får hver ny celle kun den halve opskrift (Kopien 1, svar) | OK (logik) | – |
| 12 | Kopien bygges af et protein, der tjekker hvert nyt bogstav, før det bygger videre, og klipper et forkert af (Kopien 3, `mere`) | OK | OpenStax 14-6 "DNA Repair" (polymerasen tjekker hver ny base mod skabelonen, før næste tilføjes, og skærer den forkerte af). "Går et skridt tilbage" er en forenkling |
| 13 | Ind imellem ligner et forkert par et rigtigt, og så slipper det igennem (Kopien 3) | OK | Kimsey m.fl. 2018, *Nature* 554:195 (G•T kan kort få Watson-Crick-lignende former, og det giver de fleste G-T-fejl). Kun resuméet og PMC5808992 set. Fælden: Der står ikke, *hvordan* cellen mærker fejlen |
| 14 | Med 1 fejl pr. tusind fik hver ny celle millioner af nye fejl, med 1 pr. million tusindvis (Kopien 4, svar) | OK (regnet) | 6,1 × 10⁹ / 10³ ≈ 6 millioner, / 10⁶ ≈ 6.100 |
| 15 | De ca. 70 nye kommer af mange kopier i de celler, der blev til sæd og æg, og nogle er skader, ikke kopifejl (Kopien 4, `mere`) | OK | Jónsson m.fl. 2017, og fælden "under 1 pr. milliard og ca. 70" i [fakta-faelder-liv.md](../erfaringer/fakta-faelder-liv.md) |
| 16 | Skiltet i Kopien: "I dig: under 1 pr. milliard." står først efter gættet i trin 4 | Ingen ny påstand (svaret på gættet stod før i scenen, stilguiden B13) | [dna-opskriften.md](dna-opskriften.md), afsnit 4 |

Ingen nye fælder.

## Session 4: Fejlen, der hjalp, og Begyndelsen (29. november 2026)

*Kun de nye eller ændrede påstande ([plan-b20-ture.md](../plan-b20-ture.md), session 4). Fælderne i [fakta-faelder-liv.md](../erfaringer/fakta-faelder-liv.md) og [fakta-faelder.md](../erfaringer/fakta-faelder.md) er læst først. Tjekket af Opus selv (14 påstande).*

| # | Påstand (tur, trin) | Vurdering | Kilde |
|---|---|---|---|
| 1 | Pladen har mad (Fejlen 1) | OK | Baym m.fl. 2016: agar med næring (MEGA-pladen), [fakta-liv.md](../fakta-liv.md) |
| 2 | Det første bånd (×3) har antibiotika (Fejlen 2) | OK | Baym m.fl. 2016: båndene 3, 30, 300 og 3.000 gange (fælden "MEGA-pladen") |
| 3 | Ja, med en fejl mere i hver ny gren (se farverne) (Fejlen 3) | OK som modellens: "se farverne" peger på pladen, hvor farven er antallet af fejl. I forsøget kom modstanden også trin for trin (Baym m.fl. 2016) | `js/data/liv/plade.js` |
| 4 | I det rigtige forsøg tog det ca. 10 dage (Fejlen 3) | OK | Baym m.fl. 2016 (ca. 10 dage med trimethoprim, fælden "MEGA-pladen") |
| 5 | Bakterierne nåede ×3.000 (Fejlen 4) | OK | Det, man lige har set i trin 3, og forsøget |
| 6 | Den prik fik sin fejl uden medicin: Fejlene kommer tilfældigt. Medicinen afgør kun, hvem der kommer videre (Fejlen 4) | OK | Luria og Delbrück 1943, fælden "Bakterier vænner sig til antibiotika" |
| 7 | De fleste fejl hjælper ikke, og de få med en fejl, der beskytter, får efterkommere og arver fejlen (Fejlen 4, `mere`) | OK | Wikipedia "Neutral theory of molecular evolution" (de fleste nye mutationer er skadelige eller neutrale, gode er sjældne). En undersøgelse fra maj 2026 (Zhang, University of Michigan) finder over 1 % gode, stadig få |
| 8 | Med kalk i vandet farves det igen (Begyndelsen 2) | OK | Cleaves m.fl. 2008 via Wikipedia "Miller–Urey experiment" ([begyndelsen.md](begyndelsen.md), linje 133) |
| 9 | Byggestenene er også fundet i sten fra rummet (Begyndelsen 2) | OK (stod der før som "findes også") | Murchison og Bennu (NASA 29. januar 2025), [begyndelsen.md](begyndelsen.md) |
| 10 | Lynet laver også stoffer, der ødelægger aminosyrerne igen. Med kalk og lidt C-vitamin blev der mange flere. Havet kan have virket på samme måde, mener forskerne (Begyndelsen 2, `mere`) | OK (ret sikker) | Wikipedia om Cleaves 2008: "nitrites, which destroy amino acids", "added calcium carbonate to buffer … and ascorbic acid to inhibit oxidation, yields … greatly increased", "seawater would likely still be buffered". Bevidst ikke "holder vandet fra at blive surt" (står ikke i kilden) |
| 11 | Vandmolekylerne holder fast i hinanden, og halerne er i vejen, så de bliver skubbet sammen (Begyndelsen 3, `mere`) | OK som forenkling | [begyndelsen.md](begyndelsen.md) afsnit 7 (den hydrofobe effekt, LibreTexts), samme ord som dér |
| 12 | Et fladt lag har kanter, hvor halerne rører vandet, så det krummer og lukker sig til en boble (Begyndelsen 3, `mere`) | OK | Max Planck-instituttet (mpikg.mpg.de, arkiv 484): "to avoid bilayer edges, … a single bilayer closes up into a unilamellar vesicle", og PMC1304341 (kanter fjernes ved lukkede vesikler) |
| 13 | RNA kan både bære en opskrift og arbejde som et værktøj, og mange forskere tror, at det første liv brugte RNA til begge dele (Begyndelsen 4, `mere`) | OK | Nobelprisen i kemi 1989 (RNA kan katalysere), RNA-verdenen i [begyndelsen.md](begyndelsen.md) afsnit 6. "Mange", ikke "alle" |
| 14 | Kan det (et lille RNA) kopiere sig selv uden proteiner? Næsten (Begyndelsen 4) | OK | QT45 (Gianni m.fl. 2026): et RNA-enzym uden proteiner, men med byggestykker fra forskerne, og Så siger "med forskernes hjælp" |

Kilder fra nettet: [Max Planck (mpikg.mpg.de)](https://www.mpikg.mpg.de/rl/P/archive/484.pdf), [PMC1304341](https://pmc.ncbi.nlm.nih.gov/articles/PMC1304341), [Wikipedia "Neutral theory"](https://en.wikipedia.org/wiki/Neutral_theory_of_molecular_evolution), [ScienceDaily maj 2026](https://www.sciencedaily.com/releases/2026/05/260529030329.htm). Ingen nye fælder.

## Færre gæt PR 5 (23. december 2026)
*Turene i Liv og Begyndelsen blev skrevet om. De fleste påstande stod der i forvejen og er kun flyttet. Tjekket mod kilderne i `docs/fakta-liv/`; intet nyt er slået op på nettet.*

| # | Påstand | Dom | Kilde |
|---|---|---|---|
| 1 | Trådene er trukket ud tilsammen ca. 2 meter i hver celle med en cellekerne (Opskriften 2) | OK ("tilsammen" er nyt og mere præcist: hver tråd er kun nogle cm) | [dna-stigen.md](dna-stigen.md), 6,1 mia. × 0,34 nm = 2,07 m |
| 2 | 444 bogstaver er 148 ord og giver 147 byggesten (Ordene 3) | OK | HBB i `js/data/liv/gener.js` |
| 3 | A → T i midten af ord 7 ændrer kun én byggesten (Ordene 4) | OK (rækkefølgen, ikke hvordan proteinet opfører sig) | GAG → GTG, glutaminsyre → valin |
| 4 | Nogle skift ændrer ikke kæden, nogle giver en anden byggesten, og nogle stopper den for tidligt (Ordene 5) | OK. Ikke "gør ingenting" (fælden om tavse skift) | Kodetabellen og [fælderne](../erfaringer/fakta-faelder-liv.md) |
| 5 | Hver halvdel har ét bogstav fra hvert trin, og det er nok til at bygge den anden side (Kopien 1, `mere`) | OK | OpenStax 14-3 og 14-4, [dna-opskriften.md](dna-opskriften.md) afsnit 4 |
| 6 | Et forkert bogstav bliver som regel rettet (Kopien 3), og under 1 pr. milliard bogstaver bliver siddende (Kopien 4) | OK | McCulloch og Kunkel 2008, samme sted |
| 7 | Uden kalk bliver der kun få aminosyrer (Begyndelsen 2, `mere`) | OK (ret sikker, stod før i gættets svar) | Wikipedia om Cleaves m.fl. 2008, [begyndelsen.md](begyndelsen.md) |
