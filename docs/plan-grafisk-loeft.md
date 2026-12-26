# Plan: et grafisk løft med Blender, AI og WebGL (overblik)

*Skrevet 23. december 2026 af orkestrator (19) efter jeres spørgsmål: "Jeg ser meget flot grafik på nettet lavet af Ai og blender. Og så er der webgl. [...] hvilke muligheder har vi, hvis vi vil løfte atomlab grafisk. Alle muligheder åbne." **Status: Bordet fra Blender er valgt og det rigtige bord for alle fra 23. december 2026, også ved elektromagneten (se "Jeres valg"). De fem næste har fået jeres go og bygges én ad gangen (se "Køen"). Resten er kun overblik og bygges ikke uden jeres go.** Det ældre står i [plan-grafik.md](plan-grafik.md) (mulighederne i koden) og [review-3d.md](review-3d.md) (skærmene en for en).*

**Eftersyn af alle dele (25. december 2026):** Ranglisten over de næste fem steder, der kunne løftes, og det, der skal have fred, står i [review-visuelt.md](review-visuelt.md). Den venter på jeres valg.

## Mulighederne
| Vej | Hvad | Passer til | Dom |
|---|---|---|---|
| A. Blender som værksted | Ting bygges i Blender, lyset regnes på forhånd og gemmes i overfladen ("bages"), og modellen vises i AtomLab (`GLTFLoader` er der allerede, brugt til Curiosity) | Ting på et bord: Ørsteds bord, batteriet, kvantebænken, reaktoren | **Prøv først** |
| B. Færdige film og billeder fra Blender | Billeder, der må tage minutter hver | Indgange, forsider, menukort. Kan ikke drejes eller røres | God til få steder |
| C. AI, der laver 3D-modeller | Meshy, Tripo, Hunyuan3D m.fl. | Pynt i baggrunden. Skal ryddes op, og licensen tjekkes | Senere, ikke til fysik eller apparater, der skal være rigtige |
| D. Frie modeller og skanninger | NASA (som Curiosity), museer | Rumsonder og instrumenter | God, licens for hver |
| E. Bedre lys, kamera og shadere i WebGL | Det, vi gør nu | Atomer, plasma, kloder, rum | Fortsæt |
| F. WebGPU | Afløseren for WebGL. Three.js kan falde tilbage til WebGL 2 | Mange flere partikler | Vent: Vores shadere skal laves om, og det bliver ikke flottere af sig selv |
| G. Gaussian splatting | Et rigtigt sted optaget med mange fotos | Et museum eller et laboratorium | Sjov senere, tung på tablet |
| H. Spilmotor (Unity, Unreal) | Programmet skrives om | - | Nej |

## Prøven (jeres go 23. december 2026: "Ja, lav prøven med Ørsteds bord i Blender")
Ørsteds bord i 3D (Strøm og magneter, `js/strom/bord.js`): den samme scene i dag og med model og bagt lys fra Blender, vist ved siden af hinanden. Måles på Tab A11. Prompterne: [1](arkiv/prompt-blender-1.md) og [2](arkiv/prompt-blender-2.md). Under prøven sås det nye bord kun med `?bord=blender`.

**Undersøgt 23. december 2026:** Blender 5.3.1 kører i skyen uden skærm og grafikkort (pakken `bpy` fra PyPI). Intet domæne skal åbnes. En enkel flade på 1024×1024 blev bagt på 55 sekunder, og en `.glb` kunne gemmes. Ørsteds bog i Biblioteket er tegnet i 2D og røres ikke, så prøven behøver ikke vente på bogen. Blender er et værktøj, der køres én gang, ikke et byggetrin. Links eller skærmbilleder af 2-3 ting, I synes er flotte, er stadig velkomne.

## Dommen (23. december 2026)
**Se selv:** [sammenligning.jpg](blender-proeve/sammenligning.jpg) (i dag til venstre, Blender til højre, samme vinkel). Det nye bord: https://espenohalloran.github.io/atomlab/#strom. Det gamle: https://espenohalloran.github.io/atomlab/?bord=gammel#strom.

**Kort:** Tæt på er det klart flottere. På hele bordet er forskellen der, men den er lille: Man ser det, når de to står ved siden af hinanden, men næppe ellers.

**Bedre:**
- Kompasset ligner et rigtigt instrument (drejet messing med riflet kant, en skive med fine streger), og det gør batteriet, soklerne, skruerne og afbryderen også. Alle kanter er runde.
- Træet har årringe, fibre og en knast i stedet for lige striber, og skyggerne er bløde.
- Færre tegnekald, fordi delene er samlet.

**Ikke bedre:**
- Hele bordet i det mørke rum. Lampen, stjernerne, ledningen og skæret er de samme, og de fylder mest i billedet. Forreste venstre hjørne er lidt mørkere end i dag.
- Stativerne: Foden er pænere, men stangen er stadig mere orange end i dag, og klemmerne er matte.
- Elektromagneten har stadig det gamle batteri og den gamle afbryder. Spolen og vindmøllen er også de gamle, men på det nye bord.
- Messingen spejler rummet, men ikke nålen, ledningen eller batteriet.

**Hvad det kostede:**
| | I dag, pc | Blender, pc | I dag, tablet | Blender, tablet |
|---|---|---|---|---|
| Hentes | 0 | 1,28 MB | 0 | 0,59 MB |
| Tegnekald | 31 | 21 | 37 | 24 |
| Trekanter | 38.000 | 84.000 | 38.000 | 57.000 |
| Billeder i grafikkortet | 9 MB | 42 MB | 9 MB | 12 MB |
| Formerne | 2,2 MB | 2,8 MB | 1,8 MB | 2,0 MB |

*(Pc er målt ved batteriet og tablet ved afbryderen, i testbrowseren. Den rigtige fart på Tab A11 er ikke målt.)* To sessioner til ét bord, ca. 350.000 og 300.000 tokens. Det meste gik til at finde den rigtige måde. Scriptet, rummet, træet og shaderen kan bruges igen, så det næste bord bliver billigere. En ny bagning tager ca. 12 minutter.

**Anbefaling:** Kører det lige så glat på Tab A11 (nr. 62 i [Ikke afprøvet](arkiv/ikke-afproevet-25-dec-2026.md)), så lad det blive det rigtige bord, og lav elektromagnetens batteri og afbryder med det samme, så bordene passer sammen. Gør det ikke for hele AtomLab. Det betaler sig kun, hvor man er tæt på ting af metal, træ og glas, der mest står stille.

**Andre steder, det kan betale sig** (vurderet ud fra koden, ikke prøvet, i rækkefølge):
1. Resten af bordet i Strøm og magneter: elektromagneten, spolen og vindmøllen. Rummet og træet er der allerede.
2. Kvantebænken (`js/kvante/baenk.js`): den samme lampe og apparater af metal.
3. Bordet med prismet i Lys og farver (`js/lys/bord.js`): bordet, holderne og lampen. Prismets lysstråler bliver, som de er.
4. Stillbilleder fra de samme modeller til menukort og forsider (vej B ovenfor). Det koster intet i fart.

**Steder, det ikke passer:** Ild (flammen flytter hele tiden lyset), og atomer, plasma og kloder (de er ikke ting på et bord).

**Skal I hellere løfte helheden**, så er omgivelserne nok vigtigere end tingene: en væg, et vindue eller et bord, der ikke svæver i rummet. Det er ikke prøvet.

## Jeres valg og de næste kandidater (23. december 2026)
**Jeres valg:** "Brug Blender-bordet, det kører glat på Tab A11". Det bliver det rigtige bord, sammen med elektromagnetens batteri og afbryder ([prompten](arkiv/prompt-blender-3.md)).

**Lavet samme dag:** Alle får bordet. Elektromagneten har batteriet, afbryderen, stativet og sømmet fra Blender. Tre af svaghederne under "Ikke bedre" er rettet: Klemmerne er blanke (de var bagt det forkerte sted), stængerne er gyldne i stedet for orange, og bordets forkant er lysere. Pc'en henter nu 1,4 MB og tabletten 0,65 MB. Spolen og vindmøllen er stadig de gamle former på det nye bord.

**Fem kandidater fra hele AtomLab** (jeres spørgsmål samme dag, vurderet af orkestrator (21) ud fra friske billeder, Huygens kun ud fra billedet på Ture-kortet. **Jeres go til alle fem kom samme dag, se "Køen" nedenfor**). Listen afløser "Andre steder, det kan betale sig" ovenfor:
1. **Kvantebænken. Jeres go 23. december 2026: "Ja, lav kvantebænken i Blender"** ([prompten](arkiv/prompt-kvante-blender-1.md)) (`js/kvante/baenk.js`): kilden, væggen og bordet er grå klodser i dag. Alt står stille, og lampen og skyggerne findes. Størst gevinst.
2. **Lys og farver** (`js/lys/bord.js`): bordet er næsten sort, og lampen, sprækken, prismet og holderne er enkle former. Lysstrålerne bliver i koden. Lyset skifter farve, så bagningen skal kunne dæmpes.
3. **Ild** (`js/ild/bord.js`, `js/ild/gryde.js`): stage, gasbrænder, hane, gryde og bord. Kun former og overflader fra Blender. Flammens lys bliver i browseren, så det kan ikke bages.
4. **Huygens-sonden** (`js/maaner/nedtur.js`): en rigtig ting, der findes fotos og tegninger af, og turens hovedperson. Billig, men kræver kildetjek.
5. **Millers kolbe** (`js/liv/begyndelsen.js`): én kugle i dag. Hele glasopstillingen fra 1953 (to kolber, rør og køler) ville også fortælle mere. Glas vinder mindst ved bagning, og det kræver kildetjek og lidt nyt indhold.

**Lige udenfor:** kælderen i Wien i gåden om tyngdekraften (ser allerede godt ud). **Nej til:** atomer, molekyler, celler, batteriets indre, reaktoren, plasma og kloder.

## Kvantebænken: dommen (23. december 2026)
**Se selv:** [kvantebaenk.jpg](blender-proeve/kvantebaenk.jpg) (hele bænken, kilden og væggen) og [kvantebaenk-tablet.jpg](blender-proeve/kvantebaenk-tablet.jpg), i dag til venstre og Blender til højre, fra præcis samme vinkel. ("I dag" er her den gamle.) Den nye bænk, som alle får: https://espenohalloran.github.io/atomlab/#kvante. Den gamle: https://espenohalloran.github.io/atomlab/?baenk=gammel#kvante.

**Kort:** Klart flottere, også når man ser hele bænken. Forskellen er større end ved Ørsteds bord, fordi bænken i dag er grå klodser. Den ligner nu et apparat, nogen har bygget.

**Striberne er hverken bedre eller dårligere:** De er målt helt ens på pc, tablet og telefon (lys stribe og mørkt sted 214 og 19 på pc, 222 og 66 på tablet, 231 og 156 på telefon, både i dag og med Blender). Forskellen på tabletten i det første tal (155 mod 162) kom af, at kameraet drev lidt mellem de to billeder.

**Bedre:**
- Kilden er en tromle af lak og messing med køleribber og et rør med et rigtigt hul. Væggen har en ramme, kanter af stål om sprækkerne og et hus, som lukkeren glider ned fra.
- Sprækkerne er lettere at se: Der er mørkere igennem dem (12 mod 20 ud af 255), og de har en kant.
- Bordet er mørkere end i dag, mens der er striber (38 mod 57), så skærmen fylder mere i billedet.
- Vandet har fået en motor, en bro og en kant, så man kan se, hvad der laver bølgerne.

**Ikke bedre:**
- Kuglernes skygger er sværere at se på det mørke træ end på det grå bord.
- Væggens plader er stadig store og tomme, og tæt på ses en svag linje, hvor de mødes. Husene over sprækkerne er brune kasser uden detaljer.
- Ved vandet er bordets ene ende gullig af lampen og trækker lidt opmærksomhed.
- Bænken svæver stadig i rummet. Prikkerne, vandet, kuglerne og stjernerne er de samme.
- Første gang skal den hentes, så der kan stå "Henter bænken …" et øjeblik.

**Hvad det koster:**
| | I dag, pc | Blender, pc | I dag, tablet | Blender, tablet |
|---|---|---|---|---|
| Hentes | 0 | 1,01 MB | 0 | 0,44 MB |
| Tegnekald | 19 | 15 | 19 | 15 |
| Trekanter | 9.400 | 37.000 | 9.400 | 23.000 |
| Billeder i grafikkortet | 0 | 28 MB | 0 | 7 MB |
| Formerne | 0,8 MB | 1,4 MB | 0,4 MB | 0,7 MB |

*(Målt i testbrowseren med 3.000 elektroner på skærmen. Træet og rummet deles med Ørsteds bord, så de hentes kun én gang, hvis man har været der. Farten på Tab A11 er ikke målt: nr. 69 i [Ikke afprøvet](arkiv/ikke-afproevet-25-dec-2026.md).)* Tre sessioner. En ny bagning tager ca. 9 minutter.

**Jeres valg samme dag: "Ja".** Alle får den nu. Farten på Tab A11 er stadig ikke målt (nr. 69), så den gamle kan vises med `?baenk=gammel`.

## Bordet i Lys og farver: dommen (23. december 2026)
**Se selv:** [lysbord.jpg](blender-proeve/lysbord.jpg) (hele bordet, brænderen og sprækken, prismet, lithium i flammen) og [lysbord-tablet.jpg](blender-proeve/lysbord-tablet.jpg), i dag til venstre og Blender til højre, fra præcis samme vinkel. ("I dag" er her det gamle.) Det nye bord, som alle får: https://espenohalloran.github.io/atomlab/#lys. Det gamle: https://espenohalloran.github.io/atomlab/?lysbord=gammel#lys.

**Kort:** Flottere, og mest tæt på: ved flammen i trin 1, ved sprækken og ved prismet. Set over hele bordet er forskellen tydelig, men mindre end ved kvantebænken, for regnbuen og flammen er det, man ser på, og de er de samme.

**Regnbuen og stregerne er hverken bedre eller dårligere:** Målt ens på pc og tablet (regnbuen 171 på pc og 170 på tablet, væggen over den 15, natriums streg 234 og 229, lithiums 135, alle ud af 255 og højst 1 fra hinanden i de to udgaver).

**Bedre:**
- Bordet er mørkt træ i stedet for en næsten sort plade. Man kan se, at det er et bord, og hvor det slutter (under regnbuen 71 mod 41).
- Kilderne ligner rigtige apparater: brænderen med luftring og gasstuds, lampen med fatning, rørene i stativer af messing.
- **Lyset skifter farve på tingene.** Messing og lak bliver røde ved lithium, gule ved natrium og lyserøde ved røret med hydrogen. Det er den største gevinst, og den passer til det, delen handler om.
- Sprækken er lettere at få øje på: Den har to kæber af stål, som lyser op i kildens farve. Hullet er præcis som før.
- Væggen har en ramme, som glider med, når den åbner sig til Solens kant. Skålene har en blå kant.

**Ikke bedre:**
- Skeernes skaft er mørke mod det mørke træ og sværere at se end i dag.
- Fatningen under den tændte pære og foden af brænderen lyser meget op.
- Ved "Elektronens trin" kan man se en rødlig plet af væggens lys i træet mellem atomet og trappen. Den trækker lidt opmærksomhed.
- I trin 4 ser man næsten ingen forskel, for bordet er mørkt og ligger bag kortene.
- Bordet svæver stadig i rummet. Flammen, glasset, saltet og strålerne er de samme.
- Første gang skal det hentes, så der kan stå "Henter bordet …" et øjeblik.

**Hvad det koster** (hele laboratoriet med natrium):
| | I dag, pc | Blender, pc | I dag, tablet | Blender, tablet |
|---|---|---|---|---|
| Hentes | 0 | 0,71 MB | 0 | 0,38 MB |
| Tegnekald | 104 | 85 | 104 | 85 |
| Trekanter | 23.000 | 45.700 | 23.000 | 39.800 |
| Trekanter, mens noget trækkes (skyggen regnes igen) | 34.600 | 79.600 | 34.600 | 67.900 |
| Billeder i grafikkortet | 0,3 MB | 28,4 MB | 0,3 MB | 7,3 MB |
| Formerne | 0,5 MB | 0,6 MB | 0,5 MB | 0,5 MB |
| Tid pr. billede på testmaskinen | 174 ms | 216 ms (+24 %) | 124 ms | 160 ms (+29 %) |
| … mens noget trækkes | 177 ms | 226 ms (+28 %) | 126 ms | 165 ms (+31 %) |

*(Målt i testbrowseren. Testmaskinen har intet grafikkort, så tiderne kan kun sammenlignes med hinanden: 1280×720, midterste af 14 billeder, målt to gange. Træet og rummet deles med Ørsteds bord og kvantebænken, så de hentes kun én gang, hvis man har været der. På Tab A11 kører det glat, prøvet af jer 24. december 2026.)* Tre sessioner. En ny bagning tager ca. 8 minutter.

**Anbefaling:** Gør det til det, alle får, **men først når farten er målt på Tab A11** (nr. 70). Det er flottere, og lyset på tingene passer til emnet, men det er også 25-30 % tungere at tegne på testmaskinen, og regnbuen, som delen handler om, bliver ikke bedre af det. Kan tabletten ikke følge med, så behold det gamle dér og brug det nye på pc, eller gør overfladerne enklere på tabletten i en lille opgave.

**Jeres valg 24. december 2026: "Det kører glat på Tab A11, giv det til alle".** Alle får det nu, og det gamle er nødløsningen og kan vises med `?lysbord=gammel`.

## Huygens-sonden: dommen (24. december 2026)
**Se selv:** [huygens.jpg](blender-proeve/huygens.jpg) (sluppet fra Cassini, på vej ind, i faldskærmen og på jorden) og [huygens-tablet.jpg](blender-proeve/huygens-tablet.jpg), i dag til venstre og Blender til højre, fra præcis samme vinkel. Den nye, som alle får: https://espenohalloran.github.io/atomlab/#solsystem:landhuygens. Den gamle: https://espenohalloran.github.io/atomlab/?huygens=gammel#solsystem:landhuygens.

**Jeres svar 24. december 2026:** "Det kører glat på Tab A11, giv Huygens til alle". Skiftet er lavet samme dag, og Cassini er dæmpet, så den ikke gløder ([før og efter](blender-proeve/huygens-cassini.jpg)). Teksten herunder er fra før skiftet, så "i dag" er den gamle sonde.

**Kort:** Den største forskel af de tre, vi har lavet efter Ørsteds bord. I dag er sonden en hvid, glødende klat i rummet og en brun skål i faldskærmen. Den nye ligner den rigtige Huygens, og den er turens hovedperson.

**Bedre:**
- **Ved Cassini:** gylden, krøllet folie i stedet for en hvid klat.
- **På vej ind:** Folien brænder væk i flager med glødende kanter, og skjoldet med fliserne kommer frem, som ESA beskriver det. Det er ny viden og ikke kun pynt.
- **Sonden kan ses hele vejen ind.** I dag lægger Titans dis sig over den fra ca. 400 km og dækker den helt under ca. 250 km.
- **I faldskærmen og på jorden:** topplade, ribber, nitter, antenner, vinger, kamera og lampe. Tre liner går til hver sit beslag. Den løse snor, der i dag står lodret i luften efter landingen, er væk.

**Ikke bedre:**
- I det almindelige billede i faldskærmen er sonden kun ca. 95 pixel bred på en pc, så dér er gevinsten lille. Man skal zoome ind for at få det hele med.
- Efter folien er brændt væk, er skjoldet og dækslet gråbrune og lidt kedelige. Farverne er ikke fundet i kilderne.
- Noget af gevinsten i rummet er lyset og ikke formen: Den gamle sonde kunne også dæmpes, så den ikke gløder, og tegnes foran disen.
- Cassini er den samme, og ved siden af den nye sonde ses det tydeligere, at dens parabol og stang gløder hvidt.
- Faldskærmen er den samme. Den er en tynd, enkel form, og Blender ville ikke vinde noget.
- Første gang kan der stå "Henter Huygens …" et øjeblik. Turen venter, til sonden er fremme.

**Hvad det koster:**
| | I dag, pc | Blender, pc | I dag, tablet | Blender, tablet |
|---|---|---|---|---|
| Hentes | 0 | 0,49 MB | 0 | 0,27 MB |
| Tegnekald, tæt på i rummet / i faldskærmen / på jorden | 10 / 9 / 15 | 9 / 9 / 15 | 10 / 9 / 15 | 9 / 9 / 15 |
| Sondens trekanter, rummet / faldskærmen | 716 / 644 | 8.404 / 13.626 | 716 / 644 | 5.478 / 7.476 |
| Formerne i grafikkortet | 0,05 MB | 0,21 MB | 0,05 MB | 0,12 MB |
| Billeder i grafikkortet | 0 | ca. 0,3 MB (regnet) | 0 | ca. 0,3 MB (regnet) |
| Tid pr. billede tæt på folien | | | 20-21 ms | 34 ms |
| Tid pr. billede tæt på i faldskærmen | | | 36-49 ms | 39-41 ms |

*(Målt i testbrowseren uden grafikkort og uden glød i 1340 × 800, midterste af 9 billeder, målt to gange, så tiderne kan kun sammenlignes med hinanden. Folien regnes i shaderen og er det eneste, der koster mere, og kun de få sekunder, den ses tæt på. På Tab A11 kører den glat (jeres prøve 24. december 2026).)* To sessioner. En ny bagning tager 3 sekunder.

**Anbefaling:** Gør den til det, alle får. Gevinsten er stor, tegnekaldene er de samme, og den fylder lidt. Se billedet først, og tag gerne turen én gang på Tab A11 (nr. 78). Det er en lille opgave at skifte ([prompten](arkiv/prompt-huygens-blender-3.md)), og den gamle beholdes som nødløsning. **Næste skridt, hvis I siger ja:** dæmp Cassinis lys i samme opgave, og skriv i "Ærligt talt", at fliserne og skjoldets farver er tegnet, fordi de ikke er fundet.

## Ilds bord: dommen (24. december 2026)
**Se selv:** [ildbord.jpg](blender-proeve/ildbord.jpg) (tæt på flammen, gasbrænderen med åben luftring, hanen og gryden) og [ildbord-tablet.jpg](blender-proeve/ildbord-tablet.jpg), i dag til venstre og Blender til højre, fra præcis samme vinkel. Den nye, som alle får: https://espenohalloran.github.io/atomlab/#ild. Den gamle: https://espenohalloran.github.io/atomlab/?ildbord=gammel#ild.

**Kort:** Tydeligt flottere, mest tæt på: ved flammen, ved hanen og ved luftringen. Set over hele bordet er det træet og stagen af messing, man lægger mærke til. Flammen er det, man ser på, og den er den samme. Til gengæld koster det mere ekstra at tegne på tabletten, end bordet i Lys og farver gjorde.

**Flammerne og røgen er hverken bedre eller dårligere.** De er tegnet af den samme kode og målt næsten ens i de to udgaver (stearinlyset 248 og 248, gasflammen 100 og 101, gryden 253 og 253 ud af 255 på pc).

**Bedre:**
- **Tæt på flammen,** hvor gevinsten er størst: Stearinens kant gløder, stearinen er varm i farven og har løbet ned ad siden, og bordet er træ. Det er også introturens første scene.
- **Flammen lyser på tingene:** Den spejler sig i messing, lak og låg, og den kaster lys på træet foran gryden.
- **Luftringen kan forstås:** Hullet ses forfra, når den er åben. I dag vender det ud til siden, så åben og lukket ligner hinanden.
- Hanen ligner en rigtig gashane, og brænderen, gryden, låget og kogepladen ligner rigtige ting. Kogepladens glødende ring stikker ikke længere ud over kanten.
- Den sorte skål på skeen kan ses mod mørket. I dag er den næsten usynlig.

**Ikke bedre:**
- Studsen på brænderens fod lignede en spids oven på lakken. *Rettet samme dag: Den går nu ind i en støbt knast på foden.*
- Skeen, tændstikken og lysslukkeren er små i billedet, så dér er forskellen lille.
- Ved den blå gasflamme er bordet lidt mørkere end i dag (32 mod 39), og ved gryden er det lysere (123 mod 95).
- Lågets kant har en fin, stiplet linje, når man er helt tæt på.
- Bordet svæver stadig i rummet. Flammerne, glasset, vandet og olien er de samme.
- Første gang skal det hentes, så der kan stå "Henter bordet …" et øjeblik. Turen venter imens.

*Ser ud som fejl, men er også sådan i dag:* Kogepladen bliver grå, når gryden brænder (flammens skær lægger sig hen over den), der er et blåligt lys ved grydens venstre side, og en lille prik lyser i olien, lige når låget er lagt på (flammen, der dør ud, spejler sig).

**Valgt undervejs (kan ændres af jer):**
1. Luftringens huller vender frem, når den er åben, og ikke ud til siden.
2. Kogepladen er større (3,7 × 3,6 mod 3,4 × 2,8), så den glødende ring kan være på den.
3. Stagen er af messing og større, så glasset kan stå i den.
4. Skeens skål er hulet ud for oven. Undersiden med duggen er uændret.

**Hvad det koster** (stearinlyset, og gryden for sig):
| | I dag, pc | Blender, pc | I dag, tablet | Blender, tablet |
|---|---|---|---|---|
| Hentes | 0 | 0,78 MB | 0 | 0,40 MB |
| Tegnekald, lyset / gryden | 13 / 30 | 14 / 28 | 13 / 30 | 14 / 28 |
| Trekanter, lyset / gryden | 9.800 / 12.900 | 16.800 / 17.300 | 9.700 / 12.900 | 14.000 / 14.300 |
| Billeder i grafikkortet | 0 | 26 MB | 0 | 7 MB |
| Formerne (hele scenen) | 0,26 MB | 0,35 MB | 0,21 MB | 0,27 MB |
| Tid pr. billede, lyset | 364 ms | 428 ms (+18 %) | 218 ms | 308 ms (+41 %) |
| … gasbrænderen | 357 ms | 427 ms (+20 %) | 223 ms | 292 ms (+31 %) |
| … gryden | 403 ms | 500 ms (+24 %) | 254 ms | 357 ms (+41 %) |
| … tæt på flammen | 377 ms | 390 ms (+3 %) | 224 ms | 251 ms (+12 %) |

*(Målt i testbrowseren med glød, 1440 × 900 og 1340 × 800, midterste af 14 billeder, gennemsnit af to gange. Testmaskinen har intet grafikkort, så tiderne kan kun sammenlignes med hinanden, og på tabletten svingede de op til 25 % fra gang til gang. Træet og rummet deles med de andre borde, så de hentes kun én gang, hvis man har været der. Farten på Tab A11 er ikke målt: nr. 80 i [Ikke afprøvet](arkiv/ikke-afproevet-25-dec-2026.md).)* Tre sessioner. En ny bagning tager ca. et halvt minut.

**Anbefaling:** Gør det til det, alle får, **men først når I har prøvet det på Tab A11** (nr. 80). Lysbordet var 25-30 % tungere på testmaskinen og kører glat hos jer, men dette er 30-40 %, så det er ikke givet. Hakker det, så behold det gamle på tabletten og brug det nye på pc og i introturens første scene. Dér er gevinsten størst og prisen mindst. **Jeres svar (24. december 2026): "Ilds bord til alle", også på tabletten.** Skiftet er lavet samme dag ([prompten](arkiv/prompt-ild-blender-4.md)). Farten på Tab A11 er stadig ikke målt.

## Køen (jeres go 23. december 2026: "Bare sæt alle blender forslagene i kø hvor du synes det giver mening")
**Go til alle fem.** Rækkefølgen er valgt af orkestratoren (22) og kan ændres af jer. Kun én Blender-opgave ad gangen, fordi de deler script, træ, rum og shader, og den bruger én af de tre pladser. En ny opgave starter, når den forrige er merget, uden at vente på jeres dom over den.

| Nr. | Hvad | Spor | Hvorfor her | Prompt |
|---|---|---|---|---|
| 1 | Kvantebænken | Kvantefysik | Størst gevinst | **lavet 23. december 2026, og alle får den** (jeres "Ja" samme dag, [prompten](arkiv/prompt-kvante-blender-4.md)) ([dommen](#kvantebænken-dommen-23-december-2026)) |
| 2 | Bordet i Lys og farver | Lys og farver | Ligner kvantebænken mest, så lampen og bordet kan genbruges. Lyset, der skifter farve, er det nye | **lavet 23. december 2026, og alle får det** (jeres valg 24. december: "Det kører glat på Tab A11, giv det til alle", [prompten](arkiv/prompt-lys-blender-4.md)) ([dommen](#bordet-i-lys-og-farver-dommen-23-december-2026)) |
| 3 | Huygens-sonden | Måner | Lille, og turens hovedperson. Først kildetjek af form og mål | **lavet 24. december 2026, og alle får den** (jeres svar samme dag: "Det kører glat på Tab A11, giv Huygens til alle", [prompten](arkiv/prompt-huygens-blender-3.md)) ([dommen](#huygens-sonden-dommen-24-december-2026)) |
| 4 | Ilds stage, brænder, hane, gryde og bord | Molekyler | Kun former og overflader. Flammens lys bliver i browseren | **lavet 24. december 2026, og alle får det** (jeres svar samme dag: "Ilds bord til alle", [prompten](arkiv/prompt-ild-blender-4.md)) ([dommen](#ilds-bord-dommen-24-december-2026), [prompt 3](arkiv/prompt-ild-blender-3.md)) |
| 5 | Millers glasopstilling | Molekyler | Sidst: Glas vinder mindst, og den kræver kildetjek og nyt indhold (en kort drejebog, som I ser først) | **lavet 26. december 2026, vises kun med `?miller=blender`, til I har set det** ([drejebogen](drejebog-miller.md), [prompten](arkiv/prompt-miller-2.md)). Glasset er kode, bordet, stativet og apparaterne er fra Blender |
| 6 | Atomets toner (derefter "Gennem bakken") | Kvantefysik | Ligger ét tryk fra kvantebænken og var grå plader ([review-visuelt.md](review-visuelt.md) nr. 4) | **lavet 26. december 2026, og alle får den fra samme dag** ([dommen](#atomets-toner-dommen-26-december-2026), [prompten](arkiv/prompt-toner-blender.md)). **"Gennem bakken" er også lavet og givet til alle samme dag** ([dommen](#gennem-bakken-dommen-26-december-2026), [prompten](arkiv/prompt-bakken-blender.md)) |

**For alle:** Først vises den nye kun med en adresse (som `?baenk=blender`, mens kvantebænken blev prøvet) og med et billede af før og efter fra samme vinkel. Den bliver den, alle får, når I har set billedet og prøvet den på Tab A11. Det skift er lille og kan samles for flere. Viser målingerne, at gevinsten er lille eller for dyr på tabletten, siger orkestratoren det, før den næste startes. Prompterne følger mønstret i kvantebænkens.

## Kilder (set i søgeresultater, siderne er ikke læst igennem)
[Three.js om WebGPURenderer](https://threejs.org/manual/en/webgpurenderer), [web.dev om WebGPU i browserne](https://web.dev/blog/webgpu-supported-major-browsers), [BlenderMCP](https://github.com/ahujasid/blender-mcp), [test af BlenderMCP](https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/blender-mcp), [AI-modeller sammenlignet](https://www.krea.ai/blog/best-ai-3d-model-generators-2026), [Spark](https://github.com/sparkjsdev/spark).

## Batteriet: dommen (25. december 2026)
**Se selv:** [batteri.jpg](blender-proeve/batteri.jpg) og [batteri-tablet.jpg](blender-proeve/batteri-tablet.jpg), i dag til venstre og Blender til højre, slukket øverst og tændt nederst, fra samme kameravinkel. Det gamle kan ses med https://espenohalloran.github.io/atomlab/?batteri=gammel#batteri.

**Kort:** Pænere, men gevinsten er mindre end ved kvantebænken og Ild. Det vigtigste i Batteriet er ionerne og atomerne, og de er de samme. Det nye er alt det omkring dem.

**Bedre:**
- Batteriet står et sted i stedet for at svæve, og pladerne ligner metal.
- Kredsen er lettere at forstå: Pæren er der også, når den er slukket, og man ser armen lukke hullet. I det gamle forsvinder afbryderen, når lampen kommer.
- Pæren kaster lys på bordet, når den tændes.
- Ionerne er lige så tydelige: 190 mod 190 ud af 255 på pc, når de sidder ens, og lige omkring dem 100 mod 101 (tændt).

**Ikke bedre:**
- Atomerne, lagene og ionerne forklares ikke bedre af et bord. Tværtimod kan et bord få det til at se ud, som om atomerne er så store som kugler. Derfor siger "Ærligt talt" nu, hvor mange lag der er i virkeligheden.
- Bordet er mørkt, især når pæren er slukket. Lysere tog det blikket fra ionerne.
- Når pæren lyser, skjuler gløden det meste af fatningen og lidt af armen.
- Bordet skal hentes første gang (0,59 MB på pc, 0,26 MB på tablet), så der kan stå "Henter bordet …" et øjeblik.
- Et billede tager ca. 40 % længere tid på testmaskinen uden grafikkort (158 mod 111 ms på tablet). På Tab A11 er de lige hurtige (median 12 mod 11 ms).

**Anbefaling:** Prøv det på Tab A11. Kører det glat, så lad alle få det, mest på grund af kredsen. Hakker det, så er det gamle godt nok.

**Besluttet 25. december 2026:** merget som skitse, og det bliver ikke standard, før Tab A11 er målt.

**Jeres ja 25. december 2026, efter at have prøvet begge på Tab A11: "Ja, det nye er pænere og lige så glat".** Alle får det nu, og det gamle er nødløsningen og kan vises med `?batteri=gammel`. Målingen står i [lige-nu/batteriet.md](lige-nu/batteriet.md).

## Atomets toner: dommen (26. december 2026)
**Se selv:** [toner.jpg](blender-proeve/toner.jpg), i dag til venstre og Blender til højre, laboratoriet øverst og turens trin 3 nederst, fra præcis samme vinkel. Alle får den nye: https://espenohalloran.github.io/atomlab/?forloeb=toner#kvante (turen). Den gamle vises med `?toner=gammel`. Tryk "Udforsk selv" for laboratoriet.

**Kort:** Tydeligt bedre i laboratoriet, og mindre i turen, for den viser med vilje næsten ingen apparater. Den største gevinst for forståelsen er trappen, og den kommer ikke fra Blender, men af at dæmpe lyset i koden.

**Bedre:**
- Trappens trin kan ses hver for sig. Før løb trin 3 til 6 sammen i ét hvidt skær (lysstyrken på trin 4: 245 ud af 255 før, 179 nu).
- Motoren, klemmerne, lampen og skærmen ligner rigtige apparater, og man kan se, at strengen er spændt fast, og hvad der ryster den.
- Scenen passer sammen med kvantebænken: det samme træ og messing, og lampen giver bløde skygger.
- Skyen ses lidt bedre i trin 3, fordi bordet bag den er mørkere (67 mod 25 lige ved siden af, før 71 mod 37). Strengen er lige så tydelig som før.

**Ikke bedre:**
- I turens trin 1 og 2 ses kun stolperne og motoren, og i trin 3 til 5 kun bordet. Dér er forskellen lille.
- Trin 5 og 6 står så tæt i virkeligheden, at de kun kan ses hver for sig, når man zoomer ind.
- Den højre stolpe er stadig lidt brunlig tæt på, fordi den spejler et varmt rum.
- Lyspletten på skærmen er stadig skåret af med en lige kant. Det er den også i dag, og den er en del af lyset i koden.
- Bordet svæver stadig i rummet, som kvantebænken gør.

**Hvad det koster:**
| | I dag, pc | Blender, pc | I dag, tablet | Blender, tablet |
|---|---|---|---|---|
| Hentes | 0 | 0,98 MB | 0 | 0,40 MB |
| Tegnekald (laboratoriet) | 58 | 58 | 56 | 56 |
| Trekanter | 11.000 | 46.000 | 11.000 | 27.000 |
| Tid pr. billede | 221 ms | 247 ms | 102 ms | 111 ms |
| Billeder i grafikkortet (regnet) | 0 | 21 MB | 0 | 5 MB |

*(Testmaskinen har intet grafikkort, så tiderne kan kun sammenlignes med hinanden: midterste af 14 billeder, målt én gang. I turens trin 3 var det 225 mod 252 ms på pc og 107 mod 127 ms på tablet. Træet og rummet deles med kvantebænken, så har man været dér, hentes kun 0,61 MB på pc og 0,30 MB på tablet.)* Én session. En ny bagning tager ca. 6 minutter.

**Anbefaling:** Giv den til alle, hvis den kører glat på Tab A11. Hakker den, så behold de gamle apparater, men tag den dæmpede trappe med alligevel: Den koster ingenting.

**Jeres måling 26. december 2026** (Android, Mali-G615 MC2, 1280×800, pixelRatio 1,5, grafik Tablet, undertrin Skarp), "Kører fint:": gennemsnit 64 billeder/s, median 13 ms, 95 % under 28 ms, 99 % under 43 ms over 28 s. 11 ryk over 50 ms, de største 293 ms (8 nye shadere) og 250 ms (6 nye shadere, lige efter "Udforsk selv"). Teksturer ca. 101 MB. Hakkene ved indlæsningen står i [Åbne punkter](lige-nu/aabne-punkter.md).

**Jeres svar 26. december 2026: "ja, skift begge til alle".** Alle får den nu, og de gamle former er nødløsningen.

## Gennem bakken: dommen (26. december 2026)
**Se selv:** [bakke.jpg](blender-proeve/bakke.jpg), i dag til venstre og Blender til højre, laboratoriet øverst og turens trin 2 nederst, fra præcis samme vinkel. Alle får den nye: https://espenohalloran.github.io/atomlab/?forloeb=bakken#kvante (turen). Den gamle vises med `?bakke=gammel`. Tryk "Udforsk selv" for laboratoriet.

**Kort:** Tydeligt bedre, også i turen, for fangerne og skinnen er fremme i alle fire trin. Den største gevinst for forståelsen er bakken af lys, og den kommer ikke fra Blender, men fra koden.

**Bedre:**
- Bakken ligner ikke længere en klods af plastik på en skinne. Den lyser, er stærkest øverst og toner ud, før den når skinnen, så man kan se, at den ikke er bygget fast.
- Bølgen inde i bakken er meget nemmere at se: Forskellen til bakken lige ved siden af er 140 mod 82 i dag på pc og 126 mod 61 på tablet (lysstyrke 0-255). Det er netop dét, turen handler om.
- Kuglen er lige så tydelig eller tydeligere: forskellen er 140 mod 105 på pc og 154 mod 78 på telefon.
- Fangerne ligner rigtige apparater, og scenen passer sammen med kvantebænken.
- Det, der slipper igennem, og prikkerne er lige så tydelige som før (184 mod 21 lige ved siden af, før 184 mod 20).

**Ikke bedre:**
- Bakkens flade er mørkere end i dag (98 mod 132), fordi bølgen skal kunne ses. Kanten bærer formen. På en telefon på højkant er kanten lidt svagere end i dag i trin 3 (145 mod 169).
- En lav bakke er sværere at se end en høj, og i laboratoriet dækker skiltet noget af den. Det gør det også i dag.
- Skæret om protonen bag Solens bakke har en lige kant ved skinnen. Det har det også i dag.
- Fødderne under fangerne ser lidt rødlige ud helt tæt på.
- Bordet svæver stadig i rummet, som kvantebænken gør.

**Hvad det koster:**
| | I dag, pc | Blender, pc | I dag, tablet | Blender, tablet |
|---|---|---|---|---|
| Hentes | 0 | 0,60 MB | 0 | 0,25 MB |
| Tegnekald (en proton) | 42 | 40 | 40 | 38 |
| Trekanter (en proton) | 15.600 | 29.100 | 14.200 | 22.200 |
| Trekanter (kugler, med skygge) | 11.700 | 38.400 | 11.700 | 27.700 |
| Tid pr. billede, en proton | 219-242 ms | 236-246 ms | 95 ms | 97-99 ms |
| Tid pr. billede, kugler | 221-253 ms | 233-236 ms | 93-95 ms | 96-99 ms |
| Tid pr. billede, Solens bakke | 240-263 ms | 272-276 ms | 106-107 ms | 117-119 ms |

*(Testmaskinen har intet grafikkort, så tiderne kan kun sammenlignes med hinanden: midterste af 14 billeder, målt to gange med kun én fane ad gangen. Træet og rummet deles med kvantebænken, så har man været dér, hentes kun 0,23 MB på pc og 0,15 MB på tablet.)* To sessioner. En ny bagning tager ca. 2 minutter.

**Anbefaling:** Giv den til alle, hvis den kører glat på Tab A11. Den koster mindre end Atomets toner og giver mere. Hakker den, så behold de gamle fangere, men tag bakken af lys med alligevel: Den skal ikke hentes.

**Jeres måling 26. december 2026** (Android, Mali-G615 MC2, 1280×800, pixelRatio 1,5, grafik Tablet, undertrin Skarp): gennemsnit 73 billeder/s, median 11 ms, 95 % under 22 ms, 99 % under 33 ms over 24 s. 6 ryk over 50 ms, alle i de første sekunder, det største 442 ms (13 nye shadere, 358 ms). Teksturer ca. 100 MB. Målingen viser ikke, om hele turen blev kørt. Hakkene ved indlæsningen står i [Åbne punkter](lige-nu/aabne-punkter.md).

**Jeres svar 26. december 2026: "ja, skift begge til alle".** Alle får den nu, og de gamle former er nødløsningen.
