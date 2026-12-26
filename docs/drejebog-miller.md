# Drejebog: Millers forsøg, en lille Jord af glas

*Skrevet 24. december 2026 (Opus, effort xhigh) i sporet Molekyler efter [prompt-ti-minutter.md](prompt-ti-minutter.md), opgave 1. Nr. 5 i Blender-køen ([plan-grafisk-loeft.md](plan-grafisk-loeft.md)). **Bygges ikke, før orkestratoren har svaret på valgene til sidst.***

**PR 1 er lavet 26. december 2026** (scenen "Forsøget" i kode, rettelserne 1-4 fra afsnit 1 og `/faktatjek`). **PR 2 er lavet samme dag** (bord, stativ og apparater fra Blender), men vises kun med `?miller=blender`, til I har set det. **PR 3 er lavet samme dag** (indgangen i turens trin 1, i koden: Den er kamera og toning mellem to scener, der findes, så der er intet at lave i Blender).

**Gennemgået:** alle tre afsnit er skrevet 24. december 2026. Millers egen artikel fra 1953 blev læst 26. december 2026 (afsnit 0). Teksterne er udkast og skal gennem `/faktatjek`, når der bygges. Intet er bygget, og intet i programmet er rettet.

## 0. Millers egen artikel er læst (26. december 2026, Miller PR 1)
**Kilden [M]:** Miller, S. L. 1953, "A Production of Amino Acids Under Possible Primitive Earth Conditions", Science 117: 528-529 ([artiklen](https://dosequis.colorado.edu/Courses/MethodsLogic/papers/Miller1953.pdf), begge sider læst og figur 1 set). Den afgør de tre åbne punkter og viser én ny uenighed. Det her gælder over tabellerne i afsnit 1.

| Spørgsmål | Svaret i artiklen | Betyder |
|---|---|---|
| Hvor sad farven? | "the water in the flask became noticeably pink after the first day, and by the end of the week the solution was deep red and turbid", og det var opløsningen "in the boiling flask", der blev tappet | **Sikker:** i den lille kolbe. Lyserød efter en dag og mørkerød efter en uge |
| Hvad er U-røret til? | "The U-tube prevents circulation in the opposite direction" | **Sikker:** Dampen kan kun gå én vej rundt |
| Hvordan blev vandet varmet? | Kun "boiled". Varmekappen står i [J], ikke her | Sig "Varme", og nævn ikke apparatet |
| Mængden af vand | "200 ml of water" | **Sikker** (kalotten i modellen er 200 ml) |
| Gnisten | "a small corona, was provided by an induction coil designed for detection of leaks in vacuum apparatus" | **Sikker:** en lille gnist fra et apparat, der ellers fandt utætheder. Den er tegnet tydeligere |
| Hvorfor samler aminosyrerne sig? | "not being volatile, accumulate in the water phase" | **Sikker** |
| Fem aminosyrer | Glycin, α-alanin og β-alanin er sikre, asparaginsyre og α-aminosmørsyre "less certain" | **Sikker** |

**Ny uenighed: hvor sad gnisten?** I figuren fra 1953 er den store kolbe tom, og elektroderne sidder i **et lille kammer under den** ("mixes with the gases in the 5-l flask, circulates past the electrodes, condenses"). [L] viser Millers tegning fra 1954 og et foto med elektroderne **inde i den store kolbe** og skriver, at det var den, der blev brugt til artiklen fra 1953. Begge er Millers egne.
**Valgt af Opus (kan ændres):** Drejebogens udgave bliver (gnisten i kolben, som tegningen fra 1954, fotoet og scenen "Kolben"), og "Ærligt talt" siger, at den første artikel tegner den i et kammer under kolben.

## 1. Kildetjek
**Kilderne, og hvor meget der er læst:**
- **[L]** Lazcano og Bada 2003, "The 1953 Stanley L. Miller Experiment" ([NASA's arkiv](https://ntrs.nasa.gov/api/citations/20050139759/downloads/20050139759.pdf)). Læst: afsnittet om opstillingen og forsøget (s. 236-238) og **figur 1, som er Millers egen tegning med et mål på 10 cm og et foto**. Ikke hele artiklen.
- **[J]** Parker m.fl. 2014, "Conducting Miller-Urey Experiments" ([PMC4089479](https://pmc.ncbi.nlm.nih.gov/articles/PMC4089479/)). Læst: resuméet, indledningen og det i metoden og diskussionen, der handler om kolber, gnist, tryk og sikkerhed.
- **[P]** Parker m.fl. 2011 ([PMC3078417](https://pmc.ncbi.nlm.nih.gov/articles/PMC3078417/)). Læst: indledningen, metoden og afsnittet om luften.
- **[C]** Criado-Reyes m.fl. 2021 om glassets rolle ([PMC8545935](https://pmc.ncbi.nlm.nih.gov/articles/PMC8545935/)). Læst: resuméet, indledningen og de afsnit, der nævner teflon.
- **[W]** Wikipedia, "Miller–Urey experiment", afsnittene om forsøget og luften.
- **[S]** Kun set i et søgeresultat, ikke læst: NASA Astrobiology ("Miller-Urey Revisited"), Johnson m.fl. 2008 (Science) og Wogan m.fl. 2023 (arXiv 2307.09761).
- **Ikke læst: Millers egen artikel fra 1953.** Domænerne med artiklen (fx dosequis.colorado.edu) er lukket i miljøet, og det samme er NASA's kopi af Johnson 2008. Cleaves m.fl. 2008 svarede med en fejl (503).

### Opstillingen
| Påstand | Kilde | Dom |
|---|---|---|
| To kolber: en stor på 5 liter og en lille på 500 ml | L (figur 1: "5-Liter Flask", "500-CC Flask"), W | **Sikker** |
| Vandet var i den **lille** kolbe og kogte dér. Gasserne og gnisten var i den **store** | L (figur 1), J ("heated the small flask at the bottom of the apparatus, which had water in it"), W | **Sikker** |
| 200 ml vand | J (resuméet). W siger "half-full", altså ca. 250 ml | **Ret sikker.** Skriv ikke tallet, "en lille kolbe med vand" er nok |
| Dampen gik op ad et rør og ind i den store kolbe **ovenfra**. Under den sad køleren, så en bøjning (et U-rør), og derfra løb vandet tilbage i den lille kolbe | L (figur 1) | **Sikker** |
| U-røret er der, så dampen kun kan gå én vej rundt | S (søgeresultat om forsøget) | **Usikker**, slås op i Millers artikel |
| To elektroder af wolfram, der går skråt ned gennem kolbens "skuldre" | L (figur 1: "Tungsten Electrodes") | **Sikker** |
| Gnisten kom fra en Tesla-spole | P (om Millers forsøg i 1958 med den samme opstilling) | **Sikker** for 1958, **ret sikker** for 1953 |
| Spændingen | J bruger ca. 30.000 V i sin egen udgave, C 30 kV. Ingen læst kilde siger, hvad Miller brugte | **Skriv intet tal** |
| Vandet blev varmet med en elektrisk varmekappe | J ("through the use of a heating mantle and a condenser") | **Ret sikker** |
| En hane på røret til venstre | L (figur 1) | **Sikker** (at den var til at suge luften ud og fylde gas i er rimeligt, men står ikke i det læste) |

**Målene til modellen** er målt på Millers tegning (10 cm er 59 pixel), med midten af den store kolbe som (0, 0). Kuglerne er tegnet 10-20 % for små i forhold til rumfanget: En kugle på 5 liter er 21,2 cm bred og en på 500 ml 9,8 cm, men på tegningen er de 18,8 og 7,8 cm. Brug rumfanget til kuglerne og tegningen til resten.

| Del | Plads og mål i cm |
|---|---|
| Hele glasset | ca. 50 høj og 37 bred |
| Stor kolbe | midte (0; 0), bredde 21,2 |
| Lille kolbe | midte (−18; −32,5), bredde 9,8, med en kort, lukket stuts skråt op til venstre |
| Røret med damp | lodret ved x = −18 fra den lille kolbe til y = 12, så vandret ind over den store og ned i den |
| Hanen | på røret til venstre ved y = −8 |
| Elektroderne | ind ved (−6; 8,6) og (6; 8,6), spidserne mødes næsten ved (0; 2,5). J bruger ca. 1 cm mellem spidserne |
| Køleren | en kappe om røret under den store kolbe, y = −15 til −24, med to studser til højre |
| U-røret | bunden ved y = −37,5 mellem x = −10,5 og −4, og en arm ind i siden af den lille kolbe ved y = −31 |

### Gasserne, tiden og fundene
| Påstand | Kilde | Dom |
|---|---|---|
| Metan, ammoniak og hydrogen, plus damp fra vandet | L, J, P, W | **Sikker** |
| 200 mmHg metan, 200 ammoniak og 100 hydrogen (2:2:1). I alt 500 mmHg, ca. to tredjedele af luftens tryk (500/760 = 0,66) | J, W (2:2:1) | **Sikker** |
| Forsøgene begyndte i **efteråret 1952**. Artiklen kom 15. maj 1953 | L ("in the fall of 1952", "Science on 15 May 1953") | **Sikker** |
| Efter to dage var der glycin. Derefter kørte gnisten i en hel uge uden pause | L ("only two days", "a whole week"), J ("continuously") | **Sikker** |
| Farven efter en uge: **kilderne er uenige.** L: "yellow-brown". W: "deep red and turbid" (lyserød efter en dag). J: "turbid, reddish color" og gulbrunt stof på elektroderne | L, J, W | "Mørkerødt" kan stå, for to af tre siger rødt. Skriv i "Ærligt talt", at farven beskrives forskelligt |
| **Hvor** sad farven? W: i U-røret ("collected at the trap"). Efter min hukommelse skriver Miller selv, at det var i kolben med det kogende vand | W, hukommelse | **Uafklaret.** Fysikken taler for den lille kolbe: Aminosyrer koger ikke væk med dampen, så de samler sig dér. Slås op, før der bygges |
| Miller fandt 5 aminosyrer, to af dem med mindre sikkerhed | L (figur 2), W | **Sikker** |
| De gamle prøver fra det samme forsøg viste senere 14 aminosyrer (og 5 aminer) | S (NASA) | **Ret sikker**, passer med hjælpens "ca. 14" |
| 22 aminosyrer hører til en **anden** opstilling, hvor en dyse sprøjtede damp ind i gnisten | L (figur 1c), P, W, [fakta-liv/begyndelsen.md](fakta-liv/begyndelsen.md) afsnit 3 | **Sikker**, at det er en anden. Bland dem ikke |
| Glasset hjalp selv til: 48 forskellige stoffer i en kolbe af glas mod 31 i en af teflon | C | **Sikker** for deres forsøg (ved stuetemperatur, med nitrogen i stedet for hydrogen), ikke målt på Millers eget |

### Passede gasserne til den unge Jord?
- **Nok ikke for hele Jorden.** "Many geoscientists today favor an early atmosphere that was likely weakly reducing", mest nitrogen og kuldioxid [P]. Miller brugte det, man troede dengang.
- **Måske nogle steder og i perioder:** "reducing conditions may have been prevalent on the Earth locally or transiently", fx ved vulkaner [P]. Nyere modeller giver metan og hydrogen i luften efter store nedslag [S, W: Wogan 2023].
- **Det virker også i den nye luft,** hvis der er kalk og C-vitamin i vandet [W om Cleaves 2008]. "Significant yields of amino acids can still be synthesized" [P]. Det viser turens trin 2 allerede.
- **Sig altid:** Byggesten, ikke liv.

### Fundet i det, der allerede er bygget (ikke rettet)
1. **De to kolber er én i AtomLab.** Vandet ligger i bunden af den store kolbe hos gasserne. Hjælpen nævner den lille kolbe, men "Ærligt talt" siger ikke, at tegningen har slået dem sammen (`index.html` linje 1139). Forslag: "Miller havde to kolber: vandet i en lille og gasserne i en stor. Her er de tegnet som én, så du kan se det hele på én gang."
2. **"Stanley Miller gjorde det i 1953"** (`js/data/forloeb/begyndelsen.js`, trin 1): Han gjorde det i 1952 og viste det i 1953 [L]. Forslag: "Stanley Miller viste det i 1953."
3. **"Så bliver der færre aminosyrer, men ikke ingen"** (`js/data/gaader.js` linje 411) er den sætning, [fælden](erfaringer/fakta-faelder-liv.md) kalder for skarp. Forslag: "Så virker det stadig, men det afhænger af, hvad der er i vandet."
4. Samme sted står "brint", mens Begyndelsen siger "hydrogen" (stilguiden A8). Lille.

## 2. Drejebog
**Efter fem minutter kan brugeren sige:** "Miller byggede en lille Jord af glas med hav, luft, lyn og regn, og efter en uge var der aminosyrer i vandet."

**Hvorfor det er værd at bygge:** I dag ser man én kolbe og et lyn. Ideen i forsøget er **kredsløbet**: Havet koger, dampen møder lynet, regnen tager de nye stoffer med ned, og det hele begynder forfra. Sådan var det ment: "Water vapor produced by heating would be like evaporation from the oceans" [L], og køleren stod for regnen [J]. Det kan man ikke se nu.

### Hvor den skal bo
I delen **Begyndelsen** (verdenen Liv), to steder:
1. **En ny scene i laboratoriet, "Forsøget",** som den første knap under "Leg frit", før "Kolben". Ingen ny tur og ingen gæt.
2. **En kort indgang i turens trin 1** (ca. 4 sekunder): Man ser hele opstillingen, og så glider billedet ind i den store kolbe, hvor turen er som i dag. "Næste ›" og et tryk springer over den.

*Træk fra, når I lægger til:* Afsnittet "Millers kolbe" under "Vil du vide mere?" kortes, fordi scenen nu viser de to kolber.

### Det, man ser og gør
Opstillingen står på et bord. Fire skilte sidder på glasset fra starten: **Havet** (den lille kolbe), **Luften** (den store), **Lynet** (elektroderne) og **Regnen** (køleren).

| Man gør | Der sker |
|---|---|
| Tænder **Varme** | Vandet i den lille kolbe koger. Damp stiger op i røret og ind i den store kolbe. På køleren bliver den til dråber, som løber gennem bøjningen og tilbage |
| Tænder **Gnist** | En lille gnist springer mellem spidserne, igen og igen |
| Trykker **Spol en uge** | Dag 1 til 7 på ca. 10 sekunder (tælleren øverst i midten). Vandet bliver lyserødt efter en dag og mørkerødt efter en uge. Til sidst kommer "✓ 5 slags aminosyrer" |
| Trykker på et skilt eller en glasdel | Højre panel fortæller om den. Fra Luften er der en knap: "Kig ind i kolben ›" (scenen Kolben) |
| Trykker **↻ Forfra** | Klart vand, dag 0 |

- **Ingen kan sidde fast:** Er varmen slukket, når man spoler, tænder "Spol en uge" den selv. Mangler gnisten, kører ugen alligevel, og panelet siger, hvad der manglede.
- **Det, man selv finder (stilguiden C3):** Spoler man ugen **uden gnist**, bliver vandet ved med at være klart. Så har man selv lavet et kontrolforsøg.
- **Sig ikke, at der intet sker uden varme:** Varmen hjalp med at føre gasserne rundt, men den er "not necessary to synthesize organic compounds, such as amino acids" [J], og forsøgene i 2021 kørte ved stuetemperatur [C].
- **Wow:** ugen på ti sekunder, hvor det hele kører rundt, og vandet skifter farve.

### Teksterne (udkast, `/faktatjek` før de skrives ind)
| Sted | Tekst |
|---|---|
| Titel og tekst fra start | **Millers forsøg.** Stanley Miller byggede en lille Jord af glas. Tænd varmen og gnisten, og spol en uge frem. |
| Havet | Her koger vandet, og dampen stiger op i røret. Det svarer til vand, der fordamper fra havet. |
| Luften | Fem liter med metan, ammoniak, hydrogen og damp. Der er ingen ilt: Med ilt kunne gnisten få gasserne til at eksplodere. |
| Lynet | To tynde stænger af metallet wolfram. Gnisten sprang mellem spidserne dag og nat i en uge. |
| Regnen | Koldt vand løber uden om røret, så dampen bliver til dråber. Dråberne tager de nye stoffer med ned. |
| Efter ugen | Vandet er mørkerødt, og Miller fandt fem slags aminosyrer i det. De koger ikke væk med dampen, så de samler sig i den lille kolbe. |
| Uden gnist | Vandet kogte i en uge, men det er stadig klart. Der skal et lyn til. |
| Tal (højst to) | Forsøget: 1952-1953 · Dag: 0-7 |

**Vil du vide mere? (nyt afsnit, "Glasset hjalp til"):** "I 2021 lavede forskere et lignende forsøg i en kolbe af glas og i en af teflon. I glas kom der 48 forskellige stoffer, i teflon kun 31. Glas ligner sten, så måske har stenene på den unge Jord hjulpet på samme måde." [C, sammenligningen med sten: W]

**Ærligt talt (nyt afsnit):**
- "Glasset er tegnet efter Millers egen tegning, men målene er ikke helt præcise. Bordet, stativet og apparaterne ved siden af har vi selv fundet på."
- "En uge tager her ti sekunder, og dampen, dråberne og gnisten er tegnet tydeligere, end de var. Farven beskrives forskelligt: som mørkerød eller som gulbrun."
- "Når du kigger ind i kolben, er de to kolber tegnet som én, så du kan se gasserne og vandet på samme tid."
- "Prøv det aldrig selv: Gasserne kan eksplodere, og der dannes giftig blåsyre."

Fagord: aminosyre (findes i Ordbogen). "Elektrode", "kondensator" og "U-rør" bruges ikke. Wolfram forklares med "metallet".

### Hvad der laves i Blender, og hvad der bliver i koden
**Vurderingen (ærligt):** Delvist ja. Glasset selv vinder næsten intet, for det er kun spejling og kanter, og væsken, dampen og gnisten bevæger sig. Det, der løfter billedet, er **bordet og metallet omkring glasset**, som ellers ville være grå klodser. Den største gevinst er kredsløbet, og det er kode.

| Blender (bagt, står stille) | Koden |
|---|---|
| Bordpladen (træet fra Ørsteds bord genbruges) | Alt glas: to kugler og rør langs målene i afsnit 1 (`TubeGeometry` og `LatheGeometry`), materialet fra `glasMateriale` i `js/blender/bagt.js` |
| Stativ af stål med klemmer om glasset | Vandet i den lille kolbe og farven (`VAND_FARVER` findes) |
| Varmekappen under den lille kolbe | Bobler, damp og dråber (`InstancedMesh`, plads langs rørets kurve) |
| Tesla-spolen med ledning til den ene elektrode | Gnisten og dens lys på bordet og glasset |
| Køleslanger, hanen og elektrodernes holdere | Skiltene, tælleren og trykfladerne |

- **Reserven uden modellen er let:** Glasset er altid kode, så mangler filen, står det på en enkel, mørk plade. Hentningen går gennem `lavHentModel` (`js/blender/hent.js`), også modulet.
- **Glassets kant skal være tydeligere** end på Ørsteds bord. Dér er glasset pynt, her er det selve tegningen. Prøv det først, i telefonens størrelse, før noget bages.
- **Brug ikke `transmission`:** Det tegner hele scenen en gang til. Tegn kun forsiden af rørene på tabletten.
- **Størrelse:** højst 0,35 MB nyt på pc og 0,25 MB på tabletten (Ilds bord er 0,42 og 0,29 MB). Træet og rummet er hentet i forvejen, hvis man har set et af de andre borde.
- **Målestok:** Den store kolbe får radius 3 som i dag, så er 1 enhed 3,5 cm, og det hele er ca. 14 høj og 10,5 bred. Det er højt på en telefon på langs: Dér starter kameraet på de to kolber, og skiltene må ikke dække røret.

### Byggetrin
**Model: Opus. Effort: xhigh.** Spor: Molekyler. Hver PR i sin egen session.
1. **PR 1, scenen i kode:** Slå først de tre åbne punkter op (se valg 5). Så glasset, kredsløbet, gnisten, ugen, skiltene, panelet og teksterne på en enkel plade, i `js/liv/opstilling.js`. Rettelserne 1-4 fra afsnit 1 tages med. Tests: rækkefølgen damp, dråber, vand, farven dag 1 og 7, ingen farve uden gnist, tæller 0-7, skiltene inden for scenen på 892 × 412 og 768 × 1024, "Kig ind i kolben", og at `ROLIG` og pause virker.
2. **PR 2, Blender:** `billeder/miller/lav_opstilling.py` og `js/liv/opstilling-blender.js`, reserven, langsomt net, før og efter fra samme vinkel, tid pr. billede og et punkt på prøvelisten til Tab A11.
3. **PR 3, indgangen i turen:** de fire sekunder i trin 1 og testen `begyndelsen`. Kan tages med i PR 2, hvis der er plads.

**Filer, byggeren ejer:** `js/liv/opstilling*.js`, `js/begyndelsen.js`, `js/data/liv/begyndelsen.js`, Begyndelsens blok i `index.html` og `style.css`, `billeder/miller/` og `tests/begyndelsen.mjs`. De fælles filer i `js/blender/` røres ikke uden en grund, for de andre borde bruger dem.

**Ikke med nu:** vulkan-udgaven med dysen (22 aminosyrer), forsøget fra 1958 og en ny tur. Dysen er en god idé til senere, fordi kun ét stykke glas skal skiftes.

## 3. Valg (anbefalingen først)
**Jeres svar 26. december 2026: "gå med din anbefaling".** Det betyder (a) i alle fem valg herunder, og drejebogen er godkendt.

1. **Hvor skal den bo?** (a) **Ny scene i laboratoriet og en kort indgang i turens trin 1.** (b) Kun i laboratoriet. (c) En ny tur for sig selv. *Jeg vil have (a): Turen får det store billede, uden at den bliver længere at læse.*
2. **De to kolber, der er tegnet som én i "Kolben":** (a) **Behold det, og sig det i "Ærligt talt".** (b) Byg nærbilledet om, så det nye stof følger dråberne ned. *(b) er mere rigtigt, men laver en tur om, som ikke er prøvet endnu.*
3. **Blender:** (a) **Bord, stativ og apparater fra Blender, glasset i koden.** (b) Kun kode. (c) Alt fra Blender. *Byg PR 1 først. Ser den allerede godt ud, så er det ærlige svar måske (b).*
4. **Vulkan-udgaven:** (a) **Ikke nu, skriv den i idéerne.** (b) Med som en ekstra knap.
5. **Millers egen artikel:** (a) **Bed om adgang til dosequis.colorado.edu, før PR 1 begynder** (en universitetsside med artiklen på to sider). (b) Byg uden. *Tre ting mangler: hvor vandet fik farve, hvad U-røret er til, og hvordan vandet blev varmet. Uden svar skrives de tekster forsigtigere, og U-røret nævnes ikke.*
