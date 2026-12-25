# Eftersyn og faktatjek: Ørsteds bog ("Den urolige nål")

*Lavet 24. december 2026 af Opus (effort xhigh) efter opgave 5 i [prompt-ti-minutter.md](../prompt-ti-minutter.md). Kun læst og skrevet: Intet i programmet er rettet, og ingen tests er kørt. Bogen er læst, som den lå på `origin/main` (a9466ef0).*

**Gennemgået:** alle tekster i `js/data/opdagelser/oersted.js` og `js/data/forloeb/oersted.js` (også de 53 rækker latin og dansk), koden til turen, laboratoriet og gåden (`js/bog/oersted.js`, `js/bog/oersted-gaade.js`) og tallene bag dem.
**Mangler:** Bogen er ikke set på en skærm. Latinen er ikke holdt op mod billederne af siderne igen, kun oversættelsen mod latinen. De tegnede felter på siderne (`felter`) er ikke kontrolleret.

**Kort sagt:** Fysikken og tallene holder. Det vigtigste fund er fortællingen om tilfældet (nr. 1). Nr. 2-5 er steder, hvor teksten siger noget lidt andet end kilden eller fysikken. Resten er sprog og småting.

**Status 25. december 2026: Alle 12 fund er tjekket igen og rettet.** Ingen venter. De ændrede tekster er set på pc (1280×800), tablet (820×1180, kun turen) og telefon (375×667, 667×375 og 844×390, den sidste kun turen).

**De nye kilder** (alle på archive.org, læst i OCR-teksten, kun de sider, der er nævnt): Gilbert, *Annalen der Physik* 66 (1820); Ørsted 1821 og 1830 i *Naturvidenskabelige Skrifter* bind II (1920), s. 223-225 og 356-358; Hansteens brev i Bence Jones bind 2 (1870), s. 395-396. Stauffer 1953 er stadig ikke læst.

**Fundet og rettet undervejs:** På en meget lav telefon på langs (667×375) lå skiltene "syd", "minus" og "plus" oven i hinanden i trin 2. "minus" står nu til højre for tråden, når der er plads (`js/bog/oersted.js`).

## Fundene (det værste først)

### 1. Historien om tilfældet er fra 1820, ikke fra Hansteens brev
- **Hvor:** `js/data/opdagelser/oersted.js:388` og `:425` (og kommentaren i `:386`).
- **Der står:** "Historien om et rent tilfælde kendes især fra et brev, som nordmanden Christopher Hansteen skrev næsten 40 år efter." Og i "Ærligt talt": "Ørsteds egen fortælling og Hansteens brev passer ikke helt sammen, og begge er skrevet flere år efter."
- **Galt:** (a) Tilfældet stod på tryk allerede i 1820. L.W. Gilbert, redaktør af *Annalen der Physik*, skrev det i indledningen til den tyske oversættelse: "What all research and effort had not produced, happened by chance to Professor Ørsted in Copenhagen". (b) Ørsted svarede ham **året efter**, i 1821, med sin egen fortælling. Den fra 1830, som vi bygger på, er altså ikke den første, og "begge er skrevet flere år efter" passer ikke. (c) Hansteen var ifølge historikeren Stauffer ikke i København, da det skete, så brevet er ikke et øjenvidnes.
- **Kilde:** G. Giuliani, arXiv 2102.11036 (2021), s. 7-9. Afsnittet er læst helt. Han henviser til Gilbert 1820 s. 292, Ørsteds *Betragtninger over elektromagnetismen* fra 1821 (i fransk oversættelse) og Stauffer 1953 s. 309. De tre er ikke læst selv.
- **Forslag til 388:** "Ikke helt. Ørsted havde længe troet, at strøm og magneter hører sammen. Året efter fortalte han, at han gjorde forsøget klar samme dag, som han skulle undervise. Men han vidste ikke, om det ville virke. En tysk redaktør skrev allerede i 1820, at det var et tilfælde. Det samme skrev nordmanden Christopher Hansteen næsten 40 år efter, men han var nok ikke i København, da det skete."
- **Forslag til 425:** "… passer ikke helt sammen. Ørsteds er fra året efter, og Hansteens er fra næsten 40 år efter."
- **Følger med:** "Han havde ledt i mange år" er lidt for stærkt. I 1812 skrev han, at man burde prøve, men han fortæller selv, at han ikke gik i gang dengang. "Havde længe troet" er sikkert. Faktafilens afsnit 3 bør også rettes.
- **Status 25. december 2026:** Rettet, men med originalerne og ikke kun Giuliani: Gilbert 1820, Ørsted 1821 og 1830 og Hansteens brev er læst. Hansteen flyttede til Norge i 1814, så der står, at han boede dér. "Ærligt talt" siger nu, hvad de to skrev om nålen. Faktafilen, tekstfilen, drejebogen og to fælder er rettet.

### 2. Ordet "kun" er faldet ud af oversættelsen
- **Hvor:** `js/data/opdagelser/oersted.js:242` og `:311`.
- **Der står:** "… at et batteri kan flytte en magnetnål, men når kredsen er lukket, ikke når den er åben …"
- **Galt:** Sætningen hænger ikke sammen, og det er en af de vigtigste i skriftet. Overskriften på stedet er "Kun når kredsen er lukket", og faktafilen (afsnit 2) har "men kun når".
- **Kilde:** Latinen på side 1: *idque circulo galvanico cluso, non aperto*. Den engelske oversættelse fra 1820 siger "but by a closed galvanic circuit, not an open one" (citeret i I. Falconer, arXiv 2306.06424).
- **Forslag:** "men **kun** når kredsen er lukket, ikke når den er åben" begge steder.
- **Status 25. december 2026:** Rettet begge steder.

### 3. "Kraften vender under tråden" peger på det forkerte sted
- **Hvor:** `js/data/forloeb/oersted.js:19` (svaret på gættet "Drejer mod vest igen" i trin 4).
- **Der står:** "Men kraften vender under tråden."
- **Galt:** I trin 4 ligger tråden under nålen, så nålen er nu **over** tråden. Under tråden var den i trin 1-3, og dér gik kraften mod vest. Teksten bytter om på det, som hele gåden bagefter handler om.
- **Kilde:** `ringRetning` i `js/data/strom.js` (regnet efter: under giver vest, over giver øst) og *Experimenta* s. 2-3.
- **Forslag:** "Det ville den, hvis tråden bare skubbede til den ene side. Men over tråden går kraften den modsatte vej af under den."
- **Status 25. december 2026:** Rettet med andre ord: "Men nu er nålen over tråden, og dér går kraften den anden vej." Så skal man ikke selv regne ud, hvad der er over hvad.

### 4. Forordet til gåden siger, at vennerne så på hver gang
- **Hvor:** `js/data/opdagelser/oersted.js:182`.
- **Der står:** "Ørsted har prøvet igen og igen, mens hans venner så på."
- **Galt:** Ørsted skriver selv det modsatte, og det står i bogen (række `:315`): "Tit lavede jeg forsøg alene. Men det, jeg opdagede på den måde, gentog jeg, mens disse meget lærde mænd var samlet." Kun Esmarch kalder han sin ven.
- **Kilde:** *Experimenta* s. 1, linje 15-17.
- **Forslag:** "Ørsted har prøvet igen og igen, tit helt alene. Bagefter viste han det for en lille flok lærde. Han har fire svar fra nålen, men de ligner et rod. Hvilken form har kraften?"
- **Status 25. december 2026:** Rettet som foreslået.

### 5. Hvorfor tråden skulle gløde: Kun den halve forklaring
- **Hvor:** `js/data/forloeb/oersted.js:68`.
- **Der står:** "Det var Ørsteds måde at se på, om batteriet var stærkt nok."
- **Galt:** Det passer med *Experimenta* s. 1, men han havde også en grund mere: Han troede, at virkningen var størst, når tråden glødede. Derfor brugte han en meget tynd tråd af platin i timen. Det er en god historie for en 13-årig, for det var en forkert idé, der alligevel virkede.
- **Kilde:** Ørsted 1821, citeret i arXiv 2102.11036 s. 7-8 ("Since I was expecting the maximum [effect] from a discharge that produces incandescence, I inserted a very thin platinum wire"). Et søgeresultat fra *The Earliest Electromagnetic Instruments* (Smithsonian, Project Gutenberg 34061) siger det samme. Domænet er lukket, så siden er ikke læst.
- **Hænger sammen med det:** I trin 1 er tråden mørk, og først i trin 2 siger teksten "Nu gløder tråden!". Efter Ørsteds fortælling fra 1821 var tråden i timen valgt, så den kunne gløde. Om den gjorde det, står der ikke i det, jeg har læst. Trin 1 behøver ikke at laves om, men det kan stå i "Ærligt talt", når teksten fra 1821 er læst.
- **Forslag:** "Så kunne Ørsted se, at batteriet var stærkt nok. Han troede også, at kraften var størst, når tråden glødede. Men det er strømmen, der tæller, ikke gløden."
- **Status 25. december 2026:** Rettet, og forklaringen er blevet bedre: Ørsted fortæller i 1830, at han først kun brugte tynde tråde, fordi han troede, de skulle gløde, og at tykkere tråde virkede meget bedre. At vi ikke ved, om tråden glødede i timen, står i "Ærligt talt".

### 6. Lysene på ringen kan ligne noget, der løber rundt
- **Hvor:** `js/bog/oersted-gaade.js` (`ring()`, de tre lys med hale) og `js/data/opdagelser/oersted.js:431` ("Ærligt talt").
- **Galt:** Lysene løber rundt om tråden. Et magnetfelt har en retning, men intet løber rundt i det. Ørsted troede selv, at noget gjorde ("motus per gyros"), så misforståelsen er nærliggende. "Ærligt talt" nævner det ikke.
- **Kilde:** Almindelig fysik (feltlinjer viser retning, ikke bevægelse).
- **Forslag, en sætning mere i `:431`:** "Lysene på ringen viser, hvilken vej kraften peger. Der er ikke noget, der løber rundt."
- **Status 25. december 2026:** Rettet som foreslået. Animationen er ikke ændret.

### 7. Forkert ordstilling
- **Hvor:** `js/data/forloeb/oersted.js:13`.
- **Der står:** "Ørsted skrev, at sådan noget var aldrig set før med elektricitet."
- **Forslag:** "Ørsted skrev, at sådan noget aldrig var set før med elektricitet."
- **Status 25. december 2026:** Rettet.

### 8. "Andre slags elektricitet" siger ikke en 13-årig noget
- **Hvor:** `js/data/forloeb/oersted.js:9`.
- **Der står:** "Det skulle man tro, for metal kan stoppe andre slags elektricitet."
- **Forslag:** "Det skulle man tro, for metal kan skærme for elektrisk ladning, som den i en ballon, du har gnedet. Men nålen blev stående skævt."
- **Status 25. december 2026:** Rettet som foreslået.

### 9. Tråden hedder pludselig ledningen
- **Hvor:** `js/data/opdagelser/oersted.js:151` (kernesætningen, som vises, når gåden er løst).
- **Galt:** Turen, gåden og siderne siger "tråden" hele vejen. Kernesætningen siger "ledningen" to gange, og "den går i ring" kan både være magnetismen og ledningen.
- **Forslag:** "Ørsted kunne ikke se magnetismen. Men han flyttede tråden rundt om en nål, og svarene passede med, at kraften går i ring om tråden." (Linjen ved knappen i `:382` må gerne sige "ledningen", for det ord bruges i Strøm og magneter.)
- **Status 25. december 2026:** Rettet som foreslået (orkestratoren sagde ja, og brugeren kan ændre det). Også i drejebogen, faktafilen og "Ikke afprøvet".

### 10. "Den ring, du selv fandt" står der også, når man ikke har fundet den
- **Hvor:** `js/data/opdagelser/oersted.js:288`, vist af `js/bog.js:439` uden betingelse.
- **Galt:** Man kan bladre forbi gåden og læse side 4 først. Så passer sætningen ikke.
- **Forslag:** "Det er ringen fra gåden." Den røber lige så meget som fanens navn, "Ringen", men påstår ikke noget om læseren.
- **Status 25. december 2026:** Rettet som foreslået.

### 11. "Var han den første?" får ikke et svar
- **Hvor:** `js/data/opdagelser/oersted.js:393`.
- **Galt:** Svaret går lige til Romagnosi og slutter med "Det er noget andet." Læseren skal selv regne ud, at svaret er ja.
- **Forslag:** Begynd med: "Ja, så vidt vi ved." Resten kan stå. (Falconer skriver det samme: Han var den første med en lukket kreds og nålen uden for den.)
- **Status 25. december 2026:** Rettet som foreslået.

### 12. Det samme to eller tre gange (lille)
- **Kobberpladen og jernet** forklares i trin 3 (`js/data/forloeb/oersted.js:80`), i laboratoriet og i "Ærligt talt" (`js/data/opdagelser/oersted.js:427`). Den sidste kan nøjes med: "Ørsted skrev ikke, hvilket metal han lagde imellem. Vi har valgt kobber."
- **At man ikke kunne måle strømmen** står i trin 2 og i "Vil du vide mere?". Det gør ikke noget, for det sidste sted bruger det til noget nyt.
- **Status 25. december 2026:** Kobberet er kortet af. Strømmåleren er ikke ændret, som fundet også siger.

## Tjekket, og det holdt
**Fakta (mest mod andre kilder end faktafilens):**
| Påstand | Kilde | Resultat |
|---|---|---|
| Aluminium: den første, vist frem i 1825, ikke helt rent | lex.dk "H.C. Ørsted" (åbnet) og sciencenordic.com (søgeresultat: vist i Videnskabernes Selskab 18. februar 1825) | Holder |
| Professor i fysik og 42 år i 1820, 1777-1851 | lex.dk (åbnet): ekstraordinær professor 1806, ordinær fra 1817 | Holder |
| Ilt og brint er hans ord fra 1814, før hed de surstof og vandstof | lex.dk (ordene, åbnet), videnskab.dk og KVANT (året og de gamle navne, søgeresultater) | Holder |
| Romagnosi: ingen lukket kreds, nok elektrisk ladning | I. Falconer, arXiv 2306.06424 (stedet er læst: "he was using an open circuit"), og Selleri, IEEE 2023 (søgeresultat) | Holder, også "nok" |
| Forskere i Paris var i gang i september, og mange tvivlede først | Linda Hall Library og Eduscol (søgeresultater): Arago 11. september, Ampère 18. og 25. september | Holder |
| Engelske jernbaner brugte nåletelegrafer omkring 1840 | London Museum og Wikipedia (søgeresultater): Great Western 1838-1839, London-Blackwall 1840 | Holder |
| Første gang var i en time, og virkningen var svag | lex.dk (åbnet): "en svag forstyrrelse af en kompasnål" | Holder |

**Oversættelsen:** Alle 53 rækker er læst mod latinen, der står ved siden af. Kun nr. 2 ovenfor er forkert.

**Fysik (regnet med `js/data/strom.js`):** 45° mod vest over nålen og 45° mod øst under den, 3,5° i trin 1, 22° til siden og 0° på tværs. Det passer med teksterne. Gådens fire pile er alle ens med feltet om tråden, og formerne får 0, 1 og 4 rigtige, som teksten siger. 1,7 ampere i ca. 2 cm afstand giver ca. 17 µT, det samme som Jordens vandrette felt i København. Trådens farve følger temperaturen rigtigt (rød fra 4 kasser).

**Steder, man kan sidde fast:** Ingen fundet ved at læse koden. Turens fire trin kan altid gøres færdige med "Næste ›". Slipper man tråden eller en ting for tidligt, glider den tilbage. I gåden kan en forkert nål altid drejes igen, og en forkert form kan byttes ud.

**Røbes svaret for tidligt?** Nej. Der er ingen ring om tråden i turen eller i gåden, før formen er fundet, og svaret på et gæt vises først efter forsøget.

## Til den, der retter
Nr. 1-5 og 7 er rene tekstrettelser og kan laves i én lille PR. Nr. 1 skal også ind i [faktafilen](../fakta-videnskabsfolk/oersted.md) afsnit 3 og i [oersted-tekster.md](../fakta-videnskabsfolk/oersted-tekster.md) afsnit 4 og kan blive en fælde i [fakta-faelder-videnskabsfolk-2.md](../erfaringer/fakta-faelder-videnskabsfolk-2.md): "En myte kan være ældre end den kilde, vi fandt den i." **Bedst at læse først:** Stauffer 1953 (*Isis* 44, s. 307) og Ørsteds egen tekst fra 1821. Lukkede domæner i dag: nbi.ku.dk, ghtc.usp.br, gutenberg.org, lindahall.org og commons.princeton.edu.
