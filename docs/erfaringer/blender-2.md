# Blender, del 2: hele scener og borde

*Delt fra [blender.md](blender.md) 26. december 2026, fordi den var over 20 KB. Reglen om, hvornår noget laves i Blender, og faldgruberne står dér.*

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

## Filmen over Olympus Mons, prøven (26. december 2026, `billeder/solsystem/lav_olympus_film.py` og `olympus_film_*.py`)
- **Der findes et højdekort over Mars i 20 m** (USGS, CTX Analysis Ready Data på AWS, `astrogeo-ard`, CC0). Programmets kort har 220-520 m. Striberne passer ikke sammen af sig selv: En lå ca. 500 m forkert. Ret dem ind mod hinanden med krydskorrelation i felter, der er **normeret**. Uden det blev svaret altid 0.
- **Knæk, ringe og sømme kommer ved kanten af det udfyldte.** Glat et bælte på ca. 14 punkter langs kanten. Gør det ikke, hvor der er skarpe kløfter: Ved skrænten blev de bløde.
- **Se hele klippet, før det kaldes færdigt.** Tre små spidser i kortet blev til sorte ruder på væggen i de sidste to sekunder. De første 40 billeder var fine. Tegn hvert 12. billede i lille størrelse først.
- **Himlen ved Solen blev hvid, fordi landet styrede lyset.** Med lavere eksponering, en filmkurve, der holder farven (90 % lysstyrke), og mere fremadrettet spredning i grønt blev den blå. Prøv farverne på gemt, utonet lys (`_lys.npz`). Det tager sekunder, ikke minutter.
- **Støvluften regnes bagefter** ud fra afstanden (numba, ca. 3,5 s). Volumen i Cycles ville sandsynligvis tage meget længere uden grafikkort (ikke målt).
- **Nettet må ikke regnes for hvert kamera i klippet.** Hvert ottende er nok, og nettet er det samme hele vejen, så intet flimrer.
- **Kompositoren stopper uden grafikkort:** `scene.render.compositor_device = 'CPU'`.
- **Fotos på 16.384 punkter bruger al hukommelsen.** Tag ét ad gangen, og kør ikke to tunge job samtidig.

## Film af et landskab (Olympus Mons, prøve 2, 26. december 2026)
- **Find udsigten først, i 640 × 360:** 16 små billeder tog under to minutter og ændrede valget. Vinklen fra nord så bedre ud end alle dem, der var tænkt på forhånd.
- **"Skygge til form":** Et samlet foto med kendt retning til Solen kan regnes om til små højder og lægges oven på et groft højdekort. Så får hele bjerget ens detaljer, og lyset kan komme fra en anden side. Striber af finere kort gav lige streger i lav sol (`form()` i `billeder/solsystem/olympus_film_bjerg.py`).
- **Et foto med skygger i må ikke males på, hvis Solen står et andet sted:** Kraterne bliver belyst fra den forkerte side (fejl i prøve 1).
- **Kanten mod himlen:** Regn luften to gange i de pixel, der er både land og himmel, og bland efter alfa. Dybden alene giver takker.
- **Lange kørsler:** Gem hvert billede under et midlertidigt navn og omdøb det. Så kan kørslen dræbes når som helst (prøvet).
- **En stor, ukomprimeret fil hos USGS** hentes i 12 dele med `Range`: 9 sekunder i stedet for flere minutter.

## Sten og jord tæt på (Olympus Mons, prøve 2 del B, 26. december 2026, `olympus_film_sten.py`)
- **Læg nulpunktet ved kameraet, og regn i meter.** Så kan en sten på 1 cm og en calderavæg 60 km væk stå i den samme scene uden at ryste.
- **Jorden i tre lag:** 5 mm mellem punkterne (41 m), 30 cm (2,5 km) og kortets 20 m. Trekanterne deles efter, hvad en pixel kan se. Det blev kun 2,3 mio. Regn normalerne fra den fulde højde, **før** et felt sænkes under et andet, ellers får det mørke kanter.
- **143.000 sten kan sagtens være med** (33 s pr. billede i 16 samples) som kopier af 14 former (hver ca. 100.000-300.000 trekanter). Lav dem som almindelige objekter, der deler net.
- **Stenene ser først rigtige ud, når jorden retter sig efter dem:** 16-44 % begravet, støv op ad siden og en lille hale i læ for vinden.
- **Solen fra siden** gør sten til former. Med Solen forfra blev de mørke pletter.
- **Find en fejl ved at slå stedet op, ikke ved at gætte.** En tynd, mørk streg blev rettet tre gange som en samling mellem to felter. Afstanden i de mørke pixel viste, at den lå 9 m væk, midt i et felt: Det var et klippetrin på få millimeter.
- **Støj, der skal rulles (`np.roll`), skal gå rundt i ring.** Ellers kommer der lige streger på stenene.
- **Kanter mellem land og land:** Skriv afstanden ud som en AOV (så blandes den over pixlen ligesom farven), og bland luften for den nærmeste og den fjerneste nabo efter den. Det er gratis i forhold til dobbelt opløsning.
- **Ændres en fælles funktion (`læs_pas`, `læg_sammen`, `materiale`), så regn ét billede af hver scene, der bruger den.** Åbningen var gået i stykker, og det ses ikke i de automatiske tests.

## Flyvetur over jord og kant (Olympus Mons, prøve 3, 1. januar 2027, `olympus_film_kant.py` og `olympus_film_hirise.py`)
- **Led altid efter finere data i det arkiv, der allerede er åbent, før du finder på detaljer.** HiRISE (0,25-0,5 m) lå ved siden af CTX i `astrogeo-ard` som CC0. Syv strimler i 1 m blev hentet på 16 sekunder, fordi filerne har færdige, små udgaver (`out_shape` i rasterio).
- **Solens retning i et foto skal regnes ud fra årstid (Ls) og klokkeslæt i beskrivelsen,** ikke gættes ud fra højdekortet. Gættet var forkert med op til 29° i de dårlige strimler.
- **Hvor det fine højdekort mangler, har det grove kort falske, bløde buler.** Glat dem væk, og lad fotoet give formerne.
- **Lad landet lave overraskelsen:** Søg i højdekortet efter et sted, hvor jorden stiger mod kanten. 30 m til siden gjorde hele forskellen.
- **Ét stort, fast felt langs banen** (1 cm, 82 m) er enklere end et, der følger med, og intet kan hoppe. Vælg stenene efter det nærmeste kamera på hele banen.
- **Mange sten som én punktsky** (geometri-noder, `Instance on Points`), og slå bevægelse fra for alt undtagen kameraet. Så koster Blenders sløring højst ca. 20 %.
- **En kort lukker (0,25) og rolig drejning** holder det fjerne skarpt. 10° i sekundet med lukker 0,35 gav ca. 4 pixel sløring på hele bunden (regnet ud).
- **Giv et fint felt den samme farve som det grove i kanten,** ellers ses et lige hjørne på bunden.
- **Mål lysstyrken i det billede, der skal se rigtigt ud** (her billede 100), ikke i det første. Det var mørkt og gjorde resten for lyst.

## Klippevæg tæt på (Olympus-filmen, session 1, 1. januar 2027, `olympus_film_vaeg.py`)
- **En klippe skal ligge i et net, der hælder som væggen.** I et almindeligt højdekort har en lodret side næsten ingen punkter, og den bliver til udtværede striber. Gå ind mod væggen fra punkt til punkt, til punktet er inde i klippen, og halvér så skridtet seks gange. Uden det sidste kom der trappetrin på alle hylder.
- **Lag bliver til klippetrin,** når hårde lag er lodrette og bløde ligger længere inde, og støvet lægger sig i en glattet udgave af klippen. Store trin (6-12 m) mellem bundter af tynde så rigtige ud. Meget støj gjorde det til grus.
- **Prøv formen alene først** (et skyggebillede af fladen, 1 minut) i stedet for hele scenen (5-8 minutter).
- **Ru i fotoet = bar klippe.** Det giver et målt svar på, hvor klippen skal stikke frem. I skygge virker det ikke.
- **Skiftes et højdekort, så flytter alt sig.** MOLA i stedet for HRSC flyttede kortet 64 m, og kameraet fløj gennem jorden. Mål forskydningen med krydskorrelation, og se på profilen ved stedet.
- **Ret en fejl på det sted, den er.** Et mørkt, stribet hul blev først forklaret som et udhæng. Rettelsen hjalp ikke. Det var kanten af et felt, der faldt flere meter uden overgang. Tegn stedet igen, før en fejl kaldes rettet.
- **Kør hele banen, før den lange regning.** Enkelte billeder bygger kun det, de selv ser, så antallet af trekanter og hukommelsen siger ikke nok. Slet højdekortene, når nettet er bygget.
- **Et fint felt inde i et grovere med de samme former må ikke glide ned til en glat flade ved kanten** (session 1b): Den yderste række punkter lå på den glatte flade og stak op til 4,2 m op over klippen som en tynd, grå stribe. Den ligger over det grove felt 1 m og skal ellers bare fortsætte (så højst 0,3 m forskel). Blev ikke set i de små billeder, kun i fuld størrelse langs hele feltet.
- **Regn kontrolbilleder spredt over hele klippet først** (`SE_FØRST` i `olympus_film_kant.py`): Fejlen blev set efter 17 minutter og ikke efter to timer, og billederne før kanten kunne beholdes.
- **En regning over 2 timer startes løsrevet** (`setsid nohup ... &`), for et baggrundskald stoppes efter højst 2 timer. Et andet baggrundskald venter på en fil, som den skriver, når den slutter. Et script på siden gemmer billederne på deres egen gren fra et `git worktree`.

## Skrænten set fra luften (Olympus-filmen, session 2, 1. januar 2027, `olympus_film_skraent.py`)
- **Passer lyset ikke, så flyt stedet, ikke Solen.** Skrænten blev målt hele vejen rundt (højde, retning, dækning) på få minutter. Nordsiden havde både sidelys og de fleste HiRISE-fotos.
- **Et groft felt under et fint skal dække hele det fine og sænkes langt ned (600 m).** Ligger to felter i samme højde, kommer der lyse og mørke flager. Først fik trekanternes størrelse skylden.
- **CTX-kortet har huller og pukler på glat støv** (op til 440 m). Sammenlign formen med fotoet, og fyld dem, fotoet ikke viser.
- **Regelmæssige klippetrin ligner et fingeraftryk, også på afstand.** Bryd dem op, og brug dem kun på de stejleste sider.
- **Disen er gratis at ændre fra billede til billede,** for luften regnes efter Blender. Det gav et fladt klip en udvikling.
- **Kør aldrig to store scener samtidig:** Den ene blev stoppet af hukommelsen.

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
