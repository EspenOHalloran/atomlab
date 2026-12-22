# Review af 3D i AtomLab

*22. december 2026, spor Småting, lavet af Opus xhigh efter [prompten](prompt-3d-review.md). Kun et dokument: Intet i programmet er ændret. Set på `main` efter Ceres (#749).*

**Sådan læses det:** **Målt** = tal fra testbrowseren eller koden. **Set** = skærmbilleder. **Prøvet** = jeg har lagt en hurtig udgave ind i den åbne side og taget billedet før og efter (koden er ikke gemt, og den er ikke pæn). **Skøn** = min vurdering. Testbrowseren har ikke jeres grafikkort, så alle priser i ms er skøn, til I har målt.

## Kort sagt
1. **Grunden er god, og kloderne er i en klasse for sig.** Jorden, Jupiter, Mars, det sorte hul og Europa skal I ikke bruge flere kræfter på.
2. **Det, der halter, er det mellem kloderne:** himlen, Solen, Stjerneovnen og de ting, der står på et bord. Dér er lyset fladt, eller baggrunden er en farvet plet.
3. **Anbefaling: tag nr. 1-4 herunder.** Nr. 1a og 4 koster ingenting for grafikkortet, og nr. 2 og 3 er de to billeder, hvor forskellen er størst. Tag dem én ad gangen, og mål nr. 2 og 3 på Tab A11.
4. **Skru ikke op for pixel, skygger eller teksturer.** Der er mere wow i lys, baggrund og kamera, og det er næsten gratis.

---
## 1. Tilgangen

| Valg | Dom | Hvorfor |
|---|---|---|
| **Baggrunden** | **Svagest** | Fire store, bløde pletter og tilfældige stjerner. Den største plet er valgt lilla, men bliver **rent blå** på skærmen: målt (0, 2, 123), altså intet rødt og næsten intet grønt. Det ligner en fejl i skærmen mere end en stjernetåge |
| **Lys** | Fint på kloderne, fladt på borde | Tre faste lamper til alt. Ingen almindelig ting kaster skygge (målt: ingen kode bruger Three.js' skygger). Kun landskaberne og kloderne har skygger. Kun ild og to steder i rummet har lamper, der lyser på noget. En fusion eller spaltning lyser altså ikke på kernerne ved siden af |
| **Kamera** | Glat, men ens | Hvert sted åbner ens: lige ind udefra, og så drejer det langsomt. Ingen ankomst, man husker |
| **Tonekurven** (ACES) | Behold | Den presser mørke farver mod sort og rene farver. Det er derfor, pletterne bliver blå, og en del af grunden til, at Europas skygger blev kulsorte. Men Solens rand, Mars og månerne er stillet efter den. Vælg hellere de mørke farver ud fra, hvordan de *ender* på skærmen |
| **Glød, kanter, krogskygger, Høj** | Gode | Lavet og målt i [plan-grafik.md](plan-grafik.md) og [plan-hoej-2.md](plan-hoej-2.md) |
| **Materialer** | Gode | Nukleonerne har kantlys og relief. Jeg prøvede et nyt miljølys med blå og lilla lamper på urankernen: næsten ingen forskel |

**Det, der løfter alle steder på én gang, er himlen (nr. 1).** Den ses i menuen og i næsten alle dele.

## 2. Skærmene
*Set på pc (1536×730, Normal): alle dele undtagen Ordbogen og Opdagelserne, klodernes forsider, Vesta, Ceres, alt i Kosmos og Europa. I tabletkvalitet (1280×700): Stjerneovnen, Kvantefysik, Saturn og Sort hul. Ikke set denne gang: Neptun, Pluto, Enceladus og Titan (billederne blev ikke færdige), turene og Høj.*

| | Skærme |
|---|---|
| **Stærkest** | Jorden (byerne om natten, solglimtet i havet), det sorte hul, Jupiter, Mars, Europa med Jupiter i horisonten, stearinlyset, kolben i Begyndelsen, Saturn |
| **Gode** | Vesta og Ceres (sidelyset viser formen, og de lyse pletter på Ceres er et fint blikfang), cellen, batteriet, Kvasar, Pulsar, asteroidebæltet, atomet i Værkstedet |
| **Flade, men ærlige** | Venus og Uranus: De *er* næsten ens lyse i almindeligt lys. Lad dem være |
| **Halter** | **Solen** (en beige skive), **Stjerneovnen** (røde kugler i brun tåge), **Kvantebænken** (gråblå klodser), **Big Bang** (en brun pære) og Kosmos' forside (tom, fund 4 i [eftersynet](eftersyn-ture-ux.md)) |

Tabletkvaliteten holder godt: Saturn og det sorte hul ser næsten ud som på pc. Det, der halter, halter begge steder. I Stjerneovnen var pletten på tabletten lilla og endnu tydeligere.

---
## 3. Syv forslag, mest wow pr. pris først
*Jeg stoppede ved syv. Et ottende ville være fyld.*

### Nr. 1: En rigtig himmel i stedet for blå pletter
![Før og efter: Det periodiske system med og uden den blå plet](review-3d/1-himmel.jpg)

- **Mangler:** Himlen er det, man ser først og mest, og den er den svageste del. Den blå plet ses også bag det sorte hul.
- **Ændres:** (a) Pletterne væk eller helt svage, med farver valgt efter tonekurven. (b) Mælkevejen som ét billede på himmelkuglen, svagt, med stjernerne på deres rigtige pladser. Så kan man finde Orion fra Mars.
- **Prøvet:** Til højre er pletterne væk, og der er en meget svag (b) lavet af regnet støj. Det meste af forskellen er (a). Gjorde jeg (b) tydeligere, lignede det røg. **Den skal bygges på et rigtigt kort.** NASA har et (Deep Star Maps). Jeg har ikke tjekket licens og størrelse, og domænet skal nok åbnes.
- **Hvorfor wow:** "Er det dér de rigtige stjerner?" Det er også jeres eget mål: et ydre rum, der er realistisk uden at være modelleret.
- **Pris (skøn):** (a) 0 ms eller hurtigere, for fire store, gennemsigtige flader forsvinder. (b) under 0,3 ms på begge. Hukommelse regnet ud: ca. 11 MB på tablet (2k) og 43 MB på pc (4k). Hentes, efter at menuen er vist.
- **Ærligt:** Et foto af en solbelyst planet viser næsten ingen stjerner. Himlen skal være svag, og "Ærligt talt" skal sige det.
- **Størrelse:** (a) lille, (b) mellem. `js/scene3d.js`, `js/menubaggrund.js`, `billeder/`. Fælles fil, så hele testsamlingen.

### Nr. 2: Solen skal brænde
**Lavet 22. december 2026** (status prøve, [koden](kode/solen.md)). Før og efter: ![Før og efter](review-3d/2-solen-lavet.jpg)

![Før og efter: Solen med korona](review-3d/2-solen.jpg)

- **Mangler:** Solen er det voldsomste, vi har, men den ligner en beige kiks på sort. Overfladen er god tæt på, men intet sker ved kanten.
- **Ændres:** En korona med stråler, der langsomt flytter sig, og to-tre buer af gas ved randen, som rejser sig og falder ned. Overfladen røres ikke.
- **Prøvet:** Koronaen, ikke buerne. Min første udgave gjorde også overfladen lysere, og så blev alt hvidt. Overfladens lysstyrke er altså rigtig, som den er.
- **Pris (skøn):** 0,3-0,8 ms på Tab A11, under 0,3 på pc. **Tag samtidig hakket ved zoom:** Solens korn regnes med 27 naboceller pr. pixel (målt i koden). 8 er foreslået før ([målingen](maalinger/tab-a11-2026-11-22.md), afsnit 7), og så kan det hele ende hurtigere end i dag. `LAV_KVALITET`: ingen buer, færre stråler.
- **Ærligt:** Koronaen er ca. en million gange svagere end skiven og ses kun ved en solformørkelse. Det skal stå i "Ærligt talt", gerne med link til Formørkelser.
- **Størrelse:** mellem. `js/kosmos/solen.js`. Kan bruges igen i Solsystemets overblik.

### Nr. 3: Stjerneovnen skal være et inferno
**Lavet 22. december 2026** (status prøve, [koden](kode/plasma.md)). Før og efter: ![Før og efter](review-3d/3-stjerneovnen-lavet.jpg)

![Før og efter: plasmaet i Stjerneovnen](review-3d/3-stjerneovnen.jpg)

- **Mangler:** Der står "Inde i Solens kerne", men man ser røde kugler i brun tåge. Tågen er ét lille billede på 64×64 punkter, trukket stort.
- **Ændres:** Et levende plasma med tråde, der bølger. Det skifter fra rødt mod hvidt, når man skruer op for temperaturen, og en ring løber gennem det ved en fusion.
- **Prøvet:** Billedet til højre. **Det er for kraftigt:** Protonerne drukner. Den rigtige udgave skal være ca. halvt så lys og roligst i midten.
- **Hvorfor wow:** Den største forskel af alle prøverne, og temperaturen får endelig en virkning, man kan se.
- **Pris (skøn):** 1-3 ms på Tab A11, hvis støjen regnes pr. pixel som i prøven. Med støjen i et færdigt billede ca. 0,5 ms, og det bør være løsningen. Pc under 0,5 ms. Skærmen har luft (84 billeder/s på Tab A11 i november). `LAV_KVALITET`: ét lag i stedet for to.
- **Ærligt:** Lyset ved 15 mio. grader er mest røntgenstråling, og man ville ikke kunne se noget. Farverne og trådene er tegnet.
- **Størrelse:** mellem. `js/fusion.js`. Det er samtidig mit svar på næste skridt i G3 (Stjerneovnen, Jorden eller Kosmos): **Stjerneovnen.**

### Nr. 4: Ankomst fra natsiden
![Jorden, som den åbner nu, og set fra kanten af natten](review-3d/4-ankomst.jpg)

*Lavet på Jorden 22. december 2026 ([koden](kode/ankomst.md)), otte billeder gennem de 5 sekunder:*
![Ankomsten, som den blev](review-3d/4-ankomst-lavet.jpg)

*Lavet på Saturn, Mars og Jupiter 22. december 2026 (status prøve), seks billeder pr. klode på pc:*
![Ankomsten til Saturn, Mars og Jupiter](review-3d/4-ankomst-2-lavet.jpg)

- **Mangler:** Kloderne er flotte, men man *ankommer* ikke. De bliver bare større.
- **Ændres:** Første gang, man åbner en klode, kommer kameraet ind over natsiden. Randen lyser op, og så svinger det om på dagsiden og ender, hvor det gør i dag. 4-5 sekunder. Et tryk springer over, og med "reducer bevægelse" (`ROLIG`) sker det ikke. Næste gang åbner den som nu.
- **Prøvet:** Kun som stillbillede. Tusmørket med det røde bånd findes allerede, men man skal selv dreje derhen eller vente ca. et minut, til kameraet når dertil.
- **Hvorfor wow:** Det er sådan, film viser planeter. Alt det dyre er allerede bygget.
- **Pris:** 0 ms, ingen nye billeder. Bedst på Jorden, Mars, Jupiter og Saturn. Ikke på Merkur (ingen luft, der lyser i randen).
- **Ærligt:** Solen og kloden står rigtigt. Kun kameraet flytter sig.
- **Størrelse:** lille til mellem. `stilKamera` i `js/faenomenskaerm.js` og de fire kloder. **Ligner** eftersynets P2 (mere plads til kloden): De to løfter hinanden, men kan bygges hver for sig.

### Nr. 5: Lys og skygge på kvantebænken
**Lavet 22. december 2026** (status prøve, [koden](kode/kvante-3.md)). Før, efter og efter 3.000 elektroner: ![Bænken, som den blev](review-3d/5-kvantebaenken-lavet.jpg)

![Før og efter: kvantebænken med én lampe og skygger](review-3d/5-kvantebaenken.jpg)

- **Mangler:** Bænken ligner en tegning. Lyset er ens overalt, og intet rører bordet. Kvantefysik er den tredje del i Atomer, så den ses tidligt.
- **Ændres:** Én varm lampe skråt ovenfra, svagere almindeligt lys og ægte skygger. Bænken står stille, så skyggen regnes kun igen, når noget flyttes. Lampen dæmpes, når elektronerne skydes, så detektoren lyser op.
- **Prøvet:** Ja. Kanonen og væggen får vægt med det samme.
- **Pris (skøn):** 0,3-0,6 ms på Tab A11, 0,2 på pc. `LAV_KVALITET`: skyggekort på 1024, eller en skygge malet på bordet (gratis).
- **Ærligt:** Et rigtigt forsøg med elektroner foregår i et lukket rør uden luft. Det gælder også i dag.
- **Størrelse:** lille til mellem. `js/kvante/baenk.js`. Holder den, kan batteriet få det samme.

### Nr. 6: Glimt, der lyser på det omkring sig
**Lavet 22. december 2026** (status prøve, [koden](kode/plasma.md)). Uden og med lampen: ![Uden og med lampen](review-3d/6-glimt-lavet.jpg)

- **Mangler:** Når en kerne spaltes, eller to smelter sammen, kommer et glimt, men kuglerne ved siden af bliver ikke lyst op. Øjet opdager, at glimtet er klistret på.
- **Ændres:** Én lampe pr. scene, som er slukket og tænder i 0,2-0,4 s, hvor det sker: ved fusion, spaltning og et nyt grundstof i Værkstedet.
- **Ikke prøvet,** og der er derfor intet billede. Lyset i Ild virker sådan, og det er en af grundene til, at stearinlyset er så godt.
- **Pris (skøn):** 0,1-0,3 ms. **Fælden:** Lampen skal findes fra start med styrken 0. Lægges den til undervejs, skal alle shadere laves om, og det giver et ryk.
- **Ærligt:** Som i dag: Glimtet er et tegn på energien, ikke lys, man kunne se.
- **Størrelse:** lille. `js/effekter.js`, `js/fusion.js`, `js/reaktor.js`, `js/vaerksted.js`.

### Nr. 7: Big Bang bruger plasmaet fra nr. 3
![Big Bang i dag, og en hvid dværg, der er blevet en hvid klat](review-3d/7-bigbang.jpg)

- **Mangler:** Universets første minutter ligner en brun pære med prikker (til venstre).
- **Ændres:** Plasmaet fra nr. 3, der fylder *hele* billedet og går fra hvidt over orange til rødt, mens det køler. Når lyset slipper fri, bliver det klart på én gang.
- **Hvorfor wow:** Man er inde i det i stedet for at se på en kugle. Det er også **mere ærligt:** Big Bang skete overalt, ikke som en eksplosion ét sted.
- **Pris (skøn):** som nr. 3, for det er den samme kode. **Kun efter nr. 3.** Ikke prøvet.
- **Størrelse:** lille til mellem. `js/kosmos/bigbang.js`.
- **Lille ting samtidig:** Små stjerner i Kosmos (til højre, også i Kilonova) er så lyse, at de bliver hvide klatter. Lidt lavere lysstyrke giver dem kant og farve igen. Gratis.

---
## 4. Rør ikke
- **Jorden, Jupiter, Mars, Saturn, det sorte hul, stearinlyset** og landskabet på Europa. Europas skygger er lige lavet, og de ser rigtige ud herfra. Afgørelsen er jeres øjne på den rigtige skærm.
- **Vesta og Ceres:** Sidelyset er valgt rigtigt.
- **Tonekurven, gløden, kantudglatningen og Høj.** Et skift af tonekurven betyder, at alle kloder skal stilles igen.
- **Venus og Uranus.** Gør dem ikke flottere, end de er.

## 5. Ikke pengene værd
- **Et nyt miljølys** (prøvet, næsten ingen forskel) og **støj mod striber i mørke overgange** (målt ét sted, trinnene er 4-5 pixel brede, og jeg kunne ikke se striber).
- **Skyer i rigtig 3D på Jorden:** flot, men dyrt på Tab A11, og Jorden er allerede stærkest.
- **Uskarp baggrund (som i et kamera), linsereflekser og filmkorn:** koster hele skærmen og gør det sværere at se det, man skal lære.
- **WebGPU, flere pixel, større teksturer:** som før, nej.

## 6. Det skal I måle
Testbrowserens tid pr. billede (median, pc 1100×620, kun til at sammenligne før og efter):

| Prøve | Før | Efter |
|---|---|---|
| 1b, himlen som støj regnet pr. pixel (et færdigt billede er billigere) | 133 ms | 183 ms |
| 2, koronaen | 117 ms | 133 ms |
| 3, plasmaet, støjen regnet pr. pixel | 117 ms | 133 ms |
| 5, bænken med skygger | 117 ms | 117 ms |

På jeres maskiner med `?maal`, før og efter hver PR, 30 s med fingre på skærmen:

| Forslag | Hvor | Godt nok, hvis |
|---|---|---|
| 1 | Menuen og Det periodiske system | ikke langsommere end før |
| 2 | Solen, stående og **zoomet helt ind** | median 11 ms på Tab A11, og færre ryk ved zoom end de 14 fra november |
| 3 og 7 | Stjerneovnen ved højeste temperatur | bliver i Høj på Tab A11 (som nu), højst +1 ms på Iris Xe |
| 5 | Kvantefysik, mens der skydes | median 11 ms på Tab A11 |
| 4 og 6 | Ingen måling, kun øjne | intet ryk ved det første glimt |

## 7. Valg til jer
**Jeres svar 22. december 2026: "ja, følg anbefalingerne i både eftersynet og 3D-reviewet".** Altså ja til 1a, 1b, 2, 3, 4, 5 og 6. Nr. 7 venter, til I har set nr. 3.

| | Spørgsmål | Min anbefaling |
|---|---|---|
| 1a | Fjern de blå pletter? | **Ja**, først |
| 1b | Mælkevejen fra et rigtigt kort? | **Ja**, når kilden er tjekket. Lavet 22. december 2026 ([før og efter](review-3d/1b-himmel-foer-efter.jpg)) |
| 2 | Korona og buer på Solen, og hakket ved zoom? | **Ja** |
| 3 | Levende plasma i Stjerneovnen (som næste i G3)? | **Ja** |
| 4 | Ankomst fra natsiden på fire kloder? | **Ja**, Jorden først som prøve |
| 5 | Lampe og skygger på kvantebænken? | **Ja**, men efter 1-4 |
| 6 | Glimt, der lyser på omgivelserne? | **Ja**, sammen med 3 |
| 7 | Big Bang med samme plasma? | **Vent**, til I har set nr. 3 |

**Rækkefølge:** (1) 1a og 4 på Jorden i én lille session, (2) 3 og 6, (3) 2, (4) 1b, (5) 5, (6) 7. Hvert punkt er én session og én PR med Opus. Effort høj til 1, 4, 5 og 6, og xhigh til 2 og 3 (nye shadere, stilguiden C1). Asteroidebæltet A4 har ikke brug for at vente på noget af det.

## Det, jeg ikke kan svare på
- **Bevægelsen.** Jeg har set stillbilleder. Om koronaen og plasmaet virker levende, og om ankomsten føles god, kan kun ses på jeres skærme.
- **Farverne på jeres skærm.** Den blå plet er målt i billedet, men kan se svagere eller stærkere ud på Tab A11.
- **Om en 13-årig siger wow.** Vis ham de fem billeder uden at sige, hvad der er nyt, og spørg, hvilket han helst vil trykke på. Det tager to minutter og er mere værd end min rækkefølge.
