# Plan: Ild 2, "Flammens form og farve"

*Skrevet 2. december 2026 af Opus (spor Molekyler) efter jeres go til en plan. **Ingen kode før jeres go til planen.** Bygger på [drejebog-ild.md](drejebog-ild.md) afsnit 4, [E17-noterne](fable/E17-ild-noter.md) punkt 2 og 6, [prøven 1. december](proeven-svar-2026-12.md) afsnit 2, [retning.md](retning.md), [stilguide.md](stilguide.md) og tjekliste D. Afløser byggedelen i [prompt-ild-2.md](prompt-ild-2.md) fra 19. november. Spørgsmålene står til sidst.*

## 1. Det, der er sket siden prompten fra 19. november
- **Ild 1 er prøvet to gange og godkendt** (28. november og 1. december): "det var egentlig fint, så du skal ikke ændre en masse". Det eneste fund 1. december var, at partnerbyttet gik for hurtigt. Det er nu ét bytte ad gangen (PR #536). **Lære til Ild 2:** Et skift, trinet handler om, skal kunne følges (B10): Flammen, der bliver blå, og flammen, der bliver en halvkugle, glider over ca. 3-4 s med en lille tekst, ikke på et øjeblik.
- **Knaldgassen** var "ikke helt så tilgængelig". Lære: Ild 2 skal ligge på Ild 1's niveau (konkrete ting, skilte i scenen, korte Så), ikke knaldgassens (måler og regnskab).
- **Før-linket virker nu i samme del** (PR #542). Ild 2 kan få `før: 'Hvad brænder egentlig?'` uden ny kode.
- **Stilguiden har fået B9-B20** siden prompten: skilte i scenen, `om`, `opsamling`, `mereSpørg`, `fokus`, "✓" pr. trin og kortet "Det så du". Planen nedenfor følger dem.
- **Overlap, der skal ryddes:** Ild 1's vej "Hvorfor er flammen gul?" (kortet `ildGul`) giver svaret på Ild 2's første gæt. Når Ild 2 findes, bliver den vej til "Næste tur: Flammens form og farve ›" (kortet bliver i laboratoriet). Ellers siger to steder det samme (B17).

## 2. Kernesætning og wow
**Kernesætning** (drejebogen, med "halvkugle" i stedet for "kuppel", så den passer med billedteksten): "Det gule lys er glødende sod, og det blå kommer fra selve reaktionen. Flammen peger opad, fordi varm gas stiger op. I vægtløshed bliver den en lille blå halvkugle."

**Det første wow** (C1): Flammen, der langsomt synker sammen til en blå halvkugle, og bagefter NASA's rigtige foto, der ser ud præcis sådan. **Det, han fortæller en ven:** "På en rumstation er en flamme en lille blå halvkugle."

## 3. Trinene (gæt, gør, så)
Fire trin og "Det så du", ca. 4 minutter. Alle trin står ved bordet, som findes. **Min anbefaling er at bytte trin 3 og 4 fra drejebogen** (spørgsmål 1): Først luftstrømmen på Jorden, så rumstationen. Så kan Så i rumtrinnet bygge på det, man lige har set ("prikkerne står stille"), og turen slutter med sit wow og fotoet.

| Trin | Spørg (først hvad der sker) | Gæt | Gør (ring eller skilt i scenen) | Så (resultat, hvorfor, navn) |
|---|---|---|---|---|
| 1 `gul` | "Lyset brænder med en gul flamme. Hvad er det gule lys?" | *Lys fra varm luft* / *Glødende korn* / *Brændende gas* (noterne punkt 2, ikke "den varmeste del") | "Hold skeen ind i den gule del." Skilt "Den gule del" | "Skeen blev sort. Det er sod: bittesmå korn af kulstof. Inde i flammen er de så varme, at de gløder gult, som tråden i en gammel glødepære." Ord: **sod**. `mereSpørg` "Hvorfor ryger lyset ikke sort?": Ude i kanten møder kornene oxygen og brænder til CO₂ |
| 2 `luft` | "Det her er en gasbrænder. Ringen forneden lukker luft ind i gassen, før den brænder. Hvad sker der med mere luft?" | *Flammen bliver større og gulere* / *Flammen bliver blå* / *Flammen går ud* | "Tryk på luftringen for at lukke mere luft ind." Skilt "Luftringen", knap "Mere luft" i linjen (som pustet i Ild 1) | "Flammen blev blå og mindre, og den sodede ikke. Gassen fik oxygen nok, før den brændte, så der blev ingen sod. Det blå lys kommer fra molekyler, der lige er dannet i reaktionen." |
| 3 `op` | "En flamme peger altid opad. Hvorfor?" | *Varm gas er let og stiger op* / *Flammen søger op mod oxygen* / *Vægen peger opad* | "Tryk på flammen for at se luften." Prikker: orange "Varm gas" op over flammen, hvide "Kold luft" ind forneden og fra siderne. Én prik har en ring, så man kan følge den | "Den varme gas er ca. fem gange så let som luften og stiger op. Kold luft med frisk oxygen strømmer ind forneden. Strømmen trækker flammen op i en spids." |
| 4 `rum` | "På en rumstation er der ingen op og ned. Hvad sker der med flammen?" | *Den går ud* / *Den bliver rund og blå* / *Den er som før* | "Slå tyngdekraften fra." Knap "Rumstation" i linjen | "Flammen blev en lille, blå halvkugle. Uden op og ned stiger den varme gas ikke, så prikkerne står næsten stille, og frisk luft kommer kun langsomt ind fra alle sider. Flammen brænder roligt og næsten uden sod." Under Så: "Se NASA's foto ›" |
| Det så du | Kernesætningen, `opsamling` (afsnit 5) og vejene: "Leg med flammen" (fyldt), kortet om luft og kulilte (spørgsmål 4) | | | |

- **Svar på gættene** (B4, alle ærlige): fx trin 4 "Den går ud": "Ikke med det samme. På rumstationen Mir brændte stearinlys i op til 45 minutter." Det dækker udfordringen fra prompten som tekst, uden ★.
- **Introduktionen** (`om`): "hvorfor en flamme er gul, blå og spids". **`før`:** "Hvad brænder egentlig?" i samme del.
- **Fokus** (B15): trin 1 `ske`, trin 2 et nyt `braender`, trin 3 og 4 `flamme`, "Det så du" `hele`.
- **Scenen afslører ikke svaret** (tjekliste D): Prikkerne i trin 3 kommer først efter tryk, og panelet "På en rumstation" står ikke fremme under gættet i trin 4.
- **Panelet og ★:** Højre panel er som i Ild 1 under turen. Ingen nye ★ (spørgsmål 3).

## 4. Hvad der skal bygges
**Genbruges uden ændring** ([kode/ild.md](kode/ild.md)): `js/flamme.js` (`sod`, `tyngde` glider med `dt`), skeens zoner og sod (`skeZone`, `skeSkridt`), gasbrænderen med luftringen, kontakten "Rumstation", Forløb-klodsen (`DEL`, `trinStart`, `tagVærktøj`, skilte, `visFærdig`), panelerne `sod`, `brænderLidt/Noget/Meget` og `rum` i `js/data/ild.js`.

**Nyt:**
1. **`ILD_2` i `js/data/forloeb/ild.js`** og en `DEL` for den i `js/ild.js` (ligesom knaldgassen har sin, med "↻ Tur" som valg mellem tre ture). Fremgangen i "Din fremgang" (`ud.ild`, `slags: 'ture'`).
2. **Langsomme skift** (B10, prøven): `sæt(…, fart)` findes. Luftringen i tre tryk (lidt → noget → meget, ca. 1 s hver), og tyngden fra 1 til 0 over ca. 3-4 s med en lille tekst midt i scenen ("Ingen op og ned …"). Står stille under pause.
3. **Luftstrømmen** (trin 3 og 4, det eneste nye i 3D): et lille punktsystem i `js/ild/bord.js` som kredsløbets prikker (`KREDS`), ca. 30 prikker, der følger en enkel strøm om flammen: ind forneden og fra siderne, op over spidsen. Farten ganges med `tyngde`, så de står næsten stille i vægtløshed (det er hele pointen). Én prik har en ring og et skilt. `LAV_KVALITET`: færre prikker. Farverne: orange for varm gas (A7: orange er varme), hvide for kold luft (lyseblå betyder "det, du kan gøre").
4. **NASA's foto** (trin 4, B14 og Retningen 7 "Hvordan ved vi det?"): knappen "Se NASA's foto ›" under Så åbner fotoet over scenen, som man selv har åbnet (A6). Billedtekst: "NASA: Til venstre et stearinlys på Jorden (1g), til højre i vægtløshed (µg). Flammen bliver en blå halvkugle." Genbrug fotovisningen fra Gåderne (`js/gaader/storfoto.js`, zoom og "Luk") i stedet for at bygge en ny (Retningen: én udgave af hver klods). Den er bundet til `#gaader` og skal have en `vært`. Det rører Gåders fil: testen `gaader` køres med.
5. **Ordbogen:** `sod` (ny). "Vægtløshed" forklares i teksten ("ingen op og ned") og bliver ikke et fagord.
6. **Et nyt kort** (spørgsmål 4): "Hvorfor skal en gasflamme have luft nok?" med link til kulilte i Molekyler (drejebogen afsnit 5).
7. **Ild 1:** vejen `ildGul` bliver "Næste tur: Flammens form og farve ›" (afsnit 1).
8. **Tests:** `tests/ild-forloeb2.mjs`, 6-8 tjek: turen starter fra "↻ Tur" og `?forloeb=ild2#ild`, skeen i den gule del giver sod og ✓, tre tryk på luftringen giver `sod` under 0,2, prikkerne bevæger sig på Jorden og næsten ikke i vægtløshed (står stille under pause), fotoet åbner og lukker, "Det så du" har to sider og vejene, "Næste ›" uden handling virker i hvert trin. Kun `--ændret` (og `gaader`, fordi `storfoto.js` ændres).

**Billedet og licensen:**
- **Kilde:** NASA, "Candle Flame – 1g vs Microgravity", nasa.gov (image-article), 30. april 2020. Filen er `https://www.nasa.gov/wp-content/uploads/2023/03/candle_flames.gif` (1041 × 812, 794 KB). **www.nasa.gov er åben i miljøet** (hentet og set 2. december). images-assets.nasa.gov giver 403, men den skal ikke bruges.
- **Licens:** NASA's billeder er offentligt ejede (public domain), men NASA nævnes som kilde, og NASA's logo må ikke bruges, så det ligner, at NASA står bag (NASA's retningslinjer for medier). Siden siger "NASA" som kilde og nævner ikke, hvilket forsøg det højre billede er fra. **Billedteksten siger derfor ikke "Mir"**, kun "i vægtløshed". Sidens egen tekst siger "spherical", men billedet viser en halvkugle (noterne punkt 6): Billedteksten siger "halvkugle".
- **Fil:** `billeder/ild/rumflamme.jpg` (ca. 900 px bred, ca. 80-120 KB, langt under 1 MB for en skærm) og `billeder/ild/KILDER.md` med kilde, dato, adresse og licens (som `billeder/solsystem/KILDER.md`). Hentes først, når knappen trykkes. En linje i [foer-vi-deler.md](foer-vi-deler.md) og NASA nævnt i hjælpen til Ild.

## 5. Ord og fakta, der skal faktatjekkes
Ca. 12 påstande, så byggesessionen tjekker selv (CLAUDE.md: op til ca. 15). Fælderne læses først ([straom-lys-ild-venus.md](erfaringer/fakta-faelder/straom-lys-ild-venus.md), Ild-afsnittet). Det meste står allerede med kilde i [fakta-ild.md](fakta-ild.md) afsnit 5, 6 og 10 og i [faktatjek-bordet.md](fakta-ild/faktatjek-bordet.md).

| Påstand | Kilde i dag | Hvad der skal ske |
|---|---|---|
| Det gule lys er glødende sod, korn af kulstof, som glødetråden i en pære | fakta-ild 6 (S) | Ingen "varmest"/"koldest" (fælden) |
| Kornene brænder til CO₂ i kanten | fakta-ild 6 (RS) | Slå "Candle" op igen |
| Luft nok: ingen sod, blå og varmere | fakta-ild 6, faktatjek-bordet (OK) | Ingen tal på temperaturen |
| Det blå lys kommer fra molekyler, der lige er dannet (CH og C₂), ikke varmelys | fakta-ild 6 (S) | CH og C₂ kun i "For nørder" |
| Varm gas ca. fem gange så let som luften | fakta-ild 5 (egen udregning, 0,18) | Regn efter (ideal gas, 1.400 °C mod 20 °C), skriv "ca." |
| Kold luft strømmer ind forneden og fra siderne | fakta-ild 5 (S) | |
| I vægtløshed: lille, blå halvkugle, næsten ingen sod, luft kun langsomt ind | NASA 2020, NTRS 20010074076 (OK) | "Halvkugle", ikke "kugle" (fælden) |
| De første sekunder var flammen gul | NTRS 20000005087 (S) | Kun i "Ærligt talt", hvis den skrives |
| Mir 1996, op til 45 minutter | NTRS 20000005087 og 19970020585 (OK) | Svaret på gættet "Den går ud" |
| I vægtløshed bliver røgen hængende ved kilden | NTRS 20170007283 (S) | Til opsamlingen |
| Gasblus i køkkenet brænder blåt, fordi gassen får luft nok | fakta-ild 6 (S) | |
| For lidt luft giver sod og kulilte | Ikke i fakta-ild | Ny kilde (kortet, spørgsmål 4). Rolig tone, sikkerhedsafsnittet (fakta-ild 13) |

**Opsamlingen** (B17, siger noget nyt): *Hvorfor er det spændende?* "Flammens form kommer ikke fra ilden selv, men fra luften omkring den. Det er tyngdekraften, der hele tiden giver flammen frisk luft." *Hvad betød det?* "I det små: Det gule og det blå lys kommer fra to forskellige ting, glødende korn og nye molekyler. I det store: På en rumstation stiger røg ikke op til loftet. Den bliver hængende, til ventilatorerne tager den, så en brand derude opdages på en anden måde end hjemme." (Det sidste skal tjekkes: NTRS 20170007283.)

**"Ærligt talt"** får én linje: "Prikkerne er tegnet. Den rigtige luft strømmer i hvirvler, og du kan ikke se den."

## 6. PR'er og sessioner
**To PR'er, hver i sin session** (Opus, høj effort, tekster med fakta og ny 3D):
- **PR 1: Turen.** `ILD_2` med faktatjek, `DEL` og trinene 1, 2 og 4 med det, der findes (langsomme skift, skilte, fokus), "Det så du", `sod` i Ordbogen, Ild 1's vej, testen. Trin 3 og prikkerne i trin 4 venter på PR 2 (trin 3 står med "Næste ›" og teksten, eller turen har kun tre trin, til PR 2 er merget).
- **PR 2: Luftstrømmen og fotoet.** Prikkerne i `js/ild/bord.js`, trin 3, prikkerne i trin 4, NASA's foto med `KILDER.md`, `storfoto.js` med `vært`, kortet om kulilte, tjekkene til det nye, skærmbilleder på telefon på langs og tablet, en linje i "Ikke afprøvet" og prompten til Ild 3.

Kan også være én session med to PR'er efter hinanden, hvis I hellere vil det: Det er det samme arbejde, men en ny session til PR 2 sparer tokens (CLAUDE.md).

### Prompt til PR 1 (kopiér)
> Spor: Molekyler. Navngiv chatten "Molekyler · Ild 2, PR 1: turen". Læs `docs/plan-ild-2.md` (hele, den er kort) og "Jeres svar" nederst i den. Tjek i `origin/main`, at det ikke er bygget. Byg PR 1 fra afsnit 6. Læs først: `docs/lige-nu/molekyler.md`, DESIGN.md, `docs/kode/ild.md`, `docs/kode/forloeb.md` og `docs/kode/forloeb-slut.md`, stilguiden B9-B20, tjekliste C, D og F, og fælderne om Ild. `/faktatjek` af alle tekster (afsnit 5), før de skrives ind. Tests: `tests/ild-forloeb2.mjs` og `--ændret`. Til sidst status i sporets fil, en linje i "Ikke afprøvet" og PR med merge. Model: Opus, effort høj.

### Prompt til PR 2 (kopiér)
> Spor: Molekyler. Navngiv chatten "Molekyler · Ild 2, PR 2: luftstrømmen og fotoet". Læs `docs/plan-ild-2.md` og "Jeres svar" nederst, og `docs/lige-nu/molekyler.md` (hvad PR 1 lavede). Byg PR 2 fra afsnit 6. Læs først: `docs/kode/ild.md`, tjekliste D, E og F og `docs/erfaringer/` om partikler og billeder. Hent NASA's foto fra den adresse, der står i afsnit 4 (www.nasa.gov er åben), og lav `billeder/ild/rumflamme.jpg` og `billeder/ild/KILDER.md`. `storfoto.js` ændres kun med en `vært`, og testen `gaader` køres med. Skærmbilleder af trin 3 og 4 på 892×412 og tablet. Til sidst: sporets fil, "Ikke afprøvet", prompten til Ild 3 "Sluk den!" (drejebogen afsnit 4, med vand på tændstikken, ikke på lyset, og gryden vist roligt) og PR med merge. Model: Opus, effort høj.

## 7. Spørgsmål til jer (min anbefaling står først)
*Ingen af dem er et retningsvalg: Ild 2 er et forløb i en del, der findes, og bryder ingen regel i Retningen eller stilguiden.*
1. **Rækkefølgen af trin 3 og 4:** (a) Først "Hvorfor peger flammen opad?" med luftstrømmen, så rumstationen til sidst med NASA's foto. Rumtrinnet kan så bruge prikkerne, og turen slutter med sit wow. (b) Som drejebogen: rumstationen først, så luftstrømmen, når tyngdekraften slås til igen.
2. **NASA's foto:** (a) En knap "Se NASA's foto ›" under Så i rumtrinnet, der åbner fotoet stort (Gådernes fotovisning). (b) Fotoet står af sig selv ved siden af flammen i trin 4. Det dækker scenen uden at man har bedt om det (A6). (c) Kun i "Vil du vide mere?" i laboratoriet.
3. **★-udfordringer:** (a) Ingen nye i Ild 2. Mir og de 45 minutter står i svaret på et gæt. (b) "Lav flammen blå" som ★ i laboratoriet. (c) Mir-udfordringen med tidsknappen (mere at bygge).
4. **Kortet om kulilte** som vej efter turen ("Hvorfor skal en gasflamme have luft nok?" → kulilte i Molekyler): (a) Ja, roligt skrevet, med ny kilde. Det er drejebogens plan (afsnit 5), og det binder Kemi sammen. (b) Nej, vejene er kun laboratoriet og Ild 1.
5. **Antal PR'er:** (a) To, hver i sin session (afsnit 6). (b) Én stor PR i én session.

## Jeres svar
**Jeres go 2. december 2026 (gennem orkestratoren): ja til alle anbefalingerne i afsnit 7.**
1. **(a)** Først "Hvorfor peger flammen opad?" med luftstrømmen som trin 3, så rumstationen og NASA's foto som trin 4.
2. **(a)** En knap "Se NASA's foto ›" under Så i rumtrinnet, der åbner fotoet stort.
3. **(a)** Ingen nye ★ i Ild 2.
4. **(a)** Ja til et roligt kort om luft og kulilte bagefter, med link til kulilte i Molekyler.
5. **(a)** To PR'er, hver i sin session. Effort xhigh er tilladt, fordi fakta, 3D (flammen) og UI/UX skal være rigtige første gang.

**PR 1 er lavet (2. december 2026, Opus xhigh):** turen med trinene 1 (sod), 2 (luftringen) og rumstationen, der er trin 3, til PR 2 sætter luftstrømmen ind før den. Status og det, PR 2 skal vide, står i [lige-nu/molekyler.md](lige-nu/molekyler.md). Faktatjekket: [fakta-ild/faktatjek-forloeb2.md](fakta-ild/faktatjek-forloeb2.md). **Valgt af Opus (kan ændres):** Ild 2 starter af sig selv, når Ild 1 er taget (til den er taget eller sprunget over). Kortet `ildGul` står ikke i laboratoriet (det ville være et fjerde spørgsmål i panelet og sige det samme som panelerne "Sod" og "Luft nok"), men det findes stadig i `js/data/hvorfor.js`. Gasbrænderens knap hedder "Mere luft" (gør: "Tryk tre gange på Mere luft"), og et tryk på luftringen i scenen gør det samme.

**PR 2 er lavet (3. december 2026, Opus xhigh):** trin 3 `op` (luftens prikker med en ring, skiltene "Kold luft" og "Varm gas"), prikkerne i trin 4 (næsten stille i vægtløshed) og "Se NASA's foto ›" under Så, NASA's foto i `billeder/ild/` med `KILDER.md`, `storfoto.js` med `vært`, kortet om luft og kulilte som vej 3 med linket til "Del elektroner" i Molekyler og testen `ild-forloeb2` (13 tjek). Faktatjekket står i [fakta-ild/faktatjek-forloeb2.md](fakta-ild/faktatjek-forloeb2.md). **Valgt af Opus (kan ændres):** Trin 3 og 4 har det samme fokus (`luft`, så prikkerne og flammen står samme sted), ikke `flamme`. Trin 3 har knappen "Vis luften" i linjen (et tryk på flammen gør det samme). Tallet "ca. fem gange så let" står under "Hvorfor er varm gas lettere?" (Så blev for lang), og "Ærligt talt" siger ikke "hvirvler" (gassen ved et stearinlys stiger jævnt, W "Flame"). Prompten til Ild 3 står i [prompt-ild-3.md](prompt-ild-3.md).
