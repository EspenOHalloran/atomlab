# Blender: modeller og bagt lys

*Fra Ørsteds bord og elektromagneten (23. december 2026, `billeder/strom/lav_bord.py` og `js/strom/bord-blender.js`). Dommen og tallene står i [plan-grafisk-loeft.md](../plan-grafisk-loeft.md).*

## Skal det laves i Blender? (jeres regel 23. december 2026, strammet 25. december)
**Blender er standard for ny grafik** (jeres ord: "Husk at grafik I blender nu de facto er standard for nye ting"). Svaret er altså ja, medmindre noget nedenfor taler klart imod. Claude afgør det, og et nej skal have en grund i planen eller PR'en. Er det kun en del af scenen, der ikke egner sig, så lav resten i Blender.
- **Ja taler for:** faste ting af metal, træ, lak, sten eller stof, som ses tæt på eller er midtpunktet (apparater, borde, sonder, værktøj), og som ellers ville blive grå klodser. Lyset står stille eller kan dæmpes.
- **Nej taler for:** atomer, molekyler, celler, plasma, flammer, stråler, partikler og kloder (de laves af shadere og data), ting, der skifter form hele tiden, glas alene, og små ting i baggrunden. Det er også nej, hvis tabletten skal hente mere end ca. 0,6 MB, eller gevinsten ikke kan ses i en almindelig afstand.
- **Blandet er tit bedst:** apparatet fra Blender, og lys, stråler og bevægelse i koden.
- **Er svaret ja til noget helt nyt,** så byg det i Blender fra starten med en nødløsning, hvis filen ikke kan hentes. Skiftes noget ud, der allerede findes, vises det først med en adresse og før- og efter-billeder.

## Genbrug det her (fra 23. december 2026)
- **Python:** `billeder/blender_faelles.py` har formerne, materialerne, rummet med lyset, bagningen og den pakkede `.glb`. **JS:** `js/blender/bagt.js` har shaderen, rummet og hentningen, `js/blender/hent.js` ventetiden og nødløsningen. **Billeder:** `trae`, `trae-flade` og `rum` i `billeder/strom/` kan bruges af et andet bord. Er bordet mindre end 27 enheder, så giv `sæt_rum` en `skala`.
- **Tjek, at noget fælles er uændret:** Sammenlign shadernes tekst og tegnekald før og efter (den gamle udgave i et `git worktree` på en anden port), og sammenlign billederne med, hvor meget den gamle udgave afviger fra sig selv (stjernerne blinker, så 200-6.000 tal pr. billede er altid anderledes).

## Det, der virker
- **Blender kører i skyen** uden skærm og grafikkort: `python3 -m venv <scratchpad>/bl` og `pip install bpy==5.3.1 OpenEXR pillow` (ca. 1 minut). Hele bordet bages på ca. 12 minutter på fire kerner. Bag med `--hurtig` (få samples), til formen er rigtig, og bag ikke, mens testene kører.
- **Det, metallet spejler, er vigtigere end formen.** Messing i et mørkt rum ligner brun bronze. Store, bløde lyskilder (et lysende loft og en høj skærm til siden) giver guld, som når man fotograferer smykker. En lille, stærk pære giver blinke, der rammer gløden. De store lys er kun i spejlingen (`til_spejl`), ikke i det bagte lys.
- **Del lyset i tre:** Lampen regnes i browseren, skyggerne fra det faste ganges på som et tal, og resten er bagt. Så kommer der ingen dobbelte skygger. Det, der kan flyttes, får sit eget lag, der toner væk.
- **En lettere model til tabletten** er let, når formerne er lavet af et script: ét tal (`DETALJE`) halverer punkterne. Tænder og riller skal beholde deres antal, ellers bliver de bølgede.
- **Sammenlign fra præcis den samme vinkel,** og lad værktøjet tjekke det. Et sving, der var ved at løbe ud, og bordets egen indgang flyttede kameraet, så "før" og "efter" ikke passede.
- **Den samme model på flere borde:** Batteriet og afbryderen er bagt én gang og bruges to steder. Lyset passer, når det, der ikke er med på det andet bord (kompasset), ligger et andet sted på bordet, så det bagte lag kan deles i shaderen. Så skulle bordets billeder ikke bages igen.
- **Skal noget hentes, før det kan vises, så vis ingenting halvt:** mørkt bord og "Henter …", og så det hele på én gang. Nødløsningen kommer efter 6 sekunder og bliver stående, så intet skifter under fingrene (`js/strom/hent-bord.js`). Prøv det med en test, der holder filen tilbage, til den får lov.

- **Et andet bord med en stærkere lampe** (kvantebænken: 13 mod 3,3): Bag med 3,3, gør farverne tilsvarende mørkere, og løft `rumlys` lige så meget. Så passede lyset fra første forsøg.
- **Når den nye bliver den, alle får** (kvantebænken, 23. december 2026): (1) Kør også delens gamle tests. `kvante` fandt en shader, der først blev lavet, da en sprække blev lukket, fordi de former, der før delte den, nu var skjult. (2) Prøv et langsomt net (hold filen tilbage med `page.route`), også mens man trykker på knapperne. Skiltet stod bag "Henter bænken …", og kuglerne landede uset. Lad delens `opdater` vente, til modellen er fremme. Det, der kører på `setTimeout`, venter ikke af sig selv: "Næste ›" i Lys og farver skiftede saltene uset (`nårKlar` i `js/lys.js`, 24. december 2026).
- **Former, der skal kunne ændres af en skyder,** kan stadig komme fra Blender: Punkterne flyttes i browseren, og kun kanterne er stive (`flyt` i `js/kvante/baenk-blender.js`). Mål hullerne med stråler i yderpunkterne.
- **Vælg træets farve efter det, der skal ses.** Det lyse træ gjorde sprækkerne svære at se og tog blikket fra skærmen. Mål lysstyrken gennem sprækken, på væggen og på bordet før og efter.
- **Regn antallet af punkter ud fra, hvad man kan se,** i stedet for at vælge et tal for hvert stykke. Én regel (46 gange roden af radius rundt om, og små hjørner som én skrå kant med bløde normaler over 45 grader) fjernede to tredjedele af lysbordets trekanter, uden at det kunne ses (`RUNDT`, `GLAT` og `rund` i `billeder/lys/lav_lysbord.py`).
- **Ting, der kan flyttes, må ikke bages ind i bordet.** Bag det tomme bord, læg mørket fra det, der kan skjules, i hver sit lag, og giv resten en blød plet, der følger tingen (ét `InstancedMesh`).
- **Farvet lys fra en flamme eller en væg kræver et bredt genskær** (`GENSKÆR` i `js/lys/bord-blender.js`). Et punktlys alene giver kun en prik på metal. Det var den største gevinst på lysbordet, og 0,42 var for meget (messingen brændte ud), 0,27 passer.
- **Behold nettet, og skift kun formen,** når koden selv viser og skjuler det (`klædOm`). Så virker resten uden ændringer.
- **Udendørs, hvor Solen flytter sig** (Stå i Danmark, 24. december 2026): Bag intet lys. Gem i stedet udsynet til himlen i farvens alfa (regnet med stråler i `BVHTree`, 5 sekunder i stedet for minutter), og lad himlens egen shader give både baggrunden og lyset (`PMREMGenerator`). Så passer farverne sammen af sig selv.
- **Et træ fylder 31 KB som skelet** (stregerne midt i grenene og hvor tykke de er) og flere hundrede KB som færdig form. Browseren lægger barken om og sætter bladene på de tynde grene. Det, der gentages (vinduer, tagsten, fliser), ligger én gang i filen og sættes ind mange gange.
- **Prøv kameravinklen, før detaljerne laves:** Tre vinkler i 640 × 480 på ét ark viste, at Solens bue lignede en streg fra siden og først blev en bue 20-25° længere rundt.

- **Metal i dis eller mørke skal have noget at spejle** (Huygens, 24. december 2026). Scenens spejling er slukket under turen ned, så det gamle, gyldne bånd var næsten sort. En lille udgave af disen (128 × 64) gav de rigtige farver med det samme.
- **Krøllet folie er folder og ikke flader:** Små flader i hver sin retning lignede camouflage. Hældningen af blød støj, der knækker, hvor støjen går gennem midten, i tre størrelser, ligner folie. Lad folderne tone ud, når de bliver mindre end et par pixel.
- **Et loft over lyset, der holder farven** (gang alle tre farver ned sammen), giver ingen glød og ingen gulhvide pletter. På blankt metal skal det være blødt.
- **Er lyset kun udsyn i hvert punkt,** tager hele bagningen 3 sekunder, og `--hurtig` er ikke nødvendig.
- **Spol en tur frem i små skridt** (`atomlabTest.solsystem.spol(0.05)`) i billedværktøjet: 50 sekunder i stedet for over 2 minutter.
- **Prøv også med selve modulet holdt tilbage,** ikke kun `.glb`-filen (Huygens, 24. december 2026). I Lys og farver og på kvantebænken blev modulet hentet, før uret i `js/blender/hent.js` startede, så bordet var tomt for altid, også uden "Henter …". Nu hentes modulet altid inde i `hent` til `lavHentModel` (`hent: () => import('./x-blender.js').then((m) => m.hentPynt())`), og de 6 sekunder gælder modul og filer tilsammen. Gør det samme med en ny model, så skal den ikke have sit eget ur.
- **Den nye model afslører naboen** (Cassini ved siden af Huygens, 24. december 2026). Gløder den, så mål det lyseste punkt i et `FloatType`-lærred fra 12 sider, og skru på farve og ruhed på siden, til tallet er ca. 0,7. Så skal der ingen ny shader til, og to steder kunne få de samme farver i første forsøg.
- **Prøv en ny test ved at tage rettelserne ud** i et `git worktree` på en anden port. Et tjek af disen bestod også uden rettelsen, fordi det målte 200 km for højt.

- **En flamme spejles som en streg og ikke som en prik** (Ild, 24. december 2026): Find det sted på stregen, spejlingen kommer nærmest, og læg en smal og en bred del sammen. Så ligner det en flamme i messingen (`GENSKÆR_KODE` i `js/ild/bord-blender.js`).
- **Stearin gløder indefra:** Lad den lyse varmt øverst og tone ud nedad efter højden. Det gav mest for stearinlyset. Tæt på flammen skal lyset have et blødt loft, ellers brænder kanten ud.
- **Se efter, om det gamle selv har fejl,** før målene kopieres. Luftringens huller vendte væk, når den var åben, og kogezonen stak ud over pladen.
- **Hold modulet og filen tilbage hver for sig** i testen, og prøv et tryk på "Næste ›" imens. Et `setTimeout` i turen venter ikke af sig selv.
- **Tjek, der ser på hentningen undervejs, skal nås inden for de 6 sekunder,** og det lykkes ikke altid, når maskinen har travlt. Giv uret god tid i de tjek (`godTid` i `tests/ild-blender.mjs`).
- **Mål tiden pr. billede med kun én fane** (`TID=1` i `ild-billeder.mjs`), og mindst to gange. Med to faner kan tallene ikke bruges.

- **Mange små ting af sten** (Jezero, 24. december 2026, `billeder/solsystem/lav_sten.py`): Lav formen som en afstandsfunktion i et gitter (planer, skåle, huller og revner lagt sammen), og lad Blender gøre den enklere. Slå normalen op efter retningen fra midten i stedet for uv, så passer ét billede til alle niveauer. En sten på 90 trekanter ser brudt ud, når normalen kommer fra 180.000.
- **Lav niveauerne af stenen uden revner og huller:** Med dem kunne Decimate ikke komme under 344 trekanter.
- **Vis det i skærmens rigtige størrelse:** 960 × 540 med kikkerten på 2 er midten af en skærm på 1920 × 1080 og går fire gange så hurtigt. Land i et vindue på 320 × 180, og gør det stort bagefter (40 sekunder mod 99). Skift mellem før og efter i den samme side, så er blikket og lyset ens.
- **Krogene må kun dæmpe himlens lys helt.** Da de også dæmpede sollyset, lignede lagene malede streger, når man havde Solen i ryggen.

- **Organiske former kan skæres over i browseren** (skitsen af en ny celle, 25. december 2026, `js/liv/celle-ny.js`): Lad formerne være hele, smid alt over et plan væk i shaderen, og tegn bagsiderne i én flad, lys farve. Så ligner det en rigtig snitflade, og snittet kan åbne sig langsomt. Det gav det største wow.
- **Dybde i en væske:** Regn, hvor langt lyset går gennem kuglen fra punktet til øjet, og bland farven derefter. Så er det dybe sløret, uanset hvor kameraet står.
- **Mål del for del, før noget gøres lettere** (cellen i Liv, 25. december 2026): Skjul én ting ad gangen, og mål igen. Færre trekanter gav intet, men stjernehimlen bag væsken kostede 21 af 76 ms og kunne ikke ses. Tricksene står i [liv-cellen.md](../kode/liv-cellen.md).
- **En sløret baggrund tegnes én gang** til et billede på 1024 × 512. Regnet i hver pixel gjorde den hele scenen 2½ til 3½ gange langsommere.
- **Blanke plader tæt på hinanden skal spejle naboen, ikke studiet** (kvantecomputeren, 25. december 2026). Med studiet alene lignede guldet krydsfinér. Er naboerne enkle (rækker, stænger, plader), kan shaderen regne strålen ud og slå ledningerne op i et lille billede (`js/kvante/spejling.js`). Det flytter sig rigtigt med kameraet og skal ikke hentes. Gør også rummet mørkere: Guld har brug for mørke felter at spejle, ellers bliver det fladt.

## Faldgruber
- **`marching_cubes` vender rigtigt af sig selv,** når tallet er negativt inde i formen. Vendes trekanterne en gang til, ser man alt indefra, og AO bliver regnet på den forkerte side (netværket fik 0,21 i stedet for 0,66).
- **Tynde folder tåler ikke `DECIMATE` til under ca. en fyrretyvendedel:** Tablettens mitokondrier blev til klumper ved 2.200 trekanter og var fine ved 4.000. Se efter "Mesh is not valid" i loggen.
- **Hvor to former går ind i hinanden, bliver kanten mørk og takket** (brænderens fod i Ild, 24. december 2026): Punkterne inde i den anden form har udsynet 0, og det smitter ud i de trekanter, man ser. Giv dem naboernes udsyn (`uden_skjulte` i `billeder/ild/lav_ildbord.py`). Og lad et rør ende mod en stejl side: Løber det ind over en skrå flade, bliver det til en spids.
- **Introturen skal ikke vise delens "Henter …"** (24. december 2026): Delens bjælke ligger uden for delens skærm, så den blev ikke skjult med panelerne. Prøv introturen med filen holdt tilbage, når en del i den får en model.
- **En sort ting foran en mørk himmel er væk.** Et svagt skær i kanten gør, at man kan se, at den er sort.
- **Se også scenen dér, hvor lampen skifter karakter** (vægtløshed): Lyset på tingene var stadig gult, selv om flammen var blå.
- **Udsynet i en skjult ende smitter:** Slangens punkter inde i hanen fik udsynet 0, og derfor blev stykket udenfor sort. Del formen, hvor noget sidder udenpå.
- **Mål bordet, når lampen er slukket.** Første udgave havde 22 mod 38 i dag, og det kunne ikke ses på billedet med flammen tændt.
- **Se efter i "i dag"-billedet, før noget kaldes en fejl.** Tre af fire "fejl" ved gryden var der også i dag.
- **`transparent` gør det bagte udsyn til gennemsigtighed:** Udsynet ligger i farvens alfa. Da sonden skulle tegnes efter disen, blev de mørke kroge gennemsigtige og grå. Sæt `diffuseColor.a = 1.0` i shaderen. Det sås først på tabletten.
- **En sonde inde i en klodes dis forsvinder,** for disens skal tegnes til sidst hen over det hele, også over det, der er tættest på kameraet. Giv den en højere `renderOrder`.
- **Et skær (en sprite) er en flad skive** og skærer hen over formen bagved med en lige kant, der ligner et hul i modellen.
- **Billedet til `PMREMGenerator` skal være mindst 64 bredt.** Med 32 × 16 blev spejlingen tom uden en fejl, og alt lodret metal blev sort.
- **Åbne flader (fliser), der vender forkert,** får udsynet 0 og er usynlige. Et tal for udsynet pr. retning (op, ned og ud) finder fejlen hurtigere end billeder.
- **Glasset i glTF vender på hovedet:** Eksporten vender v, så (0, 0) er øverst til venstre. Vinduerne sad 1,4 m for højt, midt i taget.
- **`applyMatrix4` på pakkede punkter** klipper alt til højst 1. Barnet blev 0,99 m højt. Lav tallene om til `Float32Array` først, og tjek højden med et tal.
- **Græs i lav sol bliver plettet,** når totternes normaler peger tilfældigt. Lad dem pege næsten lige op om vinteren.
- **Et drejet stykke skal være ét lukket profil.** Skålen i tre åbne stykker fik sider, der vendte forkert og var usynlige. Farv punkterne bagefter i stedet.
- **Hvide ting bliver brune i det varme rum.** Giv dem deres eget materiale med en kølig farve, mere lys fra rummet og en anelse `uSelv`. Det koster ingen ny shader.
- **Bordet må ikke dæmpes helt sammen med lampen,** ellers forsvinder kanten. Lad kun en del følge lampen. Og en lys plade under prismet tog blikket fra regnbuen: Brug mørkt stål.
- **En måling i ét billede kan ramme et støvkorn eller gløden.** Lithium så lysere ud ved siden af stregen (35 mod 25), men over otte øjeblikke var det ens (27-30 i begge). Mål flere øjeblikke, før en forskel tros, og 35-45 nm fra stregen.
- **Udsynet (AO) skal bages på tingens rigtige plads.** Stativet og klemmen blev bagt i (0, 0, 0), midt inde i kompasset, og derfor var klemmerne matte. Kopien, der står på pladsen, skal skjules imens, ellers skygger den for sig selv.
- **En lodret stang af messing blev orange,** for den spejler de mørke, varme vægge, mens foden spejler loftet. Den skal have sin egen tone i modellen. Får hele stativet den, bliver foden sølvfarvet.
- **En rettelse i `js/hentning.js` giver næsten alle tests** (ca. 60), for alle kloderne bruger den. Saml sådan en rettelse med andet, der alligevel skal testes bredt.
- **Pillow ganger farven med alfa,** når et RGBA-billede skaleres, og WebP smider farven væk, hvor alfa er 0. Kompassets røde N forsvandt. Skalér farve og alfa hver for sig, og gem med `exact=True`.
- **Lys, der er bagt som nul, kan ikke regnes tilbage.** Under batteriets sokkel var det bagte lys nul, og da spolen kom på bordet, stod der rødlige firkanter. Bag også det tomme bord (`lys-tom.webp`, 1 KB), og ton over til det. Se altid bordet igennem med alt det, der kan stå på det.
- **Billeder i en shader tæller ikke med,** når hukommelsen måles på materialerne. Tallet var 29 MB og skulle være 42 MB. Lad modulet selv give listen over sine teksturer.
- **Ret ikke i filerne, mens et billedværktøj kører:** Siden hentede halvdelen af den nye kode og stod stille.
- **Stål, der står lodret, ligner træ,** for det spejler de varme vægge. Tonen `KOLD` (kølig og blålig) gør det til stål. Grå lak i varmt lampelys ligner pap: Giv den også en blålig tone.
- **To plader, der mødes i en flade,** må ikke overlappe eller have en fas i samlingen. Så blinker en stiplet linje langs den. En liste på 1-2 pixel bliver også stiplet: Gør den større, eller fjern den.
- **Et tal målt i to billeder** siger intet, hvis kameraet er flyttet bare 0,01: Striberne så ud til at være svagere på tabletten, men var helt ens. Giv det andet billede kameraets præcise plads fra det første.
- **Flyttes punkterne i en pakket form,** skal `geometry.boundingBox` nulstilles. GLTFLoader sætter den i de pakkede tal, og så rammer stråler (tryk) ved siden af.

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
