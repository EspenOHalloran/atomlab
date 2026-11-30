# Plan: Mindre på skærmen ad gangen, og en opsamling til sidst (køreplanen nr. 15 og 16)

*Spor Forløb. Skrevet 28. november 2026 af Opus (høj) efter jeres fund samme dag. Kun en plan: Intet er bygget. **Bygningen venter på jeres go** (eller orkestratorens, for de trin, der ikke er et retningsvalg). Reglerne står i [DESIGN.md](../DESIGN.md) ("Saml op, og sig hvorfor det er interessant" og "Mindre på skærmen ad gangen"), og jeres ord står ordret i [køreplanen](koereplan.md) nr. 15 og 16.*

**Jeres ord (nr. 15, ordret):** "I forløb hvad brænder egentlig skal standard zoom være tættere på. Testet på mobil horisontal. Det gælder formentlig også andre steder. Vi kunne ikke se dampen på skeen. Generelt kunne man måske overveje at der højre modul var fadet lidt ud eller noget i den stil, for at gøre mere plads. Det bliver hurtigt forvirrende at se så meget information på samme tid. Det er en ui ux opgave. Vi har været omkring det får, men jeg synes ikke vi er i mål. F. Eks. Ved knaldgas væve der forvirrende og min søn var i tvivl om hvornår øvelsen var slut."

**Jeres ord (nr. 16, ordret):** "Der skal samles op og det skal forklares hvorfor netop den øvelse eller det fund er interessant og hvad det har af betydning for hvordan vi forstår verden, både i det små og det store. Selvfølgelig kun der hvor det er relevant. Men som minimum skal fremgå hvorfor noget er interessant og hvad betydningen af opdagelsen har været."

**Målet i én sætning:** På en telefon på langs kan man se det, trinet handler om, der står kun én ting at læse og én ting at gøre ad gangen, man ved, hvornår en øvelse er færdig, og hver tur slutter med, hvorfor det var vigtigt.

## 1. Hvor det går galt: skærmbillederne (28. november 2026)

Taget med et script (Playwright, `?test&forloeb=<id>`, "Næste ›" i hvert trin) på telefon på langs 892×412 for alle 17 ture, og 844×390, tablet (1024×768 og 768×1024) og pc (1440×900) for Ild og Kvantefysik, og knaldgassen på telefon, tablet og pc. Billederne ligger ikke i repoet (ca. 200 JPG). Tallene er scenens højde (3D-billedet), linjens højde og det, der står fremme.

### 1a. To slags skærme på telefon på langs
| Skærm | Hvor står linjen? | Scenens højde (af 412) | Linjens højde |
|---|---|---|---|
| Værkstedet, Molekyler, Ild, Kvantefysik, Liv (4 ture), Begyndelsen | **under scenen**, 720 px bred | **81-208 px** (20-50 %) | 144-271 px |
| Kosmos, Solsystemet (3 ture), Opdagelserne (4 bøger) | i en **kolonne til højre** (254-360 px) | **364 px** (hele højden) | 166-364 px (rulles) |

Reglen, der giver kolonnen, findes allerede (`@media (max-height: 500px) and (orientation: landscape)` for `#kosmos`, `#solsystem` og `#opdagelser`, 22. november 2026), men den gælder ikke de seks andre dele. Det er den største enkelte grund til, at man "ikke kunne se dampen på skeen". På 844×390 er det værre (Ild: 88-186 px).

### 1b. Turene én for én (telefon på langs, 892×412)
| Tur | Hvad scenen viser | Linje og panel | Kan det vigtige ses? | Tydeligt slut? |
|---|---|---|---|---|
| **Hvad brænder egentlig?** (Ild) | Hele bordet med lyset i midten, kameraet langt væk (`BORD_KASSE` i alle trin) | Linjen under, 144-242 px, 24-70 ord, 7-10 knapper. Højre panel skjult | **Nej.** Trin 2: Skeen er en streg på ca. 40×8 px, og duggen kan ikke ses (samme på tablet). Trin 4 i gæt: scenen er 110 px høj | Ja ("Det så du"), men kun som tekst i linjen |
| **Knaldgassen** (Ild, laboratoriet, ikke en tur) | Boksen med molekylerne, 349×350 px (39 % af bredden) | **Venstre panel (246 px) og højre panel (273 px)** fremme, "Næste skridt" i scenen, en besked ("Gnist!"), måleren og tidsknappen. **21-28 knapper og 157-205 ord** på én gang | Boksen ja, men øjet ved ikke, hvor det skal læse: fem steder taler | **Nej.** Slutningen er en ny overskrift i højre panel ("4 vandmolekyler!") og en besked i 7 s med **samme sætning** ("Alt er blevet til vand, og intet er tilbage"), og "Næste skridt" siger "Se måleren … Tryk Forfra for at prøve igen". Stien i toplinjen siger stadig "Kemi: Hvad brænder egentlig?" |
| **Prikker bliver til striber** (Kvantefysik) | Bænken med kilden, sprækkerne og bagvæggen, skiltet øverst i midten | Linjen under, 144-259 px, op til 84 ord (Så + `mere`) | **Nej i trin 2 og 4 under Så:** Scenen er 94-115 px, bagvæggen og ringen er dækket, og mærkerne "På bagvæggen: én prik" og "På vejen: en bølge" ligger oven i linjen | Ja, som tekst. Opsamlingen er kernesætningen og én linje om Hitachi 1989 |
| **Dit første atom** (Værkstedet) | Atomet, tæt på og godt | Linjen under, 144-167 px | Ja i trin 1-4. **Trin 5: Det lille periodiske system skubber linjen ud af skærmen** (linjen går til y = 486 af 412): "Tryk på H eller He" og "Næste ›" er skåret af | Ja, men i trin 5 kan man ikke se det |
| **Når atomer mødes** (Molekyler) | Atomerne, 165-208 px høj | Linjen under | Delvist. (Scriptet nåede ikke "Det så du", se testen `molekyler-forloeb`) | Ikke målt |
| **Kopien** (Liv) | DNA-stigen | Linjen under, op til 271 px | **Nej i trin 1:** Scenen er 81 px, og stigen er en stribe på 80×20 px. Nøglen (farverne) står alene ovenfor | Ja, som tekst |
| Opskriften, Ordene, Fejlen (Liv), Begyndelsen | Cellen, ordene, pladen, kolben | Linjen under, 144-219 px | Delvist (133-208 px). Pladen i Fejlen er lille, men kan ses | Ja, som tekst |
| Rejsen i tid, Rundt om Solen (Kosmos, Solsystemet) | Scenen i hele højden | Kolonne, 294 px | Ja | Ja, som tekst |
| **Under isen** (Solsystemet) | Månen og tavlen | Tavlen (`.fl-vis`) til højre, linjen under | **Nej i trin 4-5:** Scenen er 124-202 px, og tavlen står fremme med 20-27 knapper | Ja, som tekst |
| Land med Huygens | Faldskærmen og kameraets billede | Kolonne, 254 px | Ja | Ja |
| Saturns ører, Den nye stjerne, Himlens ur, Lige hurtigt for alle (Opdagelserne) | Bogens tegning, 514×364 px | Kolonne, 360 px, rulles i nogle trin (op til 84 ord) | Ja | Ja |

### 1c. Tablet og pc
- **Tablet på langs (1024×768) og pc:** Linjen står under scenen og fylder 153-284 px (20-37 % af højden på 1024×768). Scenen er stor nok, men **kameraet står lige så langt væk:** I Ild trin 2 er skeen ca. 130 px bred, og duggen er en lille hvid plet, man skal lede efter. Problemet er altså også zoom, ikke kun plads.
- **Tablet på højkant (768×1024):** Scenen har god plads. Det samme om zoom.
- **Knaldgassen på pc:** Alt er læsbart, men det er de samme fem stemmer og det samme manglende slut.

### 1d. Det, der går igen
1. **Pladsen:** Linjen står under scenen på lave skærme i seks dele (1a).
2. **Zoom:** Kameraet viser hele bordet eller hele bænken i alle trin, også når trinet handler om én lille ting (skeen, ringen, stigen).
3. **For meget fremme i laboratorierne:** Knaldgassen har fem steder, der taler, og siger det samme to steder (bryder stilguiden A1).
4. **Scenen hopper:** Linjen skifter højde mellem faserne (gæt, Så, "Det så du"), så scenen bliver op til 130 px højere eller lavere (tablet), og kameraet zoomer igen hver gang (`layout`).
5. **Slutningen:** I turene er "Det så du" kun en ny tekst i linjen. Uden for turene (knaldgassen) er der intet slut. Ingen tur siger, hvorfor det var vigtigt (nr. 16).

## 2. Fælles regler i klodsen og CSS
*De gælder alle ture, fordi de bygges ind i `js/forloeb.js`, `js/scene3d.js` og `style.css`. Stilguiden og tjeklisterne får en linje hver (DESIGN.md: "Fra rettelse til regel").*

**F1. Linjen i en kolonne på lave skærme på langs, i alle dele.** Reglen for Kosmos, Solsystemet og Opdagelserne gøres fælles: `@media (max-height: 500px) and (orientation: landscape)` giver `.skærm.i-forløb` to kolonner (scenen og linjen, højst ca. 320 px), og linjen rulles kun, hvis den er for høj (den får klassen `mere`). Tavlen i "Under isen" beholder sin egen regel. **Mål:** Scenen er mindst 360 px høj og mindst 55 % af bredden på 892×412 og 844×390 i alle trin. Det retter også trin 5 i "Dit første atom" (det lille periodiske system skal ind i scenen eller i kolonnen, ikke under den).

**F2. En tættere linje.** På lave skærme: "Gæt, eller prøv selv." står ikke (spørgsmålet er nok), "Udforsk selv ›" bliver en lille knap i hovedet (stadig 44 px høj), og "‹" og "Næste ›" står i samme række som knapperne. Under Så står `mere` lukket bag et spørgsmål (en `button.hvorfor` med pæren og trinets eget spørgsmål, fx "Hvorfor slukker de hinanden?", A5), når der ikke er plads til begge (Kvantefysik trin 2 og 4). Trinet får feltet `mereSpørg` til spørgsmålet.

Linjen må også kun vokse i løbet af et trin (`min-height` sættes til den højeste fase, den har haft i trinet), så scenen ikke hopper mellem gæt og Så (1d punkt 4).

**F3. Kameraet pr. trin (`fokus`).** Et trin i turens data kan have `fokus: 'ske'` (et navn, så dataene stadig er uden Three.js). Delen giver navnene en plads og en størrelse (`fokus: { ske: { mål: [x, y, z], kasse: [b, h] } }`), og klodsen kalder delens fokus, når trinet starter, når man går tilbage ("‹"), og når scenen får ny størrelse (`layout`). En ny fælles funktion `fokusPå({ mål, kasse, blødt })` i `js/scene3d.js` flytter kameraets mål og zoomer blødt (0,4 s, stilguiden A10, med det samme med "reducer bevægelse"). Har trinet ingen `fokus`, er alt som i dag. **Mål:** Det, trinet handler om, fylder mindst ca. en tredjedel af scenens korteste side på telefon på langs. Man kan stadig selv zoome ud, og "Det så du" zoomer tilbage til hele scenen.

**F4. Panelerne under og efter en tur.** Under en tur er panelerne allerede væk (`i-forløb`). I laboratoriet:
- **Telefon på langs (under 500 px høj):** Højre panel starter foldet første gang (`skjul-højre` fra `js/paneler.js`, fanen "‹" ved kanten henter det med ét tryk, og valget huskes som i dag).
- **Tablet og pc:** Højre panel står **tonet ned** (ca. 60 %), mens en øvelse kører i scenen (fx knaldgassens kæde), og står helt frem igen, så snart man rører ved det, eller øvelsen er færdig. Teksten må aldrig blive sværere at læse end 60 %.
- Begge dele er **jeres forslag** ("fadet lidt ud"). Anbefalingen er at prøve dem på knaldgassen først (trin M2) og så gøre dem fælles (M5).

**F5. Færre ting fremme ad gangen (én stemme, stilguiden A1).** I et laboratorium taler kun ét sted om det, man skal gøre nu: "Næste skridt" i scenen. Højre panel forklarer (titel, højst to tal, højst tre sætninger), og en besked gentager aldrig panelets sætning. Mens en øvelse kører, holdes beskederne (pillerne) tilbage, som under en tur (`dæmpPiller`), og de står i loggen.

**F6. Et tydeligt slut på hver øvelse.**
- **Hvert trin:** Når handlingen er gjort, kommer et kort "✓" midt i scenen (B12), der glider ned til prikken for trinet, og "Næste ›" bliver den fyldte, lyseblå knap (A3). Det findes delvist i dag (Så og "Næste ›"), men på telefon ses skiftet ikke, fordi linjen er langt fra det, man kiggede på.
- **Hele turen:** "Det så du" står som et kort **midt i scenen** (scenen tones lidt ned bagved, den er færdig), med "Turen er færdig ✓" øverst, opsamlingen (afsnit 3) og vejene videre. Belønningen ses, hvor den sker (C2).
- **En øvelse uden for en tur** (knaldgassen, "Byg selv"): den samme fælles funktion `visFærdig(skærm, { titel, tekst, veje })` (i `js/forloeb.js`, så den ser ens ud), med én vej videre som fyldt knap. Knaldgassen er den første.

## 3. Opsamlingen til sidst i hver tur (nr. 16)

**Feltet:** Turens data får `opsamling: { hvorfor, betydning }`. Kernesætningen er stadig "Det så du" (det, vi så). `hvorfor` er "Hvorfor er det spændende?" (højst to sætninger), og `betydning` er "Hvad betød det?" (højst tre sætninger: i det små og i det store, når det passer, og ellers kun det ene). Begge er korte, så kortet kan læses på telefonen uden at rulle. `slutTekst` beholdes til tal og fakta (fx Hitachi 1989), men en tur med `opsamling` bruger den kun, hvis den siger noget nyt.

**Visningen:** Kortet "Det så du" (F6) i to små sider, så der er mindre ad gangen: side 1 er "Det så du" og "Hvorfor er det spændende?" med "Næste ›", side 2 er "Hvad betød det?" og vejene. Overskrifterne er små og ens i alle ture. Testen tjekker længderne (som de andre tekster i turene) og at alle ture har feltet, når de er rettet.

### 3a. Udkast: Kvantefysik, "Prikker bliver til striber"
- **Det så du** (kernesætningen, som i dag): "Elektroner lander én ad gangen som prikker, men prikkerne danner striber, som kun bølger kan lave. Måler man, hvilken vej elektronen tog, forsvinder striberne."
- **Hvorfor er det spændende?** "Elektronen er hverken en lille kugle eller en bølge i vand. Den breder sig som en bølge, men bliver altid fundet ét sted som en prik, og intet fra hverdagen gør sådan."
- **Hvad betød det?** "I det små: Elektronens bølge bestemmer, hvor elektronerne kan være i et atom, og derfor har atomer skaller. I det store: Louis de Broglie gættede i 1924, at alt stof har bølger, og i 1927 blev det målt for elektroner. I dag bruger elektronmikroskoper de meget korte elektronbølger til at se ting, der er ca. 2.000 gange mindre end det, et almindeligt mikroskop kan vise."

### 3b. Udkast: Knaldgassen (når den bliver en kort tur, M3)
- **Det så du:** "Hydrogen og oxygen kan flyve rundt sammen uden at ske noget. En lille gnist river ét molekyle over, og så starter en kæde, hvor atomerne bytter partnere, til alt er blevet til vand."
- **Hvorfor er det spændende?** "Varmen kommer ikke fra gnisten. Den kommer fra, at bindingerne i vand er stærkere end dem i H₂ og O₂, og gnisten giver kun det første skub."
- **Hvad betød det?** "I mere end 2.000 år troede mange, at vand var et af de fire grundstoffer. I 1780'erne så Henry Cavendish, at der kommer rent vand, når hydrogen brænder, og i 1783 forstod Antoine Lavoisier, at vand er lavet af to grundstoffer. I dag brænder store raketmotorer hydrogen og oxygen, og det, der kommer ud, er mest vanddamp."

### 3c. Faktatjek af udkastene (/faktatjek, 28. november 2026)
*Fælderne i [fakta-faelder.md](erfaringer/fakta-faelder.md) er læst først (Kvantefysik: ikke "to steder på én gang", ikke "elektronen ved, at vi kigger"). Kilderne er engelsk Wikipedia som wikitekst (læst i dag) og faktagrundlaget i repoet.*

| Påstand | Vurdering | Kilde |
|---|---|---|
| Elektronen breder sig som en bølge, men bliver altid fundet ét sted | OK (fælden "to steder på én gang" undgået) | [fakta-kvantefysik.md](fakta-kvantefysik.md) afsnit 7, fakta-faelder.md |
| Elektronens bølge bestemmer, hvor elektronerne kan være i et atom, og derfor har atomer skaller | OK som forenkling (orbitalerne er bølgens former). Ærligt talt står allerede i Værkstedet ("ringene er en forenklet model") | lærebogsviden, `HVORFOR.orbitaler`, [fakta-kvantefysik.md](fakta-kvantefysik.md) afsnit 4 |
| de Broglie foreslog i 1924, at stof har bølger | OK | W "Louis de Broglie" ("In his 1924 Ph.D. …"), fakta-kvantefysik.md afsnit 1 |
| Målt for elektroner i 1927 | OK (Davisson og Germer, og G.P. Thomson) | W "Louis de Broglie" ("experimentally confirmed in 1927"), fakta-kvantefysik.md |
| Elektronmikroskoper bruger elektronernes korte bølger | OK | W "Ernst Ruska" ("wavelengths 1000 times shorter than those of light"), W "Electron microscope" |
| Ca. 2.000 gange mindre end et almindeligt mikroskop | OK: ca. 0,1 nm mod ca. 200 nm (min udregning: 200/0,1 = 2.000). Skrevet med "ca." | W "Electron microscope" ("resolution of about 0.1 nm, which compares to about 200 nm for light microscopes") |
| Knaldgas reagerer ikke uden et skub (aktiveringsenergi), en gnist er nok | OK | [fakta-molekyler.md](fakta-molekyler.md) afsnit 4 (sikker) |
| Varmen kommer fra, at bindingerne i vand er stærkere | OK | fakta-molekyler.md afsnit 4 og fælde 3 (sikker) |
| Gnisten giver kun det første skub | OK i spillet (gnisten giver ca. 7,5 eV, forskellen er ca. 10 eV) og i virkeligheden (tændenergien er ca. 0,02 mJ) | fakta-molekyler.md afsnit 4, `js/data/knaldgas.js` |
| Vand som et af de fire grundstoffer i mere end 2.000 år | OK: Empedokles (ca. 495-435 f.Kr.) til Lavoisier (1783) er over 2.200 år. Skrevet "mange troede", for ikke alle troede det | W "Classical element" |
| Cavendish så i 1780'erne, at der kommer rent vand, når hydrogen brænder | OK: Han gentog Priestleys forsøg fra 1781 og udgav det i 1784. **Ikke "i 1781 viste Cavendish"** | W "Henry Cavendish", W "Hydrogen" ("in 1766–1781 … discovered its property of producing water when burned") |
| Lavoisier forstod i 1783, at vand er lavet af to grundstoffer | OK (han hørte om Cavendish' forsøg i juni 1783 og så vand som en forbindelse) | W "Antoine Lavoisier" |
| Raketmotorer brænder hydrogen og oxygen, og det, der kommer ud, er mest vanddamp | OK (RS-25 i rumfærgen og SLS. "Mest", fordi motoren kører med for meget hydrogen) | fakta-molekyler.md afsnit 4 (RS-25, sikker) |

**Rettet i udkastet:** "mange troede" i stedet for "man troede" (3b). Ingen nye fagord (de Broglie, Cavendish og Lavoisier er navne). "Elektronmikroskop" står ikke i Ordbogen: Det forklares i sætningen selv, så det kan blive uden et opslag (tjek det, når teksten bygges).

### 3d. Drejebogen: Knaldgassen som kort tur (M2, 28. november 2026)
*Skrevet i M2 af Opus (høj). Teksterne står i `js/data/forloeb/knaldgas.js`, og det, der rører boksen, i `js/knaldgas.js`.*

**Titlen:** "Hvor kommer varmen fra?" (som vejen fra "Hvad brænder egentlig?"). **Efter fem minutter kan brugeren sige:** "Hydrogen og oxygen kan være sammen uden at ske noget, men en gnist starter en kæde, der laver vand, og varmen kommer fra de stærkere bindinger i vand." **Det første wow er:** Gnisten: ét stort glimt, og så glimter det i hele boksen, mens den gløder op.

| Trin | Spørg (gæt) | Handlingen | Så |
|---|---|---|---|
| 1 `stoed` | "Molekylerne i boksen støder ind i hinanden hele tiden. Går der nogen bindinger i stykker?" (Ja, nogle stød river dem over / Nej, alle molekyler bliver hele) | Boksen står stille, mens man gætter (B13). Bagefter flyver molekylerne, og tælleren øverst i midten tæller stødene, til der har været 20 | "Ingen bindinger gik i stykker, selv efter mange stød. Stødene er alt for svage til at rive et molekyle over." `mere` bag "Hvor svage er stødene?": 4,5 eV mod under en tiendedel |
| 2 `gnist` | "En gnist river ét H₂ over i to frie H-atomer. Hvad sker der så med resten?" (Ingenting, kun ét molekyle ændrer sig / Det breder sig til dem alle) | "Gnist" i linjen. Kæden kører halvt så hurtigt (B10), tælleren siger "Vand: 2 af 4", og til sidst kommer "4 vandmolekyler ✓" stort midt i scenen og glider op (B12, F6) | "Gnisten rev ét H₂ over. De frie atomer rev de næste over, og sådan gik kæden videre, til alt var vand." |
| 3 `varme` | "Boksen gløder, for gassen er blevet meget varm. Hvor kom varmen fra?" (Fra gnisten / Fra de nye bindinger i vand / Fra væggene i boksen) | "Vis regnskabet": Måleren nederst fyldes, først "Brudt (koster)", så "Dannet (får)" og til sidst forskellen | "At bryde H₂ og O₂ kostede energi, men vandets bindinger gav mere tilbage. Forskellen, 10 eV, blev til fart: varme." |

**Det så du:** kernesætningen fra 3b, og under den "Hvorfor er det spændende?" (3b, en smule mere forsigtig, se faktatjekket). **Vejene:** "Leg frit" (fyldt), "Hvad betød det?" (et kort med "Hvad betød det?" fra 3b, til M3 laver kortet i to sider) og "Til bordet". Turen har feltet `opsamling` (3b), så M3 kan bruge det.

**Uden for turen (laboratoriet, F4-F6):** Når kæden er færdig, kommer kortet "4 vandmolekyler ✓" midt i scenen (`visFærdig` i `js/knaldgas.js`, med samme form som den fælles, der kommer i M3), med "Forfra" som fyldt knap og "Til bordet". En ★ fra opgaven står i kortet i stedet for i en pille. "Næste skridt" og beskederne gentager ikke panelet, panelet har højst to tal, højre panel er foldet første gang på telefon på langs og tonet ned (60 %), mens kæden kører, og toplinjen siger "Ild › Knaldgas" (et tryk på "Ild" går til bordet, så "‹ Tilbage til bordet" er væk, A2).

**Faktatjek (/faktatjek, 28. november 2026, Opus).** Fælderne er læst først (fakta-faelder.md: 0,02 mJ gælder luft, så der står intet tal for gnisten). Kilden er faktagrundlaget [fakta-molekyler.md](fakta-molekyler.md) afsnit 4 (NIST og Wikipedia, sikker) og spillets egne tal (`js/data/knaldgas.js`, målt i Node med 12 frø).
| Påstand | Vurdering | Kilde |
|---|---|---|
| Stødene er alt for svage til at rive et molekyle over | OK (aktiveringsenergien) | fakta-molekyler.md afsnit 4 |
| Det koster ca. 4,5 eV at rive et H₂ over | OK: 436,0 kJ/mol / 96,485 = 4,52 eV | NIST, `BINDING_KJ` |
| De hårdeste stød i boksen har under en tiendedel af det | OK i spillet: 0,03-0,14 eV efter 20 stød (12 frø), og over 0,45 eV er ca. 1 ud af 40 millioner stød. Skrevet "i boksen" | min udregning, `lavBoks` |
| Uden et skub kan blandingen stå i årevis | OK | fakta-molekyler.md afsnit 4 (sikker) |
| En gnist river molekyler over i frie atomer, og de frie atomer og OH river nye over | OK (forenklet kæde, "Ærligt talt" siger ca. 20 trin) | fakta-molekyler.md afsnit 4 |
| Forskellen er 10 eV for 4 H₂O | OK: 2 · 483,6 kJ/mol / 96,485 = 10,02 eV (vanddamp), samme som `NETTO` | NIST |
| I en rigtig beholder er gnisten bitte lille i forhold til varmen | OK: under 0,02 mJ mod ca. 6,6 kJ for 1 liter knaldgas (0,027 mol H₂O · 241,8 kJ/mol, min udregning) | fakta-molekyler.md afsnit 4, fakta-faelder.md |
| **Rettet:** "Varmen kommer ikke fra gnisten" (3b) | I spillets lille boks giver gnisten ca. 7,5 eV af ca. 17,5 eV fart. Skrevet "Det meste af varmen kommer ikke fra gnisten" (passer i spillet, 57 %, og i virkeligheden) | `gnist()`, `energi()` |
| Varme er, at molekylerne flyver hurtigere | OK som forenkling ("Ærligt talt": I virkeligheden går meget til, at de drejer og vibrerer) | lærebogsviden |
| "Hver reaktion giver et nyt frit atom" | **Rettet** før teksten blev skrevet: H + OH → H₂O giver intet nyt. Skrevet "der kommer nye frie atomer ud" | `REAKTIONER` |

### 3e. Udkast: Atomer, Kemi og Liv (M7, 29. november 2026)
*Skrevet i M7 af Opus (høj) og rettet efter faktatjekket. "Det så du" er turens kernesætning som i dag. `slutTekst` står stadig under "Hvad betød det?" (side 2), fordi den i alle otte ture siger noget nyt (tallet for opdagede grundstoffer, regnskabet for lyset, kopien, filmen, de 70 og gåden). Faktatjekket står i 3f.*

| Tur | Hvorfor er det spændende? | Hvad betød det? |
|---|---|---|
| Dit første atom | Alt, du kan røre ved, er bygget af kun tre slags små dele. Om det bliver til luft, guld eller dig, afhænger af, hvor mange protoner der er i kernerne, og hvordan atomerne sidder sammen. | I det små: Atomet er næsten tomt. Var kernen en ært, ville hele atomet være lige så stort som et fodboldstadion. I det store: Alle 118 grundstoffer er bygget sådan, fra hydrogen med én proton til oganesson med 118. |
| Når atomer mødes | Natrium er et blødt metal, der fræser og kan bryde i brand i vand, og chlor er en giftig, gulgrøn gas. Sammen bliver de til køkkensalt, som du kan drysse på maden. | I det små: Fordi vand er bøjet, har det en svag plus-ende og en svag minus-ende. Derfor kan vand trække ionerne ud af en saltkrystal, så saltet opløses. I det store: Atomerne kan dele og give elektroner på så mange måder, at kemikerne har beskrevet over 200 millioner forskellige stoffer. |
| Ild | Stearinen forsvinder ikke, selvom lyset bliver mindre. Hvert eneste atom er der stadig, de sidder bare i nye molekyler ude i luften. | I det små: I en kemisk reaktion bliver ingen atomer skabt eller ødelagt, de bytter kun partnere. I det store: Din krop gør næsten det samme med maden og oxygenet, du ånder ind, bare uden flamme og ved 37 grader, og du ånder CO₂ og vanddamp ud. Michael Faraday viste røgen og skeen for unge i London i 1848 og igen i 1860. |
| Opskriften i dig | Der er kun fire slags bogstaver, men der er ca. 6 milliarder af dem i hver celle med en cellekerne. Skrevet ud ville de fylde flere tusind tykke bøger. | I det små: Rækkefølgen af bogstaverne er selve opskriften, og den læser du på næste tur. I det store: I 1953 fandt James Watson og Francis Crick ud af, at DNA er en snoet stige. De byggede på Rosalind Franklins målinger, som de brugte uden at spørge hende. |
| Hvad står der i opskriften? | Næsten alt levende bruger den samme ordbog, så en bakterie kan læse en opskrift fra et menneske, hvis forskerne sætter den ind. Sådan laver bakterier og gær meget af den insulin, som folk med sukkersyge bruger. | I det små: Proteinerne er cellens arbejdere: De bærer ilt, fordøjer maden og bygger dit hår og dine negle. I det store: I 1961 fandt Marshall Nirenberg og Heinrich Matthaei ud af, hvad det første ord betyder. På under fem år kendte forskerne dem alle 64. |
| Kopien | Du startede som én enkelt celle, og nu består du af over 10 billioner. Hver gang en celle delte sig, blev hele opskriften kopieret, næsten uden fejl. | Det, du gjorde, viste Matthew Meselson og Franklin Stahl i 1958: Hver ny stige har én gammel og én ny side. De gav bakterier tungt nitrogen, så de gamle sider vejede mere end de nye. Kopifejlene er grunden til, at livet kan ændre sig, og det ser du på næste tur. |
| Fejlen, der hjalp | Ingen styrede det, og ingen planlagde det. Tilfældige fejl og en verden, hvor ikke alle klarer sig lige godt, er nok til, at livet ændrer sig af sig selv. | I det små: Jo mere antibiotika bruges, jo flere bakterier kan tåle det. Derfor skal det kun bruges, når der er brug for det. I det store: Charles Darwin og Alfred Russel Wallace forklarede naturligt udvalg i 1858, længe før nogen vidste, at opskriften sidder i DNA. |
| Begyndelsen | Hver celle i dig kommer fra en anden celle, og sådan hele vejen tilbage til de første celler for milliarder af år siden. Helt i begyndelsen af kæden blev noget, der ikke levede, til liv, tror forskerne. | I det små: Forsøgene viser, at nogle af trinene kan ske af sig selv, men ikke at det var sådan, det skete. I det store: Det, forskerne lærer her, bruger de, når de leder efter liv på Mars og i havene under isen på månerne Europa og Enceladus. |

### 3f. Faktatjek af udkastene i 3e (/faktatjek, 29. november 2026)
*28 påstande. Fælderne er læst først (fakta-faelder.md, -liv.md og -videnskabsfolk.md: Franklin, Nirenberg "under fem år", seglcellen, "kroppen brænder maden", Miller, QT45, Europa). En Sonnet-hjælpeagent fandt kilderne (engelsk Wikipedia som wikitekst, WHO og faktagrundlaget i repoet), og Opus vurderede dem. W = Wikipedia.*

| Påstand | Vurdering | Kilde |
|---|---|---|
| Alt, man kan røre ved, er bygget af tre slags små dele | OK som forenkling (protoner og neutroner er selv bygget af kvarker, det siger Værkstedet ikke her) | lærebogsviden |
| Var kernen en ært, var atomet som et fodboldstadion | OK: Atomet er ca. 20.000-60.000 gange større end kernen (guld og hydrogen), så en ært på 7 mm giver ca. 150-420 m (min udregning) | Bohr-radius, protonens og guldkernens radius |
| 118 grundstoffer, oganesson har 118 protoner | OK | W "Oganesson" |
| Natrium er blødt og fræser og kan bryde i brand i vand | OK (hydrogenet kan antændes) | W "Sodium" |
| Chlor er en giftig, gulgrøn gas | OK | W "Chlorine" |
| Fordi vand er bøjet, har det en plus- og en minus-ende, og derfor opløser det salt | OK (et lige molekyle som CO₂ er upolært) | lærebogsviden, faktagrundlaget for Molekyler |
| Over 200 millioner beskrevne stoffer | OK: CAS har "more than 204 million unique organic and inorganic substances" (og 69 millioner sekvenser for sig). Tallet vokser, så "over" holder | W "CAS Registry Number" |
| Ingen atomer skabes eller ødelægges i en kemisk reaktion | OK | lærebogsviden |
| Kroppen gør næsten det samme med maden, uden flamme, og man ånder CO₂ og vanddamp ud | OK. **Rettet:** "vanddamp" i stedet for "vand". Fælden "kroppen brænder maden" er undgået (uden flamme og ved 37 grader) | fakta-ild.md afsnit 12 punkt 15 |
| Faraday viste røgen og skeen for unge i London i 1848 og igen i 1860 | OK: seks juleforelæsninger "for young people" på Royal Institution i 1848, igen i 1860, trykt 1861 (røgen og skeen står i bogen). **Rettet** fra "for børn i 1848" | W "The Chemical History of a Candle", fakta-ild.md afsnit 11 |
| Ca. 6 milliarder bogstaver i hver celle med en cellekerne | OK (ca. 6,1-6,2 milliarder). "Celle med en cellekerne" (fælden om de røde blodlegemer) | W "Human genome", docs/fakta-liv/dna-stigen.md |
| Skrevet ud fylder de flere tusind tykke bøger | OK: 6,1 milliarder / (500-1.000 sider × 2.000-3.000 tegn) = ca. 2.000-6.100 bøger (min udregning) | udregning |
| Watson og Crick fandt DNA's form i 1953 og byggede på Franklins målinger, som de brugte uden at spørge hende | OK (fælden: "stjal" er for enkelt, "uden at spørge" er Cobb og Comforts) | W "Photo 51", W "Rosalind Franklin" (Cobb og Comfort 2023) |
| Næsten alt levende bruger den samme ordbog | OK ("næsten": mitokondrierne har små afvigelser) | W "Genetic code" |
| Bakterier og gær laver meget af den insulin, folk med sukkersyge bruger, og bakterien læser en menneskeopskrift, forskerne har sat ind | OK. **Rettet:** "hvis forskerne sætter den ind" (bakterien læser den ikke af sig selv) | W "Insulin (medication)" (Humulin 1982, E. coli og gær) |
| Proteiner bærer ilt, fordøjer maden og bygger hår og negle | OK (hæmoglobin, fordøjelsesenzymer, keratin) | lærebogsviden |
| Nirenberg og Matthaei fandt det første ord i 1961, og på under fem år kendte man alle 64 | OK (maj 1961, UUU = phenylalanin, Nobel: "Less than five years later") | W "Nirenberg and Matthaei experiment", docs/fakta-liv/dna-opskriften.md |
| Man starter som én celle, og en 13-årig har over 10 billioner | OK (ca. 17 billioner som 10-årig, Hatton m.fl. 2023) | docs/fakta-liv/dna-stigen.md |
| Hele opskriften kopieres næsten uden fejl ved hver deling | OK (under 1 fejl pr. milliard bogstaver) | docs/fakta-liv/dna-opskriften.md |
| Meselson og Stahl viste i 1958 med tungt nitrogen i bakterier, at hver ny stige har én gammel og én ny side | OK | W "Meselson–Stahl experiment" |
| Kopifejlene er grunden til, at livet kan ændre sig | OK ("the ultimate source of all genetic variation"), sammen med naturligt udvalg (næste tur) | W "Mutation", fakta-faelder-liv.md |
| Jo mere antibiotika bruges, jo flere bakterier kan tåle det, så det skal kun bruges, når der er brug for det | OK. Ikke "tag altid hele kuren" (det råd er omstridt) | WHO, faktaark om resistens |
| Darwin og Wallace forklarede naturligt udvalg i 1858, længe før man vidste, at opskriften sidder i DNA | OK (Linnean Society 1. juli 1858, Avery 1944) | W "Alfred Russel Wallace" |
| Hver celle kommer fra en anden celle, tilbage til de første for milliarder af år siden | OK (Virchow og Remak, 1850'erne, intet navn i teksten) | W "Cell theory" |
| Allerførst blev noget, der ikke levede, til liv | **Rettet:** "tror forskerne" i stedet for "må" (det er den fælles antagelse, men ingen ved hvordan) | W "Abiogenesis" |
| Forsøgene viser, at nogle trin kan ske af sig selv, men ikke at det skete sådan | OK (QT45 "med forskernes hjælp" står i trin 4) | docs/fakta-liv/begyndelsen.md |
| Det bruges, når man leder efter liv på Mars og i havene under isen på Europa og Enceladus | OK (Enceladus' hav er sikkert, Europas meget sandsynligt, fælden om Europas fontæner er undgået) | W "Enceladus", W "Europa (moon)", fakta-faelder-liv.md |

**Ordene:** Ingen nye fagord, der ikke allerede er i turen (protein, ion og molekyle står i Ordbogen). Navnene er navne. "Antibiotika" står i Ordbogen.

### 3g. Udkast: Kosmos, Solsystemet og Opdagelserne (M8, 29. november 2026)
*Skrevet i M8 af Opus (høj) og rettet efter faktatjekket (3h). "Det så du" er turens kernesætning som i dag. `slutTekst` står stadig på side 2 (vejledningen "Leg frit" i Kosmos, Titan fra 1655, og bøgernes spørgsmål, der fører til gåden). Samme person nævnes kun i én tur pr. del: Einstein i Kosmos kun i "Hvordan kan det ske?", Kepler kun hos Tycho (Opdagelserne), Copernicus i "Rundt om Solen".*

| Tur | Hvorfor er det spændende? | Hvad betød det? |
|---|---|---|
| Rejsen i tid | Tiden går ikke lige hurtigt for alle. To ure, der starter ens, kan vise forskellig tid, når de mødes igen, selvom begge har gået helt rigtigt. | I det små: Det sker ved alle farter, bare meget svagt. Et ur, der har været et år på rumstationen ISS, er ca. en hundrededel sekund bagud, når det kommer hjem. I det store: Man kan i princippet rejse ind i Jordens fremtid på den måde, men ingen kender en vej tilbage. |
| Hvordan kan det ske? | Farter plejer at lægges sammen, men lysets gør ikke. Når lyset ikke kan give efter, er det tiden, der giver efter. | Isaac Newton mente, at tiden går lige hurtigt overalt, og det troede næsten alle i over 200 år. Einstein viste i 1905, at det ikke passer, og at intet, der vejer noget, kan nå lysets fart, uanset hvor længe motoren kører. Derfor kan et rumskib aldrig nå en anden stjerne på under fire år, set fra Jorden. |
| Rundt om Solen | Lige nu farer du med Jorden rundt om Solen med ca. 30 km i sekundet, uden at mærke det. Og det er Solens tyngdekraft, der holder alle planeterne på plads, også Neptun ca. 4,5 milliarder km ude. | I det små: Tæt på Solen trækker den hårdest, så de inderste planeter skal fare hurtigst for ikke at falde ind i den. I det store: I over tusind år mente de fleste, at Solen og planeterne gik rundt om Jorden. Nicolaus Copernicus skrev i 1543, at det er omvendt, og det tog over hundrede år, før de fleste astronomer var enige. |
| Land med Huygens | Titan er det eneste sted, vi kender, ud over Jorden, hvor der i dag er regn, floder og søer. Men det, der regner, er mest metan, som på Jorden er en gas. | I det små: Den orange dis er stoffer med kulstof, som især sollyset laver af metan og nitrogen højt oppe i luften. Det er den slags stoffer, livet på Jorden er bygget af, og derfor vil forskerne gerne vide, hvad de kan blive til. I det store: NASA vil efter planen sende en flyvende drone, Dragonfly, af sted i 2028, og den skal undersøge dem tæt på fra 2034. |
| Under isen | Liv behøver måske slet ikke sollys. Ved varme kilder på bunden af Jordens have lever bakterier i bælgmørke af stoffer fra kilderne, og Enceladus har spor af den slags kilder. | Findes der liv i et hav under isen, er liv måske begyndt to gange i det samme solsystem, og så kan det være almindeligt i universet. Derfor er to rumsonder på vej til Jupiters isdækkede måner: NASA's Europa Clipper og ESA's Juice. De når Jupiter i 2030 og 2031. |
| Saturns ører | Ringen er ca. 270.000 km fra kant til kant, over 20 Jordkloder på række, men nogle steder kun ca. 10 meter tyk. I forhold til sin bredde er den meget tyndere end et ark papir. | En bedre kikkert var ikke nok: Huygens tænkte sig frem til én form, der kunne forklare alle de mærkelige tegninger. Sådan arbejder forskere stadig. I dag kender vi ringe om alle fire kæmpeplaneter, men Saturns er de eneste, man kan se i en lille kikkert. |
| Den nye stjerne | Siden den græske filosof Aristoteles havde de fleste lærde i næsten 2.000 år ment, at alt bag Månen var evigt og aldrig forandrede sig. Tycho viste med en omhyggelig måling, at de tog fejl. | I det små: Mange af atomerne i dig, fx oxygen og jern, er lavet inde i stjerner og spredt ud i rummet, da stjernerne døde. I det store: Tychos målinger af planeterne hjalp senere Johannes Kepler med at finde ud af, at planeterne ikke går i helt runde cirkler. |
| Himlens ur | Før Rømer mente mange, at lyset kom frem i samme øjeblik, det blev tændt. Han viste det modsatte med et ur, ingen kan røre ved: en måne om Jupiter. | I det små: I dag bruger vi lysets fart til at bestemme, hvor lang en meter er. I det store: Når vi kigger ud i rummet, ser vi tilbage i tiden. Lyset fra den nærmeste stjerne efter Solen har været over fire år undervejs, og lyset fra de fjerneste galakser milliarder af år. |
| Lige hurtigt for alle | Einstein tænkte grundigt over noget, næsten alle tog for givet: hvad det vil sige, at to ting sker samtidig. Det spørgsmål ændrede, hvad vi mener med tid. | I det små: Når en urankerne bliver spaltet, vejer stumperne tilsammen lidt mindre end før, og den manglende masse er blevet til energi. I det store: Hans tyngdeteori siger også, at der kan findes sorte huller og bølger i rumtiden. Bølgerne blev målt første gang i 2015, og det første billede af et sort hul kom i 2019. |

### 3h. Faktatjek af udkastene i 3g (/faktatjek, 29. november 2026)
*43 påstande. Fælderne er læst først (fakta-faelder.md: Tid og relativitet, fakta-faelder-liv.md: Titan, Europa og Enceladus, fakta-faelder-videnskabsfolk.md: Huygens, Tycho, Rømer og Einstein). En Sonnet-hjælpeagent fandt kilderne (engelsk Wikipedia, NASA og faktagrundlaget i repoet), og Opus vurderede dem. W = Wikipedia. 34 var OK, 9 er rettet.*

| Påstand | Vurdering | Kilde |
|---|---|---|
| Tidsforlængelse sker ved alle farter, bare svagt | OK (fælden "kun tæt på lysets fart" undgået) | W "Time dilation", fakta-faelder.md |
| Et ur et år på ISS er ca. en hundrededel sekund bagud | OK: fart 3,3·10⁻¹⁰ langsommere, højde 0,4·10⁻¹⁰ hurtigere, netto ca. 0,009 s på et år (min udregning). "Bagud, når det kommer hjem" (ikke "tiden går langsommere for dig") | W "Time dilation" ("lagging approximately 0.01 seconds for every 12 Earth months"), docs/fakta-tid.md |
| Ind i fremtiden i princippet, ingen kender en vej tilbage | OK | lærebogsviden |
| To ure, begge gået rigtigt, viser forskellig tid | OK (egentid, ikke "accelerationen gør det") | W "Twin paradox" |
| Farter plejer at lægges sammen, men lysets gør ikke | OK ("plejer", og trinene viser det) | W "Velocity-addition formula" |
| Newton mente, tiden går lige hurtigt overalt, og næsten alle troede det i over 200 år | OK (absolut tid i Principia 1687, 218 år til 1905) | Principia, Scholium |
| Einstein viste i 1905, at det ikke passer | OK (Lorentz og Poincaré havde dele af matematikken, teksten siger ikke "ingen før ham") | fakta-faelder.md (Poincaré) |
| Intet, der vejer noget, kan nå lysets fart | OK (fælden "intet kan nå lysets fart" undgået) | fakta-faelder.md |
| Et rumskib kan aldrig nå en anden stjerne på under fire år, set fra Jorden | **Rettet** fra "nogle år": Proxima Centauri er 4,25 lysår væk | W "Proxima Centauri" |
| Jorden farer ca. 30 km/s rundt om Solen | OK (29,78 km/s) | NASA Earth Fact Sheet |
| Neptun ca. 4,5 milliarder km ude | OK (30,07 AU) | NASA Neptune Fact Sheet |
| De inderste skal fare hurtigst for ikke at falde ind i Solen | OK som forenkling (v ∝ 1/√r) | lærebogsviden |
| I over tusind år mente de fleste, at Solen og planeterne gik rundt om Jorden | OK (Ptolemaios ca. 150 til 1500-tallet) | W "Heliocentrism" |
| Copernicus skrev i 1543, at det er omvendt | OK | W "Nicolaus Copernicus" |
| Over hundrede år, før de fleste astronomer var enige | **Rettet** fra "næsten alle" ("By 1686, the model was well enough established") | W "Heliocentrism" |
| Titan er det eneste sted, vi kender, ud over Jorden med regn, floder og søer i dag | OK ("the only known object … with stable bodies of surface liquid"). Venus' regn fordamper, før den når jorden | W "Titan (moon)" |
| Det, der regner, er mest metan, som er en gas på Jorden | **Rettet:** "mest metan" (der er også ethan) | W "Titan (moon)" |
| Disen er stoffer med kulstof, som især sollyset laver af metan og nitrogen | **Rettet:** "især", for partikler fra Saturns magnetfelt hjælper også | W "Titan (moon)", docs/fakta-solsystemet/del1 |
| Det er den slags stoffer, livet på Jorden er bygget af | OK (organiske stoffer, ikke liv) | lærebogsviden |
| Dragonfly skal efter planen sendes af sted i 2028 og undersøge Titan fra 2034 | **Rettet:** "efter planen af sted i 2028" (NET juli 2028) og "fra 2034" (ankomst sidst i 2034). Den leder efter kemi, ikke liv | NASA Dragonfly, js/data/gaader.js |
| Ved varme kilder på havbunden lever bakterier i bælgmørke af stoffer fra kilderne | **Rettet** fra "dyr og bakterier": Dyrene bruger ilt, der kommer fra fotosyntesen, så kun bakterierne lever helt uden sollys | lærebogsviden (kemosyntese) |
| Enceladus har spor af den slags kilder | OK ("spor", Hsu 2015, brinten 2017). Fælden om Europas havbund undgået | W "Enceladus", fakta-faelder-liv.md |
| Liv to gange i samme solsystem → måske almindeligt | OK med "måske" | astrobiologi ("second genesis") |
| Europa Clipper og Juice når Jupiter i 2030 og 2031 | **Rettet** fra "når frem" (Juice når først Ganymedes' bane i 2034) | W "Europa Clipper", W "Juice" |
| Ringen er ca. 270.000 km fra kant til kant, over 20 Jordkloder på række | **Rettet** fra "bred" (det er diameteren, 2 × 136.775 km. Selve ringen er ca. 70.000 km bred) | W "Rings of Saturn" |
| Nogle steder kun ca. 10 meter tyk | OK ("as little as 10 metres") | W "Rings of Saturn" |
| Meget tyndere end et ark papir i forhold til bredden | OK: 3,7·10⁻⁸ mod 4,8·10⁻⁴ (min udregning) | udregning |
| En bedre kikkert var ikke nok: Huygens tænkte sig frem til én form, der kunne forklare alle tegningerne | **Rettet** fra "ved at tænke" alene (kikkerten hjalp også). "Kunne forklare" (fælden) | fakta-faelder-videnskabsfolk.md, s. 47 |
| Ringe om alle fire kæmpeplaneter, kun Saturns kan ses i en lille kikkert | OK (Uranus 1977, Jupiter 1979, Neptun 1989) | W "Ring system" |
| De fleste lærde mente i næsten 2.000 år (siden Aristoteles), at alt bag Månen var evigt | **Rettet:** "de fleste lærde" | W "Aristotelian physics", W "SN 1572" |
| Tycho viste med en omhyggelig måling, at de tog fejl | OK (ingen parallakse) | W "SN 1572" |
| Oxygen og jern i dig er lavet i stjerner og spredt ud, da de døde | OK ("mange af") | W "Nucleosynthesis" |
| Tychos målinger hjalp Kepler med at finde ud af, at planeterne ikke går i helt runde cirkler | OK (Astronomia nova 1609, Mars) | W "Johannes Kepler" |
| Før Rømer mente mange, at lyset kom frem med det samme | OK (Descartes m.fl.). "Viste", ikke "først" (fælden) | W "Speed of light" |
| Lysets fart bestemmer, hvor lang en meter er | OK (SI 1983) | BIPM |
| Lyset fra den nærmeste stjerne efter Solen er over fire år undervejs, fra de fjerneste galakser milliarder af år | OK | W "Proxima Centauri" |
| Einstein tænkte over noget, næsten alle tog for givet: samtidighed | **Rettet:** "næsten alle" (Poincaré, fælden) | Einstein 1905 §1, fakta-faelder.md |
| Stumperne af en spaltet urankerne vejer tilsammen lidt mindre | OK (ca. 0,1 %) | lærebogsviden |
| Tyngdeteorien siger, at der kan findes sorte huller og bølger i rumtiden | OK ("kan", Einstein tvivlede selv) | W "General relativity" |
| Bølgerne målt første gang i 2015, det første billede af et sort hul i 2019 | OK (14. september 2015, M87* april 2019) | W "First observation of gravitational waves", W "Event Horizon Telescope" |

**Ordene:** Ingen nye fagord, der skal i Ordbogen. "Rumtiden" står i Einsteins tur (trin 4), "metan" i Ordbogen. Navnene er navne.

## 4. Rettelserne pr. tur, i prioriteret rækkefølge
1. **Ild, "Hvad brænder egentlig?"** (F1, F3): fokus pr. trin: trin 1 vægen og røgen, trin 2 **skeen og flammen** (skeen mindst ca. 1/3 af scenens højde, duggen kan ses på 844×390), trin 3 luppen (som i dag), trin 4 flammen. Opsamlingen (nr. 16).
2. **Knaldgassen** (F4, F5, F6): bliver en kort tur med klodsen i tre trin (se efter, om stødene river noget over → giv en gnist og følg kæden langsomt, B10 → se, hvor varmen kom fra, med måleren), så et tydeligt slut ("4 vandmolekyler ✓" midt i scenen) og opsamlingen 3b. I laboratoriet bagefter: én stemme (højre panel siger ikke det samme som beskeden), højre panel foldet på telefon på langs og tonet ned under kæden, stien "Ild › Knaldgas" i toplinjen (A2). Drejebogen (3 trin og teksterne) skrives i trinets session, og teksterne faktatjekkes.
3. **Kvantefysik, "Prikker bliver til striber"** (F1, F2, F3): fokus på karret i trin 2, på bagvæggen og den gule ring i trin 3-4 og på sprækkerne og måleren i trin 5-6. Mærkerne "bølge eller prik" må ikke ligge oven i linjen. `mere` bag sit spørgsmål (`mereSpørg`) på telefonen. Opsamlingen 3a.
4. **Dit første atom** (F1): trin 5, det lille periodiske system og linjen skal begge kunne ses på telefon på langs. Opsamlingen.
5. **Når atomer mødes** og **Liv** (4 ture, F1, F3): fokus på stigen i Kopien trin 1 og på det, der skal trykkes på. Opsamlingerne.
6. **Begyndelsen** (F1, F3). Opsamlingen.
7. **Under isen** (tavlen): Tavlen står kun fremme i de trin, hvor man lægger et fund på den, og ellers foldet. Opsamlingen. ✓ *M8: Det var allerede sådan i trin 1-3. På telefon på langs er den nu også foldet i trin 4, mens man gætter og flyver, og står over scenen, når der er kort at lægge, og i trin 5. Linjen bliver i kolonnen, så scenen er 342 px høj i stedet for 80-200 px.*
8. **Kosmos, Solsystemet og Opdagelserne** (Rejsen i tid, Hvordan kan det ske?, Rundt om Solen, Land med Huygens, de fire bøger): Pladsen er god. Kun opsamlingen og det fælles slut (F6).

## 5. Trinene (én session hver, Opus høj, et go pr. trin)
*Hvert trin: Læs denne plan (kun dit afsnit og afsnit 2), `docs/lige-nu/forloeb.md`, tjekliste D og E og `docs/kode/forloeb.md`. Merge `main` ind først. Kør `node tests/koer-alle.mjs --ændret` i baggrunden. Skærmbilleder kun af det ændrede på 892×412, 844×390, 1024×768 og 768×1024 (scriptet fra planen kan genskabes: `?test&forloeb=<id>#<del>` og "Næste ›" i hvert trin). Skriv "Fra rettelse til regel" ind i stilguiden og tjeklisterne. PR og merge.*

**M1. Klodsen: kolonnen, den tætte linje og `fokus` (F1, F2, F3), med Ild som den første.** ✓ *Bygget 28. november 2026 (se [lige-nu/forloeb.md](lige-nu/forloeb.md) og [kode/forloeb-plads.md](kode/forloeb-plads.md)). `mereSpørg` findes i klodsen, men Kvantefysiks spørgsmål skrives i M3.*
> Spor Forløb · M1. Læs docs/plan-mindre-paa-skaermen.md afsnit 1, 2 (F1-F3) og 4 punkt 1. Gør linjen til en kolonne på lave skærme på langs for alle dele (F1, også trin 5 i "Dit første atom"), lav den tætte linje (F2) og `fokus` i klodsen med `fokusPå` i js/scene3d.js (F3). Brug det først i Ilds tur (fokus pr. trin, skeen i trin 2). Ny test `forloeb-plads` (5-10 tjek): på 892×412 er scenen mindst 360 px høj i alle ture, linjen er inden for skærmen, og i Ild trin 2 fylder skeen mindst en tredjedel af scenens højde. Ejer: js/forloeb.js, js/scene3d.js (kun fokusPå), style.css (forløbets blok), js/ild.js (fokus), js/data/forloeb/ild.js. Rør ikke Batteriets filer.

**M2. Knaldgassen som kort tur med et tydeligt slut (F4-F6 for knaldgassen, opsamlingen 3b).** ✓ *Bygget 28. november 2026 (drejebogen og faktatjekket i afsnit 3d, koden i [kode/ild.md](kode/ild.md)). `visFærdig` står i `js/knaldgas.js` med den form, M3 giver den fælles.*
> Spor Forløb (eller Molekyler, hvis den kører) · M2. Læs docs/plan-mindre-paa-skaermen.md afsnit 1b (knaldgassen), 2 (F4-F6), 3b-3c og 4 punkt 2, og docs/kode/ild.md (knaldgassen). Skriv først en kort drejebog (tre trin, kernesætningen, gættene) i planen, faktatjek med /faktatjek, og byg så turen med klodsen, `visFærdig`, én stemme i laboratoriet, højre panel foldet på telefon på langs og tonet ned under kæden, og stien "Ild › Knaldgas". Test: `ild-knaldgas` udvides (turen, slut, ingen sætning to steder). Ejer: js/knaldgas.js, js/data/knaldgas.js, en ny js/data/forloeb/knaldgas.js, Ilds blok i index.html og style.css.

**M3. Slut og opsamling i klodsen (F6 og afsnit 3), med Kvantefysik som den første.** ✓ *Bygget 28. november 2026 (se [kode/forloeb-slut.md](kode/forloeb-slut.md) og stilguiden B17). Kortet vises kun i ture med `opsamling` (Kvantefysik og knaldgassen). De andre har "Det så du" i linjen, til M7 og M8 giver dem en opsamling. Imens kortet står, er linjen skjult, og "‹" står i kortet: Så har kortet plads nok på 844×390.*
> Spor Forløb · M3. Læs docs/plan-mindre-paa-skaermen.md afsnit 2 (F6) og 3. Lav "✓" pr. trin, kortet "Det så du" midt i scenen i to sider og feltet `opsamling`. Sæt teksten 3a ind i Kvantefysiks tur (læs faktatjekket 3c). Test i `forloeb` og `kvante-forloeb`: kortet står midt i scenen, ingen tekst over grænserne. Ejer: js/forloeb.js, style.css (forløbets blok), js/data/forloeb/kvante.js.

**M4. Kvantefysik: fokus og mærkerne (punkt 3 i afsnit 4).** ✓ *Bygget 29. november 2026 (se [lige-nu/kvantefysik.md](lige-nu/kvantefysik.md) og [kode/kvante.md](kode/kvante.md), stilguiden B18). Fokus på karret i trin 2 og på væggene i trin 3-6 (trin 6 også: bølgepakken kommer ind fra venstre, og et fokus på hele vejen gav ingen zoom). Mærkerne lå efter M1 kun oven i linjen på tablet.*
> Spor Kvantefysik · M4. Læs planen afsnit 1b (Kvantefysik), 2 (F2, F3) og 4 punkt 3, og docs/kode/kvante.md. Fokus pr. trin, mærkerne uden for linjen og `mere` bag sit spørgsmål (`mereSpørg`) på telefon. Test: `kvante-forloeb` på 892×412.

**M5. Panelerne i laboratorierne (F4, F5) i Værkstedet, Molekyler, Ild og Kvantefysik.** ✓ *Bygget 29. november 2026 (se [lige-nu/forloeb.md](lige-nu/forloeb.md), [kode/paneler.md](kode/paneler.md) og stilguiden B19). Øvelserne, der toner panelet ned: et henfald, "Giv elektroner" (ionerne nærmer sig, suser sammen, krystallen vokser), lyset slukkes eller luppens atomer reagerer, og skuddene i Kvantefysik. Belønningerne venter imens med `holdPiller` (de kommer bagefter) i stedet for `dæmpPiller` (de ville kun stå i loggen). Molekyler fik fanerne og "Kun grafik". Beskeden "Vand (H₂O) … Færdigt!" i "Del elektroner" er blevet: Den er øvelsens slut i scenen (F6), og på telefonen er panelet foldet.*
> Spor Forløb · M5. Læs planen afsnit 2 (F4, F5) og js/paneler.js. Højre panel foldet første gang på lave skærme på langs, tonet ned under en øvelse på tablet og pc, og ét sted at læse det, man skal gøre. Test: `lag` og en ny lille test i `forloeb-plads`.

**M6. Liv, Molekyler, Begyndelsen og Dit første atom: fokus (punkt 4-6).** ✓ *Bygget 29. november 2026 (se [lige-nu/forloeb.md](lige-nu/forloeb.md) og [kode/liv-ture.md](kode/liv-ture.md), stilguiden B15). Efter kolonnen fra M1 var kun Ordene for lille: fokus på ordene i trin 2 og 4 (`FOKUS_ORD` i `js/liv-ordene.js`), med et loft, så tablet og pc ikke zoomer unødigt. Kopien trin 1 (stigen 80×20 px i afsnit 1b) fylder nu bredden. De andre seks ture har intet fokus.*
> Spor Forløb · M6. Læs planen afsnit 1b og 4 punkt 4-6. Fokus pr. trin, hvor det, trinet handler om, er lille. Test: `forloeb-plads` for de seks ture.

**M7 og M8. Opsamlingerne til de andre ture (nr. 16), faktatjekket.** *M7 ✓ bygget 29. november 2026: teksterne i afsnit 3e, faktatjekket i 3f, koden i [kode/forloeb-slut.md](kode/forloeb-slut.md). Alle ti ture i Atomer, Kemi og Liv har nu kortet "Det så du" midt i scenen.* *M8 ✓ bygget 29. november 2026: teksterne i afsnit 3g, faktatjekket i 3h. Alle 19 ture har nu opsamlingen, i Opdagelserne står kortet i bogen. Tavlen i "Under isen" (punkt 7) er foldet på telefon på langs i trin 4, til der er kort at lægge, og står så over scenen.* To sessioner: M7 Atomer, Kemi og Liv (Dit første atom, Når atomer mødes, Ild, de fire i Liv, Begyndelsen), M8 Kosmos, Solsystemet og Opdagelserne (8 ture) og "Under isen"s tavle (punkt 7). Hver opsamling: et udkast, /faktatjek (over ca. 15 påstande: en Sonnet-hjælpeagent finder kilderne, Opus vurderer), og en linje i planen. Opus høj.

**Rækkefølgen:** M1 → M2 → M3 → M4 → M5 → M6 → M7 → M8. M1 skal være først, fordi de andre bruger kolonnen og `fokus`. M2 kan bygge sit eget slut og bruge `visFærdig` fra M3 bagefter, hvis I hellere vil have knaldgassen først.

## 6. Valg i planen (kan ændres af jer)
- **Højre panel:** foldet på telefon på langs og tonet ned på tablet og pc (F4). Alternativet er kun at folde (enklere, men større forskel mellem skærmene).
- **Opsamlingen i to små sider** (afsnit 3). Alternativet er én side, der rulles på telefon.
- **Knaldgassen bliver en tur.** Alternativet er kun et tydeligt slut i laboratoriet (mindre arbejde, men så er knaldgassen stadig den eneste øvelse uden en tur).

## Jeres svar
Jeres go 28. november 2026 (ordret): "Du har go til alle de sessioner, du lister, og bare kør det med dine anbefalinger." M1-M8 bygges i rækkefølge, én session ad gangen, med valgene i afsnit 6.

## 7. Spørgsmål til jer
Ingen retningsvalg. Planen ændrer ikke Retningen: Den gør "Forløbet kommer først" og budgettet for lagene tydeligere, og den lægger en fast opsamling til i alle ture (jeres ønske).
