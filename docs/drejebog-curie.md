# Drejebog: Marie Curie, stenen, der strålede for meget

*Opus' udkast 24. december 2026, **lavet af Opus xhigh i stedet for Fable** (bog nr. 5 i [plan-videnskabsfolk.md](plan-videnskabsfolk.md)). Jeres go 23. december 2026: "Ja, og byg den også". Byggeriet venter ikke på valgene i afsnit 16. På hylden står den mellem Ørsted (1820) og Einstein (1905). Bygges med `js/bog.js` som [Bohrs bog](drejebog-bohr.md). Faktagrundlaget er [fakta-videnskabsfolk/curie.md](fakta-videnskabsfolk/curie.md) (kaldes "faktafilen"). C1 er bygget, resten venter (afsnit 15).*

**Det, de andre dele ikke giver:** I Værkstedet *ser* man en kerne henfalde, og i Reaktoren *bruger* man det. Begge dele begynder med, at vi ved, hvad der er i stoffet. Bogen handler om det modsatte: Hvordan finder man et stof, ingen har set, når det eneste, man har, er et tal, der ikke passer?

## 1. Kernesætningen
*Efter fem minutter kan brugeren sige:*

**"Stenen strålede for meget. Så måtte der gemme sig et stof i den, som ingen kendte. Marie og Pierre Curie fandt to ved at følge strålingen."**

- **Det første wow** (C1): En plade i sort papir har ligget i en mørk skuffe. Man lægger den i væsken, og et billede af krystallerne kommer frem af ingenting.
- **Det andet wow, bogens smukkeste øjeblik:** Man har krystalliseret og krystalliseret. Så slukker man lampen i skuret, og glassene lyser af sig selv hele vejen rundt.
- **Det, barnet fortæller en ven:** "Hun lavede selv den samme sten, og så strålede den næsten ikke. Sådan vidste hun, at der var noget i den rigtige."
- **Noget, man selv finder** (C3, ingen tekst nævner det): I laboratoriet er der ét uranpulver, der slår rent uran, uden at der er noget nyt i det (det sorte oxid, 27 mod 24). Hun skrev selv "i almindelighed".

## 2. Den røde tråd
Spørgsmålet på ryggen, **"Hvorfor strålede stenen mere end rent uran?"**, bliver stående (`js/data/opdagelser.js`). Det er nu slået op og passer (faktafilen afsnit 2). Titlen er **"Stenen, der strålede for meget"**. Den siger problemet og ikke svaret (A6).

| Opslag | Delen af historien | Slutter med |
|---|---|---|
| 1 Forsiden | **Problemet:** Et tal, der ikke passer | "Begynd ›" |
| 2 Stenen, der strålede for meget (turen) | **Beviset:** To ens sten, og kun den ene stråler for meget | "Bladr videre: Side 3, Følg strålingen ›" |
| 3 Følg strålingen (gåden) | **Jagten:** Find det skjulte stof. Og et til | "Men kunne nogen se det? ›" |
| 4 Skuret | **Arbejdet:** Et ton sten og et gran salt. Og faren, ingen kunne mærke | "Så kom krigen ›" |
| 5 Find splinten | **Strålerne hjælper:** Røntgenvognene | "Se hendes egne tal ›" |
| 6 Siderne fra 1898 | **Kilden selv:** fire rigtige sider | "Hvad gjorde Marie selv? ›" |
| 7 Om Curie | **Hvem gjorde hvad,** og det, vi ved i dag | "Se en radiumkerne henfalde ›" (Gør det selv) |

**Tråden igennem:** Man kan ikke se, høre eller mærke strålingen. I turen er det en *gåde* (man skal måle den), i skuret er det en *fare* (ingen mærker den), og i vognen er det en *hjælp* (man kan se ind i kroppen).

## 3. Bogen og stilen
**Hele bogen er 2D** (planens regel). 3D er kun Gør det selv i Værkstedet.
- **Papiret** er et fransk tidsskrift fra 1898: varmt og let gulligt (forslag `papir: '#f1e9d8'`, `papirMørk: '#d9cdb4'`), blækket sort (`#17151a`).
- **Skriften** er Bodoni (`SKRIFT_1800` og `skriftfiler` som Ørsted, findes). Franske tidsskrifter fra den tid er sat med den slags typer. C1 tjekker, at é, è, à og ç er med i filen til de korte franske citater.
- **Ryggen** er næsten sort med mat sølv (forslag `ryg: '#17191f'`, `rygKant: '#b9c6c4'`), så den ligner et mørkt laboratorium og ingen af de andre. Ses på hylden i C1.
- **Tegningerne** er tynde, sorte streger som figurerne i hendes afhandling. **Kun det, der stråler, har farve,** og først når noget viser det: en plade, en måler eller mørket. Strålerne tegnes aldrig som pile gennem luften uden et mærke: "Strålingen kan ikke ses. Vi har tegnet den."
- **Fortælleren** taler i nutid og tredje person. Ingen opdigtede citater. Maries egne ord er korte, på fransk og med vores oversættelse.

## 4. Opslag 1: Forsiden
- **Bogteksten** (stort forbogstav): "**Paris, 1898.** Marie Curie måler på sten og pulvere, der sender noget usynligt ud. Jo mere uran der er i dem, jo stærkere er det. Men en dag passer tallet ikke. En sten fra et bjerg stråler mere end det reneste uran, hun har."
- **Vignetten:** en krystal på en lille plade og en måler, hvis viser står helt ude ved kanten (stille, bred og lav). Ingen glød.
- **Portrættet:** Henri Manuels foto fra ca. 1920. Småt: "Marie Curie · 1867-1934" og "Fotografi fra omkring 1920. I 1898 var hun 30 år." (Født 7. november 1867, og artiklen er fra april.)

## 5. Opslag 2: Turen "Stenen, der strålede for meget"
Tre trin, **to gæt** (trin 1 og 3), højst fem minutter. **Turens `om`:** "En tur i 3 trin om en sten, der ikke passede ind. Bagefter leger du frit."

| Trin | Spørg | Gæt | Gør | Så |
|---|---|---|---|---|
| 1 *Skuffen* | Paris, 1896: Henri Becquerel lægger en fotoplade i sort papir og et stykke uransalt ovenpå. Det er overskyet, så han gemmer dem i en mørk skuffe. Hvad er der på pladen nogle dage efter? | *Næsten ingenting, der var jo mørkt* / *Et tydeligt billede af saltet* | Tag pladen op, og læg den i væsken ved den lyseblå ring | Et tydeligt billede. Saltet sender noget ud, også i mørke, og det går gennem papiret. Vi kalder det stråling |
| 2 *Måleren* | Marie Curie vil vide, *hvor meget* de stråler. Strålingen får luften til at lede lidt strøm, og strømmen skubber til en lysplet | – | Læg et pulver på pladen, og sænk loddet, så pletten bliver på nul | 7, 18 og 24. Jo mere uran, jo mere stråling. Så burde intet kunne slå rent uran |
| 3 *Stenen* | En grøn sten fra naturen giver 52! Marie laver nu den samme slags sten selv, af rene stoffer. Hvor meget stråler hendes egen? | *Lige så meget som stenen* / *Meget mindre* | Varm glasset, og læg krystallerne på pladen | Kun 9. De er lavet af det samme. Så må der gemme sig noget i stenen fra naturen, som ingen kender |
| 4 **Det så du** | Kernesætningen og opsamlingen | – | Vælg en vej | – |

**De to gæt mod reglen (B4):** Trin 1: (a) overrasker, også Becquerel ventede næsten ingenting, (b) kun ét svar er rigtigt, (c) billedet kommer frem med det samme. Trin 3: (a) to ens sten burde give det samme, (b) 9 mod 52 er til at se, (c) søjlerne står ved siden af hinanden.

**Svarene på gættene:**
- Trin 1: *Næsten ingenting:* "Det troede Becquerel også. Han fremkaldte pladen alligevel." *Et tydeligt billede:* "Rigtigt, og det overraskede Becquerel."
- Trin 3: *Lige så meget:* "Det ville passe, hvis der ikke var andet i stenen end det, man kendte." *Meget mindre:* "Rigtigt. Hendes egen passer med reglen, og det gør stenen ikke."

**Hvorfor …? (`mereSpørg` og `mere`):**
- Trin 1, "Hvad havde lyset med det at gøre?": "Becquerel troede, at saltet skulle have sollys først og så lyste videre. Skuffen viste, at det ikke var nødvendigt. Det var ham, der opdagede strålingen."
- Trin 2, "Hvorfor ikke bare se på lyspletten?": "Hvis pletten løber, skal man skynde sig. Marie holdt den stille med et lod i stedet. Så var det loddet og uret, der gav tallet, og det kunne måles meget præcist. Tallet er strømmen gennem luften: 24 er 24 billiontedele ampere, altså næsten ingenting."
- Trin 3, "Hvordan kan to ens sten være forskellige?": "Stenen fra bjerget er gammel, og lidt af uranet i den er blevet til andre stoffer. Nogle af dem stråler meget. Det vidste ingen i 1898. Maries egen sten var helt ny. Vi har tegnet hele krystaller, men Marie knuste dem til fint pulver. Så var det lige meget, hvor store de var." (Radium nævnes ikke, for det er gådens svar.)

**Scenen i hvert trin:**
- **Trin 1 (wow 1):** Skuffen lukkes, og et vindue viser skyer og tre nætter, der går (ca. 3 s). Så bliver rummet mørkt og rødt som et mørkekammer. Pladen glider i væsken, og krystallernes form vokser frem på ca. 4 s, først som en skygge og så skarpt. "Vis mig". Med `ROLIG`: tre stille billeder.
- **Trin 2:** To plader i siden af et bord, en lysplet på en skala og et lod i en snor. Et pulver på pladen får pletten til at løbe. Man trækker loddet ned (eller holder på knappen "Sænk"), og rammer man farten nogenlunde, bliver pletten stående, og tallet låses med et klik. Målet er rundt (B5): Efter to sekunder tæt på nul hjælper det selv. Tre pulvere: gult uransalt 7, grønt uranoxid 18 og uran 24. Søjlerne bliver stående. En vandret streg ved 24 hedder **"rent uran"**.
- **Trin 3:** Stenens søjle bryder gennem stregen ved 24 og fortsætter til 52, og stregen ryster. Så glider et glas frem med en blågrøn opløsning. Grønne krystaller vokser. De ligner stenens. Loddet er allerede stillet, så man kun lægger dem på pladen, og søjlen stopper ved 9.
- **Trin 4 "Det så du"** (B17): **Det så du:** "To sten af det samme. Den ene gav 9, den anden 52. Marie troede på tallet og ledte efter grunden." **Hvorfor er det spændende?** "Når et tal ikke passer, kan man have målt forkert. Eller man kan have fundet noget nyt. Hun fandt en måde at se forskel på: Lav din egen, og mål den også." **Hvad betød det?** "Samme år gik Marie og Pierre Curie på jagt efter det, der gemte sig. Marie kaldte stoffer, der stråler, radioaktive. Senere viste strålingen, at et atom kan blive til en anden slags atom." **Vejene:** "Bladr videre: Side 3, Følg strålingen ›" (primær), "Leg med måleren" og "Tag turen igen".

**Laboratoriet:** ét bord med 12 af prøverne fra hendes tabel (tallene i faktafilen afsnit 1) og hendes måler. Man vælger selv, og søjlerne samler sig. Thoriumoxid har to lag, tyndt og tykt, for hun målte begge (22 og 53).

## 6. Opslag 3: Følg strålingen (gåden)
*Rettet 25. december 2026 efter [eftersynet](eftersyn-boeger/curie.md): foråret i stedet for sommeren, det gule glas stråler for meget (ikke "stadig"), skæret på hylden venter, og det stærke står til venstre i trin 2.*

**Forordet:** "**Foråret 1898.** Den stærkeste sten af alle er begblende, en sort, tung malm. Et sted i den gemmer det ukendte stof sig, men der er så lidt, at ingen kan se det. Pierre lægger sit eget arbejde væk for at være med. De har kun én ting at gå efter: måleren." og "Begynd jagten ›".

**Del 1: Hvor er det henne?** Den opløste sten står i ét glas (2,5 gange så stærk som uran). Hvert trin deler det i to, og man måler begge glas og vælger, hvilket man vil følge:
1. **Et stof skiller sig ud.** Uranet bliver i væsken. Det stærke er i bunden. *(Det første "nå!": Det er ikke uranet, der er det stærke.)*
2. **Kobberet bliver i væsken,** og det stærke følger med bismuth.
3. **Varm det op i et rør.** En sort belægning sætter sig i den køligere ende. Mål den: **400 gange uran.**

"Det ligner bismuth, men bismuth stråler ikke. Så må der være et nyt metal i." Man får navnet: "De kaldte det **polonium** efter Polen, Maries hjemland. Polen fandtes ikke på kortet i 1898."

**Følger man det svage glas,** falder måleren, og der står: "Her er næsten intet. Gå tilbage til gaflen." Ingen fejl, kun et vink (B5).

**Del 2: Det andet glas.** Et af de glas, man stillede fra sig, stråler for meget. "Mål dem, og find det." Det blinker svagt, når man har målt et forkert glas, eller efter 8 sekunder. Der er uran i, og uran stråler altid, men her er det for stærkt. Uden uranet ligner det barium. 60 gange uran, og efter flere omgange **900 gange**.

**Del 3: Stregen, ingen kender.** Et fotografi af lyset fra stoffet ligger over et af rent barium. Man trækker barium hen over: alle streger passer undtagen én. Et tryk på den: "Den passer ikke med noget stof, man kender. Demarçay, der fandt den, skriver, at den må komme fra et nyt grundstof." De kaldte det **radium**.

- **Hvorfor den gåde:** Det er metoden, ikke navnene. Man bruger et tal til at finde vej i kemi, man ikke kender.
- **Forskellen fra Lys og farver:** Dér læser man kendte stregkoder. Her er stregen beviset på et stof, der ikke stod på listen. Link: "Lær at læse stregkoder ›".
- **Tallene mellem 2,5 og 400** har de ikke skrevet. Derfor viser måleren undervejs kun "stærkere" og "svagere" og først tal til sidst.

## 7. Opslag 4: Skuret
**Forordet:** "**Et utæt skur i Paris.** Ingen har set radium. Kemikerne vil have beviser: noget, man kan veje. Marie bliver ved i flere år."

**Del 1: Et ton sten.** Et læs grus tipper af på gården, og ved siden af står et lille glas med det, der kommer ud af det: nogle tiendedele gram. "Det grove arbejde med de mange ton blev gjort på en fabrik. Resten gjorde Marie her."

**Del 2: Tallet, der klatrede.** Knappen "Krystallisér igen ›". Hver gang bliver krystallerne færre, og et tal klatrer: **138, 146, 174, 225, 226,45**. "138 er barium. Hver gang er der lidt mere af noget tungere." Når tallet står stille, glider en brik på plads i det periodiske system under barium, på nummer 88. "Det er beviset. Et nyt grundstof har sin egen vægt og sin egen plads." Hver omgang i animationen står for mange hundrede rigtige, og det siger en lille linje.

**Del 3: Sluk lampen (wow 2).** Skuret bliver mørkt, kun regnen høres. Ét glas lyser svagt, så tre, så alle på hylderne og bordene. Man kan bevæge en hånds skygge hen foran dem. Maries ord fra 1908: "de svagt lysende omrids af det, vi havde arbejdet med". Med `ROLIG`: en blød toning. Lyden er de små lyde, der findes, ingen musik.

**Del 4: Det, ingen kunne mærke.** Når lampen tændes igen, står der to spalter. Man trykker sig frem i den venstre, og den højre følger med:

| Det vidste de | Det ved vi nu |
|---|---|
| Pierre bandt radium på armen i ti timer. Det gjorde næsten ikke ondt, men gav et sår, der tog måneder om at hele | Strålingen ødelægger cellerne indefra. Man mærker det først bagefter |
| Fingrene blev hårde og ømme. Radium skulle gemmes i bly | Også små mængder kan skade, når man får dem hver dag i mange år |
| De var trætte og syge. Lægerne gav det kolde skur skylden | Strålingen kan godt have været en del af grunden |

Linjen under: "De var ikke dumme. Ingen i verden vidste det endnu, og noget af det, vi ved i dag, ved vi på grund af dem." Tonen er rolig: ingen billeder af sår, ingen skrækfarver ud over den faste farve for fare (A7).

**Valgt fra:** at Marie havde radium ved sengen (det bliver en gyser), og ordet "dødeligt".

## 8. Opslag 5: Find splinten
**Forordet:** "**1914.** Der er krig, og læger leder efter granatsplinter uden at kunne se dem. Marie kører røntgenapparater ud til dem. Røntgenstråler er ikke fra radium, men de går også gennem kroppen."

**Billedet:** vognen fra hendes egen bog (planche IV, 1921) som et rigtigt foto, og **spillet**: en tegnet arm eller et ben (ingen blod, ingen ansigter) på en plade og et røntgenrør over.
1. **Tag ét billede.** Splintens skygge ses på pladen. "Men hvor *dybt* sidder den?" Det kan man ikke se på ét billede.
2. **Flyt røret, og tag et til.** Skyggen flytter sig. Jo dybere (længere fra pladen), jo mere flytter den sig.
3. **Læs dybden:** Man trækker to snore fra rørets to steder til de to skygger. Dér, hvor de krydser, er splinten. Man sætter et kryds, og lægen nikker. Tre splinter i forskellig dybde.

**Linjen bagefter:** "Marie fik 18 vogne i gang og uddannede ca. 150 kvinder til at bruge apparaterne. Hendes datter Irène var med." Boksen **"Hvor mange hjalp de?"**: "Én af vognene lavede 10.000 undersøgelser. Hele den franske hær lavede over en million på to år." Boksen **"Var det farligt?"**: "Ja, mest for dem, der stod ved apparatet hver dag. I 1921 skrev Marie selv, at man skal bruge bly og handsker, fordi strålerne ikke kan mærkes."

- **Hvorfor den er med:** Den usynlige stråling bliver til nytte, og geometrien er bogens lille "aha". Det er det samme trick, som Tycho brugte på stjernen: Se fra to steder. Link: "Tychos stjerne ›".
- **Fysikken:** d = D · h / (H − h) (faktafilen afsnit 7). Med røret 60 cm oppe og flyttet 10 cm flytter skyggen sig 0,3-2 cm. Det tegnes 3 gange så stort, og det siges.

## 9. Opslag 6: Siderne fra 1898 (bogen selv)
Fire rigtige sider med klodsen `sider` og de glødende steder. Ved hver side: "Source gallica.bnf.fr / Bibliothèque nationale de France".

| Fane | Side | Glødende steder |
|---|---|---|
| **April: Målingen** | *Comptes rendus* 126, s. 1101 | Uran 24. Det sorte oxid 27. Chalcolit artificielle 9 |
| **April: Stenen** | samme, s. 1102 | Chalcolite naturelle 52. Pechblende 83. "Ce fait est très remarquable" |
| **Juli: Polonium** | 127, s. 177 | "environ 400 fois". Navnet |
| **December: Radium** | 127, s. 1217 | Navnet. "doit donc être énorme" |

**Oversættelserne (vores egne, tjekkes mod siden i C7):**
1. "Ce fait est très remarquable et porte à croire que ces minéraux peuvent contenir un élément beaucoup plus actif que l'uranium." · "Det er meget bemærkelsesværdigt og får en til at tro, at disse mineraler kan indeholde et grundstof, der er meget mere aktivt end uran."
2. "J'ai reproduit la chalcolite … avec des produits purs ; cette chalcolite artificielle n'est pas plus active qu'un autre sel d'uranium." · "Jeg har selv lavet chalcolit … af rene stoffer. Den kunstige chalcolit er ikke mere aktiv end et andet uransalt."
3. "Si l'existence de ce nouveau métal se confirme, nous proposons de l'appeler *polonium*, du nom du pays d'origine de l'un de nous." · "Hvis det bekræftes, at dette nye metal findes, foreslår vi at kalde det *polonium* efter det land, en af os kommer fra."
4. "… un élément nouveau, auquel nous proposons de donner le nom de *radium*." · "… et nyt grundstof, som vi foreslår at give navnet *radium*."

**"Læg mærke til"** ved s. 1101: "Jeg har undersøgt" står i ental. Den artikel er Maries alene. På s. 177 står der "vi".

**Bygget (C7, 25. december 2026):** De fire oversættelser er tjekket mod siderne. I nr. 2 mangler "par le procédé de Debray" (med Debrays metode), så den står helt i bogen. Der er ét glødende sted mere end i tabellen: prøven med Maries egen sten på s. 1102, for den er bogens bevis. "Læg mærke til" står i linjen ved siden. Hele teksten på de fire sider er oversat i "Linje for linje". Blender: nej, det er rigtige skanninger.

## 10. Opslag 7: Om Curie
**Fremme:** "Marie Curie (1867-1934)". To tal: **9 mod 52** (stenene) og **2 nobelpriser**. Tre sætninger: "Marie Curie tog et tal alvorligt, der ikke passede, og viste, at der var et ukendt stof bag. Sammen med Pierre fandt hun to. Hun gav strålingen navnet radioaktivitet." Den vigtige knap: **"Se en radiumkerne henfalde ›"**.

**Fire spørgsmål:**
1. **Hvad gjorde Marie selv?** Målingerne, prøven med den kunstige sten og tanken om et ukendt stof var hendes. Hun rensede også radium og vejede det. Polonium og radium fandt hun og Pierre sammen, og Gustave Bémont hjalp med radium. Becquerel havde opdaget strålingen.
2. **Hvorfor manglede hendes navn?** I 1903 foreslog flere franske forskere kun Becquerel og Pierre til Nobelprisen. En svensk professor skrev til Pierre, og Pierre svarede, at Marie skulle med. I 1911 fik hun en pris mere, alene.
3. **Døde hun af strålingen?** Hun døde af en blodsygdom i 1934, og lægen skrev, at strålingen nok var grunden. Ingen kan vide det helt sikkert. I 1995 målte man mindre radium i hendes kiste end ventet, så måske betød røntgenstrålerne fra krigen mest.
4. **Kan man se hendes notesbøger?** Ja, men kun efter aftale. De er stadig radioaktive, og de værste sider er lukket ind i plastik. Når de er udstillet bag glas, får man næsten ingenting af dem.

**For nørder:** strømmen var ca. 10⁻¹¹ ampere. Chalcolit er ca. 51 % uran, så reglen giver 12, og hun målte 9. 0,34 g radium pr. ton uran i en gammel sten. Halveringstiden er 1.600 år for radium og 138 dage for polonium. Schmidt udgav thorium først. Stregen er ved 381,48 nm.

**Ærligt talt:**
- Det sorte uranpulver gav lidt mere end uranet (27 mod 24). Hendes uran var ikke helt rent. *(Står kun her og på siden, så man kan finde det først.)*
- Kemien i jagten er meget kortere end den rigtige, og det, der blinker, er vores. I røret varmede de stoffet som sulfid.
- Stenene er tegnet hele. Marie målte dem som fint pulver.
- Tallet 138 til 226 tog mange år, og der var flere tusind krystalliseringer.
- Glassene i skuret lyser stærkere hos os, end de gjorde. Hun skriver selv "svagt".
- Splinten og armen er tegnet, og skyggens bevægelse er gjort større.
- Oversættelserne er vores egne.

**Links begge veje**
| Ud af bogen | Ind i bogen (én linje hvert sted, C8) |
|---|---|
| **"Se en radiumkerne henfalde ›"** til Værkstedet med radium bygget (tasten H) | Værkstedet efter henfaldet af Po eller Ra, og kortene for Po, Ra og Cm (`js/data/fakta.js`) |
| "Hvad bruger man uran til i dag? ›" til Reaktoren, fra spørgsmål 3 eller "For nørder" | `hvorfor`-kortet om, hvorfor stråling er farlig (`js/data/hvorfor.js`): "Det vidste Marie Curie ikke ›" (åbner `opdagelser:curie:skuret`) |
| "Lær at læse stregkoder ›" til Lys og farver, fra gåden | "Læs stoffernes stregkoder" i Lys og farver: "Stregen, ingen kendte ›" |
| "Tychos stjerne ›", fra Find splinten | Tychos bog: én linje ved målingen fra to steder |
| "Einsteins idé med radium ›" til Einsteins bog (s. 641: "bei den Radiumsalzen") | Einsteins bog, samme sted |
| | Citatet `curie` i `js/data/citater.js`, når kilden er slået op |

**Valgt fra:** Langevin og aviserne i 1911 (ikke for en 13-årig, og det handler ikke om opdagelsen), radiumurenes malere (egen historie, kortet for Ra nævner urene), patentet, turen til USA, Pierres ulykke (nævnes kun med årstal i "For nørder"), at hun ikke blev valgt ind i akademiet (kan komme i spørgsmål 2, hvis der er plads).

## 11. Billederne og 3D
| Billede | Kilde | Licens | Bruges |
|---|---|---|---|
| **Portrættet** | Commons `File:Marie Curie c1920.jpg`, Henri Manuel | Fri siden 2018 (fotografen døde 11. september 1947) | Forsiden og hylden, `lav_portraet.py curie`, 600 × 750, ca. 180 KB |
| **Fire sider fra 1898** | archive.org, bind 126 og 127 (Gallica) | Teksten fri. Skanningen med BnF's linje om kilden | Opslag 6, `lav_bogsider.py`, sort-hvide, ca. 80-150 KB hver |
| **Røntgenvognen** | *La Radiologie et la Guerre*, planche IV (1921) | Fri (udgivet uden navn), med BnF's linje | Opslag 5, ca. 120 KB, hentes først dér |

I alt ca. 0,8 MB, under Retningens 1 MB. Alt undtagen portrættet hentes først på sin side.

**Vurdering til Blender** (jeres regel 23. december 2026, efter [listen](erfaringer/blender.md)):
| Ting | Valg | Hvorfor |
|---|---|---|
| Måleren (kvarts, lod, plader, messing) | **Nej i bogen** | Taler for: messing og træ, set tæt på. Men bøgerne er 2D (jeres svar), og trinnet handler om pletten og tallet. En model ville koste ca. 0,6 MB for et billede bag tallet. Er der lyst til mere efter prøven, er det den ting, der egner sig bedst (afsnit 16, nr. 3) |
| Stenen og krystallerne | **Nej** | De skal kunne vokse og ligne hinanden. Tegnes |
| Skuret med de lysende glas | **Nej** | Glas og lys i mørke står på listens nej-side. Et 2D-lærred med glød er billigere og kan tones |
| Røntgenvognen | **Nej** | Der er et rigtigt foto fra hendes egen bog |
| Gør det selv | Intet nyt | Værkstedets kerne findes |

## 12. Ordene
- **Stråling** og **radioaktiv** (findes i Ordbogen). "Radioaktiv" kommer først i "Det så du", når man har set det.
- **Begblende** forklares i gåden ("en sort, tung malm med uran i"). Nyt ord i Ordbogen i C4.
- **Chalcolit** bruges kun på siderne og i "For nørder" (i dag hedder den torbernit). I turen hedder den "den grønne sten".
- **Halveringstid** (findes) bruges kun i "For nørder". "Elektrometer" og "piezoelektrisk" bruges ikke: "måleren", "loddet" og "kvartsen".
- **Aktivitet** er hendes ord. Vi skriver "stråler".

## 13. Prøven
1. Hvordan vidste Marie, at der var noget nyt i stenen? (Hendes egen sten af det samme strålede meget mindre.)
2. Hvordan fandt de stofferne? (De delte stenen op og fulgte den del, der strålede mest.)
3. Hvem opdagede strålingen? (Becquerel. Marie målte den og gav den navn.)
4. Vidste de, at det var farligt? (Lidt. De vidste, det gav sår, men ikke, hvad mange år gør.)

**Se efter imens:** Kan loddet styres med en finger, eller bliver det en prøve i fingerfærdighed? Forstår barnet, at de to sten *er* det samme? Bliver barnet bange i "Det, ingen kunne mærke"? Spørger det selv, om man må røre ved uran?

## 14. Fakta
Alt med kilde og sikkerhed står i faktafilen. **Tjekket på selve siderne:** tabellen (s. 1101-1102) og de to navne (s. 177 og 1217). **Regnet efter:** 51 % uran og 12 mod 9, 0,34 g pr. ton, forholdet mellem radium og polonium og skyggens bevægelse.

**Slås op undervejs:** farven på den grønne sten (torbernit, efter hukommelsen smaragdgrøn, C3), farven på radiums lys (slået op i C5: svagt blåligt, faktafilen afsnit 4), hvor mange der foreslog kun Becquerel og Pierre (C8), Demarçays dødsår, hvis hans side bruges, artiklen i *Nature* fra 1995 (C8, kun referatet er set) og citatet `curie` (C8). BnF's sider om notesbøgerne og sanatoriets ord om dødsårsagen er læst 24. december 2026.

## 15. Byggeriet (C1-C8)
*Model: Opus, effort høj (C2 og C5 xhigh, fordi målingen skal føles rigtig, og faren er svær at sige rigtigt). Én PR pr. session. Rækkefølgen er fast, men C6 og C7 kan bytte plads.*

| Trin | Hvad | Filer | Testene ser efter |
|---|---|---|---|
| [x] **C1 Forsiden** (lavet 24. december 2026, [koden](kode/opdagelser-curie.md)) | Omslaget, portrættet, vignetten, ryggen på hylden | `js/data/opdagelser.js` (`curie`), ny `js/data/opdagelser/curie.js`, `js/bog.js` (vignetten), Opdagelsernes blok i `style.css`, `lav_portraet.py`, `curie.webp`, `KILDER.md`, `tests/opdagelser.mjs` | Hylden med ni bøger, ryggens farve, teksten røber ikke svaret |
| [x] **C2 Turen, trin 1-2** (lavet 24. december 2026, [koden](kode/opdagelser-curie.md)) | Skuffen (wow 1) og måleren med loddet | Ny `js/bog/curie.js`, ny `js/data/forloeb/curie.js`, `liste.js`, `js/data/opdagelser/curie.js` | Node: tallene er dem fra tabellen. Browser: loddet med mus, finger og tastatur, `ROLIG` |
| [x] **C3 Stenen** (lavet 24. december 2026, [koden](kode/opdagelser-curie.md)) | Trin 3, "Det så du" og laboratoriet | De samme | Node: 52 og 9. Browser: telefon på langs, de 12 prøver |
| [x] **C4 Følg strålingen** (lavet 24. december 2026, [koden](kode/opdagelser-curie.md)) | Gåden i tre dele, `begblende` i Ordbogen | Ny `js/bog/curie-gaade.js`, ny `js/data/opdagelser/curie-gaade.js` | Node: der er altid en vej til begge stoffer. Browser: det forkerte glas giver et vink |
| [x] **C5 Skuret** (lavet 24. december 2026, [koden](kode/opdagelser-curie.md)) | Tallet, der klatrede, mørket (wow 2) og de to spalter | Ny `js/bog/curie-skur.js`, ny `js/data/opdagelser/curie-skur.js` | Node: 138 til 226,45. Browser: mørket, `ROLIG`, teksterne om faren er præcis dem fra drejebogen |
| [x] **C6 Find splinten** (lavet 25. december 2026, [koden](kode/opdagelser-curie.md)) | Fotoet og spillet | Ny `js/bog/curie-splint.js`, ny `js/data/splint.js` (geometrien uden DOM), `curie-vogn.webp`, `KILDER.md` | Node: formlen og krydset. Browser: træk, tastatur, fotoet hentes først her |
| [x] **C7 Siderne fra 1898** (lavet 25. december 2026, [koden](kode/opdagelser-curie.md)) | De fire sider med glødende steder | `lav_bogsider.py`, fire `curie-s….webp`, `KILDER.md`, `BOGEN` i ny `js/data/opdagelser/curie-sider.js` | Stederne ligger inden for siden, og BnF's linje står ved hver |
| [x] **C8 Om Curie** (lavet 25. december 2026, [koden](kode/opdagelser-curie-2.md)) | "Om Curie", links begge veje, `/faktatjek` | `OM` og én linje i hver af de andre dele | Linkene begge veje. Så har bogen status "prøve" |

**Afvigelser i C8 (valgt af sessionen, kan ændres af jer):** 1) Tallene er 52 og 9 i samme rækkefølge som i turen. 2) Spørgsmål 2 er "Var hun lige ved ikke at få prisen?", for kilden siger ikke, hvorfor hendes navn manglede. 3) Linket ved "Er det farligt?" er "Hvad vidste Marie Curie om det?", for hun vidste noget. 4) Teksten om 1995 siger ikke "mindre radium end ventet", for artiklen er kun set i referat. 5) Radium stilles frem uden at tælle som opdaget. 6) I Lys og farver står linket under "Vil du vide mere?" ved barium, og linkene til "stregkoder" og Tycho var der i forvejen (C4 og C6).

**Det mest usikre:** 1) Loddet i trin 2. Det er det, Marie virkelig gjorde, men det må ikke blive en prøve i fingerfærdighed. Bliver det drilsk i C2, så lad pletten finde nul af sig selv, når loddet er sluppet. 2) Om et barn forstår, at de to sten er *det samme*. De skal ligne hinanden på en prik, og den eneste forskel er skiltet "fra bjerget" og "Maries egen". 3) Syv sider, som hos Bohr.

## 16. Valgene
*Byggeriet venter ikke på dem. Uden et svar gælder anbefalingen.*

1. **Hvad skal bogen hedde?** Anbefaling: **"Stenen, der strålede for meget"**. Det er problemet, og det passer med spørgsmålet på ryggen. Eller: "Det usynlige spor". **Jeres svar 24. december 2026: "Go"** (givet til orkestratoren). Titlen er "Stenen, der strålede for meget".
2. **Hvor meget skal faren fylde?** Anbefaling: **en fast del af siden om skuret**, lige efter det smukke lys, og ét spørgsmål i "Om Curie". Tonen er rolig og uden billeder af sår. Eller: en hel side for sig selv.
3. **Skal hendes måler laves i 3D fra Blender?** Anbefaling: **nej, ikke nu.** Bøgerne er 2D, og trinnet handler om tallet. Eller: ja, som et "Gør det selv"-bord efter prøven (1-2 sessioner mere).
4. **Skal krigen og røntgenvognene have deres egen side?** Anbefaling: **ja**, med spillet "Find splinten". Der er intet blod, kun en skygge på en plade. Eller: kun ét spørgsmål i "Om Curie", så bogen får seks sider.
5. **Portrættet:** Anbefaling: **fotoet fra ca. 1920**, fordi fotografen og hans dødsår er kendt. Eller: det fra 1911 (yngre, fotografen ukendt, trykt i Nobelprisens årbog 1912).
