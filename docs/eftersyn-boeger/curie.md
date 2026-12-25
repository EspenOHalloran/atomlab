# Eftersyn: bogen om Marie Curie

*24. december 2026, opgave 3 i [prompt-ti-minutter.md](../prompt-ti-minutter.md). Kun læst og skrevet: Ingen kode eller tekst i programmet blev rettet i eftersynet. Rettet 25. december 2026, se status.*

**Gennemgået** (som bogen lå på `origin/main` ved `a9466ef0`): forsiden (C1), turens tre trin og "Det så du" (C2-C3), laboratoriet med de 12 prøver (C3) og gåden "Følg strålingen" (C4). Alle tekster, faktafilen og jagten og målingen i Node. Tegnekoden er læst, men ikke hver linje.

**Mangler:** Bogen er ikke åbnet i en browser (kun et af de gemte billeder er set). C5-C8 (skuret, siderne og "Om Curie") var ikke merget. Se også "Ikke nået" nederst.

**Kort svar:** Ingen forkerte tal fundet. Det værste er en tanke i gåden, der ikke holder: Uran stråler altid, så "det gule glas stråler stadig" beviser ikke noget nyt. Derefter kommer en forkert årstid og et svar, der røbes en side for tidligt.

**Status 25. december 2026: Alle 11 fund er tjekket igen, og de holder. Ti er rettet, og nr. 11 venter til C8.** De ændrede tekster er set på pc (1440×900 og 1280×800) og telefon (375×667 og 667×375).

**Læst igen i originalerne** (archive.org, OCR-teksten): *Comptes rendus* 126, s. 1101-1102, og 127, s. 175-178 og 1215-1218, og afhandlingen fra 1904 (apparatet og tabellen). Datoerne i fund 2 er nu også set i kilder, der kan læses hele (faktafilen afsnit 3).

**Fundet og rettet undervejs:** Tabellen skriver selv, at det sorte oxid er U₂O₅ (85,6 % uran). Bogen regnede med UO₂ (88,1 %), og en kommentar sagde, at formlen ikke stod der. Cirklen ser næsten ens ud.
**Set, men ikke rettet** (små ting, der var der før): På 667×375 dækker tallet 24 lidt af skiltet "rent uran" i turens trin 2.

## Listen (det værste først)

**1. "Det gule glas stråler stadig" er ikke et spor, når der er uran i det.**
- Hvor: `js/data/opdagelser/curie-gaade.js:125` (`fundet`), `:123` (`hylde`) og `:110` (`blind`).
- Der står: "Her er det! Det gule glas stråler stadig. Tag uranet ud, og se, hvad der er tilbage."
- Galt: Uranet er i det gule glas (linje 111 siger det selv), og uran stråler altid. Det er bogens egen regel fra trin 2. Glasset ville altså stråle, også uden radium. En kvik 13-årig ser det. Linje 110 siger desuden "Her er uranet, men ikke det stærke", men det stærkeste af alt (radium, 900) er netop i det glas.
- Kilde: Radium bliver ikke fældet af svovlbrinte, så det blev i væsken (CR 127, s. 1215, læst i Romers oversættelse på history.aip.org). At uran altid stråler: CR 126 og afhandlingen.
- Forslag til `fundet`: "Det gule glas stråler. Det gør uran altid, men her er det for stærkt! Tag uranet ud, og se, hvad der er tilbage." Det er samme tanke som med stenen, så den røde tråd bliver tydeligere. At de opdagede det på den måde, er stadig vores fortælling (det står i faktafilen).
- Forslag til `blind`: "Måleren falder. Her er uranet, men det andet glas er stærkere. Gå tilbage til gaflen."
- **Status 25. december 2026:** Rettet. Svovlbrinten og ammoniakken er læst igen i CR 127 ("L'uranium et le thorium restent dans la liqueur"). Hylden siger nu, at et af glassene "stråler for meget", og svaret er: "Det gør uran altid, men her er det for stærkt!" Det blinde glas siger, at det andet er stærkere.

**2. "Sommeren 1898" passer hverken med begyndelsen eller slutningen.**
- Hvor: `js/data/opdagelser/curie-gaade.js:84` (`forord.sted`).
- Der står: "Paris, sommeren 1898", og så lægger Pierre sit arbejde væk, og jagten begynder.
- Galt: Pierre kom med 18. marts, og de begyndte på begblenden 14. april. Polonium kom i juli og radium først 26. december. Gåden fortæller det hele som én sommer, og december nævnes ikke.
- Kilde: J.-P. Adloff i *Chemistry International* 2011 (IUPAC) for marts og april, **kun set som uddrag i et søgeresultat** (domænet er lukket). Radium-artiklen fra 26. december er læst hel på history.aip.org.
- Forslag: `sted: 'Paris, foråret 1898'`, og i `radium` (linje 141): "Den streg passer ikke med noget stof, man kender. I december 1898 kalder de det radium efter det latinske ord for stråle."
- **Status 25. december 2026:** Rettet til "Paris, foråret 1898" og "I december 1898 kalder de det radium". 14. april er stadig kun set i søgeresultater, så faktafilen bruger det, der kan læses: Maries artikel fra april, 300 gange uran sidst i juni (Fröman), polonium 18. juli og radium 26. december. Drejebogen er også rettet.

**3. "Det så du" røber, at der er to stoffer, lige før gåden.**
- Hvor: `js/data/forloeb/curie.js:33` (`betydning`).
- Der står: "Samme år fandt Marie og Pierre Curie to grundstoffer, som ingen kendte."
- Galt: Gåden på næste side taler om "det ukendte stof", og overraskelsen i del 2 er, at der er ét mere. Den er brugt op.
- Forslag: "Samme år gik Marie og Pierre Curie på jagt efter det, der gemte sig. Marie kaldte den slags stoffer radioaktive. Senere viste strålingen, at et atom kan blive til en anden slags atom."
- **Status 25. december 2026:** Rettet. "Radioaktive" er nu forklaret som "stoffer, der stråler". Af samme grund er ordet radium taget ud af trin 3 (fund 5).

**4. Glasset med svaret lyser, før man har målt.**
- Hvor: `js/bog/curie-gaade.js:367` (`puls`).
- Galt: Teksten siger "Mål dem, og find det", men det gule glas har et pulserende grønt skær fra første øjeblik, og med "reducer bevægelse" lyser det hele tiden. Så er der intet at finde. Det bryder også bogens egen regel om, at skæret først kommer, når måleren har vist strålingen (`js/bog/curie.js`, øverst). Drejebogen (afsnit 6, del 2) beder om, at det "blinker svagt", så det er et valg og ikke en fejl i koden.
- Forslag: Lad skæret vente, til man har målt et forkert glas, eller til der er gået ca. 8 sekunder.
- **Status 25. december 2026:** Rettet. Skæret kommer, når man har målt et forkert glas, eller efter 8 sekunder. Det gælder også med "reducer bevægelse".

**5. "Uranet i den er blevet til andre stoffer" lyder, som om det hele er væk.**
- Hvor: `js/data/forloeb/curie.js:75` (`mere` i trin 3).
- Der står: "Stenen fra bjerget er meget gammel, og uranet i den er langsomt blevet til andre stoffer, bl.a. radium".
- Galt: Næsten alt uranet er der endnu. Regnet med halveringstiden 4,468 mia. år er ca. 1,5 % væk efter 100 mio. år og 14 % efter 1 mia. år, og der er kun ca. 0,34 g radium pr. ton uran.
- Forslag: "Stenen fra bjerget er gammel, og **lidt af** uranet i den er blevet til andre stoffer, bl.a. radium, der stråler meget."
- **Status 25. december 2026:** Rettet til "lidt af uranet". Regnet efter: 1,5 % efter 100 mio. år og 14 % efter 1 mia. år. "Meget gammel" er nu "gammel", for stenens alder kendes ikke.

**6. Skiltet "Strålingen er tegnet" mangler i gåden.**
- Hvor: `js/data/opdagelser/curie-gaade.js`, `skilte.tegnet` findes, men `js/bog/curie-gaade.js` bruger det aldrig.
- Galt: Det hvide pulver ligger i et grønt skær uden skilt. Forordet siger, at skæret er tegnet, men det er væk, når jagten er i gang, og det vises ikke ved "Prøv igen". Reglen i [fælderne](../erfaringer/fakta-faelder-videnskabsfolk-2.md) er, at skiltet står ved skæret. "Radioaktivt lyser grønt" er den mest kendte myte om emnet.
- Forslag: Tegn `S.tegnet` lille i et hjørne, når noget har skær, som i turens trin 2 og 3.
- **Status 25. december 2026:** Rettet. Skiltet står nederst til højre (ved siden af pladen, når hylden er i brug), hver gang der er tegnet skær.

**7. Hele stenen ligger på pladen, men Marie målte pulver.**
- Hvor: `js/bog/curie-sten.js` (trin 3) og `js/data/forloeb/curie.js:72` ("læg krystallerne på pladen").
- Galt: "La substance active finement pulvérisée est étalée sur le plateau". Det er vigtigt for fysikken: Med pulver i et lag på den samme plade er det ligegyldigt, hvor stor stenen er. Ellers kan man indvende, at stenen fra bjerget bare var større. Listen over det, tegningen snyder med (`docs/kode/opdagelser-curie.md`, C3), har det ikke med.
- Kilde: afhandlingen, 2. udgave 1904, beskrivelsen af apparatet (archive.org, teksten læst i det afsnit).
- Forslag: Til "Mere" i trin 3 eller "Ærligt talt" i C8: "Marie knuste stenene til fint pulver og bredte det ud på pladen. Så betød det ikke noget, hvor stor stenen var."
- **Status 25. december 2026:** Rettet i "Mere" i trin 3. Også tabellen fra april 1898 er målt på "une couche uniforme … finement pulvérisée" (CR 126, s. 1101). Det står nu også på listen til "Ærligt talt" (C8).

**8. Det sorte oxid (27) slår rent uran (24), og barnet får ingen hjælp til hvorfor.**
- Hvor: `js/data/opdagelser/curie.js:66-67`.
- Galt: Turen siger "Så burde intet kunne slå rent uran", og svaret på det er et skjult stof. I laboratoriet gør et rent uranpulver det samme uden noget skjult stof. Det er med vilje (drejebogen afsnit 1, og en test ser efter, at ingen linje siger det), og forklaringen kommer først i C8. Uden den kan bogens vigtigste slutning se forkert ud.
- Kilde: Tabellen i afhandlingen (læst): "Uranium métallique (contenant un peu de carbone) 2,3" og "Oxyde d'urane noir 2,6". Den siger ikke, at kulstoffet er grunden.
- Forslag: Et lille spor, der ikke røber noget, i linjen ved Uran: "Det reneste uran, Marie havde. Der var lidt kulstof i."
- **Status 25. december 2026:** Rettet med det foreslåede spor. Tabellen fra 1898 siger også "Uranium légèrement carburé". Linjen siger ikke, at kulstoffet er grunden.

**9. Det stærke er til højre alle tre gange.**
- Hvor: `js/data/opdagelser/curie-gaade.js`, `TRIN` (`stærk: true` er altid nummer to).
- Galt: Efter to delinger ved man, at svaret er til højre, og så er målingen kun pynt.
- Forslag: Byt pladserne om i den midterste deling. Gør det i tegningen og knapperne, for koden regner flere steder med, at `del[1]` er det stærke.
- **Status 25. december 2026:** Rettet. I den midterste deling står det stærke til venstre, både på tegningen og i knapperne (`byt` i `TRIN`).

**10. Tallene har ingen enhed.**
- Hvor: `js/data/forloeb/curie.js:64` (`mere` i trin 2) og kernesætningen, linje 29 ("den ene strålede 52").
- Galt: 7, 18, 24, 52 og 9 forklares ikke noget sted på skærmen, kun i en kommentar i koden.
- Forslag til "Mere" i trin 2: "Tallet er strømmen gennem luften. 24 betyder 24 billiontedele ampere, altså næsten ingenting." (10⁻¹² er en billiontedel på dansk.)
- **Status 25. december 2026:** Rettet i "Mere" i trin 2. Kernesætningen er uændret.

**11. Gustave Bémont mangler (lille).**
- Hvor: `js/data/opdagelser/curie-gaade.js:143` (`kerne`) og `js/data/ordbog.js`, `begblende`.
- Galt: Artiklen om radium har tre forfattere: "P. Curie, Mme. P. Curie and G. Bémont". Marie skrev selv i 1911, at hun og Pierre fandt stofferne, så teksten er ikke forkert.
- Forslag: Det er nok, at han kommer med i "Om Curie" (C8), som drejebogen allerede siger. Ellers én linje i `efter`: "Kemikeren Gustave Bémont hjalp med radium."
- **Status 25. december 2026:** Ikke rettet nu. Han kommer med i "Om Curie" (C8, drejebogen afsnit 10). Artiklen om polonium takker ham også for råd og hjælp (CR 127, s. 175, noten).

## Tjekket, og det holdt
**Mod andre kilder end faktafilens** (history.aip.org med Romers oversættelse, læst hel, og søgeresultater med uddrag af Giuntas oversættelser på Le Moyne College):
- Radium: 60 og 900 gange uran, delt med sprit, det faldne stråler mest, stoppet af mangel på stof, og stregen "hardly visible" ved 60 og "prominent" ved 900 (læst).
- Polonium følger bismuth, og radium følger barium. Hverken svovlbrinte eller ammoniak fælder det nye stof (læst).
- Begblenden var ca. 2,5 gange så stærk som uran (uddrag). Thorium 22 og 53 og den kunstige chalcolit 9 (uddrag).
- Becquerel: fremkaldt 1. marts, ventede svage billeder og fik stærke (uddrag). Tre nætter passer fra 27. februar, for 1896 var skudår.
- Radium efter det latinske ord for stråle, og Pierre lagde sit arbejde med krystaller væk (AIP, læst).

**Læst igen i Maries egne tekster:** Afhandlingen (chalcolit lavet ved 50-60 grader, "deux fois et demie moins active que l'uranium", og 24/9 = 2,7) og Nobelforedraget 1911 (den kunstige ca. halvt så stærk som uran, den naturlige ca. dobbelt).

**Stregerne mod NIST** (*Handbook of Basic Atomic Spectroscopic Data*, tabellerne åbnet): alle otte bariumstreger passer (389,18, 413,06, 416,60, 428,31, 452,49, 455,40, 489,99 og 493,41 nm). Radiums stærkeste er 381,44 nm, og Demarçays 381,48 nm er hans eget tal fra 1898 (CR 127, OCR-teksten læst).

**Røret i gådens del 1** (CR 127, s. 177, OCR-teksten læst): 700 grader, den sorte belægning ved 250-300 grader og bismuth i den varme ende passer. De varmede dog **sulfiderne** ("On chauffe les sulfures dans le vide") og ikke det hvide pulver fra ammoniakken, og de 400 gange kom efter flere delinger og ikke af røret alene. Det er en rimelig forenkling, men den bør med i "Ærligt talt" (C8). Den står ikke på listen i `docs/kode/opdagelser-curie.md`.

**Regnet efter:**
- Uran i saltet 47,4 %, U₃O₈ 84,8 %, UO₂ 88,2 % og den grønne sten 50,8 %, alle som i `PRØVER`. Reglen giver ca. 12 for stenen, målt 9 og 52.
- 52 mod 9 passer med forklaringen i trin 3: En gammel sten, hvor alle uranets efterkommere er med, giver ca. 4,8 gange så meget alfa-energi som nyt uran. Målt er 5,8. Det er et overslag, for tykkelsen af laget betyder også noget.

**Koden:**
- Gåden: 65 tilstande prøvet i Node, ingen blindgyder. Alle veje ender ved radium.
- Målingen: alle 12 prøver med fem slags hænder (rolig, alt for hård, langsom, rystende og en, der bare holder fast) ender på det rigtige tal, den længste efter 8 sekunder.
- Billedet på pladen er mørkt der, hvor saltet lå. Det er rigtigt for en fremkaldt plade.

**Allerede kendt og planlagt til C8:** citatet `curie` ("oversat fra fransk", men brevet var nok på polsk; det vises allerede nu i opgavelisten), de ekstra streger fra bly, platin og calcium på Demarçays plade, og at de delte flere gange end tre.

## Ikke nået
- Bogen på en telefon og en tablet.
- Tegningen af kommoden, skuffen og måleren linje for linje.
- Datoerne i fund 2 i en kilde, der kan læses hel.
- **Lukkede domæner:** web.lemoyne.edu, fr.wikisource.org, old.iupac.org og gutenberg.org.
