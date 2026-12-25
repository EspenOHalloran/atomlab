# Drejebog: H.C. Ørsted, den urolige nål

*Opus' udkast 23. december 2026, **lavet af Opus xhigh i stedet for Fable** (bogen "Ørsted" i [plan-videnskabsfolk.md](plan-videnskabsfolk.md), jeres go samme dag: "Ja, byg videre natten over, også på Ørsted"). På hylden står den mellem Newton (1687) og Curie (1898). Bygges med `js/bog.js` som [Newtons bog](drejebog-newton.md). Faktagrundlaget er [fakta-videnskabsfolk/oersted.md](fakta-videnskabsfolk/oersted.md) (kaldes "faktafilen"). Valgene i afsnit 16 har jeres go fra samme dag. Intet er bygget.*

**Det, bordet i Strøm og magneter ikke giver:** Turen "Nålen og spolen" *viser* ringene om ledningen med små nåle. Ørsted så dem aldrig. I bogen er de usynlige, og man **finder selv ud af dem** med hans egne fire svar. De to steder linker til hinanden: Bogen slutter ved bordet, hvor man ser den ring, man lige har regnet ud.

## 1. Kernesætningen
*Efter fem minutter kan brugeren sige:*

**"Ørsted kunne ikke se magnetismen. Men han flyttede tråden rundt om en nål, og svarene passede med, at kraften går i ring om tråden."**

(Forsigtig med vilje: Ørsted skriver selv, at ringen "synes at være" den betingelse, der skal til, side 4.)

- **Det første wow** (C1): Tyve kobberkasser fyldes én for én. Tråden bliver mørkerød, orange og hvidgul, og nålen, der før kun rystede, svinger ud til 45°.
- **Det andet wow, bogens fedeste øjeblik:** Fire løse pile ligger om ledningen. Man trækker en streg gennem dem, og den lukker sig til en ring, der lyser op og begynder at løbe rundt.
- **Det, barnet fortæller en ven:** "Han fandt formen på noget, ingen kan se, med en kompasnål."
- **Noget, man selv finder** (C3, ingen tekst nævner det): I laboratoriet kan ledningen drejes på tværs af nålen. Så står nålen helt stille, selv om tråden gløder (side 3).

## 2. Den røde tråd
Spørgsmålet **"Hvorfor drejede kompasnålen?"** (står allerede i `js/data/opdagelser.js`) driver alle fem opslag. Titlen på omslaget er **"Den urolige nål"**, som ikke røber svaret (A6).

| Opslag | Delen af historien | Slutter med |
|---|---|---|
| 1 Forsiden | **Manden og mistanken:** En professor tror, at strøm og magneter hører sammen, men ingen har kunnet vise det | "Begynd ›" |
| 2 Den urolige nål (turen) | **Sporene:** nålen ryster, svinger, lader sig ikke stoppe og drejer den modsatte vej under ledningen | "Find formen ›" (den vigtige knap) |
| 3 Fire svar (gåden) | **Tanken:** Hvilken form passer med alle fire svar? | "Se det i bogen fra 1820 ›" |
| 4 De fire sider | **Kilden selv:** hele skriftet, side for side | "Men var det et tilfælde? ›" |
| 5 Om Ørsted | **Hvad det betød**, og myten | "Se ringen, Ørsted aldrig så ›" (Gør det selv) |

**Tråde til de andre bøger:** Newton beskrev en kraft, der trækker lige ind mod midten. Ørsteds går rundt. Den sammenligning står i "For nørder" med "Læs Newtons bog ›".

## 3. Bogen og stilen
**Hele bogen er 2D** (planens regel). 3D er kun Gør det selv.
- **Papiret** er brunligt som Smithsonians eksemplar (forslag `papir: '#efe4cf'`, `papirMørk: '#d8c7a6'`), blækket brunsort (`#1b1612`).
- **Skriften** til overskrifter og det store forbogstav er **Bodoni Moda** (SIL OFL, planens valg til 1800-tallet), skåret ned til de tegn, bøgerne bruger, som de andre. Brødteksten er programmets skrift, mindst 15 px.
- **Ryggen** er mørk blågrå med kobber (forslag `ryg: '#2f3a44'`, `rygKant: '#c98a5a'`). Ses på hylden ved siden af Tychos blå i Ø1.
- **Tegningerne** er kobberstik i sort streg, set lige oppefra i turen og langs ledningen i gåden. **Kun tre ting har farve:** nålens røde ende, den glødende tråd og det, man kan trække i (lyseblå, A7).
- **Fortælleren** taler i nutid og tredje person. Ingen opdigtede citater. Hans ord kommer kun i vores oversættelse og med "skrev han".

## 4. Opslag 1: Forsiden
- **Bogteksten** (stort forbogstav): "**København, 1820.** Hans Christian Ørsted er 42 år og professor i fysik. Han tror, at strøm og magneter hører sammen, men ingen har kunnet vise det. Andre har lagt en magnetnål ved et batteri, og der skete ingenting. Nu står han foran sine tilhørere med et lille batteri, en metaltråd og et kompas."
- **Vignetten:** et kompas med en vandret tråd over (stille, bred og lav).
- **Portrættet:** Eckersberg 1822. Småt: "Hans Christian Ørsted · 1777-1851" og "Malet af C.W. Eckersberg i 1822, to år efter forsøget."

## 5. Opslag 2: Turen "Den urolige nål"
Fire trin, **to gæt** (trin 3 og 4), højst fem minutter. **Turens `om`:** "En tur i 4 trin om en kompasnål, der ikke vil ligge stille. Bagefter leger du frit." Billedet ses oppefra: nord er op, vest til venstre, og tråden ligger langs nålen med **minus i den nordlige ende**.

| Trin | Spørg | Gæt | Gør | Så |
|---|---|---|---|---|
| 1 *Midt i undervisningen* | Ørsted er i gang med at undervise. Tråden ligger over nålen, men den ene ende er løs. Nålen peger mod nord og rører sig ikke | – | Træk trådens løse ende hen til batteriet ved den lyseblå ring | Nålen rystede! Kun en lille smule, men først da strømmen havde en hel vej rundt |
| 2 *Tyve kasser* | Ørsted og hans ven Esmarch bygger et stort batteri af kobberkasser | – | Stryg hen over kasserne, så de bliver fyldt én for én. Hold øje med tråden og nålen | Nu gløder tråden, og nålen svinger 45° mod vest. Jo stærkere batteri, jo mere drejer den |
| 3 *Glas, træ og sten* | Ørsted stiller ting mellem tråden og nålen: glas, træ, metal, vand og sten. Stopper én af dem kraften? | *Ja, metallet* / *Ja, stenen* / *Nej, ingen af dem* | Træk tingene ind over nålen, til sidst flere på én gang | Nålen blev stående skævt. Kraften gik lige igennem dem alle sammen |
| 4 *Under nålen* | Med tråden over nålen drejer den mod vest. Nu flytter Ørsted tråden ned under nålen. Hvad gør den? | *Drejer mod vest igen* / *Drejer mod øst* / *Bliver stående* | Træk tråden ned under nålen | Den drejede mod øst! Over og under tråden skubber kraften hver sin vej |
| 5 **Det så du** | Kernesætningen og opsamlingen | – | Vælg en vej | – |

**De to gæt mod reglen (B4):** Trin 3: (a) overrasker, for man venter, at noget kan stoppe den, (b) kun ét svar er rigtigt, fordi spørgsmålet kun gælder de fem ting på bordet, (c) nålen svarer med det samme. Trin 4: (a) samme tråd, modsat vej, (b) kun mod øst, (c) nålen svinger over.

**Svarene på gættene:**
- Trin 3: *Metallet:* "Det skulle man tro, for metal kan skærme for elektrisk ladning, som den i en ballon, du har gnedet. Men nålen blev stående skævt." *Stenen:* "Selv en tyk sten hjalp ikke." *Ingen af dem:* "Rigtigt. Ørsted skrev, at sådan noget aldrig var set før med elektricitet."
- Trin 4: *Mod vest:* "Det ville den, hvis tråden bare skubbede til den ene side. Men nu er nålen over tråden, og dér går kraften den anden vej." *Mod øst:* "Rigtigt, og det er det vigtigste spor i hele sagen." *Bliver stående:* "Tråden er lige så tæt på som før, så kraften er der stadig. Den går bare den anden vej."

**Hvorfor …? (`mereSpørg` og `mere`):**
- Trin 1, "Hvorfor var det ikke set før?": "Andre havde prøvet med et batteri, hvor trådene ikke var samlet. Så løber der ingen strøm, og nålen mærker ikke noget."
- Trin 2, "Hvorfor skulle tråden gløde?": "Gløden viste, at batteriet var stærkt nok, for en strømmåler fandtes ikke endnu. Ørsted troede først, at det kun virkede, når tråden glødede. Men tykkere tråde virkede bedre. Det er strømmen, der tæller."
- Trin 3, "Kan intet stoppe den?": "Jo, jern kan ændre den. Jern bliver selv magnetisk og leder kraften en anden vej. Ørsted skrev bare 'metal'. Her er pladen af kobber." **(Skal med, så gættet ikke lærer, at intet kan skærme.)**
- Trin 4, "Trækker tråden ikke bare i nålen?": "Det troede Ørsted heller ikke. Han flyttede tråden lidt mod øst og lidt mod vest, og nålen drejede stadig samme vej. Var det et træk, skulle den have vendt."

**Scenen i hvert trin:**
- **Trin 1:** Klasseværelset er kun antydet med tre rækker hoveder i skygge nederst. Når kredsen lukkes, ryster nålen ca. 5° og falder til ro. Tilhørernes hoveder rører sig ikke (det gjorde ikke stort indtryk, faktafilen afsnit 3).
- **Trin 2 (wow 1):** Tyve kasser i to rækker. Et strøg fylder dem med et lille plask hver. Glød og udslag følger antallet. "Vis mig" fylder resten på 2 s. Med `ROLIG` skifter det i fire trin uden flimmer.
- **Trin 3:** De fem ting ligger ved kanten med navne på (B9). Hver plade er halvgennemsigtig, så man ser nålen under den. Færdig efter tre ting, eller når to ligger oven på hinanden.
- **Trin 4:** Tråden trækkes ned langs siden af kompasset og ind under det. På vejen ses den stiplet. Nålen svinger gennem nord og over på den anden side.
- **Trin 5 "Det så du"** (B17): **Det så du:** kernesætningen i du-form, men uden ringen, fordi gåden kommer nu: "Nålen drejede kun, når strømmen havde en hel vej rundt. Fem ting kunne ikke stoppe kraften, og over og under tråden gik den hver sin vej." **Hvorfor er det spændende?** "Ørsted kunne ikke se kraften. Han kunne kun se, hvad den gjorde ved nålen. Sådan finder forskere stadig ud af det, ingen kan se." **Hvad betød det?** "En nål, der drejer, når nogen tænder for strømmen langt væk, kan sende beskeder. Den idé blev til telegrafen." *(Tjekkes i Ø3, faktafilen afsnit 5.)* **Vejene:** "Find formen ›" (primær), "Bladr videre" (sættes af klodsen) og "Tag turen igen".

**Hele kernesætningen** vises først, når gåden er løst. I "Det ved jeg nu" står den, som den er i afsnit 1.

**Laboratoriet** (tre kapitler): "Tråden" (over, under, til siden, på tværs, tættere på), "Ting imellem" (også en jernplade, hvor nålen bliver urolig og ikke peger, som den plejer) og "Andre nåle" (magnet, messing og glas. Kun magneten drejer, side 3).

## 6. Opslag 3: Fire svar (gåden)
**Forordet:** "**København, juli 1820.** Ørsted har prøvet igen og igen, tit helt alene. Bagefter viste han det for en lille flok lærde. Han har fire svar fra nålen, men de ligner et rod. Hvilken form har kraften? Nu er det din tur." og "Se de fire svar ›".

**Del 1: Sæt pilene.** Billedet drejer, så man ser lige ind langs tråden (en rund prik midt i). Rundt om er fire pladser til nålens røde ende. Fire kort med Ørsteds egne linjer (vores oversættelse, forkortet):

| Kortet | Pladsen | Pilen |
|---|---|---|
| "Nålen er under tråden: Den går mod vest" (side 2) | under | ← |
| "Nålen er over tråden: Den går mod øst" (side 2) | over | → |
| "Tråden er på vestsiden af nålen: Den røde ende bliver trykket ned" (side 3) | til højre (øst) | ↓ |
| "Tråden er på østsiden: Den bliver løftet" (side 3) | til venstre (vest) | ↑ |

Man trykker på pladsen, til pilen peger rigtigt. En forkert pil ryster og bliver stående, så man kan prøve igen. Øst og vest står ved kanten. **Set mod nord, med øst til højre og minus i den fjerne ende.** Facit er regnet efter (faktafilen afsnit 2) og testes i Node mod `ringRetning` i `js/data/strom.js`.

**Del 2: Find formen.** Tre former kan lægges over pilene: "Lige ind mod tråden", "Den samme vej overalt" og "Rundt om tråden".
| Form | Det, man ser |
|---|---|
| Lige ind | Alle fire pile stritter på tværs af stregerne |
| Samme vej | Én pil passer, de andre tre gør ikke |
| **Rundt** | Alle fire pile ligger på linjen. Ringen lukker sig, lyser op og løber rundt, og flere ringe breder sig ud (wow 2) |

**Linjen bagefter:** "Alle fire passer. Kraften går i ring om tråden, og Ørsted fandt det uden at se den." Boksen under: "På to modsatte sider af en ring går det hver sin vej. Derfor drejede nålen forskelligt over og under tråden." Og "Se det i bogen fra 1820 ›".

- **Hvorfor den gåde:** Det er Ørsteds egen slutning på side 4, og det er delens kernesætning ("De gættede ikke bare").
- *Valgt fra:* hans regel om polerne på side 3 (sværere at sige end at se) og tråden bøjet som et U.

## 7. Opslag 4: De fire sider fra 1820
**Linjen øverst:** "Hele skriftet er kun fire sider. Ørsted skrev det på latin, så forskere i hele Europa kunne læse det. Her er det hele." Fire sider som en sti, ni glødende steder. Latin og dansk står i faktafilen afsnit 2.

| Side | Fane | De glødende steder |
|---|---|---|
| **1** (`n4`) | Midt i undervisningen | 1) De første forsøg i vinterens timer. 2) Kun når kredsen er lukket. 3) De tyve kasser |
| **2** (`n5`) | Glas, træ og sten | 4) ¾ tomme og 45°. 5) "Derfor kan det slet ikke være tiltrækning." 6) Gennem glas, metal, træ, vand … |
| **3** (`n6`) | Reglen | 7) Over mod vest, under mod øst |
| **4** (`n7`) | Ringen | 8) *gyros peragere*: "at den går rundt i ring". 9) Datoen 21. juli 1820 og navnet |

- **Hentning** (valg 5): Ingen side hentes, før opslaget åbnes. Så den valgte først og resten i baggrunden, som `sideBilleder` gør i dag. På `LAV_KVALITET` hentes de andre først, når man trykker på fanen, hvis klodsen let kan det.
- **"Linje for linje":** alle fire sider. Side 1 og 3 læses som billeder i Ø5, ikke i OCR.
- **Knap ved sted 8:** "Se ringen i 3D ›" (Strøm og magneter).

## 8. Opslag 5: Om Ørsted
**Fremme:** "Hans Christian Ørsted (1777-1851)". To tal: **4 sider** og **45°**. Tre sætninger: "Ørsted viste, at strøm kan flytte en magnetnål, og at kraften går i ring om ledningen. I dag hedder det et magnetfelt. Få uger efter gik forskere i Paris i gang med at undersøge det." Den vigtige knap: **"Se ringen, Ørsted aldrig så ›"**.

**Fire spørgsmål:**
1. **Var det et tilfælde?** Ikke helt. *(Rettet 25. december 2026 efter originalerne: Historien er fra Gilbert i 1820, og Ørsted svarede i 1821. Teksten i `OM.hvorfor` gælder, kilderne står i faktafilen afsnit 3.)*
2. **Var han den første?** Ja, så vidt vi ved. Italieneren Romagnosi flyttede en nål med et batteri i 1802. Men han brugte kun den ene ende af batteriet, så der løb ingen strøm gennem en ledning. Det var noget andet.
3. **Hvorfor skrev han på latin?** Så kunne lærde i alle lande læse det med det samme. Der findes også en gammel dansk udgave, hvor han kalder det "den electriske Vexelkamp".
4. **Hvad har ilt med Ørsted at gøre?** Han fandt på de danske ord ilt og brint. Før brugte man de fremmede navne oxygen og hydrogen. *(Forkert: De hed surstof og vandstof, se afvigelserne i Ø6.)*

**For nørder:**
- **Hvad mente han med "konflikt"?** Ørsted tænkte sig to slags elektricitet, plus og minus, der løb mod hinanden og kæmpede i tråden og i rummet omkring den. I dag siger vi, at elektroner løber den ene vej gennem ledningen, og at de laver et magnetfelt omkring den. Ringen var rigtig, men kampen er vi gået væk fra.
- **Han tog også fejl:** På side 4 skriver han, at lys og varme er den samme kamp, og at minus kun skubber til nordpolen. Det holder ikke i dag.
- **Newtons kraft og Ørsteds:** Tyngden trækker lige ind mod midten. Ørsteds kraft går på tværs. Det var så mærkeligt, at mange måtte prøve det selv. *(Den sidste sætning tjekkes i Ø6 eller udgår.)* "Læs Newtons bog ›"
- **¾ tomme og 45°:** Det svarer til ca. 1,7 ampere 2 cm væk, regnet med Jordens magnetfelt i København i dag.

**Ærligt talt:**
- Siderne har ingen tegninger. Alle billeder i turen og gåden er vores egne.
- Ørsted skrev "metal" uden at sige hvilket. Vi har valgt kobber. En jernplade ville have ændret svaret, fordi jern selv bliver magnetisk.
- De små forsøg var tidligt i 1820 og de store i juli. Den præcise dag for det første kender vi ikke sikkert.
- Tråden gløder for pænt, og kasserne virker én for én. I et rigtigt batteri skulle alle kasserne være fyldt, før strømmen løb, og batterier fra 1820 blev hurtigt svagere.
- Ørsted beskrev flere forsøg, end der er med her, og pilene i gåden viser fire af dem.
- Oversættelsen er vores egen.

## 9. Gør det selv og links begge veje
**"Se ringen, Ørsted aldrig så ›"** åbner **Strøm og magneter** med linjen: "Slå magnetfeltet til, og se ringene om ledningen. Vend batteriet: De løber den anden vej." *Ø6 tjekker på skærmen*, hvad kontakten hedder, og at turen "Nålen og spolen" ikke starter oven i, når man kommer fra bogen.

**Tilbage:** "Læs Ørsteds bog ›" på kortet "Hvordan ved vi det?" (`KORT` i `js/data/strom.js`, id `orsted`) og ved aluminium i Det periodiske system (`js/data/fakta.js`). Begge er én linje i et andet spors fil og laves i Ø6, når Strøm PR 3 er merget.

## 10. Valgt fra
Aluminium (kun linket), Aanden i Naturen og filosofien, Ampère og Faraday (hører til Strøm og magneter), Ørsted-satellitten og firmaet Ørsted, broderen, tankeeksperimentet og klangfigurerne.

## 11. Billederne
| Billede | Kilde | Licens | Bruges |
|---|---|---|---|
| **Portrættet** | C.W. Eckersberg 1822, Commons `File:Ørsted.jpg` (2.309 × 2.918 px) | Public domain ifølge Commons (Eckersberg døde 1853). **Ø1 tjekker årstal og licens på kildens egen side** (museets, hvis den findes) og skriver begge i `KILDER.md`. Reserve: C.A. Jensen 1832-1833, Statens Museum for Kunst KMS8176 | Forsiden og hylden, `lav_portraet.py oersted`, 600 × 750, ca. 180 KB |
| **Side 1-4** | *Experimenta* 1820, Smithsonian, archive.org `Experimentacirc00Orst`, `n4`-`n7` | Public domain (bibliotekets egen frigivelse) | `lav_bogsider.py oersted`, ca. 190 KB pr. side, hentes først, når opslaget åbnes |
| Tegningerne | Vores egne | Vores | `js/bog/oersted.js`, `js/bog/oersted-gaade.js` |

I alt ca. 940 KB og skriften (ca. 50 KB), lige under Retningens 1 MB.

## 12. Ordene
Ingen nye fagord i turen og gåden: "kraften", "tråden", "en hel vej rundt". *Magnetfelt* kommer først i "Om Ørsted" og står i Ordbogen fra Strøm og magneter.

## 13. Prøven
1. Hvorfor drejede nålen? (Der løb strøm i tråden, og strøm laver magnetisme.)
2. Hvordan fandt Ørsted ud af, at det går i ring, når han ikke kunne se det? (Han prøvede over, under og på siderne.)
3. Kan noget stoppe kraften? (Ikke de fem ting. Jern kan ændre den.)

**Se efter imens:** Forstår barnet, at man ser oppefra i turen og langs tråden i gåden? Kommer der en lyd, når ringen lukker sig? Bliver pilene sat ved at læse eller ved at prøve sig frem?

## 14. Fakta
Alt med kilde og sikkerhed står i faktafilen. **Tjekket:** telegrafen (Ø3, 23. december 2026). **Tjekkes undervejs:** "nordmanden Hansteen", "få uger efter" (september 1820, [fakta-strom-og-lys.md](fakta-strom-og-lys.md) afsnit 4), hvem der oversatte den danske udgave, og "mange måtte prøve det selv" (Ø6). **Regnet:** 1,7 A giver 45° ved 2 cm. Efter Preeces regel (fra hukommelsen) gløder en platintråd på ca. 0,15 mm ved den strøm, så glød og udslag kan godt høre sammen.

## 15. Byggeriet (Ø1-Ø6)
*Model: Opus, effort høj (Ø4 xhigh, fordi den er bogens wow). Én PR pr. session. Rækkefølgen er fast.*

| Trin | Hvad | Filer | Testene ser efter |
|---|---|---|---|
| [x] **Ø1 Forsiden** (lille, lavet 23. december 2026, [koden](kode/opdagelser-oersted.md), [prompten](arkiv/prompt-oersted-2.md)) | Omslaget, portrættet, vignetten og skriften Bodoni Moda | `js/data/opdagelser.js` (`oersted`, og et `spørgsmål` til Bohr), ny `js/data/opdagelser/oersted.js`, `js/bog.js` (vignetten), `style.css` (Opdagelsernes blok), `lav_portraet.py`, `oersted.webp`, `fonts/`, begge `KILDER.md`, `tests/opdagelser.mjs` | Hylden med syv bøger, ryggens farve, skriften hentes kun med bogen |
| [x] **Ø2 Turen, trin 1-2** (mellem, lavet 23. december 2026, [koden](kode/opdagelser-oersted.md), [prompten](arkiv/prompt-oersted-3.md)) | Bordet oppefra, kredsen, kasserne og wow 1 | Ny `js/bog/oersted.js`, ny `js/data/forloeb/oersted.js`, `liste.js`, `js/data/opdagelser/oersted.js` | Node: 45° med tyve kasser. Browser: træk og strøg, `ROLIG` |
| [x] **Ø3 Turen, trin 3-4** (mellem, lavet 23. december 2026, [koden](kode/opdagelser-oersted.md), [prompten](arkiv/prompt-oersted-4.md)) | Tingene imellem, under nålen og "Det så du" | De samme | Node: vest over, øst under. Browser: træk, telefon på langs |
| [x] **Ø3b Laboratoriet** (lille til mellem, lavet 23. december 2026, [koden](kode/opdagelser-oersted.md), [prompten](arkiv/prompt-oersted-4b.md)) | De tre kapitler "Tråden", "Ting imellem" og "Andre nåle" | De samme og Opdagelsernes blok i `style.css` | Node: stille på tværs. Browser: kapitlerne og 844×390 |
| [x] **Ø4 Fire svar** (mellem, lavet 23. december 2026, [koden](kode/opdagelser-oersted.md), [prompten](arkiv/prompt-oersted-5.md)) | Gåden og wow 2 | Ny `js/bog/oersted-gaade.js` og `js/bog/oersted-streger.js` | Node: facit mod `ringRetning`, og kun ringen passer. Browser: mus, tryk, tastatur |
| [x] **Ø5 De fire sider** (mellem, lavet 23. december 2026, [koden](kode/opdagelser-oersted.md), [prompten](arkiv/prompt-oersted-6.md)) | Siderne, ni steder, "Linje for linje" | `lav_bogsider.py`, fire webp, `KILDER.md`, `BOGEN`, ny `docs/fakta-videnskabsfolk/oersted-tekster.md` | Felterne rammer, og intet hentes, før opslaget åbnes |
| [x] **Ø6 Om Ørsted** (mellem, lavet 23. december 2026, [koden](kode/opdagelser-oersted.md), [prompten](arkiv/prompt-oersted-7.md)) | "Om Ørsted", Gør det selv og links begge veje, `/faktatjek` | `OM`, én linje i `js/data/strom.js` og `js/data/fakta.js` | Linkene begge veje. Så har bogen status "prøve" |

**Afvigelser i Ø1:** Så længe bogen kun har forsiden, står der "Resten af bogen er på vej. Lige nu er der kun denne side." i rækken under bogen (valgt af orkestratoren). Vignetten er set skråt fra siden, så man kan se, at tråden er over nålen. Bodoni Moda er låst til den kraftige tegning (`opsz` 9), ellers ligner H i titlen II. Årstal, museum og licens for portrættet er læst på Commons. Museets egen side er ikke fundet.

**Afvigelser i Ø2:** Lyset er dæmpet i trin 2 (lyse streger på mørkt), ellers kan gløden ikke ses på papiret. Trådens varme følger strømmen, så de første tre kasser kun ses på nålen og på det lys, der løber gennem tråden. Så i trin 2 siger, at minus er mod nord (reglen i faktafilen afsnit 7). "Hvad betød det?" handler om det første apparat til at vise strøm (Schweigger, september 1820), til telegrafen er tjekket i Ø3. Turen siger selv, at den er halv.

**Afvigelser i Ø3:** Laboratoriet er flyttet til Ø3b, så hver session er lille nok. Batteriet står uden for billedet i trin 3 og 4, så kompasset får pladsen. Tråden kan ikke gå gennem kompasset, så i trin 4 trækkes den **ud forbi kanten**, hvor den falder ned, og så **ind under** (en stiplet pil viser vejen, og et skilt siger "over nålen" eller "under nålen"). En stiplet nål viser, hvor nålen stod før. "Selv en tyk sten" er blevet til "en plade af sten", for Ørsted skrev om en plade (side 2). Telegrafen holder, men skrives som **nåletelegrafen** (faktafilen afsnit 5): Morses virker på en anden måde.

**Afvigelser i Ø3b:** Trådens plads vælges med fire knapper (over, under, til siden og på tværs), ikke et greb. "Tættere på" er ikke med: Til siden viser, at kraften bliver svagere, når tråden er længere væk (22° i stedet for 45°). På tværs er kun med minus mod øst, for den anden vej ophæver de to kræfter næsten hinanden. Pladen af metal hedder "kobber" i laboratoriet. Nålen i "Andre nåle" kan drejes med fingeren, så man selv mærker forskellen. Hvor nålen ender med jern, er valgt og skal stå i "Ærligt talt" (Ø6).

**Afvigelser i Ø4:** Nålene selv er pilene: Set langs tråden ser man dem lige bagfra, og et tryk svinger den røde ende ud. En nål bedømmes først, når den har stået stille et øjeblik, så man kan trykke forbi. Lyset er dæmpet som i turen, så ringen kan lyse. Nyt: Bagefter drejer billedet til siden, så man ser ringene langs hele tråden, og man kan selv dreje det. Kontakten "Set oppefra" viser det samme billede som i turen. Kernesætningen står i en boks ("Det ved du nu"), for samlingen "Det ved jeg nu" findes ikke i programmet endnu. "Se det i bogen fra 1820 ›" kommer i Ø5.

**Afvigelser i Ø5:** Hver side er klippet til teksten, så skriften bliver større. Sted 3 har også linjen om, at batteriet skal kunne få en tråd til at gløde, og sted 6 også linjen om pladerne på samme tid, for det er dem, man selv prøvede i turen. "Se ringen i 3D ›" åbner Nålen med de små nåle (`strom:felt`). Spørgsmålet "Men var det et tilfælde?" kommer først med Ø6, når der er en side at bladre til.

**Afvigelser i Ø6:** Teksterne i afsnit 8 er rettet efter faktatjekket ([oersted-tekster.md](fakta-videnskabsfolk/oersted-tekster.md) afsnit 4), og det, der står i `OM`, gælder. **Ilt og brint** afløste de danske ord surstof og vandstof, ikke oxygen og hydrogen. "Få uger efter" er blevet til "allerede i september". "Mange måtte prøve det selv" er blevet til, at mange i Paris ikke ville tro på det, før de havde set forsøget. At forsøget var planlagt, står som noget, Ørsted selv fortalte. Om lyset står der "så enkelt er det ikke". Nyt: aluminium med et link til Det periodiske system, og i "Ærligt talt" at man ikke er enige om, hvad der skete i undervisningen. Kortet i Strøm og magneter havde allerede linket.

**Det mest usikre:** 1) Skiftet fra "set oppefra" til "set langs tråden" i gåden. Billedet skal dreje i én bevægelse, ellers falder pilene fra hinanden. 2) Trin 2 må ikke bare være en skyder i forklædning: Hver kasse skal kunne ses på tråden.

## 16. Valgene
**Jeres go 23. december 2026** til alle seks (givet i orkestratorens chat): "Det er fine valg, byg bare videre på Ørsted". Det, der står efter "Eller", er valgt fra.
1. **Kernesætningen** om ringen, skrevet forsigtigt ("passede med"). Eller: at strøm laver magnetisme (den har Strøm og magneter).
2. **Titlen** "Den urolige nål". Eller "Ringen om ledningen" (røber svaret).
3. **To gæt:** hvad der kan stoppe kraften (kun ting, Ørsted selv prøvede, og jern siges ærligt) og tråden under nålen. Eller kun det første.
4. **Gåden** "Fire svar". Eller reglen om polerne på side 3.
5. **Alle fire sider,** men de hentes først, når opslaget åbnes. Eller tre, uden side 3.
6. **Eckersberg 1822 og Bodoni Moda.** Eller C.A. Jensens portræt.
