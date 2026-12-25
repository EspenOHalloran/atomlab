# Review: Hvor vil et visuelt løft gøre mest?

*Lavet 25. december 2026 af Opus (xhigh) efter jeres ord 24. december: "du er også velkommen til at finde andre steder der kunne have gavn af et visuelt løft". **Intet er ændret i programmet, og intet bygges uden jeres ja.***

**Sådan læses det:** **Set** = på friske billeder i testbrowseren (pc 1440 × 900 med fuld grafik, de fem svageste også på tablet 1340 × 800). **Målt** = tal fra billedet eller filerne. **Skøn** = min vurdering. Der er set stillbilleder af alle dele, alle fænomener i Kosmos og Solsystemet, alle 11 gåder, de første fire sider i de ni bøger og hvert trin i 29 ture. Liv og Begyndelsen har deres eget review (`docs/review-liv.md` på grenen `claude/liv-review`) og er ikke med. Forsiden har [sit](review-karrusel.md).

## Dommen
**Det meste er godt nu, og det skal have fred.** De fem steder herunder er ikke grimme hver for sig. De falder igennem, fordi resten er blevet så meget bedre. **I fire af de fem findes løsningen allerede et andet sted i AtomLab**, så det meste er genbrug og ikke nyt.

**Begynd med hylden i Opdagelserne (nr. 1).** I kaldte introturens boghylde "klart den flotteste del". Den hylde, man møder i selve programmet, er en flad stribe foran stjernerne. Den er vejen ind til alle ni bøger, og den bliver lettere at hente end i dag.

| Nr. | Sted | Hvad er svagt | Blender? | Pris | Tabletten henter | Løft (skøn) |
|---|---|---|---|---|---|---|
| **1** | **Hylden i Opdagelserne** | Flad og lille | Ikke nødvendigt | 1 PR | mindre end i dag (1,57 MB → højst 0,6) | Stort |
| **2** | **Tid: rejsen og lysuret** | Små, flade tegninger i et tomt rum | Nej | 2 PR'er, hver for sig | 0 | Stort |
| **3** | **Formørkelser** | Det flotteste syn er et frimærke i hjørnet | Nej | 1 PR | 0 | Stort |
| **4** | **Atomets toner og Gennem bakken** | Grå plader ved siden af bænken fra Blender | **Ja** | 2-3 PR'er | 0,2-0,4 MB (skøn) | Mellem |
| **5** | **Big Bang** | En brun kugle med prikker | Nej | 1 PR | 0 | Mellem til stort |

*Rækkefølgen er, hvor svagt stedet er, hvor mange der ser det, og hvad det koster. **Ser man kun på billedet, er "Hvordan kan det ske?" (nr. 2) det svageste i hele AtomLab.***

---
## Nr. 1: Hylden i Opdagelserne
![Hylden i dag og hylden i introturen](review-visuelt/1-hylden.jpg)

- **Svagt:** Omslagene er flade kort på en brun streg. De fylder ca. 23 % af skærmens højde på pc (målt), og resten er tomt rum. Det hvide felt med portrættet fylder ca. halvdelen af omslaget.
- **Det, der løfter mest:** Omslag som dem i introturen: læder, guldhjørner og portrættet i en oval. Større bøger i to rækker på pc og tablet på langs. Og en bog, der åbner sig, når man trykker.
- **Blender:** Ikke nødvendigt. [Planen fra 24. december](prompt-hylden-blender.md) foreslog Blender, men siden er introturens bøger bygget i koden, og det er dem, I er glade for. **Nyt forslag:** Tag billeder af netop de bøger, og læg dem på hylden. Resten af planens PR 1 (to rækker, ovalen, små portrætter, bogen, der åbner sig) gælder stadig.
- **Pris:** 1 PR. De ni portrætter fylder 1,57 MB i dag (målt) og 0,22 MB i den størrelse, de vises i (regnet i planen). Med omslagene er loftet 0,6 MB.
- **Risiko:** På telefonen er et omslag kun 56-80 px bredt, så dér ses det næsten ikke. To rækker deler tidslinjen i to.
- **Introturens egen hylde røres ikke.** Dens bøger bliver kun fotograferet.

## Nr. 2: Tid: rejsen og lysuret
![Hvordan kan det ske? og Rejsen i tid](review-visuelt/2-tid.jpg)

- **Svagt:** "Hvordan kan det ske?" er fem flade tegninger, der fylder ca. en femtedel af skærmen (målt på trin 1 og 3). "Rejsen i tid" er en prik på en streg mellem to små kugler. Det er det vildeste emne i AtomLab, og det ligner et diagram.
- **Det, der løfter mest, i to dele:**
  - **(a) Kig ud ad forruden.** Tæt på lysets fart samler stjernerne sig foran skibet, blå foran og røde bagude. Det er rigtig fysik, og vi har fået de rigtige stjerner på himlen siden. [Prompten er skrevet](prompt-tid-t4.md) (T4). I udskød den 8. november 2026 som "en mulig udvidelse". Det er ikke et nej, men det er jeres valg.
  - **(b) Lysuret i 3D.** Et skib med to spejle farer forbi, og lyset tegner sin lange, skrå vej i rummet efter sig. De samme tal og den samme forklaring.
- **Blender:** Nej. Det er lys og bevægelse. Et skib set tæt på kunne laves dér, men det er ikke det, der mangler.
- **Pris:** 1 PR til hver (a: ny shader, xhigh). Intet nyt at hente.
- **Risiko:** De flade tegninger viser den samme hændelse set fra to steder lige over hinanden, og det er let at sammenligne. 3D kan gøre det sværere at forstå. Begynd derfor med (a), som ikke rører forklaringen.

## Nr. 3: Formørkelser
![Den totale formørkelse i dag og i Lys og farver](review-visuelt/3-formoerkelser.jpg)

- **Svagt:** En total solformørkelse er noget af det flotteste, man kan se fra Jorden. Her er den et rundt billede på ca. 125 px i hjørnet (målt). Scenen viser skyggen fra siden i en brunlig tåge med lyse streger. Det forklarer godt, men det er ikke et syn.
- **Det, der løfter mest:** Når skyggen rammer, står man selv i den: Himlen bliver mørk, det sidste glimt forsvinder, og koronaen folder sig ud i hele billedet. Så tilbage til rummet, hvor man ser hvorfor.
- **Blender:** Nej.
- **Pris:** 1 PR. Koronaen (`js/kosmos/korona.js`) og det sidste glimt (`js/lys/solkant.js`) er bygget til Lys og farver. Intet nyt at hente.
- **Risiko:** Det må ikke blive den samme scene to gange. I Lys og farver handler den om stregerne i lyset, og her om at stå i skyggen. Teksterne skal faktatjekkes.

## Nr. 4: Atomets toner og Gennem bakken
![Toner, bakken og bænken fra Blender](review-visuelt/4-kvante.jpg)

- **Svagt:** De to scener ligger ét tryk fra kvantebænken, som nu er træ, messing og stål. Selv er de blågrå plader uden materiale. Trappen lyser så meget, at trinene løber sammen.
- **Det, der løfter mest:** Det samme bord, den samme lampe og de samme skygger som bænken. Motoren, stolperne, lampen og detektorerne som rigtige apparater. Strengen, bølgen, atomet og bakken bliver i koden.
- **Blender:** Ja, for det er faste ting, der står stille og ses tæt på. Træet og rummet er lavet (0,10 MB på tablet, målt, og måske allerede hentet).
- **Pris:** 2-3 PR'er: toner først, så bakken. Tabletten henter 0,2-0,4 MB (skøn ud fra bænken, hvis model er 0,33 MB). **Billig start:** Dæmp trappens lys i en lille PR.
- **Risiko:** Bakken er et billede på energi og ikke en ting. Bliver den til en rigtig bakke af træ, tror man, at protonen går gennem træ. Den skal blive ved med at være af lys. Farten på Tab A11 skal måles.

## Nr. 5: Big Bang
![Big Bang i dag og plasmaet i Stjerneovnen](review-visuelt/5-bigbang.jpg)

- **Svagt:** Universets første minutter er en brun kugle med prikker, set udefra. Det ligner en eksplosion ét sted, og det er netop den misforståelse, kortet "Var Big Bang en eksplosion?" retter.
- **Det, der løfter mest:** Man er inde i det. Plasmaet fra Stjerneovnen fylder hele billedet, går fra hvidt over orange til rødt, og bliver klart på én gang, når lyset slipper fri.
- **Blender:** Nej.
- **Pris:** 1 PR. Plasmaet er bygget, og der er intet nyt at hente. Forslaget er nr. 7 i [3D-reviewet](review-3d.md). Dér svarede I, at det venter, til I har set Stjerneovnen. Det kan I nu.
- **Risiko:** Et plasma i hele billedet er det dyreste af de fem at tegne på tabletten, og prikkerne kan drukne i det. Start med det svagt.

---
## På tablet
![De fem på tablet](review-visuelt/8-tablet.jpg)

Det samme som på pc: Det, der er svagt, er svagt begge steder, og det er ikke tablettens lavere kvalitet, der gør det. Hylden er det tydeligste eksempel, for dér er to tredjedele af skærmen tom.

## Lige udenfor
![Betelgeuse, bøgernes gåder, kædereaktionen og molekylerne](review-visuelt/6-lige-udenfor.jpg)

| Sted | Hvad | Forslag | Størrelse |
|---|---|---|---|
| **Betelgeuse, "Vend dig om"** | Marken er en flad, grøn plade med et kantet hegn. Man ser på den for at se sin egen skygge | Brug græsset og træet fra Stå i Danmark | 1 PR |
| **Bøgernes gåder, før man trykker** | Otte af bøgerne har mindst én side, der er to tredjedele tom, når man bladrer dertil | En lille tegning i bogens stil på hver, som på forsiderne | 1 PR, billig |
| **Kædereaktionen** | Hvide klatter dækker kernerne, når det går hurtigt | Skru ned for gløden | lille |
| **Molekyler** | Atomerne er små, og elektronerne brænder ud i hvidt. Liv-reviewet fandt det samme i proteinet | Ret begge steder samtidig, når Liv er afgjort | lille |
| **Gåderne** | Antistof åbner i mørke, til man trykker. Kvanteverdenen er en ramme med prikker | Lad stå, til en prøve viser, at det forvirrer | lille |

**Skal I kigge på en ægte skærm:** "Giv det sorte hul mad" i Kvasar bliver til en stor, lys kugle, der dækker galaksen. Det kan være testbrowseren, der tegner langsomt.

## Skal have fred
![Otte af de steder, der ikke skal røres](review-visuelt/7-lad-vaere.jpg)

- **Rummet:** Jorden, Mars, Jupiter, Saturn, Solen, Pluto, Merkur, det sorte hul, supernovaen, Ny stjerne, pulsaren, Stå på månerne, Huygens og Stå i Danmark. Venus, Uranus og Neptun er flade, fordi de er sådan.
- **Bordene:** Ørsteds nål, dynamoen, elektromagneten, Lys og farver, stearinlyset, gryden og kvantebænken. Vindmøllen er tegnet enklere, men den er god nok.
- **Atomerne:** Værkstedet, elektronskyen, Det periodiske system, Stjerneovnen og urankernen.
- **Bøgerne indeni:** Papiret, portrætterne og de gamle sider er noget af det flotteste i AtomLab.
- **Batteriet:** Krystallerne er gode. Et rigtigt batteri udenom ville pynte, men ikke forklare mere.
- **Introturens hylde:** Jeres favorit. Den røres ikke.
- **Rumtid, Tyngdebølger og Ormehul:** Et net af streger, men det er selve forklaringen.

**Stjernerne bag bordene:** Jeg overvejede at give alle borde et rum med en væg i stedet for stjernehimlen. Jeg anbefaler det ikke nu: Det rører mindst fire dele, det ligner ikke resten af AtomLab, og det er ikke det, der falder i øjnene på billederne.

## Det, jeg ikke kan svare på
- **Bevægelse, fart og farver** på jeres skærme. Jeg har kun set stillbilleder.
- **Telefonen, Høj, det store smæld i Kilonova og Hvid dværg og Stå på Mars** er ikke set denne gang.
- **Om en 13-årig er enig.** Vis jeres søn de fem billeder, og spørg, hvilket sted han helst vil have flottere. Hans svar vejer mere end min rækkefølge.

## Valg til jer
| | Spørgsmål | Min anbefaling |
|---|---|---|
| 1 | Hylden i Opdagelserne med introturens bøger? | **Ja, først** |
| 2a | Udsigten fra skibet i Rejsen i tid (T4)? | **Ja** |
| 2b | Lysuret i 3D? | **Vent**, til I har set 2a |
| 3 | Stå i skyggen under solformørkelsen? | **Ja** |
| 4 | Toner og bakken i Blender? | **Ja, men sidst** af de fem. Det er det dyreste |
| 5 | Big Bang med plasmaet fra Stjerneovnen? | **Ja**, hvis I kan lide Stjerneovnen, som den er nu |

**Rækkefølge:** 1, 3, 5, 2a, 4. Så kommer de tre billigste først. Hvert punkt er én session (Opus, high til 1 og 3, xhigh til 2a, 4 og 5).
