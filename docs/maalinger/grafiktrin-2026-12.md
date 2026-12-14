# Målinger af grafiktrinene (11. december 2026)

*Jeres tre målinger med `?maal` på GitHub Pages, tur: Solsystemet → Saturn → Stå på månerne → Europa, Enceladus og Titan (10 s stille på hver). Trinene (Tablet, Normal, Høj, Automatisk) kom med PR #665 (10. december). Spor Småting. **Intet er ændret i koden. Forslagene sidst er til Opus/jer at vurdere.** Alle tal er fra måleren. Tab A11 blev også set med øjnene (Tablet mod Normal).*

## Tab A11 (Mali-G615, Chrome 158, devicePixelRatio 1,5, med fingre)
| | Tablet, 1. tur | Tablet, 2. tur | Normal |
|---|---|---|---|
| Valgt | Automatisk → Tablet | Automatisk → Tablet | Normal (valgt selv) |
| Lærred | 1920×1200 | 1920×1200 | 1280×800 |
| Skærmens loft | 90 | 60 | 60 |
| Billeder/s, gennemsnit | 64 | 59 | 54 |
| 99 % under | 40 ms | 52 ms | 55 ms |
| Ryk over 50 ms | 52 | 78 | 114 |
| Trekanter | 285.000 | 155.000 | 484.000 |

- **Automatisk valgte Tablet** og skiftede ikke. Normal er **dårligere**, ikke bedre: flere ryk, flere trekanter og et 8192×4096-kort til Enceladus (451 ms at lægge i grafikkortet).
- **Øjnene:** "det hakker lidt, ikke helt smooth" i Tablet. Normal hakkede **betydeligt mere**. Fontænerne var måske lidt pænere i Normal, ellers næsten ingen forskel. Altså er Tablet det rigtige valg her.
- **Hakket er striber, ikke engangsregninger:** Europa (08.21.09-.17), Enceladus (08.21.29-.32) og Titan (Normal: ca. 40 ryk à 50-55 ms på 5 s, ca. 19 billeder/s). "Tegn" er ca. 1 ms, så det er sandsynligvis grafikkortet (gæt). Stå på månerne sænker skarpheden (1,50 → 1) efter en stribe, og striberne forsvinder bagefter.
- **Linjen i måleren hedder "Stå på Mars: skarphed 1,50 → 1"**, også på en måne og også i Normal, hvor lærredet allerede er pixelRatio 1. Teksten er sandsynligvis forkert (fejl i teksten, ikke målt hvorfor).
- **Engangsregninger ved landing er stadig der:** nye shadere (`tF0, tS0, tA0` 222-269 ms første gang, 4 nye `uSol…` 103 ms ved Enceladus), 4k-kort 112-141 ms. Det passer ikke med "0 nye shadere ved landingen" i kodedokumentet (se forslag 3).
- Titan blev ikke besøgt på 1. tur.

## Iris Xe (pc, Chrome 159, 1536×864, devicePixelRatio 1,25)
| | Normal (Automatisk) | Høj (valgt selv) |
|---|---|---|
| Lærred | 1920×1080 | 2304×1296 (pixelRatio 1,5) |
| Skærmens loft | 60 | 60 |
| Billeder/s nu / gennemsnit | 60 / 58 | **51** / 52 |
| Grafikkortet pr. billede | **14 ms** | **18 ms** |
| 99 % under | 30 ms | 39 ms |
| Trekanter | 513.000 | 974.000 |
| Ryk over 50 ms | 32 | 30 |

- **Automatisk endte i Normal**, som forventet. Normal holder 60 billeder/s med kun 2-3 ms luft.
- **Høj er for tung** (18 ms er over de 16,7 ms, der skal til for 60). Ved 15.53.25 skiftede værnet kantudglatning fra SMAA til FXAA ("36 billeder/s", ryk 76 ms).
- **Øjnene:** Normal kører rimeligt flydende og ser pænt ud. Høj har pænere skygger og fontæner, men **hakker mærkbart mere**. Altså er Normal det rigtige valg her.
- Engangsregninger ved landing: 8k-kort 417-748 ms (Europa, Enceladus), shadere op til 234 ms. Målerens "Grafik: bliver i Normal"-linje stod ikke i kopien.

## RTX 4060-laptoppen (Edge 158, 3440×1440, devicePixelRatio 1, loft 100)
| | Normal (Automatisk) | Høj (valgt selv) |
|---|---|---|
| Lærred | 3440×1440 | **5160×2160** (pixelRatio 1,5) |
| Billeder/s, gennemsnit | 99 | 99 |
| 99 % under | 11 ms | 11 ms |
| Grafikkortet pr. billede (måleren) | 9,8 ms | 10 ms |
| Trekanter | 744.000 | 1.434.000 |
| Ryk over 50 ms | 18 | 7 |

- **Automatisk gik IKKE til Høj** (forventet efter ca. 3 s: "Normal → Høj"). Der står ingen linje om skift. Det passer med reglen i `docs/kode/grafiktrin.md`: Høj kræver grafikkortet **under 6 ms** pr. billede, og måleren viste 9,8 ms.
- **Men Høj kører fint**: 100 billeder/s, 99 % under 11 ms, 7 ryk, og målerens tid er stadig ca. 10 ms, selvom Høj tegner over dobbelt så mange punkter og trekanter. Det tyder på, at "grafikkortets ms" på en hurtig maskine ender på billedtakten (kortet venter på skærmen, 100 billeder/s = 10 ms), og så kan den aldrig komme under 6 ms (min mistanke, ikke bevist).
- **Øjnene:** Høj er synligt pænere, men ikke voldsomt. Ingen hak.
- Engangsregninger ved landing: 8k-kort ca. 290-312 ms, Høj-turen lavede færre shadere (65 ms i alt mod 838 ms i Normal-turen, sandsynligvis fordi mange allerede var lavet, ikke undersøgt).

## Hjælpeteksten under "Grafik"
Den er til at forstå (Tab A11 og RTX), men **afsnittet "Ærligt talt" under den er længere, end det behøver** (brugerens ord: "behøver vi ikke så meget under ærligt talt").

## Konklusion
| Maskine | Valgte trin | Rigtigt? |
|---|---|---|
| Tab A11 | Tablet | Ja, Normal er dårligere. Men der er stadig striber med 15-19 billeder/s på månerne. |
| Iris Xe | Normal | Ja. Høj er pænere, men for tung. |
| RTX 4060 | Normal | **Nej, burde være Høj.** Høj holder 100 billeder/s. |

## Forslag (ikke bygget, skal vurderes af Opus/jer)
1. **Automatisk til Høj på RTX (fejl i reglen, vigtigst):** Målingen af grafikkortets tid bør ikke ende på billedtakten. Enten (a) mål luften i forhold til loftet (fx billeder/s i Høj prøvet i et par sekunder og tilbage ved fald, som Høj allerede overvåges), eller (b) skaler grænsen med antal punkter. En lille prøve i Høj med faldet til Normal bagefter findes allerede (under 75 % af loftet eller over 14 ms). Hvad der bedst: Opus afgør.
2. **Tab A11, striberne på månerne:** Europa, Enceladus og Titan har 15-19 billeder/s i 3-8 s. Tegn ca. 1 ms (grafikkortet, sandsynligvis). Find først årsagen (opløsning, skyggekort, nettet, fontænerne) som med Stå på Mars (`docs/maalinger/tab-a11-2026-11-22.md` afsnit 7), og sæt dynamisk opløsning ind, så skarpheden går ned, før det hakker.
3. **Shadere ved landingen:** Der laves stadig nye shadere (`tF0, tS0, tA0` op til 269 ms på tabletten, `bLag, uPx, uSolL` op til 237 ms på Iris Xe), også i Høj. Kodedokumentet siger 0 nye. Se efter, om de nye kommer fra en anden måne eller en anden indstilling end den, der lavedes i forvejen.
4. **Teksten "Stå på Mars: skarphed 1,50 → 1"** vises også på månerne og i Normal. Ret teksten, og vis kun skiftet, når det rent faktisk ændrer noget (Normal på tabletten har allerede pixelRatio 1).
5. **Hjælpen, "Ærligt talt":** Kort teksten ned.
6. **Tablet kunne måske gå op i Normal?** Nej. Målingen viser det modsatte: Normal er dårligere på Tab A11. Det er ikke noget at ændre.

## Måling 2: RTX 4060 efter Grafiktrin 2 (11. december 2026 kl. 20, jeres måling)
*Med det rigtige ur (PR #669). Edge 158, 3440×1440, lærred 5160×2160 (pixelRatio 1,5), Automatisk.*

- **Automatikken virker:** 19.58.44 "Normal → Høj (prøver Høj, grafikkortet 3,4 ms i Normal)", 19.58.49 "Høj holder (grafikkortet 7,9 ms), bliver i Høj".
- **Høj:** 100 billeder/s (skærmens loft), median 10 ms, 99 % under 11 ms, grafikkortet 4,5 ms pr. billede stående (7,9 ms under prøven). 1,43 mio. trekanter, 25 kald, teksturer 287 MB nu, højst 586 MB.
- **Luft:** ca. 5 ms af 10 ms (100 Hz) står stille, når man står på isen. Det er budgettet til "Jorden tæt på" og Højs løft (skyggekort 4096, fontæner og regn ×1,5).
- **Ryk (7 over 50 ms):** De store er upload af kortene, ikke shadere: europa-8k.jpg 307 ms, enceladus-8k.jpg 317 ms, jupiter-4k.jpg 90 ms, saturn-4k.jpg 79 ms (når månen vælges, i kredsløb). Shaderne koster under 0,1 ms. Tre ryk på 88-102 ms ved valget af månen (lange opgaver, små kort og shadere).
- **Forslag:** Læg 8k-kortene op i stykker (eller som ImageBitmap i en worker / i flere bidder over flere billeder), så de 300 ms-ryk forsvinder. Kan tages med i "Jorden tæt på", som alligevel rører teksturerne.
- Iris Xe og Tab A11 er ikke målt igen endnu.

## Måling 3: Tab A11 efter Grafiktrin 2 (11. december 2026 kl. 21:20, jeres måling)
*Chrome 158, Mali-G615 MC2, 1280×800 (devicePixelRatio 1,5), lærred 1280×800 (pixelRatio 1), Tablet (Automatisk), undertrin Basis. Europa (to gange), Enceladus og sandsynligvis Titan.*

- **Trinet er rigtigt:** Automatisk → Tablet. Skarpheden faldt én gang (21.19.01 på Europa: 1,5 → 1, 39 → 60 billeder/s) og skulle ikke falde igen på Enceladus. Rettelsen fra #669 virker.
- **Samlet:** gennemsnit 68 billeder/s (loft 60-90), median 11 ms, men 95 % under 32 ms, 99 % under 38 ms og **53 ryk over 50 ms** på 130 s. Teksturer højst 117 MB (grænsen er ca. 150 MB).
- **Rykkene, efter årsag:**
  1. **Shadere på Mali ved landingen:** 269 ms, 183 ms, 136 ms og 133 ms (`tF0, tS0, tA0` = skyggernes/AO's regneshadere, og `farveLys…`). På pc koster de under 0,1 ms; på tabletten laves de ikke i baggrunden, men i ét stræk. **"0 shadere ved landingen" holder ikke på tabletten.**
  2. **Kortene:** europa-4k.jpg 111-120 ms, enceladus-4k.jpg 131 ms (samme rettelse som 8k på pc: læg dem op i bidder).
  3. **Skyggerne regnes igen, når Solen flytter sig** ("grove"): klynger af ryk på 51-77 ms (21.19.09-12 og 21.19.46-47), og mange "ingen kendt årsag" omkring dem.
  4. **Undertrinnet vipper:** 21.18.27 Basis → Høj, 21.18.30 Høj → Basis (3 s senere), med en klynge af ryk på 51-67 ms imens.
- **Forslag:** (a) lav skyggernes/AO's regneshadere på tabletten, før man vælger månen (eller del dem op), (b) læg 4k/8k-kortene op i bidder, (c) regn de grove skygger i mindre bidder eller sjældnere på Tablet, (d) lad Basis/Høj-undertrinnet ikke prøve Høj på "Stå på månerne" på tabletten.

## Måling 4: Iris Xe efter Grafiktrin 2 (11. december 2026 kl. 21:34, jeres måling)
*Chrome 159, Intel Iris Xe, 1536×864 (devicePixelRatio 1,25), lærred 1920×1080, Automatisk. Europa, Enceladus og Titan.*

- **Trinet er rigtigt:** 21.32.20 "Grafik: bliver i Normal (60 billeder/s, loft 60, grafikkortet 12,0 ms)". Ingen prøve på Høj, intet vip.
- **Normal:** 60 billeder/s (loft 60), median 17 ms, 95 % under 17 ms, 99 % under 23 ms, grafikkortet 12-13 ms af 16,7 ms. 0,51 mio. trekanter, teksturer højst 232 MB.
- **Luft:** kun ca. 3-4 ms i Normal. "Jorden tæt på" må derfor lægge meget lidt oven i Normal (det meste skal være Høj).
- **Ryk (13 over 50 ms):** igen kortene, og værre end på RTX'en: europa-8k.jpg 475 ms, enceladus-8k.jpg 410 ms, jupiter-4k.jpg 194 ms, saturn-4k.jpg 114 ms (ved valget af månen). Shaderne koster højst 58 ms samlet (fire på én gang ved Enceladus), ellers 0-15 ms.
- **Iris Xe med Høj valgt selv (21:37):** lærred 2304×1296, 0,97 mio. trekanter, teksturer højst 412 MB. Gennemsnit 55 billeder/s, median 17 ms, men 95 % under 29 ms og 99 % under 37 ms, 17 ryk. Vagten skiftede SMAA → FXAA ved 40 billeder/s. **Konklusion:** Høj er for tungt til Iris Xe; Automatisk → Normal er rigtigt. Kortene giver de samme ryk (europa-8k 472 ms, enceladus-8k 460 ms), og "skyggerne regnes" giver 157-191 ms.

## Måling 5: Jorden tæt på i testbrowseren (11. december 2026, spor Måner)
*Målt af sessionen med `tests/vaerktoejer/maal-grafiktrin.mjs` (stående på hver måne, 40 billeder efter 4 s, 1280 × 800) i testbrowseren uden grafikkort (SwiftShader), `main` og grenen skiftevis og uden andet kørende. **Tallene er ikke et grafikkorts:** Software-grafikken gør opslag i teksturer (især anisotrop filtrering) meget dyrere i forhold til regning end et rigtigt grafikkort, og den gamle kode regnede meget (støj), mens den nye slår op i en flise. Brug dem til at sammenligne, og jeres måling på de tre maskiner til at afgøre det (guiden i Ikke afprøvet).*

| ms pr. billede | Europa | Enceladus | Titan |
|---|---|---|---|
| Normal, `main` | 367 | 342 | 504 |
| Normal, `main` fra det nye sted på Europa | 452 | | |
| Normal, grenen | 614 | 332 | 606 |
| Tablet, `main` | 319 | 285 | 334 |
| Tablet, `main` fra det nye sted på Europa | 405 | | |
| Tablet, grenen | 387 | 275 | 351 |
| Høj, `main` | 752 | 616 | 997 |
| Høj, grenen | 1.604 | 638 | 1.431 |

- **Europas nye sted** koster i sig selv mere (`main`: Normal 367 → 452, Tablet 319 → 405), fordi flagens solbeskinnede top nu fylder den nederste halvdel tæt på. Fra samme sted er **Tablet lettere end før** (405 → 387): flisen i 512 uden anisotropi erstatter de tegnede revner, krystaller og klumper.
- **Normal** er 36 % langsommere end `main` fra samme sted i testbrowseren. Med kontakter (fem målinger, se erfaringerne) var næsten hele forskellen opslagene i flisen med anisotrop filtrering (med anisotropi 1 i stedet for 4: 515 mod 452). Normal har nu anisotropi 2 og 2 skridt mod Solen. Skønnet for Iris Xe er +0,5-1 ms, men det er **ikke målt**. Er det over ca. 2 ms, kan Normal få én størrelse af flisen og ingen skridt (`DETALJE_TRIN` i `js/maaner/detalje.js`).
- **Høj** er den tungeste (skyggekort i 4096 i alle lag, 8 + 4 skridt mod Solen, anisotropi 8 og forskydning tæt på, 1.800 blokke og 2.400 sten). RTX 4060 havde ca. 5 ms luft (måling 2), og automatikken går selv til Normal, hvis Høj ikke holder loftet. Det er heller ikke målt på et grafikkort.
- **Titan** på Normal: stenene i 3D (1.200 med 320 trekanter hver) var det meste. De har nu 80 trekanter (efter målingen).
- **Kortene i grafikkortet** (`tests/vaerktoejer/maal-kort-op.mjs`): Det længste kald fra 431 til 9 ms (europa-8k), fra 496 til 11 ms (enceladus-8k) og fra 145 til under 8 ms (jupiter-4k), summen fra ca. 610 til ca. 150 ms (ImageBitmap i strimler i stedet for et `<img>` i ét stykke).

## Måling 6: Ryk på tabletten i testbrowseren (12. december 2026, spor Småting)
*Målt af sessionen i testbrowseren (SwiftShader, intet grafikkort, **ikke en Mali-GPU**) på en tablet (1024 × 768, touch), `main` og grenen. Værktøjerne: et skript, der skriver hvert shaderprogram med tid og tilstand, og `tests/vaerktoejer/maal-skyggestrimler.mjs`.*

- **Rettelse af måling 3:** `tF0, tS0, tA0` er **landskabets egen shader** (de første uniforms i isens shader før Jorden tæt på), ikke skyggernes og AO's regneshadere (de hedder `bLag, uPx, uSolL` og `bLag, uPx, tH0`).
- **Shadere lavet, efter tæppet er tonet ud** (i kredsløb, kloden ses), Tablet, med oversættelse i baggrunden (som Chrome på Tab A11, lavet som om) / uden:

| | Europa | Enceladus (rejsen) | Titan (rejsen) |
|---|---|---|---|
| `main` med baggrund | 1 (ringen) | 4 (himlen, fontænerne, ringen) | 4 (disen) |
| `main` uden baggrund | 4 (landskabet, regneshaderne, ringen) | 7 | 6 |
| Grenen, begge | 0 | 0 | 0 |

  På tabletten laves shaderne ikke rigtigt i baggrunden (133-269 ms hver i måling 3), og testbrowseren kan ikke vise, hvornår de var færdige. Derfor venter tæppet nu, til de er lavet. Prisen er, at tæppet er sort lidt længere: Europa på pc 10,9 → 11,8 s (det er 8k-kortet, der tager tiden), Titan uden baggrund 2,6 → 4,2 s, ellers ens inden for et halvt sekund. På Tab A11 skønnes det til ca. 1-1,5 s mere sort (summen af ryk i måling 3), **ikke målt**.
- **Skyggernes strimler:** Testbrowseren kan næsten ikke se dem (32.768 pixel: +6 ms på et billede på ca. 385 ms, 8.192 pixel: inden for støjen), fordi software-grafikken bruger tiden på helt andre ting end et grafikkort. Skønnet for Tab A11 bygger derfor på målingerne: Iris Xe 524.288 pixel → 157-191 ms (ca. 0,33 µs pr. pixel) og Mali 32.768 → ca. 40-60 ms ekstra (ca. 1,5-1,8 µs pr. pixel), ca. 5 gange langsommere, som forskellen på de to grafikkort. Med 8.192 pixel bliver det ca. 10-16 ms ekstra pr. billede på Tab A11. En runde med de grove skygger tager nu ca. 80 billeder (før 20 på ca. 60 ms, altså lige så lang tid på Tab A11).
- **Undertrinnet:** holdt i Basis på Stå på månerne (`holdBasis`), så det ikke kan vippe.


## Måling 7: Iris Xe efter natten (13. december 2026 kl. 08:25, jeres måling)
*Efter #678 (Jorden tæt på), #679 (Ryk på tabletten) og #680. Chrome 159, Intel Iris Xe, 1536×864 (devicePixelRatio 1,25), lærred 1920×1080, Automatisk. Europa, Enceladus og Titan med søen, 273 s. "Nu"-tallene er taget til sidst ved Titans sø.*

- **Trinet er rigtigt:** 08.22.29 "bliver i Normal (60 billeder/s, loft 60, grafikkortet 12,3 ms)". Ingen prøve på Høj. ("Høj → Normal" 08.21.27 var skiftet fra Høj til Automatisk.)
- **Normal holder 60, men kun lige:** grafikkortet **15 ms** af 16,7 ms ved Titans sø (før 12-13 ms, måling 4), altså ca. +2-3 ms. Skønnet var +0,5-1 ms, målet højst ca. +2 ms. 60 billeder/s, median 17 ms, 95 % under 19 ms, 99 % under 25 ms (før 17/23 ms). 0,61 mio. trekanter (før 0,51), teksturer højst 215 MB (før 232).
- **Kortene i strimler virker:** det dyreste kort er nu 35 ms (en strimmel af saturn-4k og jupiter-4k), europa-8k højst 18 ms og enceladus-8k 12 ms pr. strimmel. Før 410-475 ms. 566 ms i alt for 173 kort, men spredt.
- **Mens dagen går:** kun ét ryk ved "skyggerne regnes" (08.23.19, 53 ms, tegn 37 ms). De udledte 80-95 ms holdt ikke, det er bedre.
- **Stadig ryk ved valget af månen (i kredsløb):** 89-116 ms ved Europa, 104 ms ved Enceladus ("shadere 87 ms" i tegn, 13 nye), 87 ms ved Titan (9 nye) og 173 ms "skyggerne regnes" lige efter Enceladus (lang opgave 156 ms). Om tæppet var sort imens, ved måleren ikke.
- **Nyt ryk ved "Ned til søen" på Titan:** 87 ms og 130 ms ("ingen kendt årsag").
- Resten af de 26 ryk er menuen, fuld skærm, hjælpen og oprydning i hukommelsen før turen.
- **Øjnene (jeres ord, kort):** Ingen hak, da månen blev valgt (rykkene i kredsløb ses ikke). **Europa:** Jorden ser rigtig godt ud, men bakkerne lidt længere væk har ingen detaljer, og det ser mærkeligt ud, når man drejer rundt (ønske: detaljerne længere ud). **Skyggerne, mens dagen går, flytter sig i hak og ser ikke naturlige ud** (Europa og Enceladus). **Enceladus:** isen ser fin ud, men stenene er for ens. **Titan:** stenene er lidt bedre, men gerne flere størrelser og former. **Titan udefra:** atmosfæren og kloden hænger ikke sammen. Trækker man i Titan, kommer atmosfæren lidt efter.

## Måling 8: RTX 4060 efter natten (13. december 2026 kl. 09:29, jeres måling)
*Edge 159, 3440×1440 (devicePixelRatio 1), loft 100, Automatisk. Siden huskede Høj fra måling 2. Europa, Enceladus og Titan, 240 s.*

- **Høj holdt ikke:** 09.26.31 "Høj → Normal (det hakkede: 100 billeder/s, loft 100, grafikkortet 9,6 ms)", ca. 30 s efter valget af Europa. Billedtakten var på loftet, men grafikkortet brugte 9,6 af 10 ms (reglen falder over 95 %, `nedTravl` i `js/grafiktrin.js`). Før Jorden tæt på brugte Høj 4,5 ms stående (måling 2), så **Højs løft koster ca. 5 ms** på 5160×2160 (målet var under ca. 8 ms). Faldet huskes (`NØGLE_MÅLT = 'normal'`), så Høj prøves ikke igen på denne maskine.
- **Teksten "det hakkede" er forkert her:** det hakkede ikke (100 billeder/s), grafikkortet var bare næsten fuldt. Bør hedde fx "grafikkortet er næsten fuldt".
- **Normal efter faldet:** 100 billeder/s, median 10 ms, 99 % under 11 ms, grafikkortet 4,2 ms, 0,72 mio. trekanter. Masser af luft.
- **Kortene i strimler virker:** dyreste strimmel 12 ms (jupiter-4k), europa-8k og enceladus-8k højst 9 ms. Før 307-317 ms.
- **Mens dagen går:** ingen ryk ved "skyggerne regnes".
- **Shadere ved valget af månen:** stadig 63-92 ms ("shadere" i tegn) og en ny shader på 23-43 ms ved Enceladus og Titan (`tKort, uHarKort, uSol` og `uSol, uLys, uKamKm`), samme mønster som på Iris Xe. 410 ms ved starten af Solsystemet (382 ms shadere) og 87-135 ms ved "‹ Menu".
- **Øjnene, jeres skærmbillede af Europa (13. december):** Blokkene ser for kantede ud (som slebne ædelsten), og mønsteret skifter fra flade til flade på den samme sten. Set i koden (`js/maaner/blokke.js`): blokkene er en icosaeder (80 trekanter) skåret af 6 planer med flad skygning, og detaljen lægges på fra tre retninger i rummet (`vRel`, vægtet med `pow(abs(n), 4)`), så hver flade får sin egen retning, og mønsteret springer ved kanten. Mønsteret er isens eget (revnerne i jorden), så blokkene ligner jorden "malet på". Fladerne er ens hvide uden variation, og blokkene møder jorden uden en overgang. Skyggerne fra bakkerne er helt sorte og har en takket kant på højre side.

## Måling 9: RTX 4060 i Høj valgt selv (13. december 2026 kl. 09:35, jeres måling)
*Samme maskine som måling 8, Høj valgt i hjælpen (så automatikken ikke kan gå ned). Lærred 5160×2160 (pixelRatio 1,5). Europa, Enceladus og Titan, 141 s.*

- **Høj kører perfekt:** 100 billeder/s, median 10 ms, **99 % under 10 ms**, kun 5 ryk (alle ved valget af månen, 68-102 ms). 1,62 mio. trekanter, teksturer højst 682 MB. Shaderne højst 4 ms (de var lavet i forvejen), kortene højst 13 ms pr. strimmel.
- **Men grafikkortet bruger 9,6 af 10 ms** (100 Hz). Det er den samme tid, som fik automatikken til at gå ned i måling 8. **Reglen er altså for streng:** den faldt fra et Høj, der ikke hakkede. Billeder/s bør afgøre faldet. Grafikkortets tid er kun brug for, når der skal gås op.
- **Der er ingen luft tilbage i Høj ved 5160×2160.** Den største post er opløsningen (1,5 × 1,5 = 2,25 gange skærmens pixel). Det er den dyreste form for kantudglatning.
- **Øjnene (jeres ord):** "Det kører super flydende." Ønske: Høj må gerne være ægte høj og lækker på et rigtigt grafikkort (RTX 4060 mobile): skru op for skygger, teksturer, kantudglatning mv.

## Måling 10: Tab A11 efter natten (13. december 2026 kl. 10:56, jeres måling)
*Chrome 158, Mali-G615 MC2, 1280×800 (devicePixelRatio 1,5), lærred 1280×800 (pixelRatio 1), Tablet (Automatisk), undertrin Basis. Europa (med ▶ dagen går), Enceladus (med ▶) og Titan med søen, 147 s.*

- **Samlet meget bedre end måling 3:** gennemsnit 75 billeder/s (loft 90), median 11 ms, **95 % under 18 ms (før 32), 99 % under 26 ms (før 38)**, 27 ryk på 147 s (før 53 på 130 s). Teksturer højst 118 MB.
- **(1) Landskabets shader ved landingen er væk:** `tDetalje, uDetalje, tF0` koster nu 0,2 ms (før `tF0, tS0, tA0` 133-269 ms). **Men der er stadig en dyr shader, når månen vælges:** "shadere 192 ms" ved Europa (`uSol, uSolSynlig, uMoerk` 183 ms), 141 ms ved Enceladus (119 ms) og 120 ms ved Titan (`uSol, uLys, uKamH` 116 ms). Om tæppet var sort imens: se øjnene.
- **(2) Skyggerne, mens dagen går, er ikke rettet:** Europa 10.54.40-42 fem ryk på 51-69 ms (én "skyggerne regnes (grove …)", fire "ingen kendt årsag" omkring den), Enceladus 10.55.32 tre ryk på 54-61 ms. Før klynger på 51-77 ms. Strimlen på 8.192 pixel skulle give 10-16 ms ekstra. Det holder ikke, så skønnet (ca. 1,5-1,8 µs pr. pixel) eller årsagen er forkert. Noget andet end strimlen koster ca. 40-50 ms i de billeder.
- **(3) Undertrinnet:** "Basis → Høj" kom 10.54.00 i Solsystemets overblik, før Stå på månerne, og på månerne stod det i Basis. Rigtigt.
- **Kortene i strimler virker:** europa-4k højst 12 ms pr. strimmel (før 111-120 ms), enceladus-4k ses ikke blandt de dyreste (før 131 ms).
- Skarpheden faldt ikke (lærredet var allerede pixelRatio 1, og der var ingen linje). Ingen striber i tallene på månerne ud over dagen, der går.
- **Øjnene (jeres ord):** Skærmen er højst ca. 1 s sort, før kloden kommer (skønnet var 1-1,5 s mere). Skyggerne hoppede, mens dagen gik (som på pc'en). Landskabet er fint på tabletten. Underteksten passer til månen, også ved hurtige skift.

## Måling 11: Skyggerne, mens dagen går, i testbrowseren (13. december 2026, spor Måner)
*Målt af "Måner · Skyggerne glider" i testbrowseren (SwiftShader, TEST_HURTIG, 1280 × 800). Europa kl. 6,15 (Solen ca. 3° oppe), blikket mod syd, Solen 0,002 time frem pr. billede, hvert billede tegnet med og uden skyggerne, så forskellen er selve skyggerne.*

- **Før (`main`):** 1.653-5.273 pixel skiftede mellem skygge og sol på ét billede, ca. hvert 16. billede (når et lag blev skiftet ind), og 4-100 imellem. Skyggen halter efter Solen: 4.518 pixel i skygge, mens Solen flyttede sig, mod 2.302 bagefter, når alt var regnet færdigt.
- **Efter (glidningen):** højst 964 pixel pr. billede, jævnt faldende (964 → 36, mens Solen steg), ingen spring. 2.326 pixel i skygge, mens Solen flyttede sig, mod 2.297 bagefter (ca. 1 %). I ro er de to udgaver ens (2.297 og 2.302).
- **Tab A11, de rå linjer fra måling 10:** I de otte ryk mens dagen gik var opdater 0,7-1,5 ms og tegn 1,5-2,0 ms (hovedtråden), og to ryk kom før linjen "skyggerne regnes (grove …)" (den skarpe runde var startet). Tiden går i grafikkortet eller grafikprocessen. Mulige årsager (ikke målt): (a) et kort, der bruges første gang (laves i grafikkortet), (b) grafikkortet sætter farten op, når der pludselig er mere at lave, (c) en strimmel koster mere end skønnet i lav sol. Måleren kan nu skille dem ad (se Ikke afprøvet): noterne ved hvert ryk, kontakten "Skygger følger Solen" og tiden pr. strimmel med "Skygger: vent på grafikkortet".


## Måling 12: RTX 4060 efter Høj som ægte Høj PR 1 (14. december 2026 kl. 16:28, jeres måling)
*Edge 159, 3440×1440 (devicePixelRatio 1), Høj valgt selv, Europa stående, 80 s. Kun (a) "som den er" fra [plan-hoej-2.md](../plan-hoej-2.md); (b)-(e), øjnene og Automatisk mangler.*

- **Lærred 3440×1440 (pixelRatio 1, MSAA 4×)**, før 5160×2160 uden MSAA.
- **Grafikkortet 4,0 ms pr. billede** (før 9,6 ms i måling 9). Skønnet var ca. 6,8 ms (−4 til −5 ms for opløsningen, +1-2 ms for MSAA), så PR 1 sparede mere end skønnet: ca. 6 ms luft af 10 til PR 2 og 3.
- 100 billeder/s, median 10 ms, 95 % under 10 ms, 99 % under 11 ms, 3 ryk over 50 ms (fanen vises igen 125 ms med shadere 100 ms, valget af Europa 89 ms med 7 nye shadere, og "skygge: lag 0 skarp 1/1" 78 ms). 1,38 mio. trekanter, teksturer højst 622 MB (før 682 MB; lagene med MSAA tælles ikke med).
- **(b) MSAA fra (16:29):** grafikkortet 3,3 ms, 0 ryk. **MSAA 4× koster altså ca. 0,7 ms** (skønnet 1-2 ms).
- **(c) MSAA til og pixel ×1,25 (16:32, lærred 4300×1800):** grafikkortet 6,3 ms, 0 ryk. 1,56 gange så mange pixel koster ca. 2,3 ms mere end (a).
- **(d) MSAA til og pixel ×1,5 (16:33, lærred 5160×2160):** grafikkortet 9,4 ms, 0 ryk.
- **(e) det gamle Høj, pixel ×1,5 uden MSAA (16:34, lærred 5160×2160):** grafikkortet 4,7 ms, 0 ryk. **Samlet: (a) 4,0 · (b) 3,3 · (c) 6,3 · (d) 9,4 · (e) 4,7 ms.**
- **Det gamle Høj kostede 4,7 ms i dag, ikke 9,6 ms som i måling 9.** Hvorfor er ikke forklaret. Mulige årsager (ikke målt): Siden måling 9 er skyggerne lavet om (#684: ét kort med fire kanaler pr. lag, i stedet for to kort), stedet eller klokken på Europa var en anden, eller laptoppen kørte med en anden strømindstilling. Tallene i dag er målt lige efter hinanden og kan sammenlignes indbyrdes.
- **MSAA er billig i skærmens egen opløsning (0,7 ms), men dyr ved ×1,5 (4,7 ms, (d) mod (e)):** Lagene med fire prøver i 5160×2160 er ca. 1 GB, og det er båndbredden, der koster. Standarden i PR 1 (skærmens egen opløsning med MSAA) er altså den billigste med glatte kanter (4,0 ms) og billigere end det gamle Høj. ×1,25 med MSAA (6,3 ms) er muligt, hvis jeres øjne siger, at (a) er for blød.
- **Jeres øjne, (a) mod (e):** "jeg synes både høj og msaa skal være slået til, men det er nok msaa der giver mest, men høj kan også ses" (høj = ×1,5, så (d) er favoritten). Valgt: pixelloftet 8 mio., dvs. (c) ×1,25 med MSAA på 3440×1440 (valgt af orkestratoren 14. december 2026, kan ændres af jer), for (d) rammer loftet og giver ingen luft til PR 2.
- **Automatisk-runden (16:39-16:44, uden genindlæsning):** 16.39.43 "Normal → Høj (prøver Høj, målt i Normal: 97 billeder/s, grafikkortet 3,6 ms)", 16.39.47 "Høj holder (grafikkortet 3,4 ms)", og intet "Høj → Normal" på Europa, Enceladus og Titan. Europa med ×1,25 og MSAA (og "Skygger: vent på grafikkortet"): 5,1 ms. Enceladus med ×1,5 og MSAA (slået til i hånden): **10 ms**, 96 billeder/s, så (d) rammer loftet dér. Titan med MSAA i skærmens opløsning: 3,8 ms, ét ryk på 84 ms ved Titans første indlæsning (9 nye shadere).
- **Det betyder:** PR 2 (detaljerne længere ud, anisotropi 16) går i gang (orkestratorens go efter anbefalingen). (b)-(e) og øjnene ("flimrer kanterne mindre?") er stadig gode at få, men de afgør kun, om MSAA eller ×1,25 skal være standard.

## Måling 13: Skyggerne hopper, i testbrowseren (14. december 2026, spor Måner)
*Målt af "Måner · Skyggerne hopper" med `tests/vaerktoejer/maal-skyggehop.mjs` (SwiftShader, fuld grafik, Normal, 960 × 600). Europa kl. 7,5, blikket mod 300° og 30-40° ned over isblokkene, Solen flyttet ét trin pr. billede som ▶ (et døgn på 600 s) ved 100 og 60 billeder/s, 60 billeder. Billedet tegnes tre gange (alt, uden blokkenes skygger, uden nogen), så landskabets og blokkenes skygger tælles hver for sig (pixel, hvor skyggen tager mindst 15 % mere eller mindre af lyset end i billedet før).*

- **Rodårsagen til jeres fund (RTX 4060, "frem og tilbage 3-4 gange i sekundet"):** Blokkenes skyggekort blev kun regnet igen ved 0,002 rad, dvs. ca. hvert 20. billede ved 100 Hz (ca. 5 gange i sekundet). Hver gang sprang 750-810 pixel på én gang, nogle i skygge og nogle ud (fx 462 ind og 290 ud), og imellem stod de stille. Landskabets skygger (glidningen) havde ingen vendinger: `f` er 1, præcis når det næste kort kommer, ved både 100 og 60 Hz.
- **Før → efter (0,0002 rad):** 100 Hz: vendinger inden for 0,4 s 234 → 107, pixel mod de andres retning 584 → 155, største ændring på ét billede 811 → 361. 60 Hz: 429 → 144, 961 → 275, 810 → 358. Støjen med Solen stille: 60 vendinger, højst 5 pixel pr. billede. Det, der er tilbage i "største", er en ujævn side af en blok, der bliver mørk på én gang i lav sol (én vej, én gang pr. pixel).
- **Prisen:** Kortet regnes nu ca. 50 gange i sekundet på Europa med ▶ (før ca. 5) og i hvert billede på Enceladus. Testbrowseren kan ikke måle det (intet grafikkort). Skøn: 900-1.800 blokke i et dybdekort på 2048-4096 er en lille del af et billede på RTX 4060. Tablet har ingen blokke.
