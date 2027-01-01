# Blender, del 2: hele scener og borde

*Delt fra [blender.md](blender.md) 26. december 2026, fordi den var over 20 KB. Film af landskaber står i [blender-film.md](blender-film.md). Reglen om, hvornår noget laves i Blender, og faldgruberne står dér.*

## En hel scene fra Blender med datoen i koden (Stå i Danmark, 24. december 2026)
- **Del det efter, hvad der flytter sig:** Hus, træets skelet, cykel og barn er modeller. Løv, græs, hæk, lys og himmel laves i koden, fordi de følger datoen. Hvert blad har sin egen grænse i shaderen, så `sæt(dag)` kun ændrer nogle få tal.
- **Vis det, teksten siger:** "Næsten så lang som to biler" var svær at tro på, før der stod to biler. Kridt på græsset kunne ikke ses fra en lav vinkel (13°). Omrids, der står op og vender mod kameraet, virkede med det samme.
- **Hele kuplen er for lille på en telefon.** Dér starter man tæt på det, trinet handler om, og "Hele haven" er knappen.
- **Mål oprydningen fra besøg til besøg** (`renderer.info.memory`), ikke fra før det første. Andre billeder (Jordens) hentes undervejs og ligner en læk, også fra første til andet besøg, når maskinen har travlt. En rigtig læk vokser hver gang, så testen prøver op til fire besøg.
- **Guld i kode uden Blender** (introturens hylde, 24. december 2026): Rent metal er sort, når det ikke har noget at spejle, og så kan titlerne ikke læses. Halvt metal med guldfarven under gav både glans og tekst, der kan læses. Et lille rum med tre lysende flader (`PMREMGenerator.fromScene`) er nok at spejle.
- **Mange materialer koster ventetid uden grafikkort:** `lavShadereFørst` tager ét materiale pr. billede i testbrowseren. Saml materialerne om få slags, lav hver slags én gang, og hold scenen skjult imens (24 s blev til 5-7 s).

## Batteriet på et bord (25. december 2026)
- **Lodret aluminium blev brunt, også med en kølig tone.** Halvt metal (`metalness` 0,45) med lys fra rummet og lidt `uSelv` gav lyst metal med det samme.
- **Sæt et skilt ved den ting, det handler om:** "Afbryder: slukket" stod ved siden af pæren. Det var lettere at bytte om på tingene i modellen end at flytte skiltet, for kortet dækker den anden side.
- **Skal to billeder sammenlignes med tal, så stil alt ens:** Nyt batteri og samme frø lige før. Ionernes lysstyrke svingede 15 op og ned, før de sad ens. Kører flere sider på én gang, kan et tal stadig være forkert, så tag det om alene.
- **Lyse flader, der peger op mod lampen, brænder ud** (hjulets tal og papiret i Låsen L1b): Giv dem en mørkere farve i materialet i stedet for at skrue ned for lampen.
- **Nat på et bagt bord** (Låsen, trin 5, 25. december 2026): Dæmpes kun lampen, bliver messingen ved med at være lys, for den lever af spejlingen af rummet. Lad lampens farve og `uLampe` (ét fælles tal for alle materialerne) følges ad.
- **Den samme model flere gange:** `InstancedMesh` virker med shaderen i `bagt.js`, også i skyggen. Tag formen og dens plads (`matrix`, for den pakkede `.glb` har sin egen skala) fra den, der allerede er i scenen, og giv kopierne deres eget materiale med de samme `onBeforeCompile` og `customProgramCacheKey`.

## Atomets toner (26. december 2026, `billeder/kvante/lav_toner.py` og `js/kvante/toner-blender.js`)
- **Lad koden beholde sine net, og skift kun formen og materialet.** Koden viser, skjuler, toner og flytter selv stolperne, motoren og lampen. Med de samme net og de samme nulpunkter virkede hele turen i første forsøg. Lav derfor hver del om sit eget nulpunkt, som er det samme som den gamle forms.
- **En stang, der skal kunne blive længere,** strækkes ikke med `scale`, for så bliver foden også strakt. Flyt alle punkter under et knæk lige langt ned. Normalerne passer stadig, fordi stangen er lige.
- **Toner delene hver for sig, skal de have hver deres materiale.** Shaderen er den samme, så det koster ikke en ny. Toningen læser materialernes styrke, når den laves, så lav den igen efter byttet, mens delene står fuldt fremme.
- **`lavHentModel` henter med det samme, den laves.** Lav den først, når scenen åbnes (`henter ??= …`), ellers hentes modellen, også når man aldrig kommer derhen. Testen ser efter det.
- **Lyset i trinene løb sammen på grund af gløden, ikke formen.** Farver under 1 og kanter på det halve gjorde trinene tydelige uden at flytte noget. Trin 5 og 6 står så tæt i virkeligheden, at de kun kan ses hver for sig tæt på.
- **To flader i præcis samme højde flimrer** (glassets bund og bordets overside, også i den gamle). 0,006 op er nok.
- **Messing, der mest spejler vægge, blev orange igen.** Tonen `GULD` (0,82, 0,77, 0,35) passede på kraver, klemmer og ringe.

## Gennem bakken (26. december 2026, `billeder/kvante/lav_bakke.py`, `js/kvante/bakke-blender.js` og `bakke-lys.js`)
- **Et billede på noget usynligt (energi) skal ikke ligne en ting.** Det lyser selv, kaster ingen skygge og toner ud, før det når bordet. Så ligner det ikke længere noget, der er skruet fast. Det laves i koden, fordi formen skifter med skyderne.
- **Mål det svage ved siden af det lyse.** Den første bakke af lys var flot, men bølgen inde i den var sværere at se end før. Lysstyrken på bølgen og lige ved siden af viste det med det samme (`bakke-billeder.mjs`). Den svagere bakke gav en større forskel end i dag (1,7 gange på pc, dobbelt på tablet).
- **Rent stål er mørkt i et mørkt rum.** Shaderen `metal` spejler kun rummet og får intet lys fra lampen, så kuglerne næsten forsvandt på en telefon. Små ting, der skal følges med øjet, får `lak` i en lys farve. Pas på gløden: Med farven 0,8 lyste kuglen som en pære, 0,4 var rigtigt.
- **En toning i faste højder skjuler de lave udgaver.** Fladen tonede ind over 0,55, og så var en bakke på 0,6 næsten væk. Lad toningen følge højden, og prøv skydernes yderpunkter, ikke kun standarden.
- **`F.skrue` er 0,07 høj** og bliver til pigge på små apparater. `hoved` i `lav_bakke.py` er et fladt skruehoved i alle størrelser.
- **Billeder i flere størrelser kan køre samtidig** (4 kerner: tre til fire af gangen), men tiden pr. billede måles alene.
- **Et før og efter-billede kan vise den gamle to gange.** Med `SKARP=2` er testmaskinen så langsom, at modellen ikke når frem på 6 sekunder, og så kommer nødløsningen uden en fejl. Værktøjet tjekker nu `blender().på` og stopper, hvis den nye ikke er på. Gør det samme i det næste værktøj, og se altid billedet, før det sendes.

## Millers opstilling (26. december 2026, `billeder/miller/lav_opstilling.py` og `js/liv/opstilling-blender.js`)
- **Står alt stille, så bag også lampen.** Skyggerne kom med i ét billede på 4 KB, og der skulle hverken lampe eller skyggekort til i browseren. Det, der tændes og slukkes (gnisten og varmen), regnes i shaderen af de tal, glasset allerede bruger.
- **Se på omridset, før detaljerne laves.** Gnistens apparat i brun bakelit med runde skuldre lignede en ildslukker. Et sort rør med riller og en hvid isolator med skørter ligner højspænding, også på telefonen.
- **Ting ved siden af hovedpersonen skal være mørkere, end man tror.** Første udgave med lys lak og gule slanger tog blikket fra glasset. Farverne blev halveret to gange.
- **Skriv formerne i de mål, koden bruger (cm),** og gang med scenens størrelse ét sted (`class Cm`). Så passede alt på glasset i første forsøg.
- **Et rør, der går lodret,** gav "nan" i `sweep`, når bredden også pegede op. `roer` i `lav_opstilling.py` lader i stedet ringen følge banen.
- **Slanger tæt på kameraet må ikke have under syv kanter,** heller ikke på tabletten.

## Pladen med bakterier (27. december 2026, `billeder/liv/lav_plade.py` og `js/liv/plade-blender.js`)
- **Klar plast kan bages med rigtig lysbrydning:** `scene.render.bake.view_from = 'ACTIVE_CAMERA'` bager det, man ser gennem plasten fra kameraets plads. Kanten fylder 4 KB. Det passer, når kameraet næsten altid står det samme sted.
- **Klar plast på et sort bord ligner en mørk ramme** (første udgave lignede en tabletcomputer). 2,5 % mat hvid i plasten og et bord, der er mørkegråt i stedet for sort, var nok. 10 % var for meget: Så lignede den porcelæn.
- **Se det i Blender først:** Et billede på 900 × 560 med støjfjerner tager 18 sekunder og viste formen, før der var skrevet en linje shader.
- **Bag forholdet mellem lyset med og uden tingen,** og lad shaderen regne lampens kegle. Så kan bordet være uendeligt stort, og billedet fylder 4 KB. Det er tal og ikke en farve, så `tekstur` skal ikke have `true` (sRGB). Med det blev alt halvt så lyst.
- **Data på en flade:** Et billede med ét punkt pr. felt og en shader, der lægger de fire nærmeste sammen, giver en måtte af bløde buler. Prikkernes pladser skal rystes (± 0,3 felt), ellers ligner det vævet stof.
- **`lavShadereFørst` på en hel model starter alle shaderne i ét billede.** Bakteriepladens fem gav sandsynligvis stoppet på 218 ms på Tab A11, måske mens den forrige scene tonede ud. Vent, til overgangen er slut, og kald den for ét net ad gangen (`forbered` i `js/liv/plade.js`, 28. december 2026). Uden grafikkort blev de spredt over billeder på 3-6 ms tegning. Den første tegning af modellen er stadig ét langt billede, men da er den helt gennemsigtig. Ikke målt på tabletten endnu.
- **"Kort lagt i grafikkortet" i `?maal` tæller kun billeder.** Data til cirkler (`InstancedMesh`) sendes med `bufferSubData` og tælles ikke. Den nye plade så 20 gange værre ud (1.754 mod 75), men sendte 20 gange mindre. Regn byte, før et tal kaldes en fejl (28. december 2026).
- **Tegn det forreste først, og bordet til sidst,** og spring opslag over, hvor der ingen data er. Det og støj regnet med `sin` tog scenen fra 119 til 59 ms.
- **En åben flade med en skrå kant kan vende nedad** efter `mesh(..., ret=False)`. Geleens kant var usynlig og lignede en skygge. Tjek, at normalerne peger op.
- **`liv-ab.mjs` målte først, før modellen var hentet.** Vent på `klar`, ellers måles en tom scene.

## Volt og ampere (31. december 2026)
- **Lyset som hovedperson:** Ét bagt lag for pæren og ét for natten, som ganges med hver sin farve i browseren. Så kan lampen gå fra glød til klart lys uden en ny lampe eller nye skygger.
- **"Næsten sort" skal stadig have former.** Med for lidt nattelys så ét batteri ud som en fejl. Et svagt, koldt lys gør forskellen til fire batterier større, ikke mindre.
- **En minusstreg ved siden af et tal bliver læst med tallet** ("11,5 V" eller "−1,5 V"). Giv den sit eget felt.
- **Bag i en kopi af mappen** (scratchpad), og kopiér filerne ind bagefter. Så kan tests og billeder køre imens uden halve filer.

## To ting på den samme plads (Volt og ampere PR 2, 1. januar 2027)
- **Skift mellem to bagte lys uden nye shadere:** Lampen er en streg uden længde, og varmetråden er en streg på op til 15 cm. Så kunne den samme shader bruges til begge (`uStreg` og `uTraad`), og der er lige så mange shadere ved indlæsningen som før (34, talt i testbrowseren i tabletstørrelse). Turen ind i ledningen har én ny, og den laves i trin 2, mens scenen er i ro.
- **Mål filen, før formen er færdig:** Den nye holder gjorde tablettens fil 102 KB større. Uden runde kanter på de 13 små streger og med færre punkter i porcelænet blev det 79 KB, uden at det kan ses.
- **Mange atomer er runde skiver, ikke kugler:** To trekanter pr. atom, og lyset regnes i shaderen. Farten på tabletten er ikke målt endnu.
- **Orden ses kun, hvis der er luft:** Kobberets atomer lignede en bunke, til de var små, stod uden forskydning og uden varmetråden i baggrunden.

## En figur, der skal bevæge sig mange gange (cyklisten i Volt og ampere, 1. januar 2027)
- **Del figuren ved leddene, og lav hver del om sit eget led:** hjul og krank om (0, 0), lår og ben fra leddet og ned. Så kan browseren dreje dem i ét tegnekald, og der skal ikke gemmes nogen animation. Knæet regnes af to cirkler (`knae` i `billeder/volt/lav_hjem.py`).
- **Lav et prøvebillede med figuren samlet** (`proeve`), før noget bages: 20 cyklister rundt om elkedlen tog 76 sekunder og viste med det samme, at formen og størrelsen passede, og at knappen var sunket ned i håndtaget.
- **Farve på trøjerne gør tallet til mennesker:** I det samme messing ville 20 cyklister løbe sammen til ét mønster.
- **Læsningen fyldte mest igen** (230.000 tokens, før der blev bygget). Prompten til 3b siger derfor præcist, hvad der skal læses, og gentager resten.
- **Prøv formerne i browseren med programmets egne shadere, før de sendes videre** (et script på 60 linjer, ét minut). Første forsøg var hvidt, fordi rummet bagved og tingene delte `uPaere`. Lystallene står nu i prompten til 3b.
- **Et fortegn i en afstandsfunktion skar det meste af formen væk** (ribosomet, 1. januar 2027): "Skær alt under y = 1,55" blev til "alt over". Scriptet skrev pæne tal for trekanter og kroge, så kun billedet viste det. Se modellen forfra og skråt, før farverne finpudses.
- **Skal noget i koden passe ind i en model (en tunnel, en plads), så grav pladsen i scriptet med de samme punkter,** som koden bruger, og skriv i begge filer, at de hænger sammen. En test, der måler afstanden mellem to ting i koden, fanger det, hvis den ene ændres.
- **Mange små knolde med den almindelige glans blinker som plastik.** Ribosomet har en femtedel af cellens glans.


## Volt og ampere: elkedlen og cyklisterne (1. januar 2027)
- **Mange ens figurer, der bevæger sig, i ét tegnekald** (cyklisterne i Volt og ampere, 1. januar 2027): Saml delene til én form med delens nummer i hvert punkt, og drej dem om deres led i vertex-shaderen ud fra ét tal (vejen). Så koster 20 cyklister med ben, hjul og nøgle to tegnekald, skyggen medregnet. Skyggen er den samme form trykt flad ned på bordet fra lampen med `depthFunc: LessDepth` og en lille forskydning i dybden for hver del, og den blev jævn uden pletter.
- **Et andet lys med de samme shadere:** Giv materialet sine egne uniforms (`ekstra` i `js/volt/lys.js`) i stedet for at ændre de fælles. Så skal intet stilles tilbage, når man går derfra.
- **Flere ting på det samme bord** (bordet "Derhjemme", PR 4a, 1. januar 2027): Giv hver ting sit eget bagte lys på bordet (13 KB) og den samme fod, og skift dem, mens lyset er væk i en tredjedel sekund. Så skal intet tones over, og der kommer ingen nye shadere. Stykkernes pladser (`PLADS`) står samme sted i Python og JavaScript, så de kan rettes uden at bage formerne igen.
- **En lille skærm i scenen tegnes i koden** (et lærred på 96 × 60 punkter, ca. 15 gange i sekundet): Det koster næsten intet og giver liv. Hold farven under 0,75, ellers æder gløden billedet.
