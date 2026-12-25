# Eftersyn af Tychos bog (24. december 2026)

*Samme eftersyn som opgave 3-7 i [prompt-ti-minutter.md](../prompt-ti-minutter.md), lavet af Opus xhigh. Kun læst, intet er rettet, og ingen tests er kørt. Linjenumrene gælder `origin/main` ved `5f9bb0ec`. "data" er `js/data/opdagelser/tycho.js`, og "forløb" er `js/data/forloeb/tycho.js`.*

**Gennemgået:** alle tekster i data og forløb, koden i `js/bog/tycho-gaade.js`, regnestykkerne (kørt i Node) og faktafilen.
**Mangler:** `js/bog/tycho.js` er kun læst i uddrag. Udseendet i browseren og på telefon er ikke set. Latinen er kun læst i afskriften i data, ikke på siderne igen.

**Kort sagt:** Turen og beviset holder. Men tre ting i "Ærligt talt" og månederne er forkerte (fund 1, 3 og 4), og gåden siger noget, der ikke passer med kortet, når man starter med den øverste knap (fund 2). Tre af fejlene kommer fra faktafilen og fælderne, så de skal også rettes dér.

**Status 25. december 2026: Alle 12 fund er tjekket igen (Opera II og Dreyer læst igen i OCR-teksten, og regnestykkerne kørt igen) og rettet.** Ingen venter. De ændrede steder i turen, gåden og "Om Tycho" er set på pc (1280×800) og telefon (375×667 og 844×390) og målt på 390×844 og 667×375. Linjenumrene i fundene er fra før rettelserne.

**De nye kilder:**
- **Tycho selv:** *Astronomiæ Instauratæ Progymnasmata* (hans store værk, udgivet efter hans død) i *Opera omnia* bind II, archive.org `operaomniaedidit02brahuoft`. Kun s. 308 og 330-332 er læst, i OCR-teksten.
- **Dreyer:** *Tycho Brahe* (1890), archive.org `tychobrahepictur00dreyuoft`. S. 38-44 er læst, i OCR-teksten.
- **Hinse m.fl. 2023** (arXiv 2309.10120), med Baades oversættelse af Tychos lysstyrker. Kun de afsnit er læst.

## Fundene, det værste først

### 1. Vi ved godt, hvordan hans instrument så ud (data:460)
- **Står:** "Instrumentet er tegnet som en passer med en bue. Hvordan hans så ud i 1572, ved vi ikke præcist."
- **Galt:** Tycho beskriver det selv og viser en tegning af det. Det var en ny sekstant: to arme af valnøddetræ, ca. 1,6 m lange (fire "cubiti"), samlet med en metalnagle i den ene ende og med en bue af metal i den anden. Kommentaren i `js/bog/tycho.js:30` siger også "Tychos sekstant".
- **Kilde:** Opera II s. 331-332 ("eius Icona conspiciendam præbebo", "Sextantem Astronomicum appellavi", "ex ligno Arboris Iuglandum"). Dreyer s. 38-39: 5½ fod. Buen kunne skiftes (60° eller 30°).
- **Forslag:** "Instrumentet er tegnet enklere, end det var. Tychos var en sekstant, der lignede en kæmpe passer: to arme af valnøddetræ på over halvanden meter med en bue af metal imellem." Det er også en god detalje til turens trin 4. Ret også `drejebog-tycho.md:115`.
- **Status 25. december 2026:** Rettet som foreslået, også i `js/bog/tycho.js` og drejebogen. Turens trin 4 er ikke ændret, for linjen har ikke plads til mere på en telefon.

### 2. Gåden: "To steder passer", men kortet viser kun ét (data:286 og 288, `tycho-gaade.js:189` og 210)
- **Står:** Efter to cirkler: "To steder passer. Hvilket af dem? Tag det tredje tal." Trykker man på stedet: "Det kan være begge steder."
- **Galt:** Kun G og D mødes to steder inde på kortet. Vælger man B (Schedir) og et af de andre, ligger det andet mødested uden for rammen og bliver sprunget over (`indenfor`). Det sker i 4 af de 6 rækkefølger, også når man tager knapperne oppefra. Så leder man efter et sted, der ikke er der.
- **Kilde:** Regnet med `mødes` og `påKortet` i alle seks rækkefølger. Testen i `tests/opdagelser.mjs` ser kun på G og D.
- **Forslag:** En linje mere, når kun ét sted er på kortet: "Cirklerne mødes her og et sted uden for kortet. Tag det tredje tal, så du er sikker." Det samme skal stå, hvis man trykker på stedet. Den tredje cirkel giver altid netop ét rigtigt sted, så man kan ikke sidde fast.
- **Status 25. december 2026:** Rettet. Ny linje: "Cirklerne mødes her og et sted uden for kortet. Tag det tredje tal." Trykker man på stedet: "Det kan være her eller uden for kortet." En ny test prøver alle seks rækkefølger.

### 3. Stjernen var ikke væk i februar 1574 (data:194-195)
- **Står:** Januar 1574: "Snart væk". Februar 1574: "Væk. Ingen kan se den mere".
- **Galt:** Tycho skriver selv, at den kunne ses "til begyndelsen af foråret 1574, da den i marts holdt op med at kunne ses". I februar var den som de svageste stjerner, man kan se.
- **Kilde:** Opera II s. 308 ("vsque in principium Veris Anni 1574. quando Mense Martio conspici desiit"). Dreyer s. 42 og Baade siger det samme.
- **Forslag:** Februar 1574: mag 5,9 (fra 6 tegner koden kun en ring) og "Som de svageste stjerner, man kan se". En ny måned, marts 1574: "Væk. Ingen kan se den mere". `MÅNED_MÅL` kan blive på januar. Knappen "Vis mig" går til `MÅNED_MÅL + 1` (`tycho.js:1091`), altså februar, så den skal have én mere. Teksterne med "begyndelsen af 1574" er rigtige og kan blive.
- **Skal rettes med:** fælden i `fakta-faelder-videnskabsfolk.md:61` og faktafilens afsnit 4 og 8. De har ret i, at "marts 1574" i bogen fra 1573 handler om formørkelsen, men tager fejl af stjernen.
- **Status 25. december 2026:** Rettet. Skyderen har nu marts 1574 ("Væk"), og i februar er den "Som de svageste stjerner, man kan se". "Om Tycho" og siden om farven siger marts 1574. Fælden og faktafilen er rettet.

### 4. "Ikke på én nat" er for skarpt (data:458)
- **Står:** "Han målte den høj og lav over flere måneder, ikke på én nat."
- **Galt:** Dreyer skriver, at han gentog målingerne "from time to time during the night" og lod sekstanten stå skruet fast imellem to målinger. Midt om vinteren kan det lade sig gøre: Omkring 11. december 1572 stod stjernen højest kl. 18 og lavest kl. 6, og det var helt mørkt begge gange. Vores grund (at den stod lavest om formiddagen) gælder kun november.
- **Kilde:** Dreyer s. 39-40. Tiderne er regnet for Herrevad med stjernens plads i 1572. Jeg har ikke fundet stedet hos Tycho selv.
- **Forslag:** "Fra den står højest til lavest, går der 12 timer. I bogen drejer du himlen med et træk." Ret også `fakta-faelder-videnskabsfolk.md:60` og faktafilens afsnit 3 og 8. "I flere måneder" i forløb:87 er rigtigt.
- **Status 25. december 2026:** Rettet, og nu med Tycho selv som kilde: Han skruede tit instrumentet fast og målte igen, når stjernen stod et andet sted (Opera II s. 338, "Angulo Instrumenti sæpenumero firmato"). Det siger "Ærligt talt" nu, og at der går 12 timer imellem. Fælden og faktafilen er rettet.

### 5. Tjenerne og bønderne er Tychos egen historie (faktafilen afsnit 2, fælden linje 59)
- **Står:** At han spurgte sine tjenere og nogle bønder, "fortælles i senere kilder, ikke tjekket". Derfor siger bogen kun "andre".
- **Galt:** Den senere kilde er Tycho selv. Han vendte sig mod sine tjenere, der straks sagde ja. Han tvivlede stadig og spurgte så nogle bønder, der tilfældigt kørte forbi på vogne.
- **Kilde:** Opera II s. 308 ("ad comitantes famulos", "curribus transvectis Rusticis").
- **Forslag:** "Andre" er ikke forkert, men historien er bedre. Forløb:40: "Tycho tror ikke sine egne øjne. Han spørger sine tjenere og så nogle bønder, der kører forbi, og de kan også se den." Skriv kilden på, for den står ikke i bogen fra 1573.
- **Status 25. december 2026:** Rettet i turens trin 1. "Ærligt talt" siger, at historien står i hans store værk fra 1602 og ikke i bogen fra 1573. Fælden og faktafilen er rettet.

### 6. Himlen er tegnet, som den står i dag (data:98-99, `tycho.js:861`)
- **Står:** Skærmen viser "Højde over horisonten: 30°", når stjernen står lavest.
- **Galt:** Jordens akse har drejet sig siden 1572 (præcession). Dengang stod stjernen lavest ca. 28° og højest ca. 84° oppe. Tycho skrev selv 27° 55′ (faktafilen, n56). Nordstjernen stod også ca. 3° fra himlens pol, ikke under 1° som nu. Det står ikke i "Ærligt talt". 7° 55′ og beviset ændrer sig ikke.
- **Kilde:** Regnet (stjernens deklination 61,8° i 1572 og 64,1° i dag). Dreyer har 61° 47′.
- **Forslag:** Et punkt i "Ærligt talt": "Himlen er tegnet, som den står i dag. I 1572 stod stjernen et par grader lavere, når den var lavest, fordi Jordens akse langsomt drejer."
- **Status 25. december 2026:** Rettet: et nyt punkt i "Ærligt talt" (regnet efter: 27,9° og 84,3° i 1572).

### 7. April 1573 er tegnet for klar (data:185)
- **Står:** April: mag 0,9, altså lige så klar som Aldebaran, og i maj 2,0.
- **Galt:** Tycho skrev senere, at den i april **og** maj var som stjerner af anden størrelse. Aldebaran er sammenligningen for farven, ikke for lyset.
- **Kilde:** Dreyer s. 41 og Baade i Hinse m.fl. Bogen fra 1573 nævner ikke april.
- **Forslag:** April: mag ca. 1,8 og teksten "Rødlig som Aldebaran, men svagere". De seks linjer "Svagere og svagere" kan samtidig få Tychos egne ord: juli og august som de klareste stjerner i Cassiopeia, oktober som fjerde størrelse, og november lige så svag som κ, som er H på gådens kort. (Forløb:103 siger "de klareste stjerner i Cassiopeia" om maj. Det passer med målinger i dag, men Tycho siger det om juli og august.)
- **Status 25. december 2026:** Rettet. April er 1,8 og "Rødlig som Aldebaran, men svagere". Juli til november har fået Tychos egne sammenligninger, dog uden κ ved navn ("de små stjerner i Cassiopeia"). Turens "klareste stjerner i Cassiopeia" er flyttet fra maj til juli, og ringen om Schedir ligeså. **Fundet undervejs:** Tycho skriver, at den blev rødlig omkring forårets begyndelse, så marts er nu også rødlig.

### 8. Jern er ikke kun lavet inde i stjerner (forløb:24)
- **Står:** "Mange af atomerne i dig, fx oxygen og jern, er lavet inde i stjerner og spredt ud i rummet, da stjernerne døde."
- **Galt:** Meget af jernet bliver lavet i selve eksplosionen, og netop i Tychos slags supernova. Det siger Hvid dværg i Kosmos også (`js/kosmos/hviddvaerg.js:49`). Bogen går glip af sin bedste forbindelse.
- **Kilde:** En type Ia laver i gennemsnit ca. 0,6 solmasser nikkel-56, der bliver til jern (oversigtsartikel, arXiv 2412.01766, kun søgeresultat).
- **Forslag:** "I det små: Stjerner som Tychos laver jern, når de eksploderer. Noget af jernet i dit blod kommer fra den slags eksplosioner."
- **Status 25. december 2026:** Rettet næsten som foreslået. "Noget af jernet" er med vilje forsigtigt, for kilderne er uenige om, hvor stor en del det er.

### 9. Fagord uden forklaring
- **"Anden størrelse"** (data:186, 204 og 447): Det er ikke forklaret og findes ikke i Ordbogen. Det lyder som noget om, hvor stor stjernen er. Forslag til 186: "Som de fleste stjerner i Karlsvognen, og bleg som Saturn". Til 204: "Karlsvognens stjerner". (De fleste af dem er af anden størrelse.)
- **"Jordradier"** (data:359, 446 og 459): Forordet i gåden siger det klart ("gange Jordens radius"). Brug det samme ét sted til.
- **"Buesekunder"** (data:450): Forslag: "0,3 buesekunder (et buesekund er 1/3600 af en grad)".
- **Status 25. december 2026:** Rettet: "de fleste stjerner i Karlsvognen" (prikken hedder "Karlsvognen"), "gange Jordens radius" og forklaringen af buesekunder. "Jordradier" står kun i Linje for linje, hvor det er forklaret.

### 10. Forsiden røber svaret i trin 1 (data:45 og forløb:36)
- **Står:** Forsidens tegning viser den nye stjerne som den største over W'et med teksten "Den nye stjerne over Cassiopeias W". Så spørger trin 1: "Hvad er der galt med Cassiopeia?"
- **Galt:** Man har lige set svaret. Det er en lille ting, for i trinet lyser stjernen selv op.
- **Forslag:** Lad forsiden være, og ret spørgsmålet: "Tycho ser op, som han plejer. Kan du finde stjernen, der ikke plejer at være der?"
- **Status 25. december 2026:** Rettet: "Tycho ser op på Cassiopeia, stjernebilledet, der ligner et W. Kan du finde stjernen, der ikke plejer at være der?" Forsiden er ikke ændret.

### 11. Det samme siges flere gange
- Tychos tal mod i dag, og at tallene er vores udregning: data:297-298 og 445.
- Månen er ca. 60 jordradier væk: data:446, 459 og forløb:66.
- Den 21. november i vores kalender: data:328 og 464.
- **Forslag:** Slet 445 og sidste sætning i 446.
- **Status 25. december 2026:** Rettet: De to gentagelser under "Vil du vide mere?" er slettet. Den 21. november står stadig to steder (på siden og i "Ærligt talt"), for man læser dem hver for sig.

### 12. En lille ting i oversættelsen (data:389)
- **Står:** "in lividam transiit albedinem" er oversat med "blevet bleg og hvidlig".
- **Galt:** "Livida" er blygrå. Dreyer (s. 42) skriver, at den blev "like lead" (som bly).
- **Forslag:** "er blevet blygrå og hvidlig".
- **Status 25. december 2026:** Rettet som foreslået.

## Tjekket, og det holdt
- **Aftenen:** 11. november, næsten lige over hovedet, og tvivlen (Opera II s. 308 og Dreyer s. 38).
- **Ikke den første:** Wolfgang Schuler så den 6. november (søgeresultat). "I begyndelsen af november" passer.
- **Tallene** 7° 55′, 5° 21′ og 5° 1′ står også hos Dreyer. Nutidens 7° 50′, 5° 21′ og 5° 0′ er regnet efter (7° 50′, 5° 21′, 4° 59′).
- **Forskydningen:** 15 jordradier giver 3,4°, 12 giver 4,2°, og 52 giver 58,4′. Tychos 3⅓°, 4¼° og 58½′ passer. Månens hop på næsten en grad passer også.
- **Spøgelset** i "Højt og lavt" er regnet rigtigt: 8° 03′ højt og 7° 07′ lavt.
- **Lyset** fra november til marts og farvernes rækkefølge (Dreyer og Baade).
- **Bogen:** Brevet fra Knudstrup 5. maj 1573, 12-15 jordradier, "O cæcos cœli spectatores", Pratensis og Peder Oxe, og at det ikke passede sig for en adelsmand at skrive bøger (Dreyer s. 43-44).
- **Næsen af messing:** Lige dele kobber og zink i den grønne farve på knoglen (pressen fra 2012, søgeresultat). Selve næsen er aldrig fundet.
- **Gåden:** Det rigtige sted ligger 2-8′ fra resten af supernovaen i alle seks rækkefølger.

## Til en senere session
- Dreyer skriver, at Tycho senere rettede sine tre tal, fordi øjet sad lidt bag instrumentets midte. OCR-teksten ligner 7° 50½′, altså næsten præcis tallet i dag. Det er en flot detalje til "Og i dag?", men tallet skal læses på siden først (Opera II, original s. 344).
- *(25. december 2026: ikke lavet. OCR-teksten på s. 336 i Opera II siger 7° 50½′, 5° 2′ og 5° 19′. Siden skal ses som billede først.)*
