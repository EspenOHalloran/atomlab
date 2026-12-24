# Drejebog: Asteroidebæltet (ind i bæltet, Vesta og Ceres)

*Opus med effort xhigh, 6. december 2026, spor Solsystemet ([prompten](prompt-asteroidebaeltet.md), idé (3) i [ideer.md](ideer.md)). Kun dokumenter, intet er bygget. Skabelonen er [drejebog-maaner-landing.md](drejebog-maaner-landing.md) og [drejebog-merkur-pluto.md](drejebog-merkur-pluto.md), [retning.md](retning.md), [stilguide.md](stilguide.md) og tjekliste [D](tjeklister/d-ny-del.md) og [E](tjeklister/e-animation-grafik-kamera.md). Fakta: [fakta-asteroidebaeltet.md](fakta-asteroidebaeltet.md) (faktatjekket i dag, nummerne B1, C8, V6 osv. henviser dertil).*

**Jeres krav (6. december 2026, ordret):** "Den skal sidde der. Altså fortælling, ui/ux og 3d skal være i top. Hvis de betyder xhigh eller max så er det sådan det skal være."

## 0. Kort fortalt
- **Ét forløb i 5 trin** med den røde tråd **"Hvorfor blev der ingen planet mellem Mars og Jupiter?"**: Bæltet er tomt (1), der er for lidt (2), Jupiter rørte rundt (3), og to af byggeklodserne nåede at blive små verdener: Vesta med et kæmpe sår (4) og Ceres med saltvand (5).
- **Rigtige data hele vejen:** 64.000 asteroider med deres rigtige baner fra JPL (og 12.000 trojanere), Dawns rigtige vej fra JPL Horizons og Vesta og Ceres med Dawns kort og højder fra USGS (93 og 137 m pr. punkt). Alle kilder er åbne i miljøet og tjekket med `curl` i dag (afsnit 9).
- **Wow i 3D:** Dykket ind i et glitrende bånd, hvor prikkerne fejer forbi og bliver til én klippe med 2 millioner km til den næste. Hele bæltet, der samles til en kugle ved siden af Månen. Hullerne, der dukker op, når klipperne sorteres. Vestas skæve form med et bjerg på over 20 km i lav sol. Ceres' to lyse pletter, der lyser som lygter på vej ind.
- **Det, man selv finder:** "Drej med Jupiter" får Jupiters to følger (trojanerne) og en trekant af asteroider (Hilda) til at stå stille. Tjekket i JPL's data.
- **4 byggetrin**, hver én PR: A1 bæltet med rigtige baner, A2 dykket, A3 Vesta og Ceres, A4 turen. Effort xhigh på alle (afsnit 16). Prompterne står i afsnit 17.

## 1. Kernesætningen, det første wow og det, man selv finder
*Efter fem minutter kan brugeren sige:*

- **A (anbefalet):** "Asteroidebæltet er næsten tomt, og alt i det vejer mindre end Månen. Jupiters tyngdekraft rørte rundt i det, så klipperne aldrig blev til en planet."
- B: "Asteroidebæltet er byggeklodser, der aldrig blev til en planet. To af dem, Vesta og Ceres, nåede at blive små verdener: Vesta har et kæmpe krater, og Ceres har saltvand."
- C: "Der er millioner af km mellem asteroiderne. Fra én klippe kan man næsten aldrig se den næste."

*Grunden til A:* Den svarer på turens spørgsmål, den vender to misforståelser (bæltet er tæt som i film, og bæltet er resterne af en sprængt planet), og den kan siges med egne ord. Vesta og Ceres er det, man husker, men de bærer historien i trin 4-5 og i "Det så du", ikke i kernesætningen. B's pointe står i opsamlingen.

**Det første wow** (stilguiden C1): Bæltet ligger som et glitrende bånd af 64.000 prikker om Solen, med Mars indenfor og Jupiter udenfor. De inderste prikker overhaler langsomt de yderste. Man trykker på den gule ring, og kameraet dykker ned i båndet: Prikkerne fejer forbi til alle sider og bliver færre og færre, til der kun er sort rum, stjerner og én svag prik, der vokser til en klippe. Det sker, før man har læst mere end én linje.

**De næste wow:** Hele bæltet strømmer sammen til en kugle, der ender kun en tredjedel så bred som Månen ved siden af (trin 2). Klipperne glider på plads efter banens størrelse, og mørke ringe dukker op (trin 3). Vesta er en skæv, kantet kartoffel, og bag kanten ved sydpolen står et bjerg i lav sol med en skygge, der er hundrede km lang (trin 4). På vej ind mod Ceres lyser to små pletter som lygter på den mørke klode, og nede i krateret ligger de som hvidt salt på en kuppel (trin 5).

**Det, barnet fortæller en ven:** "Der er millioner af km mellem asteroiderne, man ville ikke engang kunne se den næste." / "Hvis man samlede hele asteroidebæltet, blev det mindre end Månen." / "På Vesta er der et bjerg, der er over dobbelt så højt som Mount Everest." / "Ceres har saltvand inde i sig."

**Noget, man selv finder** (C3, ingen tekst fortæller om det): I laboratoriet er kontakten **"Drej med Jupiter"**. Slås den til, drejer kameraet med Jupiter rundt om Solen. Så står Jupiters to følger (trojanerne, 60° foran og bagved) stille, og asteroiderne omkring 4 AU tegner en trekant med hjørnerne ved Jupiter og 120° til hver side (Hilda-asteroiderne). Tjekket i JPL's tal for 9. juni 2026 ([fakta B18](fakta-asteroidebaeltet.md)). Kun panelets "Vil du vide mere?" nævner trojanerne, når man står ved dem, og Lucy, der flyver derud i 2027.

## 2. Skalaerne og stederne
Delen spænder over 12 størrelsesordener: fra Jupiters bane (1,6 mia. km bred) til en klippe på 1 km.

| | Bæltet | Inde i bæltet | Vesta | Ceres |
|---|---|---|---|---|
| **Hvad** | Solen, Mars, Jupiter og 64.000 asteroider med rigtige baner (pc), set skråt oppefra | Et sted ved 2,8 AU tæt ved Jordens baneplan, hvor bæltet er tættest | Hele Vesta med formen fra Dawns højdekort, stederne Rheasilvia, Toppen og Snemanden | Hele Ceres med Dawns kort, stederne Occator (Cerealia Facula) og Ahuna Mons |
| **Data** | JPL SBDB (H < 15, epoke 9. juni 2026) | Klipperne tæt på er tegnet med den rigtige tæthed (fakta B6), de fjerne prikker er de rigtige | USGS/DLR: radius 93 m pr. punkt, billedet 60 m | USGS/DLR: højder 137 m, billedet 140 m |
| **Lys** | Solen med glød, prikkerne i en svag farve efter afstanden (inderst lidt rødlige, yderst blågrå), som et forsigtigt bud på de to slags (S og C) | Solen 0,19° bred og ca. 13 % af lyset hos os (fakta C15). Sort himmel og stjerner | Lav sol ved sydpolen, Solen 0,23° | Halvlys fra siden, så Occators pletter lyser i det mørke |
| **Tiden** | Tidsknappen: en måned i sekundet (▶), et år (⏩) (rettet efter jeres afprøvning 7. december 2026, før et år og 10 år) | Står stille (klippen drejer langsomt) | Vesta drejer på 5,3 timer (en omgang på ca. 30 s) | Ceres drejer på 9,1 timer (ca. 50 s) |

*Valgt fra:* Pallas og Hygiea (kun i "Vil du vide mere?", der er ingen tætte billeder), Psyche (ingen billeder før 2029, kun tekst), at stå på Ceres eller Vesta (en idé til senere, se afsnit 12), og Kuiperbæltet (bor i overblikket og ved Pluto).

## 3. Den røde tråd
Spørgsmålet **"Hvorfor blev der ingen planet mellem Mars og Jupiter?"** driver turen. Det står i turens `om` og i trin 1's indledning.

| Trin | Delen af historien | Slutter med |
|---|---|---|
| 1 *Ind i bæltet* | **Ankomsten:** Bæltet ser tæt ud, men er tomt | "Men hvor meget er der så i alt?" |
| 2 *Saml dem alle* | **Sporet:** Alt sammen er mindre end Månen | "Hvor blev resten af?" |
| 3 *Jupiters takt* | **Motoren:** Jupiter rørte rundt og slyngede det meste væk | "Men to af klipperne nåede at blive små verdener." |
| 4 *Vestas sår* | **En planet, der gik i stå:** Vesta har en jernkerne og fik et kæmpe slag. Stumper lander på Jorden | "Og den største har noget, man ikke ventede." |
| 5 *Ceres' lys* | **Det overraskende:** saltvand inde i en lille klode | "Det så du" |

## 4. Fortællingen, der kan læses højt
*Til jer og til prøven. Sådan føles turen, i nutid, med de tal, der er faktatjekket.*

> Du svæver højt over Solsystemet. Inderst lyser Solen, og lidt længere ude går den lille, røde Mars. Så kommer et bredt bånd, der glitrer: asteroidebæltet. Hver prik er en rigtig klippe, som astronomerne kender banen for. Langt ude går Jupiter, den største planet. Fra her ligner bæltet en tæt mur af sten, som i film. Du trykker på den gule ring og dykker ned i båndet. Prikkerne fejer forbi til alle sider, og så bliver de færre og færre. Til sidst er der kun sort rum og stjerner. Foran dig vokser en prik til en klippe, grå og kantet, nogle kilometer bred. Du flyver forbi den og kigger dig om. Den næste klippe er to millioner kilometer væk, over fem gange så langt som til Månen. Du kan ikke engang se den.
>
> Nu flyver du ud igen, og alle klipperne i bæltet begynder at strømme sammen. Først Ceres, den største. Så Vesta, Pallas og Hygiea. Til sidst de andre, over en million af dem. Kuglen, der kommer ud af det, er kun en tredjedel så bred som Månen. Der er simpelthen ikke stof nok til en planet.
>
> Hvor blev resten af? Du sorterer klipperne efter, hvor langt ude de kredser, og der kommer mørke ringe frem, hvor der næsten ingen klipper er. Ved det største hul går en klippe præcis tre gange rundt om Solen, mens Jupiter går én gang. Hver gang klippen kommer forbi Jupiter, trækker Jupiter i den, de samme steder igen og igen, som når man skubber en gynge i takt. Banen bliver længere og længere, til klippen bliver slynget ind mod Mars. Sådan har Jupiter rørt rundt i bæltet, siden den blev født. Klipperne fór så hurtigt, at de knustes i stedet for at klæbe sammen.
>
> Men to af klipperne nåede at blive små verdener. Rumsonden Dawn fløj først til Vesta. Vesta er skæv som en kartoffel, for ved sydpolen er et kæmpe stykke slået af. Krateret er 500 km bredt, næsten lige så bredt som Vesta selv, og midt i står et bjerg, der er over 20 km højt. Stumper fra Vesta flyver stadig rundt i rummet, og nogle af dem falder ned på Jorden som meteoritter. Man kan holde et stykke af Vesta i hånden.
>
> Så fløj Dawn videre til Ceres, den største klode i bæltet. På vejen derind lyste to små pletter som lygter på den mørke klode. Du flyver ned i krateret Occator og ser, hvad de er: salt. Dybt under krateret, ca. 40 km nede, er der saltvand. Det er kommet op gennem revner og fordampet, og saltet er blevet tilbage. Noget af det kom op for under to millioner år siden, og der kan stadig være flydende saltvand dernede. Dawn kredser stadig om Ceres. Den er slukket nu.

## 5. Forløbet trin for trin
Linjen er Forløb-klodsen (`js/forloeb.js`). Hver Så har højst to sætninger og under ca. 160 tegn. Gæt i alle fem trin (gule, B13). "Næste ›" står der hele tiden (B2), og "Vis mig" gør handlingen. Svarene på gættene starter aldrig med et nøgent "Ja" eller "Nej" (B20, klodsen sætter "Dit gæt: …" foran). Turens id: `asteroidebaeltet`, titel **"Ind i asteroidebæltet"**. Feltet `om`: *"hvorfor der ikke blev en planet mellem Mars og Jupiter"* (linjen: "En tur i 5 trin om hvorfor der ikke blev en planet mellem Mars og Jupiter. Bagefter leger du frit.").

| Trin | Spørg | Gæt (og svaret bagefter) | Gør | Så | "Hvorfor …?" (`mereSpørg` og `mere`) |
|---|---|---|---|---|---|
| 1 *Ind i bæltet* | Her er asteroidebæltet: over en million klipper mellem Mars og Jupiter. Hvor langt tror du, der er mellem klipperne derinde? | *Nogle meter, som i film* ("Meget, meget længere.") / *Nogle km* ("Endnu længere.") / *Over en million km* ("Det passer.") | Tryk på den gule ring i bæltet, og dyk ind | Klipper over 1 km ligger i snit ca. 2 millioner km fra hinanden, over fem gange så langt som til Månen. Fra én ser man næsten aldrig den næste. | *Hvorfor ser bæltet så tæt ud udefra?* Udefra ser du over en million klipper på én gang, og hver prik er tegnet mange tusind gange større, end klippen er. Derinde er klipperne små, og rummet imellem er kæmpestort. |
| 2 *Saml dem alle* | Hvis du samlede alle klipperne i bæltet til én kugle, hvor stor tror du, den ville blive? | *Større end Jorden* ("Langt mindre.") / *Som Månen* ("Endnu mindre.") / *Mindre end Månen* ("Det passer: en tredjedel så bred.") | Tryk på "Saml dem alle" | Alt i bæltet vejer kun ca. 3 % af Månen. Ceres alene er over en tredjedel af det hele. | *Hvor blev resten af?* Forskerne tror, at der engang var langt mere stof her. Det meste blev slynget væk, og det ser du i næste trin. |
| 3 *Jupiters takt* | Sorteret efter banens størrelse har bæltet huller, hvor der næsten ingen klipper er. Hvem tror du, har tømt dem? | *Solen* ("Solen trækker i alle klipperne på samme måde.") / *Jupiter* ("Det passer. Se hvordan.") / *Sammenstød* ("Sammenstød sker overalt, ikke kun ved hullerne.") | Træk den gule ring langs skinnen for at sortere klipperne | Ved hullet går en klippe 3 gange rundt, mens Jupiter går 1. Jupiter trækker i den de samme steder igen og igen, til den slynges væk. | *Hvorfor blev der så ikke en planet?* Jupiter blev tung meget tidligt. Dens træk fik klipperne til at fare så hurtigt, at de knustes, når de stødte sammen, i stedet for at klæbe sammen. Og det meste blev slynget væk. |
| 4 *Vestas sår* | Dawn fløj først til Vesta. Vesta fik engang et kæmpe slag. Hvor tror du, stumperne er i dag? | *Langt væk i rummet* ("Mange er, men ikke alle.") / *Nogle er faldet ned på Jorden* ("Det passer.") / *Alle faldt tilbage på Vesta* ("Slaget var så hårdt, at mange fløj væk.") | Drej Vesta, så du ser den gule ring ved sydpolen | Krateret Rheasilvia er ca. 500 km bredt, næsten lige så bredt som Vesta. Stumper fra Vesta er ca. 6 % af de meteoritter, man ser falde på Jorden. | *Hvad er bjerget i midten?* Når noget rammer meget hårdt, springer bunden tilbage og rejser sig, lidt som vand, der springer op, når en dråbe rammer. På Vesta blev bjerget over 20 km højt, mere end dobbelt så højt som Mount Everest. |
| 5 *Ceres' lys* | Så fløj Dawn videre til Ceres. På vejen så den to lyse pletter, der lyste som lygter. Hvad tror du, de er? | *Is* ("Godt gæt, men Dawn målte noget andet.") / *Salt fra saltvand* ("Det passer.") / *Lys fra en vulkan* ("Pletterne lyser ikke selv. De kaster sollyset tilbage.") | Tryk på den lyse plet for at flyve ned i krateret | Pletterne er salt. Saltvand fra ca. 40 km nede kom op og fordampede, og noget kom op for under 2 millioner år siden. | *Er der stadig vand dernede?* Måske. Noget af saltet har stadig vand bundet i sig, og på overfladen forsvinder det på nogle hundrede år. Så kom saltvandet op for nylig, og der kan stadig være flydende saltvand dybt nede. |
| **Det så du** | Kernesætningen. Slutlinjen: "Dawn kredser stadig om Ceres, slukket. Den næste sonde, Psyche, når i 2029 frem til en asteroide, der måske er af metal." | – | Vælg en vej | – | – |

- **Opsamlingen** (B17, siger noget nyt, ikke det samme som trinene, og ikke det samme som overblikkets "Rundt om Solen"):
  - *Hvorfor er det spændende?* "Asteroiderne er rester fra dengang planeterne blev bygget for ca. 4,6 milliarder år siden. Derfor kan de vise os, hvad Jorden selv blev lavet af." (NASA, fakta B16.)
  - *Hvad betød det?* "Dawn viste, at to af byggeklodserne nåede at blive små verdener med lag: Vesta har en jernkerne ligesom Jorden, og Ceres har måske stadig saltvand inde i sig. Små kloder kan altså være meget mere end døde klipper." (NASA 2012 og 2020, fakta V11 og C12.)
- **Vejene i "Det så du":** "Besøg Jupiter ›" (primær: Jupiter er turens skurk), "Leg frit" og "Tag turen igen". En vej vises kun, når den findes (A9).
- **Mærker i trinene** (`mærke`, B16): trin 2 "Hele bæltet ✓", trin 3 "Hullerne ✓", trin 5 "Saltvand ✓".
- **Vinkene** (B5, kun mens trinet venter): trin 1 "Tryk på den gule ring i bæltet.", trin 2 "Tryk på 'Saml dem alle'.", trin 3 "Træk den gule ring hen til enden af skinnen.", trin 4 "Træk i Vesta, så sydpolen med den gule ring vender mod dig.", trin 5 "Tryk på den lyse plet med den gule ring."
- **Nye fagord:** kun **Meteorit** (trin 4, ny i Ordbogen, fakta afsnit 7). Asteroidebælte, Dværgplanet og Resonans findes. Højst ét nyt pr. trin.
- **Tager turen over fem minutter i prøven** (tre flyvninger og et dyk), deles den i to: "Ind i asteroidebæltet" (trin 1-3) og "Dawns rejse" (trin 4-5). Spørgsmål 2 i afsnit 18.

## 6. Wow i 3D pr. trin (stilguiden C1)
*Hvert byggetrin skriver wow-øjeblikket ned, tager skærmbilleder (eller en kort optagelse) før og efter, spørger "ville en 13-årig sige wow?" og forbedrer mindst én gang (tjekliste E, wow-runden). Her står, hvad der skal ses.*

### Trin 1: Ind i bæltet (dykket)
- **De første 5 sekunder:** Kameraet står ca. 35° over Jordens baneplan, så hele Jupiters bane er i billedet. Solen lyser med glød i midten. Bæltet er et bånd af 64.000 prikker (pc) i en svag, varm grå, der glitrer, fordi de klareste prikker er lidt større (efter H). Mars er en lille rød kugle med sin bane, Jupiter en stor stribet kugle med sin bane (forstørret som i overblikket, og det står på et mærke). Tiden går et år i sekundet: De inderste prikker overhaler de yderste. Trojanerne ses svagt som to skyer ved Jupiter (ingen tekst nævner dem). En gul ring pulserer blødt på den forreste del af bæltet. Navnene "Solen", "Mars", "Jupiter" og "Asteroidebæltet" står ved tingene (B9).
- **Dykket** (nyt, det svære): Et tryk på ringen (mindst 44 px at ramme) sætter kameraet i gang mod ringens punkt i en jævn, logaritmisk zoom (van Wijk og Nuijs' vej, `glatVej`), ca. 10 s på alle skærme. Båndet fylder billedet, prikkerne strømmer ud mod kanterne (dybde og parallakse), og en tæller øverst i midten (B12) går ned: "Nærmeste klippe: 40 mio. km … 8 mio. km … 2,1 mio. km". Ved ca. 0,05 AU tager de nære klipper over (afsnit 10). Kameraet sigter mod den nærmeste, som vokser fra en prik til en klippe (ca. 3 km, kantet, kratere, skarp skygge). Det flyver forbi i ca. 10 km afstand (klippen drejer langsomt), drejer sig og kigger ud langs bæltet: sort himmel, stjerner, en lille hvid sol. Et mærke står ved den næste klippes retning: "Næste klippe: 2,3 mio. km (kan ikke ses)". Med `ROLIG`: en toning (0,4 s) fra båndet til stedet ved klippen.
- **Lyset:** Klippen har hårde skygger (ingen luft), og den side, der vender væk fra Solen, er næsten sort. Ingen glød på prikkerne inde i bæltet.
- **Wow-tjek:** Føles det som at dykke ned i noget tæt, der viser sig at være tomt? Ses det tydeligt, at prikkerne bliver færre (ikke bare større)? Er der et øjeblik, hvor man venter på klippen (spænding), uden at det trækker ud?

### Trin 2: Saml dem alle
- **Første billede:** Kameraet flyver ud til båndet igen (3 s, `ROLIG`: toning). Ved siden af bæltet står en tom ramme med Månen tegnet i rigtig størrelse i forhold til kuglen, der kommer (et "billede i billedet" i scenen, ca. 25 % af scenens bredde, med mærket "Samme skala: Månen og kuglen").
- **Gør:** "Saml dem alle". Forvandlingen tager ca. 4 s i tre dele (B10, "1, 2, 3" som en lille tekst): 1. Ceres flyver ud af bæltet og ind i rammen som en kugle på 940 km ("Ceres"). 2. Vesta, Pallas og Hygiea følger efter og lægger sig på ("+ de tre næste"). 3. Alle de andre prikker strømmer i en spiral ind i rammen, og kuglen vokser til ca. 1.250 km ("+ alle de andre"). Bæltet er tomt imens, og kun Mars og Jupiter er tilbage. "Hele bæltet ✓".
- **Bagefter:** Prikkerne strømmer tilbage på deres pladser (2 s), når man går videre.
- **Ærligt:** "Kuglens størrelse er regnet ud fra bæltets masse (ca. 3 % af Månen) og en tæthed på 2-3 g/cm³." (fakta afsnit 6.)
- **Wow-tjek:** Ses det tydeligt, at kuglen er meget mindre end Månen? Føles spiralen som en strøm, ikke som et hop?

### Trin 3: Jupiters takt
- **Første billede:** Kameraet glider op over bæltet, så man ser det lige oppefra (2 s). Under scenen (eller nederst i den på en telefon) står en skinne med en gul ring i venstre ende: "Som de er nu" → "Efter banens størrelse".
- **Gør:** Man trækker ringen langs skinnen. Imens glider hver prik fra sin plads i dag hen til en cirkel med banens størrelse (a), og bæltet flades ud. Ved enden står tre tydelige mørke ringe og en svagere (3:1, 5:2, 2:1 og den svage 7:3, som i JPL's tal, fakta afsnit 6). Ringen ved 3:1 lyser op med skiltet "Her går en klippe 3 gange rundt, mens Jupiter går 1". "Hullerne ✓".
- **Så (5-6 s, "1, 2, 3"):** 1. Én klippe i hullet og Jupiter lyser op, og to tællere står øverst: "Klippen: 1, 2, 3 omgange", "Jupiter: 1 omgang". 2. Hver gang klippen kommer forbi Jupiter (klippen er inderst og hurtigst, rettet i A1), kommer et lille gult blink de samme to steder i banen (det er rigtigt for 3:1: to møder pr. omgang for Jupiter). 3. Banen strækkes ud (tiden spoles: "nogle millioner år") og krydser Mars' bane, og klippen bliver slynget ind mod Solen.
- **Ærligt:** "Banerne er tegnet som cirkler, når de er sorteret. Klippens bane strækkes meget hurtigere ud, end den gør: Det tager nogle millioner år." (fakta B11-B13.)
- **Wow-tjek:** Kommer hullerne frem som en overraskelse (ikke før ringen er trukket helt)? Kan man se blinkene samme sted uden at læse teksten?

### Trin 4: Vestas sår
- **Flyvningen:** Fra bæltet til Vesta (6-8 s). Dawns rigtige vej fra Jorden forbi Mars til Vesta og Ceres står som en tynd, lys linje (Horizons), og kameraet glider langs den sidste del mod Vesta. Under flyvningen står en lille dato: "Dawn: juli 2011".
- **De første 5 sekunder ved Vesta:** Vesta fylder ca. en tredjedel af billedet, lys fra siden, og drejer hurtigt (5,3 timer på ca. 30 s). Den er tydeligt skæv: flad i bunden og med en skarp kant ved sydpolen, men **sydpolen vender væk** (tjekliste D: svaret må ikke ses, før man har gættet). En gul ring står ved sydpolen, kun lige synlig ved kanten.
- **Gør:** Man trækker i Vesta (kameraet drejer om den). Når sydpolen vender mod kameraet (inden for ca. 35°), glider kameraet selv det sidste stykke (B5) ned i lav sol over Rheasilvia: kraterets stejle kant og toppen i midten, der kaster en lang skygge hen over bunden. Skiltene "Rheasilvia: ca. 500 km" og "Toppen: over 20 km" står ved tingene.
- **Så (3 s, "1, 2"):** 1. Slaget for ca. 1 milliard år siden spilles af i scenen: et lysglimt ved sydpolen og en sky af stumper, der flyver ud. 2. Nogle få stumper trækker en svag stribe væk fra Vesta ("Nogle ender som meteoritter på Jorden"). Mærket: "Slaget er tegnet. Ingen så det ske."
- **Lyset:** Vesta er lysere end Ceres (geometrisk albedo ca. 0,4 mod 0,09), så den står lys mod det sorte. Nordpolen ligger i mørke i Dawns billeder: Billedkortet erstattes dér af en jævn farve, og lyset regnes af højderne (afsnit 9).
- **Wow-tjek:** Ser Vesta skæv og kantet ud, ikke som en kugle med pletter? Rejser toppen sig tydeligt i den lave sol? Er slaget et lille chok (lys, lyd, stumper), uden at det ligner en eksplosion i en film?

### Trin 5: Ceres' lys
- **Flyvningen:** Langs Dawns vej fra Vesta til Ceres (6-8 s, "Dawn: 2012 → 2015").
- **De første 5 sekunder ved Ceres:** Ceres er en mørkegrå, næsten rund klode i halvlys. Mens kameraet nærmer sig, tænder to små, skarpe lyspunkter på den nordlige halvkugle og lyser med en blød glød, som i Dawns billeder fra februar 2015, hvor de var for lyse til kameraet. En gul ring står ved pletterne.
- **Gør:** Et tryk på pletten. Kameraet flyver ned over Occator (92 km) til ca. 40 km højde, lav sol fra siden. Cerealia Facula ligger som hvidt salt på en kuppel midt i krateret og Vinalia Faculae som lyse striber mod øst. Kanterne er stejle, og bunden er revnet.
- **Så:** En rund lup (som "Under isen", `lavLupe` fra `js/maaner/snit.js`) åbner nederst til venstre og viser et snit ned under krateret: skorpen, et mørkeblåt lag af sjapet saltvand ca. 40 km nede, revner fra krateret ned mod det og små pile, der viser saltvandet sive op og blive til hvidt salt på overfladen. Mærket i lupen: "Saltvandet: ca. 40 km nede (målt med tyngden)". "Saltvand ✓".
- **Ærligt:** "Pletterne er gjort ca. 6 gange lysere end resten, og gløden viser, at de var for lyse til Dawns kamera. Snittet er tegnet efter Dawns målinger af tyngden."
- **Wow-tjek:** Ligner pletterne lys på vej ind (de skal få én til at spørge)? Ligner saltet salt tæt på (hvidt, ikke selvlysende)? Kan man følge pilene i lupen uden at læse?

### Nye effekter og genbrug
| Nyt | Genbrugt |
|---|---|
| Bæltet med rigtige baner: Kepler i vertex-shaderen med JPL's elementer, størrelse efter H, sortering (`uSorter`), samling (`uSamle`) og "Drej med Jupiter" | `lavBælte` og shaderen fra `js/kosmos/overblik.js` (Keplers ligning, prikker), planeternes baner og kugler fra overblikket (`plads` i `js/data/planeter.js`) |
| Dykket gennem 12 størrelsesordener med en flydende midte (kameraet står altid tæt ved 0) og de nære klipper med den rigtige tæthed | `glatVej` og `lavRejse` (systemet skaleres og flyttes, så fokus står i midten) fra `js/solsystem/rejse.js` |
| Klipperne: kantede former med kratere, hårdt lys | `lavIsmåne(r, { klump })` (Uranus UN4) og lyset fra `maane-form.js` (Lommel-Seeliger) |
| Vesta og Ceres med Dawns højder og kort, lokale net ved Occator, Ahuna Mons og Rheasilvias top | `lavKlippeplanet` med `midte` og `lokalt`/`detalje` (Merkur, Pluto, Mars), `hent.js`, kortkøen og `lavShadereFørst` |
| Pletterne på Ceres (et lille kort, der gør dem lysere, og gløden) | Gløden fra `scene3d.js` (pc), en lille sprite på tablet |
| Slaget på Vesta (glimt og stumper som punkter i vertex-shaderen) | Mønstret fra fontænerne (`fontaener.js`): fart og tid som attributter |
| Jupiters takt (en klippe, Jupiter, blink og en bane, der strækkes) | Forløb-klodsen, fortælleren, tællerne og "1, 2, 3" |
| Dawns vej (en linje fra Horizons) | `LineLoop`/`Line` som banerne i overblikket |
| Snittet under Occator | Lupen `lavLupe` fra `js/maaner/snit.js` (bruges, ændres ikke: Måners fil) |

## 7. UI og UX på telefon, tablet og pc (tjekliste D)
*Skærmbilleder af hvert trin på 844×390, 892×412, 1024×768, 1280×800, 800×1280 og 1920×1080, og bæltet på 2560×1080.*

| Fase | Telefon på langs (844×390) | Tablet på langs og pc | Tablet på højkant (800×1280) |
|---|---|---|---|
| **Bæltet** | Linjen i kolonnen til højre (B15), scenen ca. 584 × 390. Jupiters bane fylder højden. Ringen mindst 44 px | Linjen under scenen (tablet) eller i bunden (pc) | Kameraet længere væk, så Jupiters bane fylder bredden (den lodrette vinkel regnes efter billedets form) |
| **Dykket** | Tælleren øverst i midten, 15 px, én linje ("2,1 mio. km"). Intet skifter højde imens | Som telefonen, tælleren 16 px | Som telefonen |
| **Ved klippen** | Billedet først (A6): 2 s uden linje. Mærket om næste klippe inden for scenen (B18), mindst 13 px | Som telefonen | Som telefonen |
| **Saml dem alle** | Rammen med Månen øverst til højre i scenen, ca. 160 px, ikke oven i bæltet | Ca. 220 px | Øverst i midten |
| **Skinnen (trin 3)** | Nederst i scenen, 260 px bred, ringen 44 px, endepunkterne med navn. Dækker ikke de fire ringe (kameraet passer bæltet ind over skinnen) | 360 px | Fuld bredde minus 32 px |
| **Vesta og Ceres** | Kloden fylder ca. en tredjedel af scenens korteste side (`fokus`), skiltene ved kanten af det, kameraet ser på | Som telefonen | Som telefonen |
| **Lupen** | 120 px rund, nederst til venstre over fortælleren | 150 px | 150 px |
| **Det så du** | Kortet midt i scenen, kan læses uden at rulle (`læsSlutKort`) | Som telefonen | Som telefonen |
| **Laboratoriet** | Højre panel foldet første gang (`FOLD_LAVT`), "‹" henter det | Panelet ved siden af | Panelet under scenen |

- **Stilguiden A:** Én stemme (linjen under turen, fortælleren ellers). Stien "‹ Menu › Solsystemet › Asteroidebæltet › Vesta". Én vigtig knap ("Saml dem alle" i trin 2 er klodsens knap, ellers "Næste ›"). Kant og 44 px på alt, der kan trykkes. Lagene ens. Billedet først ved hver ankomst. Gul ring = tryk eller træk her (B9), gule gæt (B13). Ingen rød eller orange: Glimtet fra slaget på Vesta er hvidt.
- **Stilguiden B:** Scenen virker i alle faser (man kan dreje og zoome, også mens man gætter, og tiden går). Målene er runde: ringen i bæltet, skinnen (slippes man efter 85 %, glider ringen selv i mål), sydpolen inden for 35° og et tryk inden for 60 px af pletterne. Hvert træk har en start og et slut (skinnen har navn i begge ender, Vesta har ringen). Det, trinet ikke handler om, er tonet ud: trojanerne og navnene i trin 2-3, Dawns vej på kloderne.
- **Tastatur:** Pilene drejer kameraet, Enter trykker på ringen, skinnen er en `input type="range"` med pilene, "Saml dem alle" er en knap. Alt, der kan trykkes, er `<button>` eller har en knap ved siden af.
- **Risici, der skal måles:** Skiltet for næste klippe og tælleren oven i hinanden (tælleren går væk 3 s efter dykket). Rammen med Månen på telefonen (må ikke dække Jupiter). Skinnen og fortælleren på 844×390. At ramme pletterne på Ceres med en finger på telefonen (målet er 60 px, ikke pletten selv).

## 8. Laboratoriet bagefter
Efter turen åbner laboratoriet i to skridt (B8): først scenen og det, man styrer med, så panelet, når man selv åbner det.
- **Træet** (plan-ux): *Steder:* Bæltet, Hullerne, Inde i bæltet, Jupiters følge (trojanerne). *Kloder:* Vesta (Rheasilvia, Toppen, Snemanden) og Ceres (Occator, Ahuna Mons). Et tryk flyver derhen.
- **Styr-boksen ("Indstillinger"):** kontakten **"Navne"** (den fælles), skyderen **"Sortér efter banens størrelse"**, kontakten **"Drej med Jupiter"** (det, man selv finder) og inde i bæltet kontakten **"Som øjet ser"** (prikkerne forsvinder, kun Solen, stjernerne og de klipper, der er tæt nok til at kunne ses). Ved kloderne: **"Dawns vej"**. Tidsknappen: ved bæltet et år i sekundet (▶) og ti år (⏩), ved kloderne drejer de.
- **Højre panel** (budgettet): titel, højst to tal (fx "Kendte i bæltet: ca. 1,5 millioner", "Alt sammen: ca. 3 % af Månen"), højst tre sætninger, højst fire spørgsmål, så "Vil du vide mere?" og "Ærligt talt", lukkede.
- **Spørgsmålene** (højst fire pr. sted):
  - *Bæltet:* "Hvordan vejer man et bælte?" (Planeterne og rumsonderne trækkes en lille smule af det, og det kan måles i deres baner, Pitjeva og Pitjev 2018.) "Hvorfor er det ikke resterne af en planet, der sprang?" (Der er alt for lidt, og klipperne er lavet af forskellige ting.) "Er det farligt at flyve igennem?" (Pioneer 10 var den første i 1972, og ingen er ramt af noget af betydning.) "Hvor kommer meteoritterne fra?" (De fleste er stumper af asteroider, nogle fra Vesta.)
  - *Vesta:* "Hvordan ved vi, at meteoritterne kommer fra Vesta?" (Dawn målte de samme mineraler på Vesta som i meteoritterne, NASA 2012.) "Hvorfor er Ceres rund, og Vesta ikke?" (Ceres er tung nok til, at tyngden har trukket den rund. Vesta er mindre, og to kæmpe slag har slået et stort stykke af sydpolen.) "Hvorfor er der furer om ækvator?" (Nok sprækker fra slagene ved sydpolen.) "Hvorfor er nordpolen mørk på kortet?" (Den lå i vintermørke, da Dawn kom.)
  - *Ceres:* "Hvordan ved vi, at saltvandet er 40 km nede?" (Dawn målte tyngden meget præcist: Under Occator er der mindre tæt stof, som passer med sjapet saltvand, NASA 2020.) "Hvad er Ahuna Mons?" (Et ensomt bjerg på ca. 4 km, nok en vulkan af is og salt.) "Hvorfor er Ceres mørk?" (Overfladen kaster kun ca. en tiendedel af lyset tilbage.) "Hvor er Dawn nu?" (I bane om Ceres, slukket, i mindst 20 år.)
- **Hver tekst bor ét sted** (retningen, Indhold 8): Svarene står i `js/data/sider/asteroider.js` og bruges både af turens "Hvorfor …?" og af panelet, så de ikke kan sige noget forskelligt.
- **Vil du vide mere?** Dawns ionmotor (fire døgn fra 0 til ca. 100 km/t, men i alt ca. 11,5 km/s). Psyche (opsendt 2023, forbi Mars i maj 2026, fremme i august 2029, måske en jernkerne). Lucy og trojanerne (fra 2027). Galileo og Dactyl, den første måne om en asteroide (1993). Kirkwood (1866). Pallas og Hygiea.
- **Ærligt talt** (afsnit 9).

## 9. Data og ærlighed
### Kilderne (tjekket med `curl` 6. december 2026, detaljer i [faktagrundlagets afsnit 5](fakta-asteroidebaeltet.md))
| Hvad | Kilde | Opløsning | Licens | Kan hentes? |
|---|---|---|---|---|
| Asteroidernes baner | JPL SBDB Query API (`ssd-api.jpl.nasa.gov`), H < 15: 63.995 i bæltet og 11.652 trojanere | Epoke 9. juni 2026 | "NASA/JPL Solar System Dynamics" krediteres | Ja (JSON, ca. 7 MB) |
| Dawns vej og Vestas og Ceres' plads 2007-2018 | JPL Horizons (`ssd.jpl.nasa.gov/api/horizons.api`, `-203`, `4`, `1`) | 10 døgn | Som ovenfor | Ja |
| Vesta: radius | USGS/DLR `Vesta_Dawn_HAMO_DTM_DLR_Global_48ppd.tif` | 93 m (17280 × 8640, 32 bit, radius i meter, −180°-180°) | NASA PDS, "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA" | Ja (rækker med `Range`) |
| Vesta: billedet | USGS/DLR `Vesta_Dawn_FC_HAMO_Mosaic_Global_74ppd.tif` | 60 m | Som ovenfor | Ja |
| Ceres: højder | USGS/DLR `Ceres_Dawn_FC_HAMO_DTM_DLR_Global_60ppd_Oct2016.tif` | 137 m (meter over 470 km, 0-360° med 180° i midten) | Som ovenfor | Ja |
| Ceres: billedet | USGS/DLR `Ceres_Dawn_FC_DLR_global_59ppd_Feb2016.tif` og polkortene | 140 m | Som ovenfor | Ja |
| Navnene | IAU's navneliste (shapefil på `asc-planetarynames-data`) | – | IAU/USGS | Ja |
| Formerne til kontrol | NAIF DSK `dawn_vesta_grv_icq0256_v1.bds` og `dawn_ceres_grv_icq0256_v2.bds` | ca. 1-2 km | NASA PDS | Ja (kun kontrol) |
| En HED-meteorit (foto til panelet) | Findes i A3 (Wikimedia Commons eller NASA, kun med fri licens) | – | – | Undersøges |

**Domæner:** Alt, der skal bruges, er åbent i miljøet. Lukket: `sbn.psi.edu`/`sbnarchive.psi.edu` og produktsiderne på `astrogeology.usgs.gov` (robotkontrol). De bruges ikke: Kortene ligger på USGS' S3, og formmodellerne hos NAIF. Intet at sende til orkestratoren.

**Koordinaterne er tjekket** med navngivne steder (faktagrundlaget afsnit 5): Vestas kort er i IAU's system fra 2015 (Marcia ligger i en fordybning på 7,3 km præcis dér, hvor navnelisten siger), og Ceres' kort passer med Occator og Ahuna Mons. **Fælde:** Vestas gamle Claudia-system er forskudt 150°.

**Kortenes svage steder (tjekliste E):**
- Vestas billedkort er næsten sort nord for ca. 70° N (vintermørke). Det udskiftes med en jævn farve over ca. 60° N (glidende over 10°), og lyset regnes af højderne.
- Ceres' billedkort fra 2015 mangler syd for ca. 82° S. Brug 2016-udgaven og polkortene.
- Billederne er fotos med skygger fra Solen dengang ("malet ind"). Lyset regnes af højderne, så de store skygger dæmpes i billedet (som Phobos i `lav_maaner.py`).
- Kanterne ved ±180° og 0/360° tjekkes for kopierede eller tomme søjler, og polernes rækker sættes til samme værdi i højdekortene.

### Hvad er målt, og hvad er tegnet ("Ærligt talt")
- **Bæltet:** "Prikkerne er de 64.000 klareste af de ca. 1,5 millioner kendte asteroider, med deres rigtige baner fra JPL. Hver prik er tegnet mange tusind gange større end klippen. Banerne er regnet uden planeternes træk, så de passer bedst omkring 2026. Farverne er et forsigtigt bud på to slags asteroider. Jupiter og Mars er tegnet større, end de er."
- **Inde i bæltet:** "Klipperne tæt på er tegnet af os, med lige så langt imellem som i den tætteste del af bæltet (regnet ud fra NASA's skøn på 1,1-1,9 millioner klipper over 1 km). Formen på klippen er gættet."
- **Kuglen og hullerne:** "Kuglens størrelse er regnet ud fra bæltets masse og et skøn over, hvor tæt stenene er. Sorteret tegnes banerne som cirkler. Klippen i hullet får sin bane strakt meget hurtigere, end det sker: Det tager nogle millioner år."
- **Vesta:** "Formen og højderne er Dawns målinger (93 m pr. punkt). Nordpolen lå i mørke, så dens farve er gættet. Slaget er tegnet: Ingen så det."
- **Ceres:** "Højderne og billedet er Dawns. Pletterne er gjort lysere, og gløden viser, at de var for lyse til kameraet. Snittet med saltvandet er tegnet efter Dawns målinger af tyngden, og ingen har set saltvandet."

## 10. Motoren (teknikken)
- **Banerne i en fil** (`billeder/solsystem/asteroider/lav_asteroider.py`, nyt): henter JPL's tal (JSON), sorterer efter H (de klareste først) og gemmer en binær fil med a, e, i, Ω, ω og M som Uint16 og H som Uint8 (13 byte pr. asteroide, fejlen på pladsen under 40.000 km). Tablet og tests henter kun de første 20.000 (H < 14, ca. 260 KB, plus trojanerne med H < 14), pc det hele (ca. 1 MB). Overblikket henter de første 5.000. Uden Three.js kan `js/data/asteroider/baner.js` læse filen og regne pladser i Node (tests).
- **Bæltet** (`js/asteroider/baelte.js`): Prikkerne er `THREE.Points` med elementerne som attributter, og vertex-shaderen løser Keplers ligning (tre Newton-skridt, e op til 0,4) for datoen (`uDag`). Valgfrie uniforms: `uSorter` (0-1, glider fra pladsen i dag til (a · cos λ, a · sin λ, 0) med λ = vinklen i dag), `uSamle` (0-1, langs en spiral ind til et punkt, rækkefølgen efter H, så Ceres kommer først) og farven efter a. Punkternes størrelse efter H og kameraets afstand, mindst 1 px og højst 3 px (tablet 2,5). Uden dybde (`depthWrite: false`). "Drej med Jupiter" drejer kameraets mål og retning med Jupiters vinkel om Solen (ingen ny shader).
- **Overblikket** (`js/kosmos/overblik.js`, Solsystemets egen fil): `lavBælte` bytter de tilfældige prikker ud med de 5.000 klareste rigtige (pc, 2.000 på tablet). Et tryk på bæltet (ingen klode inden for 44 px, og trykket ligger i bæltets ring på skærmen) flyver ind og toner over til `asteroider` som en klode (`besøg`). Kuiperbæltet er uændret.
- **Den flydende midte** (dykket, `js/asteroider/dyk.js`): Alle pladser regnes i JS med 64-bit tal (AU og km), og det, der tegnes, er altid i forhold til kameraets mål (som `lavRejse`: systemet flyttes og skaleres, så fokus står i midten). Bæltets prikker tegnes i et lag for sig med deres egen skala (Kepler i AU, kameraet trukket fra i shaderen), og de nære klipper i km. Ved hvert skift af skala (bælte → bæltet tæt på → klippen) skiftes enheden, så 32-bit tal aldrig skal holde både AU og meter. `near` og `far` følger afstanden til målet (tjekliste E: små ting langt fra midten regnes i kameraets retninger).
- **De nære klipper:** Når kameraet er under ca. 0,05 AU fra målet, laves en kugle på ca. 10 mio. km med klipper efter den rigtige tæthed (ca. 0,03 pr. mio. km³ for klipper over 1 km, fakta afsnit 6) og størrelser efter en potenslov (de fleste 1-3 km, få på 10 km). Frøet er fast, så det er det samme hver gang. Langt væk er de prikker (samme lag som bæltet), og under ca. 2.000 km bliver de til kantede former (`lavIsmåne(r, { klump })` med 6-8 forskellige former, der drejes, og kratere med støj). Målet for dykket er den nærmeste klippe på ca. 2 mio. km.
- **Tælleren** ("Nærmeste klippe") regnes af de samme tal, som tegnes, så den passer med billedet. En test tjekker, at afstanden ved klippen er 1,5-3 mio. km.
- **Kloderne** (`js/asteroider/kloder.js`): `lavKlippeplanet` som Merkur og Pluto.
  - *Ceres:* radius 470 km, højder ca. −28 til +17 km (måles i værktøjet, 16 bit), `midte: 180` (kortets midte), kortet i gråtoner med `tone`, ingen luft. Lokale net ved Occator (12-28° N, 230-249° Ø, detaljekort med 137 m) og Ahuna Mons (14-7° S, 312-320° Ø). Pletterne: et lille kort (Cerealia og Vinalia, fra billedet over en grænse) ganger lysstyrken med ca. 6 og giver gløden på pc (sprite på tablet). Kortenes ophav i `KILDER.md`.
  - *Vesta:* radius 255 km, højder fra radius-kortet (ca. −43 til +37 km, måles i værktøjet, 16 bit), `midte: 0`. Lokalt net ved Rheasilvias top (60-82° S, 40-140° Ø, ca. 250 m) og Snemanden (0-25° N, 330-360° Ø). Nordpolens farve erstattes (afsnit 9).
  - Kortene laves af `billeder/solsystem/asteroider/lav_kloder.py` (nyt): henter kun de rækker, der skal bruges, med `Range` (kortene er ukomprimerede med én række pr. strimmel), skalerer ned og tjekker kanter og søjler (tjekliste E). Koordinaterne tjekkes i værktøjet mod navnelisten (Marcia, Occator, Ahuna Mons).
- **Flyvningerne** mellem bæltet og kloderne bruger `glatVej` som overblikket (fra AU til km), med en toning gennem mørke kun, hvis shaderne ikke er klar (`skjulTilKlar`). Kortene hentes og lægges i grafikkortet, mens kameraet står stille ved bæltet (`hent` med `forhånd`, kortkøen).
- **Dawns vej:** `js/data/asteroider/dawn-vej.js` (lavet af værktøjet fra Horizons, ca. 400 punkter), og Vestas og Ceres' plads på datoerne fra Horizons, så vejen ender præcis ved dem.
- **Jupiters takt:** regnet i JS: klippen ved 2,50 AU har 3,95 års omløb (Jupiter 11,86), så mødestederne følger af tallene. Kun banens strækning (e fra 0,05 til ca. 0,4 på 3 s) er tegnet.
- **Slaget på Vesta:** punkter, der flyver i vertex-shaderen (startplads, fart og tid som attributter, som fontænerne), et glimt (en sprite) og en lyd (de små lyde).

## 11. Ydelse (Tab A11 og `LAV_KVALITET`)
| | Pc | Tablet (`LAV_KVALITET`, Tab A11) | Tests (`TEST_HURTIG`) |
|---|---|---|---|
| Asteroider i bæltet | 64.000 + 12.000 trojanere | 20.000 + 4.000 | 5.000 |
| Nære klipper som former | højst 8 på én gang | højst 4 | 2 |
| Kloderne: net | 1024 × 512 som Merkur | 640 × 320 | 256 × 128 |
| Kort pr. klode (over nettet) | højst ca. 15 MB | højst ca. 8 MB (budgettet er 20 og 25) | små |
| Teksturer i grafikkortet | højst ca. 150 MB | **højst ca. 100 MB** | små |
| Pletternes glød | gløden (bloom) | en sprite | ingen |
| Stumperne fra slaget | 20.000 punkter | 6.000 | 1.000 |
| Banefilen | ca. 1 MB | ca. 0,3 MB | ca. 0,07 MB |

- **Kun én klode ad gangen:** Kortene frigives, når man forlader kloden (`frigivBilleder` med delens ejer).
- **Prikkerne regnes i shaderen**, så det koster intet at spole tiden og sortere. Ingen nye vektorer i løkker hvert billede.
- **`ROLIG`:** Dykket og flyvningerne bliver toninger, forvandlingerne går dobbelt så langsomt uden spiral, glimtet fra slaget er svagt.
- **Måling:** Hvert byggetrin skriver i [ikke-afproevet.md](ikke-afproevet.md), hvad I skal måle med `?maal` på Tab A11 (bæltet med ⏩, dykket, sorteringen og hver klode). Holder Tab A11 ikke ca. 60 billeder i sekundet, skrues der ned i den rækkefølge: antal prikker, pletternes sprite, nettet.
- **Trinnet "Let"** findes ikke endnu. Når det kommer, får bæltet 5.000 prikker og kloderne testenes net.

## 12. Hvor det bor, filerne og links begge veje
- **Anbefalet (spørgsmål 3):** Et nyt fænomen **`asteroider`** ("Asteroidebæltet") i Solsystemet mellem Mars og Jupiter, med indgang fra overblikket (tryk på bæltet), fra listen og fra Mars og Jupiter ("Gå videre"). Ingen ny del i menuen. Turen `asteroidebaeltet` i `js/data/forloeb/` og `liste.js`.
- **Nye filer:** `js/kosmos/asteroider.js` (fænomenet), `js/asteroider/baelte.js`, `js/asteroider/dyk.js`, `js/asteroider/kloder.js`, `js/asteroider/tur.js` (turens trin i scenen), `js/data/asteroider/baner.js` (læser banefilen, Kepler, uden Three.js), `js/data/asteroider/steder.js`, `js/data/asteroider/dawn-vej.js`, `js/data/sider/asteroider.js`, `js/data/forloeb/asteroider.js`, `billeder/solsystem/asteroider/` (banefilen, kortene, `lav_asteroider.py`, `lav_kloder.py`), `docs/kode/asteroider.md`, `tests/asteroider.mjs` og `tests/vaerktoejer/asteroider.mjs` (billeder).
- **Fælles filer (kun deres egen linje eller blok):** `js/solsystem.js` (en linje efter Mars), `js/data/faenomener.js` (id'et efter `mars`), `js/kosmos/overblik.js` (bæltet og trykket), `js/data/sider/overblik.js` ("Bælterne …" får "Besøg asteroidebæltet ›"), `js/data/sider/mars.js` og `jupiter.js` ("Gå videre"), `js/data/ordbog.js` (Meteorit), `js/data/forloeb/liste.js` og `billeder/solsystem/KILDER.md`. **Lige nu ejer sporet Måner `js/solsystem.js` og `js/data/faenomener.js`** (orkestratorens besked), så A1 venter, til de er fri, eller orkestratoren giver lov til de to linjer.
- **Links begge veje:** Overblikket, Mars og Jupiter peger ind. Asteroidebæltet peger ud til Jupiter (vejen i "Det så du"), Pluto og Kuiperbæltet ("Vil du vide mere?") og Ordbogens Meteorit. Ordbogens "Asteroidebælte" får et link til delen.
- **En idé til senere** (skrives i [ideer.md](ideer.md)): "Stå på Ceres" ved Occators salt eller "Stå på Vesta" ved toppen med motoren fra Stå på månerne, og Psyche, når billederne kommer i 2029.

## 13. Ordene
Kun **Meteorit** er nyt (trin 4): "En sten fra rummet, der er faldet ned på Jorden. Lysstriben på himlen er en meteor. De fleste meteoritter er stumper af asteroider, og nogle kommer fra Vesta, Månen og Mars." (faktatjekkes i A4). Allerede i Ordbogen: **Asteroidebælte**, **Dværgplanet**, **Resonans** (gyngen, som trin 3 bruger), **Nedslagskrater** og **Isvulkan**.

## 14. Prøven med sønnen
Efter ti minutter uden hjælp ([guide-proeven.md](guide-proeven.md)): *Hvad gjorde du først? Hvor gik du i stå? Hvad handlede det om?* Og:
1. Hvor tæt ligger asteroiderne? (Millioner af km fra hinanden, man kan ikke se den næste.)
2. Hvor meget vejer hele bæltet? (Mindre end Månen.)
3. Hvorfor blev der ingen planet? (Jupiter rørte rundt, så klipperne knustes og blev slynget væk.)
4. Hvad fandt Dawn på Vesta og Ceres? (Et kæmpe krater, og stumper falder på Jorden. Salt fra saltvand.)

Turen er god nok, når I bagefter kan sige kernesætningen med jeres egne ord. Tager den over fem minutter, deles den i to (afsnit 5).

## 15. Fakta
Alt står i [fakta-asteroidebaeltet.md](fakta-asteroidebaeltet.md) med kilde og sikkerhed. Tallene i turen: B4, B6 (regnet), B2-B3, B10-B11, V6-V7, V10, C10-C12 og D1-D7. **Usikre** (ikke i turen, kun forsigtigt i panelet): bæltets oprindelige masse (B15), levetiden i hullet (B12), pletternes albedo (C10) og Psyches kerne (P4). Teksterne faktatjekkes igen i A4, når de skrives ind (`/faktatjek`).

## 16. Byggetrinene (et go pr. trin)
*Model: Opus. Effort **xhigh** til hvert trin (jeres krav). Max er ikke anbefalet: Ingen af trinene har en ny, svær shader. Det svære i A2 er tal og kamera (præcision over 12 størrelsesordener), som xhigh kan. Én session pr. trin. Status "prøve", til jeres søn har prøvet. Hvert trin har sin wow-runde (C1), skærmbilleder på alle størrelser (afsnit 7), 5-10 nye tjek og en linje i [ikke-afproevet.md](ikke-afproevet.md) om målingen på Tab A11.*

- [x] **A1: Bæltet med rigtige baner** (stor, xhigh, lavet 7. december 2026, [kode/asteroider.md](kode/asteroider.md)). `lav_asteroider.py` og banefilen, `js/data/asteroider/baner.js`, fænomenet `asteroider` med bæltet (Solen, Mars, Jupiter, prikkerne, tidsknappen, navnene), "Sortér efter banens størrelse", "Drej med Jupiter", "Saml dem alle" med rammen og Månen, Jupiters takt, overblikkets rigtige bælte og trykket ind, og linjerne i `js/solsystem.js` og `js/data/faenomener.js` (efter go, afsnit 12). Laboratoriet uden tur. Tests: Ceres' og Vestas plads mod Horizons (under 0,01 AU i 2026), hullerne i data (3:1 under 5 % af naboerne), Jupiters takt (3,95 og 11,86 år), shaderens plads mod Node for 10 asteroider, ingen konsolfejl.
- [x] **A2: Dykket** (stor, xhigh, lavet 7. december 2026, [kode/asteroider.md](kode/asteroider.md)). Den flydende midte, de nære klipper efter tætheden, klippernes form og lys, tælleren, "Som øjet ser", vejen tilbage til bæltet og `ROLIG`. *Ændret efter wow-runden:* Nærfeltet er 0,3 AU (ca. 11.000 klipper) og toner ind, når kameraet er inde i det, så hele dykket har den rigtige tæthed. På vej ind står Solen over klippen, og buen rundt om klippen begynder ved ca. 2.500 km. Slutbilledet ser ud langs bæltet med den næste klippe (2,3 mio. km, 3 km bred) over klippen. Tælleren står hele dykket og 3,4 s ved klippen. Tests: afstanden til nærmeste klippe ved målet (1,5-3 mio. km), tælleren passer med billedet, kameraet aldrig inde i en klippe, ingen takker eller ryk (32-bit) helt tæt på, og stop rydder alt.
- [x] **A3: Vesta og Ceres** (stor, xhigh, delt i tre 21. december 2026, prompterne i [arkivet](arkiv/prompt-asteroider-a3.md): [x] A3a kortene, tallene og Dawns vej, [x] A3b Vesta (21. december 2026), [x] A3c Ceres (22. december 2026)). `lav_kloder.py` (kortene, højderne, de lokale net og koordinatkontrollen), kloderne med `lavKlippeplanet`, pletterne og gløden, Vestas nordpol, flyvningerne langs Dawns vej (Horizons), stederne i træet, panelerne med spørgsmålene og "Ærligt talt", Mars' og Jupiters "Gå videre" og et foto af en HED-meteorit med fri licens. Tests: stederne på den rigtige bredde og længde, Occator en fordybning og Ahuna en top i højdekortet, Solen lav ved Rheasilvia, kortene frigives, teksturerne under budgettet.
- [x] **A4: Turen og eftersynet** (*Lavet 24. december 2026, status prøve, [kode/asteroider-tur.md](kode/asteroider-tur.md). **Valgt af orkestratoren 2026-12-24, kan ændres af jer:** to gæt i stedet for fem (stilguiden B4, i trin 1 og 2), lupen er vores egen tegning (Europas lupe måler på en skåret måne), Jupiters takt kører selv i turen, wow-runden gav striber og et sus under dykket og en streg fra lupen til saltet, og ingen Blender (kloderne er rigtige kort, slaget er punkter, og lupen er en tegning)*) (*NB: "Vesta har en jernkerne" i afsnit 3 og 4 er omstridt siden 2025, se [F3](fakta-asteroidebaeltet-vesta.md)*) (mellem-stor, xhigh, eftersynet af Opus xhigh i stedet for Fable). Forløbet i 5 trin med gæt, skinnen, rammen, slaget på Vesta, lupen under Occator, "Det så du" med opsamlingen, Ordbogens Meteorit, links begge veje, skærmbilleder af alle trin på alle størrelser (`forloeb-plads`, `læsSlutKort`), wow-runde nummer to, faktatjek af alle tekster mod faktagrundlaget, målepakken til Tab A11 og hele testsamlingen. En linje i [plan-fable.md](plan-fable.md) under "Kan tjekkes af Fable senere".

## 17. Prompterne
*Kopieres til en ny session. Hver session navngives "Solsystemet · Asteroidebæltet A<n>: …", læser kun det, der står, og beder om go, før den bygger.*

**A1:**
> Spor Solsystemet, trin A1 i docs/drejebog-asteroidebaeltet.md: "Bæltet med rigtige baner". Model Opus, effort xhigh. Læs: CLAUDE.md-læsekortet, docs/lige-nu/solsystemet.md, drejebogens afsnit 0-3, 6 (trin 1-3, kun bæltet), 7, 8, 9 (kilderne), 10 (banerne, bæltet, overblikket, Jupiters takt), 11 og 12, faktagrundlagets afsnit 1 og 6, docs/kode/overblik.md og tjekliste E og F. Byg billeder/solsystem/asteroider/lav_asteroider.py (JPL SBDB, H < 15, klasserne IMB, MBA, OMB og TJN, sorteret efter H, Uint16) og js/data/asteroider/baner.js, fænomenet asteroider (js/kosmos/asteroider.js og js/asteroider/baelte.js) med Solen, Mars, Jupiter og prikkerne med Kepler i shaderen, tidsknappen, "Sortér efter banens størrelse", "Drej med Jupiter", "Saml dem alle" med Månen i samme skala og Jupiters takt. Skift overblikkets tilfældige bælte ud med de 5.000 klareste rigtige, og lad et tryk på bæltet flyve ind. Linjerne i js/solsystem.js og js/data/faenomener.js kun med orkestratorens go (sporet Måner ejer dem lige nu). Tjek i en test: Ceres og Vesta under 0,01 AU fra Horizons i 2026, hullerne i data, og shaderens plads mod Node. Wow-runden (stilguiden C1) med skærmbilleder før og efter. /faktatjek på nye tekster, /faerdig, PR og merge.

**A2:**
> Spor Solsystemet, trin A2 i docs/drejebog-asteroidebaeltet.md: "Dykket". Model Opus, effort xhigh. Læs: CLAUDE.md-læsekortet, docs/lige-nu/solsystemet.md, drejebogens afsnit 1, 5 (trin 1), 6 (trin 1), 7, 9 ("Ærligt talt") og 10-11, faktagrundlagets B6 og afsnit 6, docs/kode/asteroider.md, docs/erfaringer/kamera-rejse-flyby.md og tjekliste E. Byg dykket fra bæltet ned til én klippe med en flydende midte (64-bit i JS, tegnet i forhold til målet, enheden skifter med skalaen), de nære klipper efter den rigtige tæthed (fast frø, prikker langt væk og kantede former med lavIsmåne og klump tæt på), tælleren "Nærmeste klippe" øverst i midten, mærket for den næste klippe, kontakten "Som øjet ser" og vejen tilbage. ROLIG: en toning. Mål med en test, at afstanden til nærmeste klippe ved målet er 1,5-3 mio. km, og at kameraet ikke kommer ind i en klippe. Wow-runden med en kort optagelse før og efter. /faerdig, PR og merge.

**A3** (lavet i tre dele A3a-A3c, se [prompterne](arkiv/prompt-asteroider-a3.md)):
> Spor Solsystemet, trin A3 i docs/drejebog-asteroidebaeltet.md: "Vesta og Ceres". Model Opus, effort xhigh. Læs: CLAUDE.md-læsekortet, docs/lige-nu/solsystemet.md, drejebogens afsnit 2, 6 (trin 4-5), 7-11, faktagrundlagets afsnit 2-5, docs/kode/asteroider.md, docs/kode/merkur.md og docs/kode/pluto.md (lavKlippeplanet med midte og lokalt) og tjekliste E. Byg billeder/solsystem/asteroider/lav_kloder.py (USGS' kort hentet række for række med Range, Vestas kort er radius, Ceres' er højde over 470 km, koordinaterne tjekket mod IAU's navneliste med Marcia, Occator og Ahuna Mons), Vesta og Ceres med lavKlippeplanet, de lokale net ved Rheasilvias top, Snemanden, Occator og Ahuna Mons, pletterne og gløden, Vestas mørke nordpol, flyvningerne langs Dawns vej fra Horizons, stederne i træet, panelerne og "Ærligt talt". Mål teksturerne med ?maal (højst ca. 100 MB på tablet). Wow-runden. /faktatjek, /faerdig, PR og merge.

**A4:**
> Spor Solsystemet, trin A4 i docs/drejebog-asteroidebaeltet.md: "Turen og eftersynet". Model Opus, effort xhigh (eftersynet er lavet af Opus xhigh i stedet for Fable). Læs: CLAUDE.md-læsekortet, docs/lige-nu/solsystemet.md, drejebogens afsnit 1, 3-8, 13-15, docs/kode/asteroider.md, docs/kode/forloeb.md, docs/stilguide.md og tjekliste D og E. Byg turen asteroidebaeltet (5 trin, gæt, skinnen, rammen, slaget på Vesta, lupen under Occator med lavLupe fra js/maaner/snit.js uden at ændre den, "Det så du" med opsamlingen), Ordbogens Meteorit og links begge veje. Skærmbilleder af hvert trin på 844×390, 892×412, 1024×768, 1280×800, 800×1280 og 1920×1080. Wow-runde nummer to på hele turen, faktatjek af alle tekster mod docs/fakta-asteroidebaeltet.md, målepakken til Tab A11 i docs/ikke-afproevet.md, hele testsamlingen og en linje i docs/plan-fable.md. /faerdig, PR og merge.

## 18. Spørgsmål til orkestratoren (anbefalingen først)
1. **Kernesætningen:** A (anbefalet: tomt, mindre end Månen, Jupiter forhindrede en planet), B (byggeklodserne og de to små verdener) eller C (kun tomheden).
2. **Ét forløb eller to?** Én tur i 5 trin med den røde tråd "Hvorfor blev der ingen planet?" (anbefalet, deles i to efter prøven, hvis den tager over 5 minutter). Eller to ture fra start: "Ind i asteroidebæltet" (1-3) og "Dawns rejse" (4-5).
3. **Hvor bor det?** Et nyt fænomen "Asteroidebæltet" (`asteroider`) mellem Mars og Jupiter med indgang fra overblikket, listen, Mars og Jupiter (anbefalet). Eller kun som et stop i overblikket (mindre, men så er der intet sted til Vesta og Ceres).
4. **Overblikkets bælte:** Byt de tilfældige prikker ud med de 5.000 klareste rigtige asteroider i A1 (anbefalet: det er dét, man dykker ind i). Eller lad overblikket være.
5. **Stederne:** Occator og Ahuna Mons på Ceres og Rheasilvias top og Snemanden på Vesta, ingen landing (anbefalet, "Stå på" er en idé til senere). Eller også en landing ved Occators salt (en ekstra stor opgave med motoren fra Stå på månerne).
6. **Effort:** xhigh på A1-A4 (anbefalet: ingen ny, svær shader). Eller max på A2 (dykket).
7. **Rækkefølgen med Måner:** A1 starter, når sporet Måner ikke længere ejer `js/solsystem.js` og `js/data/faenomener.js`, eller orkestratoren giver lov til de to linjer (anbefalet: A1 kan bygge alt andet først og tage de to linjer til sidst efter en merge af main).

**Svarene (valgt af orkestratoren 2026-12-06, kan ændres af jer): "Ja til anbefalingerne (1-7)".** Det betyder: 1) kernesætning A, 2) én tur i 5 trin (deles i to efter prøven, hvis den tager over 5 minutter), 3) et nyt fænomen "Asteroidebæltet" (`asteroider`) mellem Mars og Jupiter med indgang fra overblikket, listen, Mars og Jupiter, 4) overblikkets tilfældige bælte byttes ud med de 5.000 klareste rigtige asteroider i A1, 5) stederne Occator og Ahuna Mons på Ceres og Rheasilvias top og Snemanden på Vesta, ingen landing, 6) effort xhigh på A1-A4, 7) A1 bygger alt andet først og tilføjer linjerne i `js/solsystem.js` og `js/data/faenomener.js` til sidst efter en merge af main. **Go til A1** (orkestratoren starter A1 i en ny session).
