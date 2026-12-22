# Plan: Batteriet som tur, køen vist i 3D og mindre på skærmen

*Spor Batteriet. Skrevet 3. december 2026 af Opus (effort xhigh) efter jeres fund på pc samme dag. Kun en plan: **Intet er bygget, og der bygges ikke før jeres go.** Prompten var [prompt-batteri-tur.md](prompt-batteri-tur.md). Bygger på [retning.md](retning.md), [stilguide.md](stilguide.md) (A1-A10, B1-B20), [plan-mindre-paa-skaermen.md](plan-mindre-paa-skaermen.md), [plan-batteri-spaendingsfald.md](plan-batteri-spaendingsfald.md) og [fakta-batteri-spaendingsfald.md](fakta-batteri-spaendingsfald.md). Spørgsmålene står i afsnit 9.*

**Jeres ord (pc, 3. december 2026, ordret):** "Der er gang i lidt for meget her. Har batteriet ikke fået en overhaul som de andre forløb?" og "Det, der sker, når spændingen falder og stiger igen, skal også kunne ses i animationen af batteriet."

**Svaret er nej:** Batteriet har stadig den gamle guide (fire bobler) og ingen tur, det har ikke fået "Mindre på skærmen", og stilguiden lister det under brud på A1, A4 og A5. SF1 og SF2 (28. november) lagde grafen, den lilla tone og kortet til uden at trække noget fra. Batteriet er det første af de tre gamle laboratorier med guide (Batteriet, Reaktoren og Stjerneovnen), der får en tur. Det, der virker her, kan Reaktoren og Stjerneovnen bruge bagefter.

## 1. Sådan ser Batteriet ud i dag (skærmbilleder 3. december 2026)
Taget med et script (Playwright, fuld grafik, `?test#batteri`) på pc 1920×940, tablet 1024×768 og 768×1024 og telefon på langs 892×412, i fire tilstande: første gang (guiden), oplad på Normal, aflad på Hurtig i 6 s og 1,5 s efter "Pause". Billederne ligger ikke i repoet. Scriptet tæller det, der kan ses inden for skærmen (knapper og ord), så det kan måles igen efter PR 3.

| Størrelse | Scenen (3D) | Ting at trykke på | Ord at læse |
|---|---|---|---|
| Pc 1920×940 | 1252×870 px | 26-30 | 423-470 |
| Tablet på langs 1024×768 | 436×698 px (batteriet er ca. 400×220 px) | 26-30 | 313-429 |
| Tablet på højkant 768×1024 | 752×471 px | 21-26 | 199-373 |
| Telefon på langs 892×412 | 349×364 px | 21-25 | 149-211 (panelerne ruller) |

### 1a. Alt, der står fremme, og hvad det siger
**Toplinjen:** "‹ Menu", "Batteriet", "Et lithium-ion-batteri skåret igennem", lyd, "?", paneler og fuld skærm.

**Venstre panel (9 ting at trykke på):** "Hvad skal batteriet?" med "⚡ Oplad", "💡 Aflad (lampe)" og "⏸ Pause" (emoji, piller på 24-33 px), "Hastighed" med "Langsom", "Normal" og "Hurtig", kontakten "Snyd laderen (farligt!)", "Nyt batteri" og "Opgaver ▸ 0 af 6 ★" (foldet).

**Scenen:**
- Batteriet skåret igennem: kobber og grafit til venstre, skillevæggen, metaloxid og aluminium til højre, 24 lilla lithium-ioner, ledningen fuld af elektroner og midt på ledningen laderen, lampen eller afbryderen.
- Skilte: "− Grafit", "Elektrolyt", "Metaloxid +", "Skillevæg", "Lader", "Lampe" eller "Afbryder: slukket" og under strøm også "Mange Li⁺" og "Få Li⁺" (SF2).
- Farvefeltet nederst til venstre: Li⁺, e⁻, carbon, kobolt og oxygen.
- "Næste skridt" øverst til venstre: teksten (fx "Tryk 'Oplad', og lad batteriet helt op"), "▶ Vis mig" og under afladning grafen med "Spænding nu", "Uden strøm", "Faldet: 0,34 V" og pillen "Hvorfor falder spændingen?".
- Belønningen "★ Få lampen til at lyse med batteriet ›" og klokken med loggen.
- Første gang: guidens fire bobler ("Et batteri skåret igennem", "Lad det op", "Se dem flytte sig", "Dit næste skridt").

**Højre panel:** "Spænding 3,26 V" og "Strøm 2,0 A", ladebjælken "21 % opladet", fasen ("Aflader gennem lampen", "Konstant strøm (1,0 A)", "Konstant spænding (4,20 V): strømmen falder", "Hviler: afbryderen er slukket" …), "Varme Meget varm!" med en pille, der hedder "Hvorfor?", og varmebjælken, forklaringsboksen ("Afladning": ca. 80 ord, der **folder sig selv ud, hver gang man trykker** på Oplad, Aflad eller Pause), to blågrønne bokse ("Hvorfor flytter både ioner og elektroner?" og "Hvor meget energi?") og citatet af Faraday med en kommentar på ca. 30 ord.

**Hjælpen (?):** 13 afsnit på ca. 800 ord (LiPo, de to "parkeringspladser", ioner og elektroner, opladning, afladning, ledningen, strøm og effekt, spændingen, "Pas på", strømmens retning, grafit og metaloxid, "Ærligt talt") og "Vis guiden igen".

### 1b. Det, skærmbillederne viser
1. **For mange steder taler på én gang** (A1): "Næste skridt", grafen, belønningen, fasen, forklaringsboksen, de blågrønne bokse og citatet. På pc står der 423-470 ord fremme under en afladning.
2. **"Næste skridt" siger noget andet end det, man gør:** Under afladningen stod der "Tryk 'Oplad', og lad batteriet helt op", og grafen over spændingsfaldet stod lige under den sætning.
3. **Forklaringsboksen folder sig ud ved hvert tryk** og fylder halvdelen af højre panel (80 ord).
4. **På telefonen dækker "Næste skridt" med grafen det meste af batteriet**, og begge paneler står fremme (Batteriet er ikke i `FOLD_LAVT` i `js/paneler.js`), så scenen er 349 px bred.
5. **På tablet på langs er batteriet ca. 400×220 px**, og skiltene i scenen er for små til at læse. **Lavet 6. december 2026** (`pasBatteri`, skiltene vokser, bjælken på tablet på langs, se [lige-nu/batteriet.md](lige-nu/batteriet.md)). Det samme gælder "Næste skridt" med grafen på telefonen (fund 4).
6. **Køen kan ikke ses i 3D:** En ion lander på en tilfældig ledig plads, så det eneste, der viser køen, er den lilla tone i elektrolytten og grafen. Og tonen siger "Få Li⁺" ved metaloxidet, lige der hvor køen står (se afsnit 4).
7. **Ved 0 % står "Faldet: 0,00 V"**, mens tonen stadig viser køen: Klemspændingen holdes på 3,0 V, når batteriet er tomt. SF3 retter det (afsnit 6).
8. "Mange Li⁺" står lige ved "Skillevæg", lampens skær dækker skiltet "Lampe", og belønningen står oven i scenen under afladningen.
9. Emoji i knapperne (A7), piller under 44 px (A4), og "Hvorfor?" ved Varme og de blågrønne bokse er de gamle slags spørgsmål (A5).

## 2. Kernesætning og wow
**Efter fem minutter kan brugeren sige:** "Et batteri giver strøm ved at flytte lithium fra den ene side til den anden. Ionerne svømmer gennem midten, og elektronerne må tage omvejen gennem lampen. Arbejder batteriet hårdt, står ionerne i kø ved forsiden, og spændingen falder, til de har bredt sig ind igen."

**Det første wow er:** Man tænder lampen, og i samme øjeblik sætter hele rækken af elektroner i ledningen sig i gang, lampen lyser op, og de lilla ioner begynder at svømme gennem midten.

**Det andet "aha" (turens slutning):** Man slukker lampen efter hårdt arbejde. Tallet springer op med det samme og kryber så videre op af sig selv, mens køen af lilla kugler ved metaloxidets forside glider ind mellem lagene.

**Noget, man selv finder (C3):** Slår beskyttelsen fra ved "Hurtig", er batteriet ikke helt tomt: Efter en hvil kan det give lidt mere på "Langsom" (SF3, afsnit 6). Ingen tekst fortæller om det.

**Pladsen:** Batteriet i verdenen Elektricitet ([plan-verdener.md](plan-verdener.md)). Ingen ny del, et nyt forløb i en del, der findes.

## 3. Turen "Hvor kommer strømmen fra?" (4 trin og "Det så du")
**Introduktionen** (`om`): "En tur i 4 trin om, hvad der sker inde i et batteri, når lampen lyser. Bagefter leger du frit." Turen starter af sig selv første gang (`starterSelv`), og guiden går ud. "↻ Tur" i toplinjen (`lavTurKnap`) og "Tag turen igen" i hjælpen tager den igen.

**Scenen afslører ikke svaret** (tjekliste D): Mens man gætter, står scenen stille (B13): afbryderen er slukket i trin 1-3, og i trin 4 står tiden stille med køen fremme, til man gætter eller trykker. **Hvert trins `start` stiller batteriet** (som bordet i Ild), fordi lampen tømmer det: Ionerne glider på plads på ca. 0,5 s (ikke et hop). Batteriet starter fuldt (ca. 90 %).

| Trin | Spørg (først hvad der sker) | Gæt (gule) og svar | Gør | Så (resultat, hvorfor, navn) |
|---|---|---|---|---|
| 1 `lampe` | "Batteriet er fuldt: Lithium-ionerne (de lilla kugler) sidder i grafitten til venstre. Hvad sker der, når lampen tændes?" | *Ionerne flytter sig* ("Ja, over til metaloxidet.") / *Strømmen kommer fra ledningen* ("Delvist: Ledningen er fuld af elektroner, men det er batteriet, der skubber dem.") / *Intet inde i batteriet* ("Jo, der sker en hel masse indeni.") | "Tryk 'Tænd lampen'." En ring om afbryderen øverst (skiltet "Afbryder: slukket" findes) | "Lampen lyser. Ionerne svømmer fra grafitten over til metaloxidet, og elektronerne løber rundt i ledningen." `mereSpørg` "Hvorfor vil lithium over til metaloxidet?": "Lithium sidder bedre i metaloxidet end i grafitten. Det er som vand i et højt bassin: Får det lov, løber det ned, og på vejen kan det lave arbejde. Laderen pumper det op igen." Ord: **ion** |
| 2 `omvej` | "En lithium-ion er et lithiumatom uden sin ene elektron. Hvor bliver elektronen af, når ionen svømmer over?" | *Den svømmer med* ("Nej, elektrolytten lukker ikke elektroner igennem.") / *Den tager ledningen* ("Ja, den lange vej udenom.") / *Den bliver tilbage* ("Kun et øjeblik: Den hopper ud i metalfolien og videre ind i ledningen.") | "Tryk 'Følg én ion', og se godt efter." Lampen tænder i slowmotion (som "Vis mig" i dag), og én ion har en ring | "Ionen tog den korte vej gennem elektrolytten. Elektronerne må tage omvejen gennem ledningen og lampen, og i metaloxidet mødes de igen." `mereSpørg` "Er det den samme elektron, der kommer frem?": "Nej. Ledningen er fuld af elektroner. Når én hopper ind i den ene ende, flytter hele rækken sig et hak, og én hopper ud i den anden, ligesom vand i en haveslange, der allerede er fuld." Ord: **elektrolyt** |
| 3 `hårdt` | "Lampen er slukket. Tallet ved grafen er spændingen: så hårdt skubber batteriet på elektronerne. Hvad sker der med den, når lampen skal lyse kraftigt?" | *Den stiger* ("Nej, den falder, når batteriet skal give meget strøm.") / *Den falder* ("Ja. Se, hvor ionerne står.") / *Den er den samme* ("Ikke helt: Den falder lidt.") | "Tryk 'Tænd på Hurtig'." (dobbelt så meget strøm). Grafen står som trinets `vis` | "Spændingen faldt: lidt med det samme og mere langsomt bagefter. Ionerne står i kø ved metaloxidets forside." `mereSpørg` "Hvorfor står de i kø?": "Ionerne kommer hurtigere, end de kan kravle ind mellem lagene, så forsiden bliver fyldt først, og det er forsiden, spændingen mærker. Det første lille fald kom, fordi det koster lidt at skubbe ionerne gennem elektrolytten (batteriets indre modstand). Ved grafitten er det omvendt: Forsiden bliver tømt først." Ord: **spænding** (nyt i Ordbogen) |
| 4 `hvil` | "Køen står ved forsiden, og spændingen er nede. Hvad sker der med den, når du slukker lampen?" | *Den bliver nede* ("Nej, den kommer igen af sig selv.") / *Den kryber op igen* ("Ja, og lidt kom med det samme.") / *Den springer helt op* ("Kun det første stykke. Resten tager tid.") | "Tryk 'Sluk'." | "Lidt kom med det samme. Resten krøb op, mens ionerne bredte sig ind mellem lagene. Det hedder diffusion." `mereSpørg` "Hvor lang tid tager det i et rigtigt batteri?": "I spillet tager det nogle sekunder, så du kan nå at se det. I et rigtigt batteri tager det minutter, og helt i ro er det først efter flere timer." Ord: **diffusion** |
| Det så du | Kernesætningen, opsamlingen (nedenfor) og vejene: "Leg frit" (fyldt), "Hvorfor falder spændingen?" (kortet `batterisag`) og "Byg lithium i Værkstedet ›" (som linket "Byg natrium i værkstedet" i `js/data/kategorier.js`) | | | |

**Handlingen, færdig og "Vis mig"** (B2: "Næste ›" før handlingen gør den for én):
- Trin 1: færdig, når to ioner er landet i metaloxidet. Trin 2: når ionen med ringen er landet. Trin 3: efter ca. 4 s på Hurtig (køen er over ca. 60 % af den fulde). Trin 4: når køen er under ca. 30 % af det, den var (ca. 5 s).
- Under Så i trin 1 og 3 lyser lampen videre (B1, scenen virker). Trin 3 starter ved ca. 75 % (der falder hvilespændingen mindst). Læser man længe i Så, kan beskyttelsen nå at slukke lampen. Derfor stiller trin 4's `start` altid det samme frem: ca. 40 %, lampen tændt på Hurtig og køen fuld, og tiden står stille, til man gætter eller trykker "Sluk". Så er trin 4 ens for alle, og testen kan regne med det.

**Skilte i scenen** (B9, B14, B18, højst to ad gangen): trin 1 (Så) "Li⁺: lithium-ion" på en ion på vej og "e⁻: elektroner" på ledningen. Trin 2 (gør og Så) "Li⁺: den korte vej" på ionen med ringen og "e⁻: den lange vej" fast på ledningen med retningen (det er ikke den samme elektron hele vejen, så skiltet følger ikke én prik). Trin 3 og 4 "Kø ved forsiden" over metaloxidets forreste række og i trin 4's Så "Ionerne breder sig ind" midt i metaloxidet.

**Fokus** (B15): trin 1 og 2 hele batteriet med lampen (som i dag). Trin 3 og 4 `kø`: metaloxidet og stykket af elektrolytten foran det, kun så tæt, at en ion er mindst ca. 20 px på telefon på langs (et loft som `ORD_PX`, så tablet og pc ikke zoomer unødigt). "Det så du" viser hele batteriet.

**Grafen i turen** (trin 3 og 4): den samme graf som i "Næste skridt" (`#batteriGraf`), vist som trinets `vis`. På telefon på langs står den i kolonnen over linjen. På tablet og pc i scenen øverst over metaloxidet (ikke midt over lampen), som knaldgassens måler i Ild (B12). Byggesessionen ser det på skærmbillederne.

**Opsamlingen** (B17, udkast, skal faktatjekkes og siger noget nyt):
- *Hvorfor er det spændende?* "Lithium er det letteste metal, og det vil meget gerne af med sin elektron. Derfor kan et lithium-ion-batteri gemme mere energi pr. kilo end de fleste andre batterier, der kan lades op."
- *Hvad betød det?* "Lithium-ion-batteriet var med til at gøre mobiltelefoner, bærbare computere og elbiler mulige, og de tre, der udviklede det, fik Nobelprisen i kemi i 2019. Fordi det kan lades op igen og igen, kan det også gemme strøm fra sol og vind til senere."

**Prøven** (de tre spørgsmål bagefter): Hvad flytter sig inde i batteriet, når lampen lyser? Hvorfor går elektronerne gennem ledningen og ikke med ionerne? Hvorfor faldt tallet, da lampen lyste kraftigt, og hvorfor kom det igen?

**Valgt fra og hvor det bor:** opladning og konstant spænding (laboratoriet: "Næste skridt" foreslår først "Lad batteriet helt op"), varmen og "Snyd laderen" (laboratoriet og opgaverne), LiPo, energien i Wh, strømmens retning og grafit på kobberfolie ("Vil du vide mere?" i højre panel), tom under belastning (noget, man selv finder, SF3). **Ord i turen:** ion, elektrolyt, spænding og diffusion (fire, højst ét pr. trin). Kun "spænding" er nyt i Ordbogen: "Hvor hårdt batteriet skubber på elektronerne. Den måles i volt (V)."

## 4. Spændingsfaldet vist i selve animationen (køen i 3D)
**Hvad der skal ses:** Under strøm hober lithium-ionerne sig op ved forsiden af den elektrode, de skal ind i (metaloxidet ved afladning, grafitten ved opladning), og forsiden af den anden elektrode bliver tømt først. Når strømmen stopper, glider ionerne ind mellem lagene (eller frem fra bagsiden), til de er jævnt fordelt igen, og spændingen kryber op samtidig. Det ses med ionerne selv, ikke kun med en farve og en graf.

**Fysikken** ([fakta-batteri-spaendingsfald.md](fakta-batteri-spaendingsfald.md)): Spændingen bestemmes af, hvor meget lithium der er i kornenes **overflade**, ikke af gennemsnittet (afsnit 2, Sikker). Under afladning er overfladen fuld ved metaloxidet og tom ved grafitten, og ved opladning omvendt (afsnit 5b punkt 3, Ret sikker). Når strømmen stopper, udjævnes forskellene (Kirk m.fl. 2021, Sikker). Begge sider trækker spændingen ned: En fuld overflade på metaloxidet og en tom overflade på grafitten giver begge en lavere spænding. Tegningen passer godt til lagene: I både grafit og lithium-kobolt-oxid sidder lithium mellem lagene, går ind fra lagenes kant og bevæger sig langs lagene, ikke tværs igennem dem (**Ret sikker, Opus' viden, skal slås op i PR 1**: fx Persson m.fl. 2010 om grafit og Van der Ven og Ceder 2000 om LiCoO₂).

**I koden (PR 1), med `kø` som det eneste mål:**
- Pladserne findes: 6 rækker (mellem lagene) og 4 søjler i hver elektrode. Søjlen nærmest elektrolytten er **forsiden** (metaloxid x = 5,6, grafit x = −5,25), den bageste ligger ved folien.
- `s` = |`kø`| / 0,2 V (0-1, 1 ved Hurtig). I ro (s under 0,05) fordeler ionerne sig jævnt på søjlerne. Under strøm er målet for forsiden: ved den elektrode, ionerne skal ind i, n/4 + s · (fuld søjle − n/4), og ved den anden n/4 · (1 − s), hvor n er antallet af ioner i elektroden.
- En ion, der kommer frem under en kø, lander på den forreste ledige plads. En ion, der forlader en elektrode under en kø, tages fra forsiden.
- **Diffusionen:** Er forsiden fyldt mere end målet, glider én ion langs sin række ind til den bageste ledige plads (ca. 0,8 s, med en lille bue og et svagt glimt), og omvendt frem fra bagsiden, når forsiden er tømt mere end målet. Én ad gangen pr. elektrode, så man kan følge dem (B10). Følger `dt` og `tidsFaktor`, så de står stille under pause, og glider uden bue med "reducer bevægelse".
- Ionerne i køen ryster lidt mere (amplitude fra 0,05 til ca. 0,12): trængsel. Billigt: de samme 24 kugler i den samme `InstancedMesh`.
- **Skiltet "Kø ved forsiden"** står over metaloxidets forreste række (grafittens ved opladning), mens s er over ca. 0,4, og toner væk bagefter. Det afløser "Mange Li⁺" og "Få Li⁺".
- **Tonen i elektrolytten (SF2) går ud** sammen med sine to skilte (spørgsmål 3): Den siger "Få Li⁺" ved metaloxidet, lige hvor forsiden er fuld. Begge dele er rigtige (der er få ioner i væsken, fordi de er gået ind i krystallen), men to billeder, der ser ud til at sige det modsatte, er for meget for en 13-årig, og kernesætningen kan siges uden tonen. Elektrolytten nævnes i "Ærligt talt".
- **Kortet `batterisag`:** Afsnittet om den lilla farve bliver til et om køen: "De lilla kugler ved forsiden af metaloxidet er køen. Når lampen slukkes, glider de ind mellem lagene." "Ærligt talt" i nørd-teksten: "Elektroderne er i virkeligheden tusindvis af små korn med elektrolyt imellem. Her er hver elektrode tegnet som ét korn, og pladserne nærmest elektrolytten er kornets overflade. Ionerne i elektrolytten fordeler sig også skævt, men det tegnes ikke." Gennem `/faktatjek`.
- **Tempoet:** I dag tømmer Hurtig batteriet på 10 s, og køen bygges op med tidskonstanten 4 s, så den stiplede linje (hvilespændingen) falder næsten lige så meget, som køen trækker spændingen ned i trin 3. Regnet med tabellen `SPÆNDING`: Fra 75 % på Hurtig i 4 s falder den stiplede linje 0,24 V, og faldet (afstanden mellem linjerne) er 0,33 V. Med `IONER_PR_AMPERE` sat ned fra 1,2 til 0,8 falder den stiplede linje kun 0,17 V, så faldet er næsten dobbelt så stort. **Anbefalingen (valg 4):** 0,8 i PR 1. Batteriet tømmes og lades en tredjedel langsommere (helt op på Normal tager ca. 30 s i stedet for 20 s), og testenes tider rettes med. Byggesessionen ser på grafen, at faldet er det, øjet fanger.

**Ydelse:** Intet nyt i grafikkortet. Ingen nye `Vector3` i løkken. Tonens flade og to skilte forsvinder, ét skilt kommer til.

## 5. Mindre på skærmen: hvert panel og hver knap
*Træk fra, når I lægger til (DESIGN.md). Budgettet (Retningen): altid fremme scenen, én linje og én ting at gøre. Venstre panel højst fem valg. Højre panel titel, højst to tal, højst tre sætninger og højst fire spørgsmål, så "Vil du vide mere?" og "Ærligt talt", lukkede. Under turen er panelerne væk (`i-forløb`), så tabellen gælder laboratoriet bagefter.*

| I dag | Lag 1 (fremme) | Ned i et lag | Ud |
|---|---|---|---|
| **Toplinjen:** Menu, navn, undertitel, lyd, ?, paneler, fuld skærm | Bliver, og "↻ Tur" kommer til | | |
| "⚡ Oplad", "💡 Aflad (lampe)", "⏸ Pause" | Ét valg med tre stillinger, 44 px og tegnede ikoner: **"Oplad", "Tænd lampen", "Sluk"** (valg 1, samme ord som turen og skiltene i scenen) | | Emoji |
| "Langsom", "Normal", "Hurtig" | Ét valg med tre stillinger, 44 px | | |
| "Snyd laderen (farligt!)" | Bliver (kontakt, rød, når den er tændt) | | |
| "Nyt batteri" | Bliver (stille knap) | | |
| "Opgaver ▸ 0 af 6 ★" | | Foldet som i dag (lag 2) | |
| **Scenen:** batteriet og skiltene | Bliver, og køen i 3D kommer til (afsnit 4) | | |
| Tonen og "Mange Li⁺"/"Få Li⁺" | | | Ud (afsnit 4, spørgsmål 3) |
| Farvefeltet (5 farver) | Kun "Li⁺ lithium-ion" og "e⁻ elektron" | Carbon, kobolt og oxygen i "Ærligt talt" (grafitten og metaloxidet har skilte) | |
| "Næste skridt" med "▶ Vis mig" | Bliver: den ene stemme, der siger, hvad man kan gøre (A1) | | |
| Grafen, nøglen, "Faldet" og pillen "Hvorfor falder spændingen?" | Bliver i "Næste skridt", kun mens der aflades og spændingen kryber op bagefter (som i dag, jeres valg i SF1) | | |
| Belønningen og klokken | | Venter, mens ionerne flytter sig (`øvelse` og `holdPiller`, B19) | |
| Guidens fire bobler | | | Ud: turen afløser den |
| **Højre panel:** fasen (lille tekst) | Bliver panelets **titel** ("Aflader gennem lampen") | | |
| "Spænding" og "Strøm" | Bliver (de to tal) | | |
| Ladebjælken med "21 % opladet" | Bliver | | |
| Varme med "Hvorfor?" og bjælken | Bjælken bliver. Pillen bliver et gult spørgsmål "Hvorfor bliver batteriet varmt?" (A5) | | |
| Forklaringsboksen (80 ord, folder sig selv ud) | Kun dens korte sætning ("Lithium løber tilbage, og lampen lyser.") under titlen | De tre lange tekster (opladning, afladning og hvile), forkortet, i "Vil du vide mere?" | At den folder sig ud af sig selv |
| "Hvorfor flytter både ioner og elektroner?" (blågrøn boks) | Et gult spørgsmål, der åbner et kort (`batteriomvej`, teksten fra boksen og hjælpens billede med floden og broen) | | Den blågrønne boks |
| "Hvor meget energi?" (blågrøn boks) | | "Vil du vide mere?" | Den blågrønne boks |
| Citatet af Faraday med kommentar | | Nederst i "Vil du vide mere?" | |
| (ingen) | | "Ærligt talt" (lukket): hjælpens "Ærligt talt", farverne og køens snyd (afsnit 4) | |
| **Hjælpen:** 13 afsnit, ca. 800 ord | Kun hvordan man styrer, og "Tag turen igen" (Retningen, indhold 8) | Forklaringerne flyttes til "Vil du vide mere?", "Ærligt talt" og kortene | Gentagelser af det, turen og kortene siger |
| Højre panel på telefon på langs | Foldet første gang (`FOLD_LAVT`), fanen "‹" henter det (B19) | | |

**Efter PR 3** står der i laboratoriet til venstre fem ting, i scenen én stemme ("Næste skridt") og kun grafen, når den betyder noget, og til højre en titel, to tal, to bjælker, én sætning og to spørgsmål, med resten lukket. **Mål** (målt med samme script som afsnit 1): højst ca. 150 ord (i dag 423-470) og højst ca. 24 ting at trykke på (i dag 26-30, og ingen under 44 px) på pc under en afladning, og scenen mindst 560 px bred på telefon på langs.

**De fire, prompten nævner, og deres plads:** opgavelisten (venstre, foldet), "Næste skridt" med grafen (scenen, grafen kun under afladning og bagefter, og i turen som `vis`), citatet ("Vil du vide mere?") og de tre bokse (forklaringen: én sætning i lag 1 og resten i "Vil du vide mere?", "Hvorfor flytter …": et gult spørgsmål med kort, "Hvor meget energi?": "Vil du vide mere?").

**Stilguidens tabel:** Batteriet går ud af rækkerne A1, A4 og A5, når PR 3 er merget (gjort i PR 3).

**Målt efter PR 3 (3. december 2026)** med `tests/vaerktoejer/tael-batteri.mjs` (ord og knapper inden for skærmen, også inden for paneler, der ruller). Scriptet fra afsnit 1 lå ikke i repoet, og dets tal kunne ikke genskabes: Det nye script giver 214 ord på main under en afladning på pc, ikke 423-470. Derfor er før og efter målt med det samme script og den samme gang (fuld opladning, hvil, 6 s på Hurtig):

| Pc 1920×940 under afladning | Før (main) | Efter PR 3 |
|---|---|---|
| Ord | 214 | 95 (målet: højst ca. 150) |
| Ting at trykke på | 28 | 24 (målet: højst ca. 24) |
| Under 44 px i Batteriets egne paneler og "Næste skridt" | ca. 15 | 0 (toplinjen, fanerne ‹ › og klokken er fælles og mindre) |
| Scenen på telefon på langs 892×412 | 349 px | 628 px (målet: mindst 560) |

På tablet på langs er det 185 → 95 ord og 28 → 24 knapper, på højkant 163 → 96 og 25 → 22.

## 6. SF3 "Tom under belastning"
**I dag** stopper afladningen først ved 0 % (den sidste ion er flyttet), og klemspændingen holdes kunstigt på 3,0 V det sidste stykke. Derfor står "Faldet: 0,00 V" ved 0 %, mens køen stadig er der (fund 7 i afsnit 1b).

**SF3** (som i [plan-batteri-spaendingsfald.md](plan-batteri-spaendingsfald.md), med faktagrundlaget afsnit 4): Beskyttelsen slår fra, når klemspændingen (uden grænsen på 3,0 V) når 3,0 V under afladning. Regnet med tabellen `SPÆNDING` og 24 ioner: På Hurtig sker det, når der er to ioner tilbage (ca. 8 %), og på Normal og Langsom først ved den sidste ion (som i dag). Efter en hvil kryber spændingen fra 3,0 til ca. 3,4 V, og "Tænd lampen" på Langsom kan flytte de to sidste ioner. Effekten er lille med 24 ioner, men den kan ses: Lampen lyser et par sekunder igen. Beskeden siger ikke længere "Batteriet er tomt", men "Spændingen nåede 3,0 V, så beskyttelsen afbryder, før cellen tager skade." Opgaven `b-tom` får ny tekst (tip og fakta, faktatjekket mod afsnit 4), og testen "tomt og beskyttelse" rettes.

**Hvorfor nu, i PR 1** (spørgsmål 4): SF3 hører til den samme model som køen. Det retter "Faldet: 0,00 V", og læser man længe i Så i trin 3, er det beskyttelsen, der slukker lampen, og man ser spændingen krybe op igen i stedet for et tal, der står fast på 3,00 V. Planen sagde "efter prøven". Prøven af Batteriet kommer først efter turen, og det er bedre at prøve den rigtige opførsel.

## 7. PR'er og sessioner (én session hver, Opus, effort høj, et go pr. PR)
*Effort høj er nok: Fysikken står i faktagrundlaget og her, og teksterne er korte og faktatjekkes. Xhigh er ikke nødvendig. Rækkefølgen er 1 → 2 → 3, fordi turen bruger køen, og laboratoriet bygges om sidst. De rører de samme filer og kan ikke køre samtidig.*

**PR 1: Køen i 3D, tonen ud og SF3.** **Lavet 3. december 2026** (se [lige-nu/batteriet.md](lige-nu/batteriet.md) og faktatjekket i afsnit 8b). Køen (afsnit 4), skiltet "Kø ved forsiden", tonen og dens skilte ud (eller efter jeres svar 3), kortet `batterisag` rettet, SF3 (afsnit 6) med `b-tom` og tempoet (`IONER_PR_AMPERE` 0,8, valg 4). Faktatjek: lagene og kanten, forsiden som overflade, SF3's tekster. Tests i `tests/batteri.mjs` (5-8 nye tjek, ikke præcise tal): på Hurtig fra 75 % har metaloxidets forside efter 4 s mindst to ioner mere end gennemsnittet af de andre søjler, og grafittens forside har højst én, når strømmen stopper, er forsiden tilbage på højst én over gennemsnittet inden for 15 s, i ro er søjlerne jævne (højst én i forskel), beskyttelsen slår fra før 0 % på Hurtig, efter 20 s hvil er spændingen over 3,2 V, og Langsom kan flytte mindst én ion mere, og tonen findes ikke. Ejer: `js/batteri.js`, `js/data/hvorfor.js` (kun `batterisag`), `js/data/opgaver.js` (kun `b-tom`), `tests/batteri.mjs`.

**PR 2: Turen.** **Lavet 3. december 2026** (se [lige-nu/batteriet.md](lige-nu/batteriet.md) og faktatjekket i afsnit 8c). `js/data/forloeb/batteri.js` (`BATTERI_1`: `om`, kernesætning, de fire trin, gæt med `svar`, `mereSpørg` og `mere`, `opsamling` og veje), `DEL` i `js/batteri.js` (`start` stiller batteriet, `knapper`, `færdig`, `visMig`, `skilte`, `fokus` `kø` med loft, `vis` grafen), `starterSelv`, "↻ Tur", guiden ud ("Vis guiden igen" bliver "Tag turen igen"), knapnavnene "Oplad", "Tænd lampen" og "Sluk" (valg 1, også i opgaverne og "Næste skridt"), "spænding" i Ordbogen. Faktatjek af alle tekster (ca. 15 påstande, hovedsessionen selv, afsnit 8). Test `tests/batteri-forloeb.mjs` (6-8 tjek: starter første gang og ikke anden, hvert trins handling og "Næste ›" uden handling, køen i trin 3, spændingen stiger i trin 4, trin 4 virker også efter et tomt batteri, scenen står stille under gættet, "Det så du" med to sider og vejene) og turen i `forloeb` og `forloeb-plads`. Skærmbilleder af hvert trin i faserne gæt, gør og Så på 892×412, 844×390, 1024×768 og 768×1024.

**PR 3: Mindre på skærmen i laboratoriet.** **Lavet 3. december 2026** (se [lige-nu/batteriet.md](lige-nu/batteriet.md), tallene under tabellen i afsnit 5 og afsnit 8d). Tabellen i afsnit 5: venstre panel med 44 px og tegnede ikoner, højre panel efter Ilds skabelon (titel, sætning, tal, gule spørgsmål, "Vil du vide mere?" og "Ærligt talt"), kortet `batteriomvej` (flyttet tekst), forklaringen folder sig ikke selv ud, `FOLD_LAVT` og `øvelse`, farvefeltet med to farver og hjælpen med kun styringen. Skærmbilleder med samme tælling som afsnit 1 (målet i afsnit 5). Stilguidens tabel rettes. Tests: `batteri` (fasen, kortene, panelet), `lag` og `forloeb-plads`.

### Prompt til PR 1 (kopiér)
> Spor Batteriet. Navngiv chatten "Batteriet · PR 1: køen i 3D og SF3". Læs `docs/plan-batteri-tur.md` afsnit 1b, 4, 6, 7 og "Jeres svar" og `docs/lige-nu/batteriet.md`. Tjek i `origin/main`, at det ikke er bygget. Læs `docs/fakta-batteri-spaendingsfald.md` afsnit 2, 4, 5 og 8, linjerne om `js/batteri.js` i `docs/kode/skaerme.md`, tjekliste C, E og F og fælderne om Batteriet i `docs/erfaringer/fakta-faelder.md`. Byg køen i 3D med `kø` som det eneste mål, skiltet "Kø ved forsiden", tonen ud (efter jeres svar 3), kortet `batterisag` rettet og SF3 med `b-tom`. Sæt `IONER_PR_AMPERE` til 0,8 (afsnit 4 og valg 4), og se på grafen, at faldet er det, øjet fanger. `/faktatjek` af de nye tekster og påstanden om lagene (slå den op). Tests i `tests/batteri.mjs` (afsnit 7), `node tests/koer-alle.mjs --ændret` i baggrunden, skærmbilleder af scenen på Hurtig og efter "Pause" på 892×412 og 1024×768. Til sidst `/faerdig`, sporets fil, en linje i "Ikke afprøvet", PR og merge. Model: Opus, effort høj.

### Prompt til PR 2 (kopiér)
> Spor Batteriet. Navngiv chatten "Batteriet · PR 2: turen". Læs `docs/plan-batteri-tur.md` afsnit 2, 3, 7, 8 og "Jeres svar" og `docs/lige-nu/batteriet.md` (hvad PR 1 lavede). Tjek i `origin/main`, at PR 1 er merget, og at turen ikke er bygget. Læs `docs/kode/forloeb.md`, `docs/kode/forloeb-plads.md` og `docs/kode/forloeb-slut.md`, stilguiden B9-B20, tjekliste C, D og F, `docs/erfaringer/forloeb-proever.md` og fælderne om Batteriet. `/faktatjek` af alle turens tekster og opsamlingen, før de skrives ind. Byg turen "Hvor kommer strømmen fra?" med Forløb-klodsen, guiden ud, "↻ Tur", knapnavnene og "spænding" i Ordbogen. Test `tests/batteri-forloeb.mjs` og turen i `forloeb` og `forloeb-plads`, `--ændret` i baggrunden, skærmbilleder af hvert trin i faserne gæt, gør og Så på 892×412, 844×390, 1024×768 og 768×1024 (læs alt i scenen som et svar i fasen gæt). Til sidst `/faerdig`, sporets fil, "Ikke afprøvet", PR og merge. Model: Opus, effort høj.

### Prompt til PR 3 (kopiér)
> Spor Batteriet. Navngiv chatten "Batteriet · PR 3: mindre på skærmen i laboratoriet". Læs `docs/plan-batteri-tur.md` afsnit 1, 5, 7 og "Jeres svar" og `docs/lige-nu/batteriet.md`. Tjek i `origin/main`, at PR 2 er merget. Læs `docs/kode/paneler.md`, Ilds højre panel i `index.html` som skabelon, stilguiden A1-A10 og B16-B19 og tjekliste D. Byg tabellen i afsnit 5: venstre panel (44 px, tegnede ikoner), højre panel (titel, sætning, to tal, gule spørgsmål, "Vil du vide mere?" og "Ærligt talt"), kortet `batteriomvej` (flyttet tekst), ingen selvfoldning, `FOLD_LAVT` og `øvelse`, farvefeltet med to farver og hjælpen med kun styringen. Skriv kun i Batteriets blok i `index.html` og `style.css` og én linje i `js/paneler.js`. Tæl ord og knapper med samme metode som afsnit 1, og nå målet i afsnit 5. Ret stilguidens tabel. Tests `batteri`, `lag` og `forloeb-plads` med `--ændret` i baggrunden, skærmbilleder på 1920×940, 1024×768, 768×1024 og 892×412. Til sidst `/faerdig`, sporets fil, "Ikke afprøvet", PR og merge. Model: Opus, effort høj.

## 8. Fakta, der skal faktatjekkes
*Ca. 15 påstande i turen og PR 1 tilsammen. Hovedsessionen tjekker selv (CLAUDE.md). Fælderne om Batteriet læses først.*

| Påstand | Kilde i dag | Hvad der skal ske |
|---|---|---|
| Lithium sidder mellem lagene i grafit og metaloxid, går ind fra kanten og bevæger sig langs lagene | Ingen i docs (Opus' viden) | Slå op (PR 1). Holder det ikke, siger teksterne kun "ind i krystallen" |
| Spændingen afhænger af overfladen, ikke gennemsnittet | Faktagrundlaget afsnit 2 (Sikker) | |
| Under afladning er metaloxidets overflade fuld og grafittens tom (omvendt ved opladning) | Afsnit 5b punkt 3 (Ret sikker) | Skriv det som i kortet |
| Et lille fald med det samme (indre modstand), resten langsomt | Afsnit 1 og 2 (Sikker) | |
| Helt i ro er det først efter flere timer | Kirk m.fl. 2021 (Sikker) | "flere timer", ikke "24 timer" |
| Elektrolytten lukker ikke elektroner igennem | Hjælpen og boksen i dag | |
| Ledningen er fuld af elektroner, og hele rækken flytter sig | Hjælpen i dag | |
| Lithium sidder bedre i metaloxidet (energien) | `FORKLARING` i dag | |
| Spænding: hvor hårdt batteriet skubber på elektronerne, målt i volt | Ny i Ordbogen | Lærebog, enkel forenkling, siges ærligt |
| Beskyttelsen måler spændingen under belastning, og efter en hvil kan batteriet give lidt mere | Afsnit 4 (Kirk m.fl., Teodorescu m.fl.) | "kan", lommelygten kun som "kan" |
| Lithium er det letteste metal | Ny | Wikipedia "Lithium" |
| Lithium vil meget gerne af med sin elektron, og batteriet gemmer mere energi pr. kilo end de fleste andre genopladelige | Ny | Elektrodepotentialet og Wh/kg i Wikipedia "Lithium-ion battery" |
| Nobelprisen i kemi 2019 til Goodenough, Whittingham og Yoshino for lithium-ion-batteriet | Ny | nobelprize.org eller Wikipedia |
| Telefoner, bærbare og elbiler, og strøm fra sol og vind | Ny | Nobelkomiteens pressemeddelelse 2019 |
| Elektroderne er mange små korn med elektrolyt imellem | Afsnit 2 (Chen m.fl. 2020) | "Ærligt talt" |

### 8b. Faktatjek af PR 1 (3. december 2026, Opus, hovedsessionen selv)
| Påstand i teksten | Resultat | Kilde |
|---|---|---|
| Lithium sidder mellem lagene i grafit og bevæger sig langs lagene, ikke tværs igennem | OK (Ret sikker). Målt på HOPG: ca. 4,4 · 10⁻⁶ cm²/s langs lagene og ca. 8,7 · 10⁻¹² cm²/s tværs, og beregningerne giver også hurtig vandring i laget | Persson m.fl., J. Phys. Chem. Lett. 2010 ("Lithium Diffusion in Graphitic Carbon"), læst som resumé hos LBL (bestar.lbl.gov 2010/08), ikke hele artiklen |
| Det samme i lithium-kobolt-oxid: lithium vandrer i sit eget lag (2D) | OK (Ret sikker). Van der Ven og Ceder 2000 (Electrochem. Solid-State Lett. 3(7)): hop mellem pladser i lithiumlaget (divacancy). Kanten ({104}) giver adgang til de hurtige lag (Takeuchis gruppe). Ingen direkte måling af "kun fra kanten" | Kun resuméer og søgeresultater (typeset.io, RSC 2015 og 2021) |
| Under afladning hober ionerne sig op ved forsiden af metaloxidet (kornets overflade er fuld) | OK (Ret sikker) | Faktagrundlaget afsnit 2 og 5b punkt 3 |
| Når lampen slukkes, glider de længere ind (udjævningen) | OK (Sikker) | Kirk m.fl. 2021 |
| Elektroderne er **millioner** af små korn (udkastet sagde "tusindvis") | **Rettet**: En celle på 1.000 mAh har ca. 330 cm² elektrode (ca. 3 mAh/cm²), ca. 75 µm tyk og ca. 2/3 korn, altså ca. 1,6 cm³ korn med radius ca. 5 µm (5,9 · 10⁻¹⁰ cm³ hver): ca. 3 milliarder. "Millioner" er sandt under alle rimelige tal | Chen m.fl. 2020 (radius og tykkelse), egen udregning |
| Ionerne i elektrolytten fordeler sig også skævt | OK (Sikker) | Kirk m.fl. 2021 |
| Beskyttelsen måler spændingen, mens batteriet arbejder, og med stor strøm når den 3,0 V lidt før tom | OK (Ret sikker, som afsnit 4 i faktagrundlaget) | Faktagrundlaget afsnit 4 |
| Efter en pause kryber spændingen op, og batteriet **kan** give lidt mere med lille strøm | OK med "kan" | Kirk m.fl. 2021, Teodorescu m.fl. 2026 |
| 3,0 V som grænse | Spillets tal (beskyttelseskredse ligger typisk ca. 2,5-3,0 V). Stod der i forvejen | Uændret |
| Kobberet kan opløses under ca. 3 V | Uændret tekst (stod der i forvejen) | |

### 8c. Faktatjek af PR 2: turen og opsamlingen (3. december 2026, Opus, hovedsessionen selv)
*Fælderne om batterier og "Natrium giver sin elektron til chlor …" (generelt.md) er læst først. Kilderne til køen og genopretningen er de samme som i 8b og faktagrundlaget.*

| Påstand i teksten | Resultat | Kilde |
|---|---|---|
| Lithium er det letteste metal | OK (Sikker): 0,534 g/cm³, det mindst tætte metal og faste grundstof | Wikipedia "Lithium", RSC's periodiske system (søgeresultater) |
| Udkastet: "Lithium vil meget gerne af med sin elektron" | **Rettet**: Samme fælde som natrium og chlor: For et frit atom koster det energi (ca. 5,4 eV). Det, der giver spændingen, er, at lithium sidder bedre i metaloxidet end i grafitten. Opsamlingen siger nu cellespændingen i stedet | Fælden i generelt.md |
| En lithium-ion-celle giver ca. 3,7 V, de fleste andre batterier 1,2-2 V | OK (Sikker): Li-ion 3,6-3,7 V nominelt, NiMH og NiCd 1,2 V, bly 2,0 V, alkaliske 1,5 V | Wikipedia "Comparison of commercial battery types", Battery University (søgeresultater) |
| Mere energi pr. kilo end de fleste andre batterier, der kan lades op | OK (Sikker): Li-ion ca. 100-270 Wh/kg, NiMH 60-120, NiCd 40-80, bly 30-50 | Samme |
| Nobelprisen i kemi 2019 til de tre, der udviklede lithium-ion-batteriet | OK (Sikker): Goodenough, Whittingham og Yoshino, "for the development of lithium-ion batteries" | nobelprize.org, pressemeddelelsen 9. oktober 2019 |
| Var med til at gøre mobiler, bærbare og elbiler mulige, og kan gemme strøm fra sol og vind | OK (Sikker): "used in everything from mobile phones to laptops and electric vehicles. It can also store significant amounts of energy from solar and wind power" | Samme (læst som søgeresultat) |
| En lithium-ion er et lithiumatom, der mangler én elektron | OK (Sikker). Ikke "uden sin ene elektron": Lithium har tre | Ordbogen "ion" |
| Elektrolytten lukker ikke elektroner igennem | OK (Sikker) | Hjælpen og Ordbogen "elektrolyt" (stod der i forvejen) |
| Elektronen hopper ud i metalfolien og videre ind i ledningen | OK (Sikker): strømsamleren (kobberfolien) | Hjælpen (stod der i forvejen) |
| Ledningen er fuld af elektroner, og hele rækken flytter sig et hak (haveslangen) | OK (Sikker, den kendte forenkling) | Hjælpen (stod der i forvejen) |
| Lithium sidder bedre i metaloxidet end i grafitten (vand i et højt bassin) | OK (Sikker): Forskellen i energi pr. lithium er cellens ca. 3,7 V | `FORKLARING` i dag, lærebog |
| Spændingen falder, når batteriet skal give meget strøm: lidt med det samme og mere langsomt bagefter | OK (Sikker) | Faktagrundlaget afsnit 0-2 |
| Det første lille fald: Det koster at skubbe ionerne gennem elektrolytten (batteriets indre modstand) | OK som forenkling (Sikker): Elektronernes vej i folierne er også med. Samme ordlyd som kortet `batterisag` (faktatjekket 28. november) | Geng m.fl. 2021 |
| Forsiden bliver fyldt først, og det er forsiden, spændingen mærker. Ved grafitten bliver forsiden tømt | OK (Sikker og Ret sikker) | Faktagrundlaget afsnit 2 og 5b punkt 3 |
| Lidt kom med det samme, resten krøb op, mens ionerne bredte sig (diffusion) | OK (Sikker) | Kirk m.fl. 2021, Geng m.fl. 2021 |
| I et rigtigt batteri tager det minutter, og helt i ro er det først efter flere timer | OK (Sikker), "flere timer" og ikke "24 timer" | Kirk m.fl. 2021 |
| Hurtig er dobbelt så meget strøm | Spillets tal: 2 A mod 1 A på Normal | `hastighed` i `js/batteri.js` |
| Spænding (Ordbogen): hvor hårdt batteriet skubber på elektronerne, målt i volt, og mere præcist energien pr. elektron | OK (Sikker): 1 V = 1 J pr. coulomb. "Skubber" er forenklingen, og den præcise sætning står bagefter | SI |

*Færre gæt PR 4 (22. december 2026): To nye sætninger, ingen nye tal. "Lampen lyser, fordi der løber elektroner gennem den" (OK) og "Ja, helt uden at batteriet bliver ladet op" (OK: Spændingen stiger, fordi køen bredes ud, og ladningen er den samme). Trin 1's Så siger ikke længere, at elektronerne tager ledningen, for det er svaret på gættet i trin 2.*

### 8d. Faktatjek af PR 3 (3. december 2026, Opus, hovedsessionen selv)
Ingen nye påstande. Teksterne i "Vil du vide mere?", "Ærligt talt" og kortet `batteriomvej` er flyttet fra den gamle forklaringsboks, de blågrønne bokse og hjælpen og kun forkortet. Hver forkortet sætning er sammenholdt med den gamle: laderen som pumpe, konstant strøm og konstant spænding ved 4,2 V, 4,2/3,7/3,0 V, elektronerne i ledningen (under 1 mm/s, skubbet næsten med lysets fart), strømmens retning, 1 A ≈ 6 milliarder milliarder elektroner pr. sekund, 1.000 mAh og 3,7 Wh, 4-5 gange i en mobil, 60 kWh og 3.000-4.000 mobilopladninger, 30 gram kul, LiPo og polymer, grafit og lithium-kobolt-oxid, dendritter og beskyttelsen. Nyt er kun farvernes navne i "Ærligt talt" (grå carbon, blå kobolt, rød oxygen, som i det gamle farvefelt) og sætningen om ionerne i elektrolytten (fra kortet `batterisag`). Det, der faldt ud: "1C", effekten 3,7 W og afsnittet om, hvorfor spændingen går op under opladning (det står i kortet `batterisag`).

## 9. Spørgsmål til jer (min anbefaling står først)
*Ingen af dem er et retningsvalg. Turen følger skabelonen, Retningen og stilguiden, og planen bryder ingen regel. Spørgsmål 3 og 4 ændrer to af jeres tidligere valg (SF2's tone og SF3 "efter prøven").*
1. **Kernesætningen og det første wow** (afsnit 2): (a) Ja, de passer. (b) Ret dem (skriv hvordan).
2. **Turens længde:** (a) 4 trin uden opladning. Opladningen er det første, "Næste skridt" foreslår i laboratoriet bagefter, og turen holder sig under fem minutter. (b) 5 trin med "Lad det op igen" som trin 3 (mere komplet, men tæt på fem minutter).
3. **Tonen i elektrolytten og skiltene "Mange Li⁺" og "Få Li⁺"** (SF2): (a) Ud. Køen i 3D afløser dem, og de to ville se ud til at sige det modsatte ved metaloxidet. (b) Den bliver, men svag og uden skilte. (c) Som i dag.
4. **SF3 (tom under belastning):** (a) Med i PR 1 nu. Det retter "Faldet: 0,00 V" ved 0 %, og så er det den rigtige opførsel, jeres søn prøver, når turen er bygget. (b) Efter prøven, som planlagt 28. november.

## 10. Valg i planen (valgt af Opus, kan ændres af jer)
1. **Knapnavnene** "Oplad", "Tænd lampen" og "Sluk" i stedet for "Aflad (lampe)" og "Pause" (samme ord i turen, i scenen og i panelet, B9 og A8. "Pause" betyder noget andet i resten af AtomLab). "Hastighed" og "Langsom, Normal, Hurtig" bliver.
2. **Turen tæller for opgaverne** `b-lampe` og `b-sag` (det er det, barnet gjorde), men belønningerne venter til efter turen. Ingen nye ★.
3. **Grafen bliver i "Næste skridt"** i laboratoriet (jeres valg i SF1), og i turen står den som trinets `vis`.
4. **Tempoet:** `IONER_PR_AMPERE` sættes ned fra 1,2 til 0,8 i PR 1 (afsnit 4), så køen kan bygges op, før batteriet er tomt. Opladningen på Normal tager så ca. 30 s i stedet for 20 s.
5. **Tre PR'er, hver i sin session** (afsnit 7). Kan også være to (PR 2 og 3 sammen), men så bliver én session lang.

## Jeres svar
**3. december 2026, ordret: "Go til dine anbefalinger"** (til afsnit 9, stillet af orkestratoren):
1. Kernesætningen og det første wow er godkendt, som de står i afsnit 2 (1a).
2. Turen har **4 trin uden opladning** (2a).
3. **SF2's lilla tone og skiltene "Mange Li⁺" og "Få Li⁺" går ud.** Køen i 3D afløser dem (3a).
4. **SF3 kommer med i PR 1 nu** (4a).

Valgene i afsnit 10 står, som de er. Brugeren har sagt go til PR 1.
