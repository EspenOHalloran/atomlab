# Drejebog: Kvantecomputeren og låsen (Kvantefysik, forløb 4 og 5)

*Lavet 25. december 2026 af Opus xhigh i stedet for Fable, efter [prompten](prompt-kvantecomputer-drejebog.md) og jeres "Go til kvantecomputer og krypro". **Forløb 4 (K1-K3) er bygget 25. december 2026 ([koden](kode/kvante-4.md)), status prøve. Næste er L1.** Jeres svar står nederst.** Fakta: [kvantecomputeren.md](fakta-kvantefysik/kvantecomputeren.md) og [fakta-kryptering.md](fakta-kryptering.md). Den afløser forløb 4 i [drejebog-kvantefysik.md](drejebog-kvantefysik.md). Teksterne er udkast og skal gennem `/faktatjek`.*

## 1. Kort
- **To forløb, ikke ét.** "Hvordan regner en kvantecomputer?" og "Hvordan virker en lås, alle kan smække?" er to idéer, og sammen ville de tage ti minutter. Forløb 5 bruger forløb 4 i ét trin.
- **Det gamle forløb 4 havde et hul:** Kernesætningen sagde, at forkerte svar slukker hinanden, men intet trin viste det. Nu ser man det i trin 5: fire kasser, ét kig, og de tre forkerte svar bliver præcis nul.
- **Begge bor i Kvantefysik** som to nye scener. Ingen ny del og ingen ny verden.
- **Ærligt om pladsen:** Kryptering er matematik og ikke atomer. Den hører kun til her, fordi kvantecomputeren giver grunden til den. Derfor ét forløb og ikke mere.

## 2. Kernesætningerne
| Forløb | Efter fem minutter kan brugeren sige: |
|---|---|
| **4. Pilen på kuglen** | "En qubit er en pil, der kan pege i alle retninger, men en måling giver kun 0 eller 1. En kvantecomputer finder svaret ved at få bølgerne til at slukke hinanden ved de forkerte svar." |
| **5. Låsen, alle kan smække** | "Alle kan smække låsen, men kun den med nøglen kan åbne den. En stor nok kvantecomputer kunne regne nøglen ud, og derfor er man i gang med at skifte låsene." |

"Den prøver ikke alle svar på én gang" er flyttet fra kernesætningen til trin 5, hvor man lige har set hvorfor.

## 3. Forløb 4: "Pilen på kuglen"
- **Det første wow:** En gylden maskine hænger i mørket som en lysekrone. Man trækker sig ned gennem den, mens tallet for kulden falder, til en lille chip, der er koldere end rummet mellem stjernerne.
- **Det andet wow:** De tre forkerte bølger falder sammen, og stjernens kasse springer op.
- **Noget, man selv finder:** I laboratoriet kan pilen også drejes *rundt* om kuglen. Det ses ikke i målingen, men efter en kvart omgang mere har svaret skiftet fra altid 1 til altid 0.
- **Introduktion (`om`):** "hvordan en kvantecomputer regner".

| Trin | Spørg | Gæt | Gør | Så |
|---|---|---|---|---|
| 1 `maskine` | Det her er en kvantecomputer. Det, den regner med, sidder helt nederst. | – | Træk ned langs den gule pil, til du ser chippen | Jo længere ned, jo koldere. Chippen er ca. 180 gange koldere end rummet mellem stjernerne. Den regner med qubits. |
| 2 `maal` | En almindelig computer regner med 0 og 1. En qubit er en pil: Op er 0, og ned er 1. | – | Læg pilen vandret ved den gule ring, og tryk **Mål** (der måles 20 gange) | Hver måling gav 0 eller 1, aldrig noget midt imellem. En vandret pil giver ca. halvt af hver. |
| 3 `kvart` | En kvart omgang gav tilfældige svar. Nu får pilen to kvarte omgange, før vi måler. | *Tilfældigt 0 eller 1* / *Altid 1* | Tryk **Kvart omgang** to gange. Så måles der 10 gange | Altid 1! Pilen pegede bare til siden undervejs. Det tilfældige kommer først, når man måler. |
| 4 `to` | Nu bindes to qubits sammen. Hold øje med deres pile. | – | Tryk **Bind sammen**. Så måles der 10 gange | Pilene forsvandt, men svarene var ens hver gang. Ingen kan bestemme svaret på forhånd. De to er sammenfiltrede. |
| 5 `kasser` | En stjerne ligger i én af fire kasser. En almindelig computer må kigge op til tre gange. Hvad med to qubits? | *Én gang er nok* / *Også op til tre* | Gem selv stjernen i en kasse, og tryk **Kig** | Ét kig, og det er rigtigt hver gang. Bølgerne til de tre forkerte kasser slukkede hinanden, ligesom ved de mørke striber på bænken. |

**"Hvorfor …?" i linjen (`mereSpørg` og `mere`)**
- Trin 1, "Hvorfor skal den være så kold?": Varme skubber til qubits, så de regner forkert. Selv her laver de fejl.
- Trin 2, "Er pilen så både 0 og 1?": Den peger i én bestemt retning, og retningen bestemmer chancen. Det hedder superposition. Først målingen giver 0 eller 1.
- Trin 3, "Hvad, hvis man måler imellem?": Så springer pilen til 0 eller 1, og næste omgang gør svaret tilfældigt igen. Det er ligesom måleren ved sprækkerne.
- Trin 4, "Kan de to sende en besked?": Det kan de ikke. Hver for sig viser de kun tilfældige 0 og 1. Man ser først mønsteret, når man sammenligner.
- Trin 5, "Prøvede den alle kasser på én gang?": Sådan virker det ikke. Bølgen rammer alle fire, men måler man med det samme, får man en tilfældig kasse. Først når de forkerte er slukket, er der et svar at læse.

**Hvad scenen viser**
- **Trin 1:** Kameraet følger fingeren ned gennem de gyldne plader. Et skilt viser temperaturen og ét kendt sammenligningspunkt ("som rummet mellem stjernerne"), når man passerer det. Til sidst går kameraet ind i chippen, og en qubit bliver til kuglen. Det skal siges, at maskinen normalt er lukket inde i en stor dåse.
- **Trin 2 og 3:** Glaskugle med "0" i toppen og "1" i bunden. Svarene falder ned i to rør, så man ser fordelingen. Efter målingen peger pilen på svaret.
- **Trin 4:** De to pile skrumper ind til midten af hver sin kugle, og et lysende bånd kommer frem imellem dem. Det er ikke pynt: Sammenfiltrede qubits *har* ingen pil hver for sig (regnet).
- **Trin 5 (4 sekunder, "1, 2, 3", stilguiden B10):** (1) Fire lige høje bølger over kasserne. (2) Kigget vender stjernens bølge på hovedet. (3) Bølgerne mødes: Tre bliver flade, og én bliver stor. Man gemmer selv stjernen, så man kan se, at det ikke er held.

**Det så du**
- *Hvorfor er det spændende?* Fire kasser er let for enhver computer. Men til nogle få slags opgaver, fx at efterligne et molekyle, kan tricket måske en dag slå de største computere i verden.
- *Hvad betød det?* I dag er kvantecomputere små og laver fejl. De bliver ikke hurtigere til film, spil og internet. Tænk på dem som et særligt værktøj.
- *Veje:* "Leg frit med kuglen", "Låsen, alle kan smække" (når den findes) og "Kan de have aftalt svaret? Prøv Bells leg" (`opdagelser:bohr:sedlerne`).

**Laboratoriet**
- *Venstre (højst fem):* Vælg (én qubit, to qubits, fire kasser), Drej op og ned, Drej rundt, Mål og Forfra.
- *Højre:* titel, chancen for 0 og for 1, højst tre sætninger og fire spørgsmål: "Hvad kan den blive god til?" (molekyler og store tal, ikke film og spil), "Hvor langt er man?" (tal med dato, også Magne i København), "Hvorfor laver den fejl?" og "Ser alle kvantecomputere sådan ud?".

**Ærligt talt**
- Kuglen er et kort over qubitten, ikke en ting, der drejer. Den virker kun for én qubit ad gangen.
- Bølgerne over kasserne er tegnet efter regnestykket. Med fire kasser er svaret helt sikkert. Med flere kasser skal der flere kig til, og svaret er kun næsten sikkert.
- Maskinen er vores egen model af den slags, der skal være iskold. Andre bruger enkelte atomer, som lys holder fast.
- Computeren her er almindelig. Den regner kvantefysikkens regler ud og trækker svarene. Det er let med to qubits og umuligt med nogle hundrede.

## 4. Forløb 5: "Låsen, alle kan smække"
- **Det første wow:** Man smækker selv låsen, og så kan man ikke åbne den igen. Bagefter flyver kassen hen til vennen, og nøglen åbner den med det samme.
- **Det andet wow:** Man tæller en rytme på seks tal, og låsen springer op.
- **Noget, man selv finder:** I laboratoriet er rytmen for 15 på 4, for 35 på 12 og for 143 på 60. Rytmerne vokser voldsomt, og med nogle starttal virker det slet ikke.
- **Introduktion (`om`):** "hvordan en hemmelighed kommer sikkert gennem nettet".

| Trin | Spørg | Gæt | Gør | Så |
|---|---|---|---|---|
| 1 `smaek` | Din ven har sendt dig en åben hængelås. Læg en hemmelig tegning i kassen. Kan du selv åbne låsen, når den er smækket? | *Ja, jeg lukkede den jo* / *Nej, kun min ven kan* | Tryk låsen i, og træk så i den | Den sidder fast, også for dig. Alle kan smække låsen, men kun din ven har nøglen. Det er en slags kryptering. |
| 2 `gange` | Låsen er i virkeligheden et tal. Det er lavet af to primtal. | – | Træk 11 og 13 sammen | 143. Det var let. Alle må kende tallet på låsen. Nøglen er de to primtal, og dem holder din ven hemmelige. |
| 3 `tilbage` | Nu den anden vej. Hvilke to primtal giver 391? | – | Prøv primtallene ét ad gangen, til ét går op | 17 og 23. At gange tog ét forsøg, men at gå tilbage tog flere. Rigtige låse kan have 617 cifre. Det ville tage mange millioner år med de metoder, man kender. |
| 4 `rytme` | Der er en skjult rytme i låsen 21. Begynd med 2, og gang med 2 hver gang. Over 21? Træk 21 fra. | – | Tryk **Næste tal**, til rækken begynder forfra | Rytmen er 6, og den åbner låsen: 3 gange 7. I en rigtig lås er rytmen alt for lang at tælle. En stor nok kvantecomputer kunne finde den, fordi de forkerte rytmer slukker hinanden. |
| 5 `skift` | Ingen kvantecomputer kan åbne de rigtige låse i dag. Hvorfor skifter man dem så allerede nu? | *Kasser kan gemmes og åbnes senere* / *De gamle låse er for langsomme* | Skift låsen, og send så kassen | En låst kasse kan gemmes, til nogen en dag kan åbne den. De nye låse bygger på et andet regnestykke, som ingen kender en genvej til, heller ikke med en kvantecomputer. |

**"Hvorfor …?" i linjen**
- Trin 1, "Kan andre se kassen?": Alle kan se den, og de kan også smække deres egne låse. De kan bare ikke åbne den.
- Trin 3, "Findes der ikke en genvej?": Man har ledt i mange år, og rekorden er 270 cifre (september 2026). Men ingen har bevist, at der ikke findes en genvej.
- Trin 4, "Hvordan åbner 6 låsen?": Halvdelen af 6 er 3, og 2 · 2 · 2 er 8. Tallet lige under er 7, og 7 går op i 21.
- Trin 5, "Har jeg selv en ny lås?": Måske. I slutningen af 2026 brugte ca. tre ud af fire besøg på netsider hos firmaet Cloudflare en ny lås sammen med en gammel.

**Hvad scenen viser**
- **Trin 1:** Bord, kasse og lås tæt på. Når man trækker i den smækkede lås, rasler den og bliver siddende. Så glider kassen gennem et mørkt rum, hvor alle kan se den, hen til vennens bord.
- **Trin 2 og 3:** Låsens forside viser tallet. To blokke med primtal klikker sammen til ét. I trin 3 drejer man et hjul med primtal (2, 3, 5, 7 …), og en tæller viser forsøgene.
- **Trin 4:** Tallene tænder som lamper i en ring. Når 2 kommer igen, lukker ringen sig, og de seks lamper blinker i takt. Et mærke siger: "Rekorden for en kvantecomputer: 21 (2012), og med hjælp".
- **Trin 5:** Efter gættet ses en hylde med gemte kasser. Årene går, og de gamle låse springer op. Kassen med den nye lås bliver lukket. Hylden er ikke fremme, mens man gætter, for den er svaret.

**Det så du**
- *Hvorfor er det spændende?* Du kan sende en hemmelighed til en, du aldrig har mødt, mens alle ser på. Og låsen kan være lavet af noget så enkelt som to primtal.
- *Hvad betød det?* Beskeder og netbank hviler på regnestykker, som ingen kender en hurtig vej tilbage i. Finder nogen en genvej, skal låsene skiftes. Det er man begyndt på.
- *Veje:* "Byg din egen lås", "Pilen på kuglen" og "Prikker bliver til striber".

**Laboratoriet: "Byg din egen lås"**
- *Venstre (højst fem):* to primtal, en besked på højst otte bogstaver, Lås, Åbn med nøglen og Find rytmen.
- *Højre:* tallet på låsen, rytmens længde, højst tre sætninger og fire spørgsmål: "Hvem fandt på det?" (Rivest, Shamir og Adleman 1977, og Cocks i hemmelighed i 1973), "Hvad kan kvantecomputeren ikke åbne?", "Hvad er de nye låse lavet af?" og "Hvor langt er man?" (tal med dato).
- Den rigtige metode med små tal, regnet i browseren. Der står altid, at låsen er til leg og ikke må bruges til rigtige hemmeligheder.

**Ærligt talt**
- Hængelåsen er et billede. I virkeligheden er det kun regning.
- Mange rigtige låse bruger andre regnestykker end primtal. En stor nok kvantecomputer kunne også åbne dem. Primtal er den letteste slags at vise.
- Som regel låser man kun en lille nøgle sådan, og den låser så selve beskeden med en hurtigere kode.
- Ingen har bevist, at låsene holder, hverken de gamle eller de nye.
- (Spørgsmål 5) I december 2026 blev der meldt om svagheder i noget af den kryptering, der bruges i dag, fundet med almindelige computere og AI. Detaljerne er hemmelige.

## 5. Sammenfiltring: hvad nu, og hvad kan vente
**Nu:** eget trin i forløb 4 (trin 4), som I ønskede 30. november. E7-noterne indvendte, at trinet alene ligner to sokker i hver sin kasse. Det løses på to måder: Pilene forsvinder (det gør sokker ikke), og vejen videre går til Bells leg i Bohrs bog, som allerede findes og viser, at ingen seddel kan give de svar.

**Efter version 1:** det store forløb i 3D. Skitse, så den ikke går tabt:
- *Kernesætning (udkast):* "To sammenfiltrede partikler giver svar, der passer sammen, selv langt fra hinanden. Men ingen af dem kan bruges til at sende en besked."
- *Scenen:* en lyskilde på midten og to filtre, man selv drejer, først på et bord, så med 1,3 km imellem (Delft 2015) og til sidst mellem en satellit og Jorden (1.200 km mellem stationerne, 2017). De samme tre stillinger og de samme tal som i Bohrs bog (1 ud af 3 mod 1 ud af 4). Links til Einsteins og Bohrs bøger.
- *Blender:* kilden, filtrene og målerne. *Kode:* lyset, svarene og afstanden.
- *Gåde-kort:* nej. At svarene ikke kan være aftalt, hvis den ene måling ikke påvirker den anden, er målt. Hvad det betyder, står i Bohrs bog.

**Hvorfor vente:** I har lukket for nye emner frem til version 1, tanken findes allerede i Bohrs bog, og forløbet er to-tre PR'er mere.

## 6. Grafikken: Blender eller kode
*Efter [listen](erfaringer/blender.md). Højst ca. 0,6 MB pr. scene på tablet, med "Henter …" og en enkel nødløsning.*

| Ting | Hvor | Hvorfor |
|---|---|---|
| **Kvantecomputeren:** plader, stænger, snoede rør og ledninger, kobberblok, chip | Blender | Fast metal, midtpunktet, set tæt på. Stænger og rør ligger én gang i filen og sættes ind mange gange. Guld skal have store, bløde lys at spejle. Vores egen form uden et firmas mærke |
| **Hængelåsen,** den gamle (messing) og den nye (mørkt stål) | Blender, i to dele | Bøjlen flyttes i koden. Tallet på forsiden er en tekst fra koden |
| **Kassen, nøglen, hylden, primtalshjulet og bordet** | Blender | Faste ting. Træet og rummets lys genbruges fra `billeder/strom/`. Låget og hjulet er løse dele |
| Kuglen med pilen, rørene med svar | Kode | Pilen drejer hele tiden, og glas alene egner sig ikke |
| De fire bølger og båndet mellem de to qubits | Kode | De følger regnestykket i hvert billede |
| Kasserne med stjernen | Blender (samme kasse, mindre) | Stjernen og lyset i koden |
| Tal, lamper i rytmen, kulde og lys | Kode | Data og partikler |

## 7. Valgt fra, og hvor det bor
| Valgt fra | Bor i |
|---|---|
| Hvad den er god til | Kort i laboratoriet med dato (var trin 5 i det gamle forløb 4) |
| Fejlretning, logiske qubits, IBM, Google og Magne | "Hvor langt er man?" |
| Drejning rundt om kuglen (fasen) | Laboratoriet, som man selv finder |
| Bells forsøg | Bohrs bog. Senere det store forløb |
| Formlerne for RSA og Shor | "For nørder" i laboratoriet |
| Gitre, underskrifter og certifikater | "Hvad er de nye låse lavet af?" |
| Kvantekryptering (nøgler sendt med lys) | Én linje i "Ærligt talt", ellers ikke med |
| Bitcoin, hackere og MitID | Ikke med |

## 8. Ordene og links
- **Nye i Ordbogen:** qubit, kvantecomputer, kryptering, primtal og kvantesikker kryptering. `superposition` og `sammenfiltret` findes. Højst to nye pr. trin: trin 1 i forløb 4 har qubit og kvantecomputer, og de andre har højst ét.
- **Hertil:** Ordbogen, bænkens slutning, Bohrs svarsedler ("Se to sammenfiltrede qubits") og hjælpens linje om Nobelprisen 2025.
- **Herfra:** Bohrs svarsedler, bænken, Molekyler ("efterligne et molekyle") og den anden af de to ture.

## 9. Prøven
- **Forløb 4:** Hvad får man, når man måler en qubit? Hvorfor var svaret altid 1 efter to kvarte omgange? Hvordan fandt den stjernen med ét kig? *Siger han "den prøver alt på én gang", skal trin 5 laves om.*
- **Forløb 5:** Hvorfor kan du ikke åbne låsen, du selv har smækket? Hvad er let, og hvad er svært? Hvorfor skifter man låse nu? *Siger han "kvantecomputere kan hacke alt", skal trin 4 og 5 laves om.*
- **Størst risiko:** Trin 4 i begge forløb. Går han i stå ved "Bind sammen", flyttes trinet til laboratoriet. Går han i stå ved rytmen, viser programmet den selv.

## 10. Byggetrin
| PR | Hvad | Størrelse |
|---|---|---|
| **K1** ✅ | Regnestykkerne (`js/data/kvantecomputer.js`), scenen med kuglen, trin 2-3 og laboratoriet med én qubit | mellem |
| **K2** ✅ | Kvantecomputeren i Blender og trin 1 (skitse med to-tre vinkler først) | mellem til stor |
| **K3** ✅ | Trin 4-5, opsamling, kort med dato, ord, links. Tallene slås op igen | mellem |
| **L1** ✅ | Lås, kasse, hjul og bord i Blender, regnestykkerne (`js/data/laas.js`) og trin 1-3 | mellem til stor |
| **L2** ✅ | Trin 4-5, laboratoriet "Byg din egen lås", opsamling, ord og links. Faktatjek (NSA's egen side var ikke åben, så nyheden er udeladt) | mellem |
| **L3** | Eftersyn af begge: wow, telefon og tablet, ydelse | lille |

Én session pr. PR. Forløb 4 har status "prøve" efter K3 og kan prøves, før L1 er færdig. Turen startes først af sig selv, når den er hel. Prompten til K1 er [prompt-kvantecomputer-1.md](prompt-kvantecomputer-1.md).

## 11. Spørgsmål til jer (min anbefaling står først)
1. **Er de to forløb og kernesætningerne rigtige?** (a) Ja, byg begge, kvantecomputeren først. (b) Kun kvantecomputeren nu, og kryptering som et kort. *Jeg anbefaler (a): Låsen er det, han møder hver dag, og den gør kvantecomputeren vigtig.*
2. **Sammenfiltring:** (a) Eget trin nu med link til Bohrs bog, og det store 3D-forløb efter version 1. (b) Også det store forløb nu (to-tre PR'er mere). *Jeg anbefaler (a).*
3. **Skal vi vente på prøven af "Atomets toner" og "Gennem bakken"?** Det valgte I 13. november, men 25. december satte I kvantecomputeren på listen over det, der bygges færdigt. (a) Start nu. (b) Vent på prøven. *Jeg anbefaler (a), men tag prøven, før K3, så vi kan rette trinene.*
4. **Hvilken maskine skal hænge i trin 1?** (a) Den gyldne, iskolde "lysekrone", og den danske Magne som et kort. (b) En maskine med atomer i laserlys, som Magne. *Jeg anbefaler (a): Den er flottest, og Magne er efter det seneste først klar i foråret 2027.*
5. **Nyheden fra december 2026** (AI fandt svagheder i noget af den kryptering, der bruges i dag): (a) Én sætning med dato i "Ærligt talt" uden firmanavne. (b) Slet ikke. *Jeg anbefaler (a), når NSA's egen side er læst. Uden den siger vi for lidt om, hvorfor man skynder sig. Jeg er lavet af et af firmaerne bag nyheden, så det er bedst, at I vælger.*

## Jeres svar
1. **De to forløb: "byg begge"** (25. december 2026). Kvantecomputeren først.
2. **Sammenfiltring:** "lad mig tage stilling til 3d om sammenfiltring når version 1 er færdig" (25. december 2026). Trin 4 bygges som i drejebogen. 3D-forløbet er hverken besluttet eller afvist: Spørg igen, når version 1 er færdig.
3. **Rækkefølgen:** "Byg kvantecomputeren nu" (25. december 2026). Den venter ikke på prøven af "Atomets toner" og "Gennem bakken". Prøven bør tages før K3.
4. **Maskinen i trin 1:** "Den gyldne lysekrone" (25. december 2026). Magne kommer med som et kort.
5. **Nyheden fra december 2026:** "Gå med din anbefaling" (25. december 2026). Anbefalingen var: Én sætning med dato i "Ærligt talt" uden firmanavne, men **kun hvis NSA's egen side og en uafhængig kilde støtter den. Ellers udelades den.** Brugeren fik at vide, at Claude er lavet af Anthropic, som er part i nyheden. `www.nsa.gov` er ikke åben i miljøet: Spørg om adgang med en anmodning (`update_environment`), før L2 går i gang.

**Alle fem spørgsmål er besvaret, så der må bygges.**
