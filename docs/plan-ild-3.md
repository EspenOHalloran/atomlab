# Plan: Ild 3, "Sluk den!"

**Efter fem minutter kan brugeren sige:** "Ilden skal bruge brændstof, oxygen og varme på samme tid. Man slukker den ved at tage én af dem væk. En brændende gryde slukker man med et låg, aldrig med vand."

*Skrevet 3. december 2026 af Opus (spor Molekyler) efter jeres go til en plan (gennem orkestratoren). **Ingen kode før jeres go til planen.** Bygger på [drejebog-ild.md](drejebog-ild.md) afsnit 4 (forløb 3), 5 og 7, [E17-noterne](fable/E17-ild-noter.md), [fakta-ild.md](fakta-ild.md) afsnit 2, 9 og 13, fælderne om Ild ([straom-lys-ild-venus.md](erfaringer/fakta-faelder/straom-lys-ild-venus.md)), [prøven 1. december](proeven-svar-2026-12.md) afsnit 2, [forloeb-proever.md](erfaringer/forloeb-proever.md), [retning.md](retning.md), [stilguide.md](stilguide.md) B9-B20 og tjekliste D. Prompten er [prompt-ild-3.md](prompt-ild-3.md). Spørgsmålene står til sidst.*

## 1. Det, der er sket siden drejebogen (16. november)
- **Jeres svar til drejebogen gælder:** Gryden vises roligt, uden belønning, og man lægger selv låget på bagefter (spørgsmål 4). Vand kommer på en brændende tændstik, ikke på lyset (spørgsmål 6). Laboratoriets "Sluk med" har nu Pust, Glas, Lysslukker, CO₂ og Vand, og vand på lyset giver kun linjen "Nej. Vand kan få den varme stearin til at sprøjte. Brug en lysslukker." (`vandLys` i `js/data/ild.js`).
- **Ild 1 og Ild 2 er bygget** (status prøve). Ild 2 lærte os tre ting, Ild 3 skal holde: (1) Et skift, trinet handler om, kan følges: ca. 3 s med en lille tekst øverst i midten (`#ildSkift`, B10, B12). (2) Scenen afslører ikke svaret, mens man gætter (tjekliste D). (3) Hvert trin har et `fokus` (B15).
- **Prøven 1. december:** Ild 1 var "egentlig fint", og knaldgassen "ikke helt så tilgængelig". Ild 3 skal ligge på Ild 1's niveau: konkrete ting, skilte i scenen og korte Så, ingen målere og regnskaber.
- **Det, der findes i laboratoriet, og som turen genbruger** ([kode/ild.md](kode/ild.md)): glasset over lyset (flammen bliver mindre og går ud med `lys: 0.32`, ca. 3 s), lysslukkeren, CO₂-skyen (`co2Sky`, tegnet, synker), gasbrænderen med kontakten "Gas" (`sætGas`, panelet `brænderLukket`), tændstikken og vand på tændstikken (`vandTændstik`), skiftet mellem lyset og brænderen bag `#ildToning`, `#ildSkift` og Forløb-klodsen med `DEL_2` som forbillede.
- **Pustet er taget:** Ild 1's trin 4 forklarer pustet (varmen kan ikke lave ny damp). Ild 3 har ikke et trin om at puste (B17: ingen tur siger det samme som en anden).
- **To ting i drejebogens kernesætning er rettet** (oven over): "Al slukning tager én af dem væk" er fælden "Ildtrekanten forklarer al slukning" (pulver stopper kæden, fakta-ild afsnit 12, nr. 10). Og "Derfor … aldrig med vand" passer ikke: Forbuddet kommer ikke af trekanten, men af dampen, der kaster olien op. Nu er det to sætninger.

## 2. Kernesætning og wow
**Kernesætning:** se øverst.

**Det første wow** (C1): Lyset under glasset bliver mindre og mindre og går ud, selv om der stadig er en god del oxygen tilbage. Og lige bagefter kan man hælde en usynlig gas ud over lyset og se det ske igen (CO₂, spørgsmål 4). **Gryden er ikke turens wow.** Den vises kort og roligt (fakta-ild afsnit 13).

**Det, han fortæller en ven:** "Brænder det i en gryde, skal man lægge et låg på, aldrig hælde vand på. Vandet bliver til damp og kaster den brændende olie op i luften."

**Titel og navn** (spørgsmål 1): Turen hedder "Sluk den!". **Ildtrekanten** er ordet, turen ender med: Hvert trin tager én ting væk, og trekanten i scenen får én side mere for hver, til den er hel i trin 3 og får sit navn (B11: først det, man så, så navnet). Introduktionen (`om`): "hvad ild skal bruge, og hvordan man slukker den". **`før`:** "Hvad brænder egentlig?" (damp og oxygen kommer derfra).

## 3. Trinene (gæt, gør, så)
Fire trin og "Det så du", ca. 4-5 minutter. Trin 1-3 står ved bordet, som findes, trin 4 ved en kogeplade på samme bord.

| Trin | Spørg (først hvad der sker) | Gæt | Gør (ring eller skilt i scenen) | Så (resultat, hvorfor, navn) |
|---|---|---|---|---|
| 1 `glas` | "Lyset brænder. Ved siden af står et glas. Hvad sker der med flammen, når glasset kommer over?" | *Den brænder videre* / *Den går ud med det samme* / *Den bliver mindre og går ud* | "Sæt glasset over lyset." Skilt "Glasset" med ring (et tryk på glasset eller knappen "Glas" i linjen). `#ildSkift`: "Ingen ny luft …" mens flammen bliver mindre (ca. 3 s) | "Flammen blev mindre og gik ud. Der kom ingen frisk luft ind, og flammen manglede oxygen, selv om en god del stadig var tilbage. Lysslukkeren gør det samme i det små." Trekanten: siden **Oxygen**. Under Så: knappen "Prøv med CO₂" (spørgsmål 4) |
| 2 `gas` | "Gasbrænderen brænder på gas, der kommer gennem slangen. Hvad sker der, når du lukker gashanen?" | *Den går ud næsten med det samme* / *Den brænder et stykke tid endnu* / *Den bliver gul* | "Luk gashanen." Skilt "Gashanen" med ring på slangen (et tryk på hanen eller knappen "Luk for gassen"). Hanen drejer, og flammen bliver mindre med den (ca. 2 s), `#ildSkift`: "Gassen lukkes …" | "Flammen blev mindre og gik ud, næsten med det samme. Uden brændstof er der intet at brænde. Sådan slukker man også et gasblus." Trekanten: siden **Brændstof** |
| 3 `vand` | "Tændstikken brænder. Ved siden af står et glas vand. Vand slukker ild, men hvad tager vandet væk?" | *Oxygenet* / *Varmen* / *Brændstoffet* | "Dyp tændstikken i vandet." Træk tændstikken (som røgen i Ild 1) eller knappen "Dyp i vandet". Skilt "Vand". Det syder, en lille sky damp, og flammen går ud (ca. 2-3 s), `#ildSkift`: "Vandet tager varmen …" | "Det sydede, og flammen gik ud. Vandet tog varmen fra træet, så det holdt op med at lave gas. Ilden skal bruge brændstof, oxygen og varme på samme tid. Det hedder ildtrekanten." Trekanten bliver hel med siden **Varme** og navnet. Ord: **ildtrekant** |
| 4 `gryde` | "Olien i gryden er blevet så varm, at den er gået i brand. Hvad slukker den?" | *Vand* / *Et låg* (`alene`) | Først viser scenen, hvad vand gør (afsnit 3b, ca. 4 s, ingen handling). Så: "Læg låget på gryden." Ring om låget ved siden af gryden (træk det, tryk på det eller knappen "Læg låget på"). `#ildSkift`: "Låget lukker for luften …" | "Flammen gik ud. Låget lukkede for oxygenet. Sluk så for varmen, og lad låget blive på, til gryden er kold." Kogepladen slukker (`#ildSkift`: "Kogepladen: slukket"), og kortet med de fire råd står i scenen (afsnit 3b). `mereSpørg` "Hvorfor gør vand det værre?" |
| Det så du | Kernesætningen, `opsamling` (afsnit 5) og vejene: "Leg med flammen" (fyldt) og kortet "Hvad må man ikke slukke med vand?" | | | |

### 3a. Gættene og deres svar (B4, alle ærlige)
- **Trin 1:** *Den brænder videre*: "Nej. Der kom ingen ny luft ind, og så gik den ud." *Den går ud med det samme*: "Nej, den brændte lidt på luften i glasset først." *Den bliver mindre og går ud*: "Ja. Og der var stadig en god del oxygen tilbage i glasset." Intet tal for oxygenet: Det er ikke fundet i en kilde (E17-noterne, punkt 1).
- **Trin 2:** *Næsten med det samme*: "Ja. Kun den sidste gas i slangen nåede at brænde." *Et stykke tid endnu*: "Nej. Lyset under glasset havde luft i glasset, men brænderen har ingen gas i reserve." *Den bliver gul*: "Nej, den blev mindre og gik ud. Gul bliver den med for lidt luft, ikke med for lidt gas."
- **Trin 3:** *Oxygenet*: "Også, så længe den er under vandet. Men det vigtigste er varmen: Træet blev for koldt til at lave gas." *Varmen*: "Ja. Vandet blev til damp og tog varmen med sig." *Brændstoffet*: "Nej, træet er der stadig. Det er bare blevet for koldt til at lave gas, der kan brænde."
- **Trin 4:** *Vand*: "Nej, aldrig. Du så, hvad det gør." *Et låg*: "Ja. Låget tager oxygenet væk."
- Gættenes `efter` er "Prøv det!" (trin 1-3) og "Se først, hvad vand gør." (trin 4). De gentager ikke gør (tjekliste D).

### 3b. Gryden (trin 4): roligt, kort og altid fulgt af det rigtige
Det vigtigste trin i turen, og det sted, hvor en forkert tekst kan blive farlig. Reglerne fra [fakta-ild.md](fakta-ild.md) afsnit 13 og drejebogens spørgsmål 4:
- **Vandet vises, det trykkes ikke frem.** Ingen knap "Vand" og ingen "Se det igen". Efter gættet viser scenen én gang, hvad vand gør, for alle, uanset gættet. Man kan ikke selv hælde vand i, hverken i turen eller i laboratoriet (spørgsmål 3). Det rigtige (låget) er det, man selv gør.
- **Tre dele, man kan følge** (B10, ca. 4 s i alt, står stille under pause), som en lille tekst øverst: "1 Vandet synker ned under olien", "2 Det koger på et øjeblik og bliver til damp", "3 Dampen kaster brændende olie op". Gryden er tegnet i et **snit** (den forreste del af væggen er væk), så man kan se vandet synke (B14: hvorfor, vist i billedet). Så kommer en lille ildkugle, der toner væk, og scenen går tilbage til gryden, der brænder som før, med teksten "Nu med et låg".
- **Roligt:** Ingen lyd ved ildkuglen (heller ikke en dæmpet), ingen rystelse, ingen point, ingen stjerne og intet "✓" i trinet. Ildkuglen er mindre og langsommere end i virkeligheden og fylder ikke scenen ("Ærligt talt"). Med "Reducer bevægelse" (`ROLIG`) står de tre tekster med et stillbillede af hver del, ingen ildkugle, der vokser.
- **Altid fulgt af det rigtige:** Når låget er på, står et lille, roligt kort i scenen (ikke oven i linjen, B18): "**Brand i en gryde:** Læg et låg på. Sluk for varmen. Flyt ikke gryden. Virker det ikke: Få alle ud, og ring 112." Det bliver stående, til man går videre. Skriv "låg", aldrig brandtæppe (fælden).
- **Ingen mængder:** Ingen tekst siger, hvor meget vand eller olie der skal til (fakta-ild afsnit 13: "ingen opskrift eller mængder"). Tallet "2 dl vand til 1 liter olie" fra Wikipedia bruges ikke. "1 liter vand bliver til ca. 1.700 liter damp" er fysik, ikke en opskrift, og står kun bag "Hvorfor gør vand det værre?".
- **`mere`** (bag "Hvorfor gør vand det værre?"): "Olien er flere hundrede grader varm. Vandet er tungere og synker ned under olien, og der koger det på et øjeblik. En liter vand bliver til ca. 1.700 liter damp, og dampen kaster olien op som små dråber, der brænder på én gang."
- **"Næste ›" under vandet** springer til gryden med låget ved siden af (vandet er set), og "Næste ›" før låget lægger låget på (B2).

### 3c. Ildtrekanten i scenen (spørgsmål 2)
- En lille tegnet trekant (SVG, ca. 90 px, `#ildTrekant`) øverst til venstre i scenen, ikke oven i `#ildSkift`, linjen eller fokus (B18). Siderne hedder **Brændstof**, **Oxygen** og **Varme**.
- Den bygges op: Under Så i trin 1 kommer siden "Oxygen", i trin 2 "Brændstof" og i trin 3 "Varme", og så står navnet "Ildtrekanten" under den. Den side, trinet handler om, lyser op et øjeblik, når den kommer.
- **Den afslører ikke svaret:** Trekanten står kun fremme i fasen Så og i "Det så du", ikke mens man gætter (i trin 3 ville to sider og et tomt hul sige "varme"). I trin 4 står den hel under Så: Låget tog oxygenet.
- Farverne: neutrale (hvid streg, den nye side gul et øjeblik). Ikke orange (A7: orange er varme, og det ville give "Varme" en anden farve end de to andre).

### 3d. Fokus og skift
- **Fokus** (B15): trin 1 `glas` (nyt: lyset og hele glasset, også når det står ved siden af), trin 2 `braender` udvidet, så hanen på slangen er med (eller et nyt `hane`), trin 3 `vand` (nyt: tændstikken og vandglasset), trin 4 `gryde` (nyt: kogepladen, gryden, låget og plads over flammen til ildkuglen og `#ildSkift`), "Det så du" `hele`.
- **Skiftene** (B10, B12): `#ildSkift` som i Ild 2. Trin 1 bruger glassets fart (`lys: 0.32`, ca. 3 s). Trin 2 drejer hanen og gør flammen mindre over ca. 2 s (i virkeligheden er den ude på et øjeblik, men det skal kunne ses). Trin 3 ca. 2-3 s med damp. Trin 4 se 3b.
- **Scenen afslører ikke svaret** (tjekliste D): Under gættet i trin 1 står glasset ved siden af lyset, og flammen brænder. Under gættet i trin 4 brænder gryden, og låget ligger ved siden af. Panelet til højre siger intet om slukning, mens man gætter.

## 4. Hvad der skal bygges
**Genbruges uden ændring** ([kode/ild.md](kode/ild.md)): `js/flamme.js`, glasset (`t.glas`, `t.glasMål`), CO₂ (`co2Sky`), tændstikken, `tagVærktøj`, `trinStart(id, opsæt, 'brænder')` med toningen, `sætGas`, `#ildSkift` (`tegnSkift`), Forløb-klodsen (`DEL`, skilte, `fokus`, `mereSpørg`, `opsamling`), røgen (`røgFra`) og panelerne `glas`, `co2`, `brænderLukket` og `vandTændstik` i `js/data/ild.js`.

**Nyt:**
1. **`ILD_3` i `js/data/forloeb/ild.js`** (id `ild3`) og `DEL_3` i `js/ild.js` som `DEL_2`. "↻ Tur" får fire ture (Ild 1, 2 og 3 og knaldgassen), `?forloeb=ild3#ild`, "Din fremgang" (`FORLØB` i `js/data/forloeb/liste.js`), hjælpens `#ildHjælpTur3`, og turen starter af sig selv, når Ild 2 er taget (`starterSelv(ILD_3)`, som Ild 2 efter Ild 1).
2. **Trin 1:** glasset med en ring og et tryk på det (som luftringen i Ild 2). Under Så knappen "Prøv med CO₂" (en `knapper`-getter som "Se NASA's foto ›"): Glasset løftes, lyset tænder (som `tændSelv`, men straks), og CO₂-skyen kommer. Skilt "CO₂ (tegnet: den er usynlig)". `#ildSkift`: "CO₂ skubber luften væk …".
3. **Trin 2: gashanen** på slangen (det eneste nye i 3D ved brænderen): et lille håndtag, der drejer en kvart omgang med `dt`, mens flammen bliver mindre (`brænderFlamme.sæt` med en langsommere fart end laboratoriets 12). Et tryk på hanen og laboratoriets kontakt "Gas" gør det samme (én funktion, `sætGas`).
4. **Trin 3: vandglasset** (et lille glas med blåt vand ved siden af lyset) og en lille sky damp (røgens partikler, hvide og korte). Tændstikken, der dyppes, går ud med `fjern`-lyden (det syder). Laboratoriets "Vand" med tændstikken fremme bruger det samme.
5. **Trin 4: kogepladen, gryden, olien, låget og vandet** (det største nye, PR 2): en kogeplade på bordet med en rød glød, der toner væk, når den slukkes, en gryde i snit med en flade olie, en bred flamme på olien (`lavFlamme` med større bredde, `sod` 1), låget (træk, tryk eller knap) og vandets tre dele (dråber, der synker, bobler af damp, en lille ildkugle af gule prikker og en kort flamme, der toner væk). `LAV_KVALITET`: færre prikker. Står stille under pause. Gryden findes kun i turen (spørgsmål 3).
6. **Trekanten** `#ildTrekant` (3c): SVG i `index.html` i Ilds blok, CSS i Ilds blok i `style.css`, tegnet i `js/ild.js` efter trin og fase.
7. **Ordbogen:** `ildtrekant` (ny): "De tre ting, en ild skal bruge på samme tid: brændstof, oxygen og varme. Tager man én af dem væk, går ilden ud." Ingen andre nye fagord. "Gashane", "kogeplade" og "låg" er almindelige ord.
8. **Kortet "Hvad må man ikke slukke med vand?"** (`ildVand` i `js/data/hvorfor.js`, drejebogen afsnit 5): en vej efter turen og det fjerde spørgsmål i laboratoriets panel (`ILD_KORT`, budgettet er fire). Udkast, der skal faktatjekkes: "**Olie og fedt:** Vandet synker ned, koger og kaster den brændende olie op. Læg et låg på. **Noget med strøm:** Vand leder strøm. Sluk for strømmen, hvis du kan. **Brændende metal**, fx magnesium: Metallet tager oxygenet fra vandet og laver hydrogen, så det brænder endnu mere." Batterier står ikke i kortet (fælden "aldrig vand på batterier": ikke slået op).
9. **Ild 2's vej 2** "Er ild plasma?" bliver "Næste tur: Sluk den! ›" (kortet står stadig i laboratoriets panel), som Ild 1's vej 2 blev til Ild 2.
10. **"Ærligt talt"** får én linje: "Ildkuglen fra gryden er vist mindre og langsommere end i virkeligheden. Og ildtrekanten forklarer ikke al slukning: Pulveret i mange ildslukkere stopper selve reaktionen." **"For nørder"** (kan vente): ildtetraederet (kædereaktionen som fjerde ting, linket til knaldgassen).
11. **Hjælpen til Ild** siger, at der er tre ture med forløb (og knaldgassen), og har stadig sikkerhedslinjen: "Ilden her er tegnet. Rigtig ild er kun noget, du prøver sammen med en voksen." Programmet opfordrer ikke til at prøve noget fra Ild 3 (spørgsmål 3 i drejebogen: kun røgen og skeen).
12. **Tests:** `tests/ild-forloeb3.mjs`, 8-10 tjek: turen starter fra "↻ Tur" og `?forloeb=ild3#ild`, glasset slukker lyset og giver ✓, "Prøv med CO₂" tænder og slukker igen, gashanen slukker brænderen (og kontakten "Gas" følger med), tændstikken i vandet giver ✓, trekanten er skjult i fasen `gæt` og får én side pr. trin, gryden: vandet kører én gang uden en knap til det, låget slukker flammen, kortet med rådene står i scenen (og siger "låg", ikke "brandtæppe"), intet "✓" eller ★ i trin 4, "Næste ›" uden handling virker i hvert trin, "Det så du" har to sider og vejene. Skærmbilleder af hvert trin i fasen `gæt` og Så på 892×412, 844×390 og tablet (tjekliste D). Kun `--ændret`.

**Laboratoriet bagefter** (B7, spørgsmål 3): Glasset, CO₂, gassen og vand på tændstikken findes der allerede. Gryden findes ikke i laboratoriet. **Det bryder B7** ("alt, man har prøvet i forløbet, kan prøves frit i laboratoriet") med vilje: En gryde, man kan hælde vand i igen og igen, bliver til en knap for den største flamme (fakta-ild afsnit 13: "Ingen opgave belønner den største flamme"). Trinet kan tages igen fra "↻ Tur".

**Ingen nye ★** (som Ild 2). Laboratoriets udfordring "Sluk lyset på tre måder" fra drejebogen afsnit 2 kan komme senere, hvis prøven viser, at laboratoriet bliver brugt.

## 5. Ord og fakta, der skal faktatjekkes
Ca. 18 påstande, altså over 15: En Sonnet-hjælpeagent finder kilderne, og Opus vurderer dem (CLAUDE.md, `/faktatjek`). **Gryden (trin 4, kortet med rådene og `ildVand`) tjekkes med effort xhigh** (prompten). Fælderne om Ild læses først.

| Påstand | Kilde i dag | Hvad der skal ske |
|---|---|---|
| Ilden skal bruge brændstof, oxygen og varme. Tages én væk, går den ud | fakta-ild 2 (S, lex.dk "Brandslukning", W "Fire triangle") | "Man slukker den ved at", ikke "al slukning" (fælden) |
| Pulver stopper reaktionen, ikke en af de tre | fakta-ild 2 og 9 (S) | Kun i "Ærligt talt" |
| Under glasset går flammen ud med en god del oxygen tilbage | fakta-ild 2 (U for tallet), E17 punkt 1 | Intet tal. Slå Birk og Lawson (1999) op igen |
| Lysslukkeren lukker for luften | `slukker` i `js/data/ild.js` | Allerede i laboratoriet |
| CO₂ er tungere end luft og skubber luften væk | fakta-ild 9 (S, lex.dk "Slukningsmidler") | Allerede i laboratoriet |
| Lukket gas: flammen går ud næsten med det samme, kun gassen i slangen brænder | Ikke slået op | Ny kilde, eller skriv det mere forsigtigt |
| Et gasblus slukkes ved at lukke for gassen | Almen viden | |
| Vand køler: træet holder op med at lave gas (pyrolyse) | fakta-ild 9 (S) | |
| En tændstik i vand slukkes mest af kølingen, ikke af, at luften er væk | Ikke slået op (RS) | Ny kilde. Ellers ændres svaret på *Oxygenet* til "Begge dele" |
| Olien er flere hundrede grader. Vand er tungere og synker ned | fakta-ild 9 (S, W "Chip pan") | Xhigh |
| 1 liter vand giver ca. 1.700 liter damp | fakta-ild 9 (min udregning, kilderne 1.500-1.700) | Regn efter, skriv "ca." |
| Dampen kaster olien op som dråber, der brænder på én gang | fakta-ild 9 (S, W "Chip pan", "Boilover") | Xhigh |
| Rådene: låg på, sluk for varmen, flyt ikke gryden, ring 112 | fakta-ild 9 (S, Bolius, Beredskabsstyrelsen) | Xhigh. Tjek ordene "Få alle ud" mod Bolius ("Red mennesker og dyr ud") |
| Låg, ikke brandtæppe | fakta-ild 9 og fælden (RS) | Brandtæppet nævnes ikke |
| Vand leder strøm, sluk for strømmen | fakta-ild 9 (S) | `ildVand` |
| Brændende metal tager oxygenet fra vandet og laver hydrogen | fakta-ild 9 (RS) | Ny kilde. Magnesium som eksempel |
| Skovbrande: Brandfolk fjerner brændstoffet med en bred stribe uden træer (brandbælte) | Ikke i fakta-ild | Ny kilde (W "Firebreak"). Til opsamlingen |
| Næsten al ild skal bruge oxygen (krudt har sit eget) | fakta-ild 12, nr. 10 (S) | "Næsten" i opsamlingen |

**Opsamlingen** (B17, siger noget nyt, ikke det, Ild 1, Ild 2 eller knaldgassen siger): *Hvorfor er det spændende?* "Et glas, en gashane, vand og et låg ser helt forskellige ud, men de gør det samme: De tager én af de tre ting væk, og så kan reaktionen ikke køre videre." *Hvad betød det?* "I det små: Næsten al ild skal bruge de samme tre ting, fra en tændstik til et bål. I det store: Når en skov brænder, fjerner brandfolkene brændstoffet. De rydder en bred stribe uden træer, som ilden ikke kan komme over." (Det sidste skal tjekkes.)

**"Det så du"** siger ikke de fire råd igen: De står i kortet i trin 4, lige før.

## 6. PR'er og sessioner
**To PR'er, hver i sin session** (Opus, effort høj, gryden og dens faktatjek gerne xhigh):
- **PR 1: Turen og trekanten.** `ILD_3` med faktatjek af trin 1-3, `DEL_3`, trinene 1-3 (glasset med CO₂, gashanen, vandglasset), trekanten, `ildtrekant` i Ordbogen, starten (↻ Tur, adressen, "Din fremgang", hjælpen), Ild 2's vej og testen. Turen har tre trin, til PR 2 er merget ("Det så du" med opsamlingen fra afsnit 5).
- **PR 2: Gryden.** Kogepladen, gryden i snit, vandets tre dele, låget, kortet med rådene, trin 4, kortet `ildVand`, "Ærligt talt", faktatjekket af gryden med xhigh, tjekkene til trin 4, skærmbilleder (892×412, 844×390 og tablet) og en linje i "Ikke afprøvet".

### Prompt til PR 1 (kopiér)
> Spor: Molekyler. Navngiv chatten "Molekyler · Ild 3, PR 1: turen og trekanten". Læs `docs/plan-ild-3.md` (hele) og "Jeres svar" nederst i den. Tjek i `origin/main`, at det ikke er bygget. Byg PR 1 fra afsnit 6. Læs først: `docs/lige-nu/molekyler.md`, DESIGN.md, `docs/kode/ild.md`, `docs/kode/forloeb.md` og `docs/kode/forloeb-slut.md`, stilguiden B9-B20, tjekliste C, D og F og fælderne om Ild. `/faktatjek` af teksterne i trin 1-3 og opsamlingen (afsnit 5, en Sonnet-hjælpeagent til kilderne), før de skrives ind. Tests: `tests/ild-forloeb3.mjs` og `--ændret`. Til sidst status i sporets fil og PR med merge. Model: Opus, effort høj.

### Prompt til PR 2 (kopiér)
> Spor: Molekyler. Navngiv chatten "Molekyler · Ild 3, PR 2: gryden". Læs `docs/plan-ild-3.md` (afsnit 3b, 4 og 5) og "Jeres svar" nederst, og `docs/lige-nu/molekyler.md` (hvad PR 1 lavede). Byg PR 2 fra afsnit 6. Læs først: `docs/kode/ild.md`, `docs/fakta-ild.md` afsnit 9 og 13, tjekliste D, E og F og fælderne om Ild. Faktatjekket af gryden, rådene og kortet `ildVand` køres med effort xhigh, før teksterne skrives ind. Skærmbilleder af trin 4 i alle faser på 892×412, 844×390 og tablet. Til sidst sporets fil, "Ikke afprøvet", prompten til næste skridt og PR med merge. Model: Opus, effort høj (xhigh til faktatjekket).

## 7. Prøven
Drejebogens tre spørgsmål (afsnit 9): Hvilke tre ting skal en ild bruge? Hvorfor går lyset ud under et glas? Hvad gør du, hvis olien i gryden brænder, og hvorfor ikke vand? Til jer: Virkede gryden rolig, eller blev ildkuglen det, han huskede? Kunne han sige de fire råd bagefter?

## 8. Spørgsmål til jer (min anbefaling står først)
*Ingen af dem er et retningsvalg, men spørgsmål 3 bryder stilguidens B7 med vilje (afsnit 4).*
1. **Titlen:** (a) "Sluk den!", og ildtrekanten er ordet, turen bygger op og ender med (trin 3). (b) "Ildtrekanten" som titel.
2. **Trekanten i scenen:** (a) En lille tegnet trekant, der får én side pr. trin under Så og bliver hel med navnet i trin 3 (skjult, mens man gætter). (b) Kun i trin 3 og "Det så du". (c) Ingen trekant, kun tekst.
3. **Gryden i laboratoriet:** (a) Nej, kun i turen (bryder B7 med vilje, for sikkerhedens skyld). Trinet kan tages igen fra "↻ Tur". (b) Ja, med låget, men uden vand. (c) Ja, med låget og vandet.
4. **CO₂:** (a) Knappen "Prøv med CO₂" under Så i trin 1, så man ser en usynlig gas slukke lyset (det første wow). (b) Kun i laboratoriet. (c) Sit eget trin (fem trin).
5. **Antal PR'er:** (a) To, hver i sin session (afsnit 6). (b) Én stor PR i én session.

## Jeres svar
**3. december 2026 (dialogen efter planen): anbefalingen til spørgsmål 1-4.**
1. **(a)** Titlen er "Sluk den!", og ildtrekanten er ordet, turen ender med i trin 3.
2. **(a)** En lille tegnet trekant i scenen, der får én side pr. trin under Så og bliver hel med navnet i trin 3 (skjult, mens man gætter).
3. **(a)** Gryden findes kun i turen, ikke i laboratoriet (bryder B7 med vilje, sikkerheden).
4. **(a)** Knappen "Prøv med CO₂" under Så i trin 1.
5. Ikke stillet i dialogen (højst fire spørgsmål). **Valgt af Opus (kan ændres):** to PR'er, hver i sin session (afsnit 6).

## Lavet
**PR 1 (3. december 2026, Opus, effort høj): turen og trekanten.** `ILD_3` (tre trin, til PR 2 giver gryden), `DEL_3` i `js/ild.js`, glasset ved siden af lyset med "Prøv med CO₂", gashanen på slangen, glasset med vand og dampen, trekanten `#ildTrekant`, `ildtrekant` i Ordbogen, starten (↻ Tur med fire ture, `?forloeb=ild3#ild`, "Din fremgang", hjælpen, af sig selv efter Ild 2), Ild 2's vej 2 og testen `ild-forloeb3` (12 tjek). Faktatjekket: [fakta-ild/faktatjek-forloeb3.md](fakta-ild/faktatjek-forloeb3.md). Kode: [kode/ild-ture.md](kode/ild-ture.md).

**PR 2 (3. december 2026, Opus, effort høj, faktatjekket xhigh): gryden.** Trin 4 `gryde` i `ILD_3`, gryden i `js/ild/gryde.js` (kogepladen, gryden, olien, tre flammer, låget, vandets tre dele og ildkuglen), kortet med rådene `#ildRåd`, kortet `ildVand` (vej 2 og det fjerde kort i laboratoriet), kernesætningens tredje sætning, "Ærligt talt", hjælpen og testen `ild-forloeb3` (14 tjek). Faktatjekket: [faktatjek-forloeb3.md](fakta-ild/faktatjek-forloeb3.md), afsnittet "PR 2". Kode: [kode/ild-ture.md](kode/ild-ture.md).

**Valgt af Opus i PR 2 (kan ændres af jer):**
- **Rettet efter faktatjekket:** "Låget lukker for oxygenet" (ikke "tager væk"), "til gryden er kølet helt af", og kortet i scenen siger nu også "brug aldrig vand", "Er ilden for stor, eller går den ikke ud" og "luk døren" (fem råd i tre korte sætninger i stedet for fire). Kortet `ildVand` siger "vand fra hanen" og fik en tydeligere sætning om metal, og tørt sand står i nørd-teksten. Ingen linje om stearin (Bolius anbefaler vand til dekorationer).
- **Grydens forreste halvdel er gennemsigtig** i stedet for skåret væk (et snit): Så passer låget, som er helt, og man kan stadig se vandet synke og boblerne. "Ærligt talt" siger det.
- **"Næste ›" i trin 4 er ét tryk** (klodsen kan kun vise handlingen én gang pr. trin): Før vandet viser det vandet og lægger så låget på. Under vandet springer det vandet over og lægger låget på. Planen havde to tryk.
- **Et tryk på låget, mens man gætter,** starter vandet (det vises altid først). Låget kan ikke trækkes, kun trykkes på eller lægges på med knappen "Læg låget på".
- **Under Så er der ingen knapper:** intet "Løft låget" (låget skal blive på). Intet "✓" i trinet (klodsen har fået `mærke: false`), ingen lyd i vandet og ved ildkuglen, og låget giver kun et klik.
- **Wow-runden (stilguiden C1):** Wow-øjeblikket er ildkuglen i del 3: Den skal være tydelig, men rolig og lille. Før: et par svage, grønlige klatter, et overbelyst låg, der lignede en tallerken, og bobler, der næsten ikke kunne ses. Efter: en orange ildkugle med en lys kerne (`kerne`) og et kort, varmt lys på bordet (`kugleLys`), et mørkere låg, der hælder bagud, og større bobler. Med `ROLIG` står de tre dele som stillbilleder, og ildkuglen er små dråber, der ikke vokser. Med `LAV_KVALITET` færre prikker. Skærmbillederne er taget på 1024×768, 892×412 (også med "reducer bevægelse") og 844×390.
- **Vandet hældes fra en lille kop** over gryden (så man ser, hvor det kommer fra), og dråberne er blå. Ildkuglen har et kort, varmt lys på bordet. Teksten øverst: "1 · Vandet synker ned under olien", "2 · …", "3 · …", "Nu med et låg", "Låget lukker for luften …", "Ilden gik ud" og "Kogepladen: slukket".

**Valgt af Opus i PR 1 (kan ændres af jer):**
- **Rettet efter faktatjekket:** Gashanen giver "Går hurtigt ud" (ikke "næsten med det samme", og ikke "kun den sidste gas i slangen", som ikke er fundet i en kilde). Svaret på "Oxygenet" i trin 3 er "Lidt, for vandet og dampen holder luften væk. Men det vigtigste er varmen". Brandbæltet er en stribe, "som ilden har svært ved at komme over".
- **Kortere for telefonen (844×390):** Spørg i trin 1 er "Hvad sker der med flammen, når glasset kommer over lyset?" (skiltet "Glasset" viser glasset), gættene er korte ("Brænder videre", "Går straks ud", "Bliver mindre og går ud"), og gættene står `alene` i alle tre trin, så linjen ikke ruller.
- **Knappen hedder "Luk gashanen"** (samme ord som skiltet og gør, B9), ikke "Luk for gassen". Under Så: "Åbn gashanen" (og luk igen), og i trin 3 "Ny tændstik".
- **Et "Hvorfor …?" i trin 1 og 3** (B20), ikke i trin 2, som er let: "Hvorfor gik den ud med oxygen tilbage?" og "Hvorfor tager vand varmen?".
- **Så i trin 3** er kortet til "Det sydede, og flammen gik ud: Vandet tog varmen. Ilden skal bruge brændstof, oxygen og varme. Det hedder ildtrekanten." Træet, der holder op med at lave gas, står bag "Hvorfor tager vand varmen?".
- **Glasset går hurtigere ud** (også i laboratoriet): Målt tog det ca. 9 s fra glasset var nede, ikke ca. 3 s, som koden skrev. Nu ca. 3,3 s (`GLAS_SLUK`).
- **Gashanen går ud over ca. 2,3 s**, også med kontakten "Gas" i laboratoriet (én funktion, `sætGas`). "Ærligt talt" siger, at det går hurtigere i virkeligheden.
- **Glasset med vand står også i laboratoriet,** når tændstikken er fremme ved stearinlyset, og "Vand" sender tændstikken ned i det (B7).
- **Skiltene peger, ingen ekstra ring:** Glasset, gashanen og vandet har skilte med samme ord som gør, som luftringen i Ild 2.
- **Kernesætningen har to sætninger i PR 1.** Sætningen om gryden kommer med trin 4 i PR 2. Vejene efter turen er "Leg med flammen" og "Se, hvor varmen kommer fra" (knaldgassen, testen `forloeb` kræver to veje), til PR 2 giver kortet "Hvad må man ikke slukke med vand?".
