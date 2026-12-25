# Drejebog: Niels Bohr, det umulige atom

*Opus' udkast 23. december 2026, **lavet af Opus xhigh i stedet for Fable** (bogen "Bohr" i [plan-videnskabsfolk.md](plan-videnskabsfolk.md), jeres go samme dag, med uenigheden med Einstein og brevene). På hylden står den efter Einstein (1905). Bygges med `js/bog.js` som [Ørsteds bog](drejebog-oersted.md). Faktagrundlaget er [fakta-videnskabsfolk/bohr.md](fakta-videnskabsfolk/bohr.md) (kaldes "faktafilen"). B1 er bygget (24. december 2026), og valgene i afsnit 16 er besvaret. **Mangler original:** brevene på tysk (mærket nedenfor).*

**Det, de to andre dele ikke giver:** "Elektronens trin" (Lys og farver) *viser* trinene, og "Atomets toner" (Kvantefysik) *forklarer* dem. Bogen handler om det, der kom først: en regel uden forklaring. Man prøver selv tre regler, som Bohr måtte, og ser, hvilken der passer med lyset.

## 1. Kernesætningen
*Efter fem minutter kan brugeren sige den første sætning, og efter Bells spil dem begge:*

**"Bohr fandt på en regel, han ikke kunne forklare, og den passede med lyset. Einstein blev ved med at spørge, hvad der lå bag, og det spørgsmål blev til et forsøg."**

- **Det første wow** (C1): Elektronen går i spiral ind mod kernen. Lyset fra den glider gennem hele regnbuen, rødt, gult, blåt og violet, og atomet er væk.
- **Det andet wow, bogens fedeste øjeblik:** Man har selv prøvet alle svarsedler, og ingen kan komme under stregen. Så flyver 400 par lyspartikler af sted, og måleren synker lige igennem den.
- **Det, barnet fortæller en ven:** "Med ja og nej på et stykke papir kan man vise, at lyspartikler ikke bare har aftalt svarene."
- **Noget, man selv finder** (C3, ingen tekst nævner det): I laboratoriet kan man slippe elektronen hvor som helst. Langt ude begynder lyset ved rødt. Tæt på er det usynligt fra starten.

## 2. Den røde tråd
Spørgsmålet på ryggen, **"Hvorfor falder elektronen ikke ind i kernen?"**, bliver stående (`js/data/opdagelser.js`). Bogen svarer ærligt: Bohr sagde, at den ikke må, og lyset gav ham ret, men *hvorfor* vidste han ikke. Det binder de to halvdele sammen: **Er det nok, at en regel passer, eller skal man også vide, hvad der ligger bag?** Bohr og Einstein svarede forskelligt resten af livet.

Titlen er **"Det umulige atom"**. Den siger problemet og ikke svaret (A6).

| Opslag | Delen af historien | Slutter med |
|---|---|---|
| 1 Forsiden | **Problemet:** Atomet burde falde sammen | "Begynd ›" |
| 2 Det umulige atom (turen) | **Reglen:** Tre regler, og kun én passer med lyset | "Løs stjernens gåde ›" (den vigtige knap) |
| 3 Stjernens streger (gåden) | **Prøven:** Reglen løser en gåde i lyset fra en stjerne | "Men én var ikke tilfreds ›" |
| 4 Vennen, der sagde nej | **Uenigheden:** Einstein og Bohr | "Kan man afgøre det? ›" |
| 5 Svarsedlerne (Bells spil) | **Forsøget:** Spørgsmålet kan prøves | "Se deres egne ord ›" |
| 6 Papirerne | **Kilden selv:** korte citater, ringene fra 1913 og brevene | "Hvem fik så ret? ›" |
| 7 Om Bohr | **Hvad det betød,** og hvad vi ved i dag | "Hvorfor er der trin? ›" (Gør det selv) |

**Tråde til de andre bøger:** Einsteins bog ("Vennen, der sagde nej" linker dertil) og Newtons (planeterne må have alle baner, elektronen må ikke).

## 3. Bogen og stilen
**Hele bogen er 2D** (planens regel). 3D er kun Gør det selv.
- **Papiret** er et engelsk tidsskrift fra 1913: lyst og lidt gråt (forslag `papir: '#f0ede2'`, `papirMørk: '#d9d4c3'`), blækket sort (`#15151a`).
- **Skriften** er Old Standard TT (`SKRIFT_1900`, findes).
- **Ryggen** er mørk petroleum med messing (forslag `ryg: '#12444a'`, `rygKant: '#d2b36a'`). Ses på hylden ved siden af Ørsteds blågrå i B1.
- **Tegningerne** er tynde, sorte streger som figurer i et tidsskrift. **Kun lyset har farve,** og det, man kan trække i, er lyseblåt (A7). Lyset er dæmpet i turen, ellers kan farverne ikke gløde på papiret (som i Ørsteds bog).
- **Fortælleren** taler i nutid og tredje person. Ingen opdigtede citater. Bohrs egne ord er korte, på engelsk og med vores oversættelse.

## 4. Opslag 1: Forsiden
- **Bogteksten** (stort forbogstav): "**Danmark, 1913.** Niels Bohr er 27 år. To år før har Ernest Rutherford vist, at et atom har en lille, tung kerne med elektroner omkring. Men der er et problem: Efter alle kendte regler burde sådan et atom slet ikke kunne findes. Bohr kan ikke lade det ligge." *(Rettet 24. december 2026: "falde sammen" var svaret på turens første gæt.)* *("To år før" er tjekket i B1: Rutherfords kerne er fra maj 1911.)*
- **Vignetten:** en kerne og en elektron på en ring, tegnet som en figur i et tidsskrift (stille, bred og lav). Ingen spiral, den er første wow.
- **Portrættet:** Småt: "Niels Bohr · 1885-1962" og "Fotografi fra omkring 1922, det år han fik Nobelprisen."

## 5. Opslag 2: Turen "Det umulige atom"
Tre trin, **to gæt** (trin 1 og 3), højst fem minutter. **Turens `om`:** "En tur i 3 trin om et atom, der ikke burde kunne findes. Bagefter leger du frit." Atomet står til venstre og **lysets bånd** (fra rødt til violet) til højre eller under. Båndet er med i alle tre trin, så man kan sammenligne.

| Trin | Spørg | Gæt | Gør | Så |
|---|---|---|---|---|
| 1 *Faldet* | En elektron løber rundt om kernen. Når den drejer, sender den lys ud og mister energi. Det sagde reglerne i 1913. Hvad burde der så ske? | *Den bliver ved med at løbe rundt* / *Den falder ind i kernen* | Tryk på elektronen ved den lyseblå ring, og slip den løs. Hold øje med lyset | Den faldt helt ind, og lyset gled gennem alle farver. Efter reglerne burde alle atomer falde sammen sådan. Men du er lavet af atomer, og du er her endnu. Så noget i reglerne må være forkert! |
| 2 *Fire streger* | Her er et rør med rigtig hydrogen. Nu ser vi, hvad lyset siger | – | Tænd for røret ved den lyseblå ring | Ikke en regnbue, kun fire streger, vi kan se. Rigtige elektroner falder altså ikke jævnt ind |
| 3 *Reglen* | Atomet mangler en regel. Hvilken regel kan lave de fire streger, vi ser? | *Elektronen må være alle steder* / *Den skal blive på én ring* / *Den må kun være på bestemte ringe og hopper imellem dem* | Læg reglerne på atomet én ad gangen, og se, hvilket lys de giver | Den tredje passer, streg for streg. Bohr skrev den ned, selv om han ikke kunne forklare den |
| 4 **Det så du** | Kernesætningen og opsamlingen | – | Vælg en vej | – |

**De to gæt mod reglen (B4):** Trin 1: (a) overrasker, for man kender billedet af atomet som et lille solsystem, (b) kun ét svar er rigtigt, fordi spørgsmålet siger "efter reglerne i 1913", (c) elektronen falder med det samme. Trin 3: (a) den mærkeligste regel er den rigtige, (b) kun den giver fire streger, (c) lyset fra hver regel står lige under de rigtige streger.

**Svarene på gættene:**
- Trin 1: *Løbe rundt:* "Det gør Månen jo. Men elektronen er elektrisk, og så koster det energi at dreje." *Falde ind:* "Rigtigt, og det var netop problemet."
- Trin 3: *Alle steder:* "Så kan den også falde jævnt, og lyset bliver en regnbue igen." *Én ring:* "Så falder den ikke. Men så kommer der heller ikke noget lys." *Bestemte ringe:* "Rigtigt. Hvert hop giver én streg."

**Hvorfor …? (`mereSpørg` og `mere`):**
- Trin 1, "Kan man se lyset?" (det første er jeres spørgsmål 24. december 2026): "Kun noget af det. Resten er usynligt for øjet, både i begyndelsen og til sidst." *(At et almindeligt hydrogenatom ville være væk, før lyset nåede en halv centimeter, er flyttet til "Ærligt talt" 25. december 2026, så svaret passer på lave telefoner.)*
- Trin 2, "Hvad er det for et rør?": "Det er et lukket glasrør med en lille smule hydrogen i, næsten som i et neonskilt. Når der er strøm på, farer løse elektroner gennem røret og støder ind i hydrogenatomerne. Stødet giver atomets elektron ekstra energi, og den energi kommer ud igen som lys. Du kan se flere rør i Lys og farver." *(Sig ikke, at elektronen hopper: Det er svaret i trin 3.)*
- Trin 3, "Var det bare et heldigt gæt?": "Nej. Bohr regnede stregernes plads ud fra tal, andre havde målt på helt andre måder. Han ramte ca. 6 % ved siden af, og så usikre var målingerne også dengang."

**Scenen i hvert trin:**
- **Trin 1 (wow 1):** Elektronen begynder langt ude. Den går i spiral på ca. 5 s, hurtigere og hurtigere, med et spor efter sig. På lysets bånd løber en lysende prik fra rødt til violet og efterlader en ubrudt regnbue. Under violet bliver prikken til en grå, stiplet ring med "kan ikke ses". Til sidst et lille glimt, og kun kernen er tilbage. "Prøv igen" og "Vis mig". Med `ROLIG`: spiralen tegnes i fire trin uden glimt.
- **Fysikken i spiralen (regnet):** Lyset har den farve, omløbstiden giver. Bølgelængden er 45,6 nm · (r/a₀)^1,5, så rødt (700 nm) er ved 6,2 a₀ og violet (400 nm) ved 4,3 a₀. Elektronen begynder derfor ved 7 a₀ (844 nm, usynligt). Bohr skriver selv, at omløbene bliver flere og flere (s. 4).
- **Trin 2:** Regnbuen fra trin 1 bliver stående øverst med skiltet "Sådan burde det være". Røret tændes, og de fire streger kommer én for én på et bånd under med skiltet "Sådan er det".
- **Trin 3:** Tre kort ligger ved kanten med reglens navn og en lille tegning. Et kort lægges på atomet, og dets lys kommer på et tredje bånd: en regnbue, helt mørkt, eller fire streger, der falder på plads med et klik og en tone hver. Færdig, når den tredje er prøvet.
- **Trin 4 "Det så du"** (B17): **Det så du:** "Et atom efter de gamle regler falder sammen og giver en regnbue. Rigtig hydrogen giver fire streger, vi kan se. Det passede kun med en regel om bestemte ringe." **Hvorfor er det spændende?** "Bohr skrev selv, at hans regel gik imod det, man vidste, men så ud til at være nødvendig. Nogle gange er det modigste at sige: Jeg ved ikke hvorfor, men det passer." **Hvad betød det?** "Ni år efter brugte Bohr en bedre udgave af ringene til at sige, hvad grundstof 72 måtte ligne. To forskere i København fandt det og kaldte det hafnium efter byens latinske navn." **Vejene:** "Løs stjernens gåde ›" (primær), "Leg med reglerne" og "Tag turen igen".

**Laboratoriet** (to kapitler): "Faldet" (slip elektronen, hvor man vil) og "Reglerne" (de tre kort, og hvilket hop der gav hvilken streg).

## 6. Opslag 3: Stjernens streger (gåden)
*(Forordet og Evans blev rettet i B4, se afsnit 15. Slutningen af forordet er rettet igen 24. december 2026 til "I 1913 regner Niels Bohr efter.", for "ikke enig" udelukkede hydrogen, før man var begyndt.)*

**Forordet:** "**1896.** Astronomen Edward Pickering ser på lyset fra en fjern stjerne. Han finder hydrogens streger, men der står nogle flere imellem dem. De må også komme fra hydrogen, tror man. Bohr er ikke enig. Hvem har lavet de streger?" og "Se stjernens lys ›".

**Del 1: Læg hydrogen over.** Stjernens bånd har fem streger: 656,0, 541,2, 485,9, 454,2 og 433,9 nm. Man trækker hydrogens bånd (656,3, 486,1 og 434,0) hen over. **Hver anden passer.** De to, der er tilbage, lyser op med et spørgsmålstegn.

**Del 2: Find atomet.** Tre atomer kan lægges under stjernens bånd:
| Atomet | Det, man ser |
|---|---|
| Hydrogen (1 elektron) | Tre streger passer, to mangler |
| Helium (2 elektroner) | Ingen af stregerne passer (målte linjer, `STREGKODER` i `js/data/lys.js`) |
| **Helium, der har mistet en elektron** | Alle fem falder på plads. Stjernen tændes på himlen, og hver streg får sit hop i atomet |

**Linjen bagefter:** "Alle fem passer. Stregerne var heliums, og Bohr fandt det ved at regne på sin regel." Boksen under: "Heliums kerne trækker dobbelt så hårdt. Så kommer der en ekstra streg imellem hver af hydrogens, og hver anden rammer næsten samme sted." Og "Samme år fandt Evans i Manchester stregerne i et rør med helium uden spor af hydrogens."

- **Hvorfor den gåde:** Det var her, reglen gjorde noget, ingen havde bedt den om. Og den bruger ikke trappen, som de to andre dele har.
- **Forskellen fra Lys og farver:** Dér kender man helium på dets egne streger i Solen. Her *ligner* det hydrogen, og det narrede astronomerne.
- **Noget for den skarpe:** En lup viser, at 656,0 og 656,3 ikke ligger helt oven i hinanden. "Hvorfor?" åbner forklaringen: Heliums kerne er tungere, så den bliver lidt mere i ro.

## 7. Opslag 4: Vennen, der sagde nej
**Fremme:** Ehrenfests foto af Bohr og Einstein i Leiden, 11. december 1925, vist som et rigtigt foto (ikke kobberstik), og én linje: "De var venner resten af livet, og de blev aldrig enige." (de mødtes først i 1920) Under fotoet er fire årstal, man trykker på, med en lille tegning, der gør noget:

| År | Teksten | Tegningen |
|---|---|---|
| **1920** *Mødet* | De mødes i Berlin. Bagefter skriver Einstein til Bohr, at få mennesker har givet ham så stor en glæde bare ved at være der. **[Omtale. Ordlyden mangler original]** | En kuvert, der åbner sig. Når originalen er læst: "Læs brevet ›" (opslag 6) |
| **1927** *Hver morgen* | 29 forskere mødes i Bruxelles. Einstein kommer med nye eksempler, og Bohr svarer på dem ét for ét. Det står ikke i de trykte referater. Vi ved det fra et brev fra deres fælles ven Ehrenfest og fra Bohr selv | Tankebobler, man trykker på, og et svar til hver |
| **1930** *Kassen* | Einstein finder på en kasse med et ur, der slipper én lyspartikel ud. Bohr fortalte senere, at han svarede med Einsteins egen teori om tyngde. Einstein ville nok vise noget andet, end Bohr troede | Tryk "Slip lyset ud": Kassen bliver lettere og hopper på sin fjeder |
| **1935** *Spørgsmålet* | Einstein og to andre skriver, at kvantefysikken ikke kan være hele historien. Bohr svarer samme år med samme titel: Der er ikke mere at fortælle | To ark med samme overskrift |

**Så vælger man selv:** "Einstein mener, at der ligger noget bag. Det mener Bohr ikke. **Hvem holder du med?**" *Einstein* / *Bohr* / *Ved ikke*. Under knapperne: "Der er ikke noget rigtigt svar her." Valget er ikke et gæt (det har intet facit, B4 gælder ikke), gemmes ikke og bruges kun til én linje efter spillet. "Kan man afgøre det? ›" virker også uden at vælge.

**Boksen "Troede Einstein ikke på kvantefysikken?"** (et `hvorfor`-kort): "Jo, han regnede med, at den gav rigtige svar, og han foreslog selv Heisenberg og Schrödinger til Nobelprisen. Han mente bare ikke, at den fortalte det hele."

## 8. Opslag 5: Svarsedlerne (Bells spil)
**Afgjort: Spillet bor i bogen, og 3D-forsøget i Kvantefysik.** Hvorfor:
1. **Spillet er tanken, og 3D er forsøget.** Tanken er ja og nej på papir. Den er lettest i 2D, og den bruger ikke et eneste fagord.
2. **Det er svaret på bogens spørgsmål.** Uden spillet slutter uenigheden med "de blev aldrig enige", og det er kun den halve historie.
3. **Kvantefysiks forløb om sammenfiltring** (jeres ønske 30. november 2026: "noget lækker 3d arbejde") får det, papiret ikke kan: lyskilden, filtrene, man drejer, og afstanden. Det kan så gå lige til forsøget og linke hertil for tanken.
4. **Samme tal begge steder:** tre stillinger med 60° imellem, 1 ud af 3 mod 1 ud af 4. Så kender man måleren igen.

**Forordet:** "**1964.** Einstein og Bohr er døde, og de blev aldrig enige. Så finder John Bell en måde at spørge naturen på. Det kan laves som en leg med to venner og en seddel." og "Prøv legen ›".

**Del 1: Kan I aftale jer til det?** To venner sidder i hver sit rum og kan ikke tale sammen. Hver får ét af tre spørgsmål (cirkel, trekant, firkant) og svarer ja eller nej.
- **Regel 1:** Får de det samme spørgsmål, skal de *altid* svare det samme. Derfor må de have den samme seddel med.
- **Regel 2:** Får de to forskellige spørgsmål, skal de svare det samme så *sjældent* som muligt.
- Man udfylder sedlen med tre tryk (ja eller nej), og måleren viser, hvor tit de svarer det samme: 3 ud af 3 eller 1 ud af 3. Efter tre sedler kommer alle otte frem som små kort. **Ingen er under stregen ved 1 ud af 3.** "Der er tre spørgsmål, men kun to svar. Så to af svarene er altid ens."

**Del 2: Spørg lyspartiklerne (wow 2).** "Nu gør vi det samme med to lyspartikler, der er lavet sammen." 400 par flyver ud til hver sin side. Måleren falder, vakler ved stregen og synker igennem til omkring 1 ud af 4. Stregen knækker, og der står "Ingen seddel kan det her".
- **400 par, ikke færre:** Så ligger 1 ud af 4 næsten fire standardafvigelser fra stregen, og tilfældet snyder ikke (regnet, faktafilen afsnit 8). Måleren viser først tal efter 50 par.
- **ROLIG:** måleren går ned i fire trin.

**Linjen bagefter:** "Svarene kan ikke være aftalt hjemmefra, hvis den ene måling ikke påvirker den anden." Og under: "Forsøgene er lavet mange gange siden 1972, og de gav Nobelprisen i 2022."

**Så linjen til den, man holdt med:**
- *Einstein:* "Den slags forklaring, Einstein håbede på, holder ikke. Men det var hans spørgsmål, der førte til forsøget."
- *Bohr:* "Kvantefysikken fik ret igen. Men forsøget viser ikke, at Bohr havde ret i, at der intet ligger bag."
- *Ved ikke:* "Det gør forskerne heller ikke helt. De er stadig uenige om, hvad det betyder."

**Et `hvorfor`-kort, "Taler partiklerne sammen?":** "Man kan ikke bruge dem til at sende en besked, for hver ven ser kun tilfældige ja og nej. Først når de mødes og sammenligner, kan de se mønsteret."

## 9. Opslag 6: Papirerne (bogen selv uden foto)
Siderne fra 1913 er beskyttet til og med 2032, så vi viser **fire ark i vores egen opsætning** med Old Standard TT. Øverst på hvert ark står "Vores opsætning, ikke et foto". Bygges med klodsen `sider` (faner og glødende steder), hvor "siden" er et ark, vi selv sætter, i stedet for et billede.

| Ark | Fane | Indhold | Status |
|---|---|---|---|
| **1** | 1913: Reglen | Tre korte citater fra *Philosophical Magazine* 26 med vores oversættelse (nedenfor) | Ordlyden er set på siderne som billeder (24. december 2026) og passer |
| **2** | 1913: Ringene | Vores tegning af Bohrs ringe. Vælg et grundstof fra 1 til 11, og se 1913 ved siden af i dag. Neon: (8, 2) mod 2 og 8. "Find fejlen" | Skemaet står på s. 497 (set som billede) |
| **3** | 1920: Brevet | Einstein til Bohr, 2. maj 1920, tysk og dansk | **Mangler original.** Arket vises ikke, før teksten er læst (A9) |
| **4** | 1926: Terningerne | Einstein til Max Born, 4. december 1926: hele stedet, også at teorien giver meget. "Brevet var ikke til Bohr" | **Mangler original.** Kun `einsteinTerninger` i `js/data/citater.js` findes, og den er ikke bekræftet |

**Citaterne på ark 1:**
1. **Faldet** (s. 4): "the electron will approach the nucleus describing orbits of smaller and smaller dimensions" · "elektronen vil nærme sig kernen i mindre og mindre baner"
2. **Modet** (s. 7): "in obvious contrast to the ordinary ideas of electrodynamics, but appears to be necessary in order to account for experimental facts" · "i klar modstrid med de almindelige idéer om elektricitet og lys, men ser ud til at være nødvendig for at forklare forsøgene"
3. **Stjernen** (s. 10): "Every second of the lines in this series is identical with a line in the Balmer series of the hydrogen spectrum" · "Hver anden af linjerne er den samme som en af hydrogens"

Er brevene ikke læst, når B7 bygges, har opslaget to ark og hedder "Artiklen fra 1913". Brevene kommer så i deres egen lille PR.

## 10. Opslag 7: Om Bohr
**Fremme:** "Niels Bohr (1885-1962)". To tal: **27 år** (da reglen kom) og **1922** (Nobelprisen). Tre sætninger: "Bohr sagde, at elektronen kun må være på bestemte trin, og at lyset kommer, når den hopper. Trinene holder stadig. Ringene gør ikke: I dag ved vi, at elektronen ikke løber rundt i en bane." Den vigtige knap: **"Hvorfor er der trin? ›"**.

**Fire spørgsmål:**
1. **Hvem fik så ret, Bohr eller Einstein?** Ingen af dem fik ret i det hele. Forsøgene udelukkede den slags forklaring, Einstein håbede på: svar, der er aftalt på forhånd, uden at noget virker på afstand. Men de viser ikke, at Bohr havde ret i, at der intet ligger bag. Det er forskerne stadig uenige om.
2. **Hvad var forkert i 1913?** Elektronerne løber ikke i ringe, og Bohr satte dem i forkert rækkefølge. Neon fik otte inderst og to yderst. Det er omvendt, og han rettede det selv senere.
3. **Var de uvenner?** Nej. Bohr fortalte, at de engang talte så ivrigt i en sporvogn i København, at de kørte alt for langt. *(Bohrs egen fortælling, kilden er fundet i B8, se faktafilen afsnit 4.)*
4. **Hvad har hafnium med København at gøre?** Bohrs nye ringe sagde, at grundstof 72 måtte ligne zirkonium. Coster og Hevesy fandt det på hans institut i 1922. Byen hed Hafnia på latin.

**For nørder:** energien −13,6 eV/n² og Balmers formel. De 0,3 nm mellem hydrogen og helium. Bells rigtige grænse (to stillinger på hver side: 75 % mod 85,4 %). Pilotbølgen og mange verdener passer også med forsøgene, og superdeterminismen nævnes. Kassen fra 1930 (Howards læsning). "København" var aldrig én fælles mening.

**Ærligt talt:**
- I turen begynder elektronen længere ude end i et almindeligt hydrogenatom, så man kan se farverne. Fra den normale størrelse ville lyset være usynligt hele vejen.
- De tre regler er vores måde at vise det på. Bohr skrev dem ikke op på den måde.
- Stjernens streger er regnet ud og tegnet lige stærke. Hydrogens og heliums ligger en anelse forskudt.
- Lyspartiklerne i spillet er regnet, ikke målt. De rigtige forsøg brugte andre vinkler, og målerne var ikke perfekte.
- Det, vi ved om diskussionerne i 1927 og 1930, kommer mest fra Bohr selv og hans venner.
- Ingen af arkene er fotos af originalerne, og oversættelserne er vores egne.

**Links begge veje**
| Ud af bogen | Ind i bogen (én linje hvert sted, B8) |
|---|---|
| "Hvorfor er der trin? ›" til Atomets toner (Kvantefysik) | Kortet om Bohr og trinene i `js/data/hvorfor.js` |
| "Se hoppet i 3D ›" til Elektronens trin (Lys og farver), fra laboratoriet | Kortet ved Elektronens trin i `js/data/lys.js` |
| "Byg neon, som vi gør i dag ›" til Værkstedet, fra ark 2 | Citatet `bohr` i `js/data/citater.js` og bohrium i `js/data/fakta.js` |
| "Læs Einsteins bog ›", fra opslag 4 | `einsteinTerninger` og Einsteins bog ("Vennen i København ›") |
| "Se forsøget i 3D ›" til Sammenfiltring, **først når det findes** (A9) | Sammenfiltring: "Prøv legen med sedlerne ›" (`opdagelser:bohr:sedlerne`) |

**Valgt fra:** Solvay-fotoet (fotografens dødsår er ikke tjekket), replikken om Gud og terningerne (ingen kilde fra dengang), "den højeste form for musik" (den tyske ordlyd er ikke fundet), tavlen i Bohrs arbejdsværelse (kun set hos Rovelli, "aftenen før" er ikke bekræftet), Rutherfords brev fra 1913 (efter hukommelsen), Heisenberg, atombomben og flugten i 1943, instituttet og Bohrs våbenskjold.

## 11. Billederne
| Billede | Kilde | Licens | Bruges |
|---|---|---|---|
| **Portrættet** | Commons `File:Niels Bohr.jpg`, ca. 1922, AB Lagrelius & Westphal | Public domain på Commons (faktafilen afsnit 6). B1 læser licenslinjen igen | Forsiden og hylden, `lav_portraet.py bohr`, 600 × 750, ca. 180 KB |
| **Bohr og Einstein, Leiden 1925** | Commons `File:Niels Bohr Albert Einstein by Ehrenfest.jpg` | Taget af Paul Ehrenfest (død 1933), frit i Danmark siden 2004 | Opslag 4, ca. 150 KB, hentes først dér |
| Tegningerne og arkene | Vores egne | Vores | `js/bog/bohr*.js` |

I alt ca. 330 KB, langt under Retningens 1 MB.

## 12. Ordene
Ingen nye fagord i turen, gåden og spillet: "ringe", "hop", "streger", "lyspartikler". *Kvantefysik* og *sammenfiltret* forklares første gang i opslag 4 og 5 og slås op i Ordbogen (B6 tjekker, om de findes). "Trin" bruges først i Om Bohr, så det passer med de to andre dele.

## 13. Prøven
1. Hvad var der galt med atomet i 1913? (Elektronen burde falde ind i kernen.)
2. Vidste Bohr, hvorfor hans regel virkede? (Nej, men den passede med lyset.)
3. Hvorfor kan de to venner ikke komme under 1 ud af 3? (Tre spørgsmål og kun to svar, så to er altid ens.)
4. Hvem fik ret, Bohr eller Einstein? (Ingen af dem i det hele.)

**Se efter imens:** Forstår barnet, at faldet *burde* ske, men ikke sker? Bliver sedlerne prøvet eller bare trykket igennem? Er syv sider for mange på én gang?

## 14. Fakta
Alt med kilde og sikkerhed står i faktafilen. **Tjekket til drejebogen (23. december 2026):** Evans' brev i *Nature* 92, s. 5 (1913), Mermins idé (*American Journal of Physics* 49, s. 940, 1981), hafnium (*Nature*, 20. januar 1923) og de tre citater fra 1913. **Tjekkes undervejs:** "to år før" (B1), at stjernen kan ses fra Danmark eller ej, hvis det skrives (B4), Ehrenfests ord (B5), hvor Bell kom fra, hvis det skrives (B6), sidetallene (B7) og sporvognen (B8). **Regnet efter:** spiralens farver, 4,7 mm, heliums fem linjer, de otte sedler og 3,8 standardafvigelser ved 400 par.

## 15. Byggeriet (B1-B8)
*Model: Opus, effort høj (B6 xhigh, fordi den er omstridt og bogens wow). Én PR pr. session. Rækkefølgen er fast, men B7's breve kan komme senere.*

| Trin | Hvad | Filer | Testene ser efter |
|---|---|---|---|
| [x] **B1 Forsiden** (lavet 24. december 2026, [koden](kode/opdagelser-bohr.md)) | Omslaget, portrættet, vignetten, hylden med otte bøger | `js/data/opdagelser.js` (`bohr`, og et `spørgsmål` til Lehmann), ny `js/data/opdagelser/bohr.js`, `js/bog.js` (vignetten), Opdagelsernes blok i `style.css`, `lav_portraet.py`, `bohr.webp`, `KILDER.md`, `tests/opdagelser.mjs` | Hylden med otte bøger, ryggens farve, teksten røber ikke reglen |
| [x] **B2 Turen, trin 1-2** (lavet 24. december 2026, [koden](kode/opdagelser-bohr.md)) | Spiralen, lysets bånd og røret (wow 1) | Ny `js/bog/bohr.js`, ny `js/data/forloeb/bohr.js`, `liste.js`, `js/data/opdagelser/bohr.js` | Node: farven ved hver afstand. Browser: tryk, `ROLIG` |
| [x] **B3 Reglen** (lavet 24. december 2026, [koden](kode/opdagelser-bohr.md)) | Trin 3, "Det så du" og laboratoriet | De samme | Node: kun én regel giver fire streger. Browser: kortene, telefon på langs |
| [x] **B4 Stjernens streger** (lavet 24. december 2026, [koden](kode/opdagelser-bohr.md)) | Gåden | Ny `js/bog/bohr-gaade.js` | Node: hver anden streg passer, og kun ét atom giver alle fem. Browser: træk og tastatur |
| [x] **B5 Vennen, der sagde nej** (lavet 24. december 2026, [koden](kode/opdagelser-bohr.md)) | Fotoet, de fire årstal og valget | Ny `js/bog/bohr-ven.js`, `bohr-einstein.webp`, `KILDER.md` | Fotoet hentes først her, valget gemmes ikke, videre uden valg |
| [x] **B6 Svarsedlerne** (lavet 24. december 2026, [koden](kode/opdagelser-bohr.md)) | Bells spil og wow 2 | Ny `js/bog/bohr-sedler.js`, ny `js/data/bell.js` (uden DOM, så Kvantefysik kan bruge den) | Node: alle otte sedler, 1/4 ved 60°, de samme spørgsmål giver altid samme svar. Browser: mus, tryk, `ROLIG` |
| [x] **B7 Papirerne** (lavet 24. december 2026, [koden](kode/opdagelser-bohr.md)) | Ark 1 og 2. Ark 3 og 4 (brevene) venter på originalerne | Ny `js/bog/bohr-papirer.js`, `js/bog.js` (et ark i stedet for et billede), `BOGEN` og `RINGE_1913` | Skemaet passer med s. 497, og hvert ark siger "Vores opsætning" |
| [x] **B8 Om Bohr** (lavet 24. december 2026, [koden](kode/opdagelser-bohr-2.md)) | "Om Bohr", links begge veje, `/faktatjek` | `OM` og én linje i hver af de andre dele | Linkene begge veje. Så har bogen status "prøve" |

**Afvigelser i B2 (24. december 2026):** 1) Skiltet "Sådan burde det være" kommer allerede, når elektronen er faldet i trin 1, så det er på plads før røret. 2) Spiralens spor har lysets farve, så man kan se, hvor på vejen hver farve kom fra. 3) Trin 2's Spørg siger "hydrogen (brint)" og peger på regnbuen. 4) Svaret på gættet "Den bliver ved med at løbe rundt" siger "efter de regler koster det energi at dreje", for i et rigtigt atom gør det ikke. 5) "Det så du" er en foreløbig udgave uden reglen, og resten siges at være på vej. 6) I laboratoriet står de to forrige fald under det nye, så man kan sammenligne.

**Afvigelser i B3 (24. december 2026, valgt af sessionen, kan ændres af jer):** 1) Der er to bånd i trin 3 og ikke tre: Regnbuen fra trin 1 går ud, for reglen "alle steder" giver den igen, og så står reglens lys lige under de rigtige streger. 2) Det tredje gæt er kortere ("Den skal hoppe mellem bestemte ringe"), så linjen ikke ruller på telefonen. 3) Så siger "Kun bestemte ringe passer" i stedet for "Den tredje passer", for man kan lægge kortene i sin egen rækkefølge. 4) "Var det bare et heldigt gæt?" svares med "Han kunne regne efter" i stedet for et nøgent "Nej" (stilguiden B20). 5) I laboratoriet siger linjen, at hop til ring 1 giver lys, man ikke kan se (ultraviolet). 6) "Det så du" slutter med det åbne spørgsmål: Hvorfor er der kun bestemte ringe?

**Afvigelser i B4 (24. december 2026, valgt af sessionen, kan ændres af jer):** 1) Forordet handler om Williamina Fleming, for det var hende, der fandt stregerne på fotografiet (hendes logbog 29. oktober 1896). Pickering, hendes chef, udgav dem og mente året efter, at de var hydrogens. 2) Evans fandt i 1913 heliums streg ved 468,6 nm i rent helium. Den kommer fra det samme atom, men er ikke en af stjernens fem, så teksten siger "en streg" og ikke "stregerne". 3) Vi viser kun stykket fra rød til blå. Ellers ville man savne hydrogens fjerde streg fra turen. 4) En linje siger, at de fleste af stjernens streger i virkeligheden er mørke. 5) Knappen fra "Det så du" hedder "Bladr videre: Side 3, Stjernens streger ›" som i de andre bøger (stilguiden B21) og ikke "Løs stjernens gåde ›". 6) "Men én var ikke tilfreds ›" kommer med B5 (stilguiden A9).

**Afvigelser i B5 (24. december 2026, valgt af sessionen, kan ændres af jer):** 1) Valget er et femte felt ved siden af årstallene, "Og du?", så der kun er én ting fremme ad gangen. Man kan vælge uden at have set årstallene. 2) 1927 har to tanker (ét hul og to huller), for det er de eksempler, Bohr fortalte om i 1949, og kilderne siger ikke, hvilken morgen de hører til. 3) Einsteins og Bohrs svar står som "Einsteins tanke" og "Bohrs svar" med vores ord, og de to ark fra 1935 siger det også. 4) Kvantefysik forklares i introduktionen ved fotoet. 5) Teksten ved 1930 siger, at hoppet i virkeligheden ville være alt for lille til at se. 6) "Læs brevet ›" og "Kan man afgøre det? ›" er ikke lavet (A9). De kommer med B7 og B6.

**Afvigelser i B6 (24. december 2026, valgt af sessionen, kan ændres af jer):** 1) De to spørgsmål til et par er tilfældige, så ca. 600 par flyver: 400 med forskellige spørgsmål og 200 med det samme. Så kan man se, at lyspartiklerne også holder regel 1. 2) Måleren har en gul tåge, der viser usikkerheden, og stregen knækker først, når hele tågen er under den. 3) Alle otte sedler kommer med en knap og ikke af sig selv, så man kan prøve videre. 4) Et ekstra `hvorfor`-kort: "Hvad hvis I skifter seddel hver gang?" 5) Slutningen er delt i to sider (det, der skete, og "Hvad betyder det?"). 6) Teksten siger, at computeren trækker svarene, og at de rigtige forsøg stiller filtrene anderledes. 7) Ordet *sammenfiltret* er nyt i Ordbogen.

**Afvigelser i B7 (24. december 2026, valgt af sessionen, kan ændres af jer):** 1) Fanerne hedder "Ordene" og "Ringene", for opslaget hedder allerede "Artiklen fra 1913". 2) Citaterne er selv knapper på arket, og panelet viser kun oversættelsen og hvad det betyder. 3) Det andet citat begynder ved "The second assumption is …", så det er tydeligt, hvad der er i modstrid. Ordet antagelse forklares. 4) Ark 2 begynder med neon og "Find fejlen", mens tegningen fra i dag er skjult. Bagefter glider elektronerne fra Bohrs pladser til de rigtige: Bevægelsen er fejlen. 5) "Hvor mange af de 11 ramte han rigtigt?" (seks) finder man selv. 6) "Hvem fik så ret? ›" og "Byg neon, som vi gør i dag ›" kommer med B8.

**Afvigelser i B8 (24. december 2026, valgt af sessionen, kan ændres af jer):** 1) "Hvad var forkert i 1913?" er udgået, for det har man lige set på siden før. I stedet får bogens eget spørgsmål sit svar: "Hvorfor falder elektronen så ikke ind i kernen?" 2) Turen fortæller allerede, hvor navnet hafnium kommer fra. Derfor hedder det fjerde spørgsmål "Hvordan fandt de hafnium?" (kilden er Bohrs Nobelforedrag). 3) Sporvognen er med: Bohr fortalte det på bånd 12. juli 1961 (Pais 1991, s. 229). Året for turen står ikke, for kilderne er uenige. 4) "Se hoppet i 3D ›" står i "Om Bohr" og ikke i laboratoriet, hvor der ikke er plads på telefonen. 5) "Læs Einsteins bog ›" står i kortet "Troede Einstein ikke på kvantefysikken?". 6) De 0,3 nm mellem hydrogen og helium er ikke gentaget, for luppen i gåden viser dem.

**Det mest usikre:** 1) Om et barn forstår, at faldet er det, der *burde* ske. Skiltene "Sådan burde det være" og "Sådan er det" bærer det. 2) Spillets regel 1 skal føles som en regel i en leg, ikke som et regnestykke. 3) Syv opslag er flere end de andre bøger.

## 16. Valgene (besvaret)
*Jeres svar 23. december 2026: "Bare gå med dine anbefalinger". Anbefalingen gælder i alle fire.*

1. **Hvad skal bogen hedde?** Anbefaling: **"Det umulige atom"**, fordi atomet efter datidens regler burde falde sammen. Eller: "Reglen uden forklaring". **Valgt: anbefalingen.**
2. **Hvor meget skal uenigheden med Einstein fylde?** Anbefaling: **halvdelen af bogen**, så den får syv sider (Einsteins har seks). Eller: én side om uenigheden og fem i alt. **Valgt: anbefalingen.**
3. **Må man selv vælge side?** Bogen spørger "Hvem holder du med, Einstein eller Bohr?", og bagefter ser man, hvordan det gik. Der er intet rigtigt svar. Anbefaling: **ja**, det gør uenigheden til ens egen. Eller: bogen fortæller bare om den. **Valgt: anbefalingen.**
4. **Hvor skal forsøget, der prøvede Einsteins idé, være?** Anbefaling: **begge steder:** en leg med ja/nej-sedler i bogen nu, og det store forsøg i 3D i Kvantefysik senere (jeres ønske fra november). Eller: kun i Kvantefysik. **Valgt: anbefalingen.**
