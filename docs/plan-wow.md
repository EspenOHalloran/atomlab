# Plan: Mere wow i 3D-scenerne (eftersynet 4. december 2026)

*Lavet i Småting af Opus efter jeres ønske 3. december 2026 ("Generelt må der gerne skrues lidt op for wow i 3D-animationerne") og orkestratorens prompt ([prompt-wow-eftersyn.md](prompt-wow-eftersyn.md)). Kun et eftersyn og en liste, ingen kode. Byggeriet sker ét go ad gangen, én del pr. PR (stilguiden C1, tjekliste E).*

## Sådan blev der set
- Alle 15 dele og alle 31 fænomener i Kosmos og Solsystemet blev fotograferet på pc (1920×940) og tablet (1024×768) med fuld grafik. Wow-øjeblikkene blev fremkaldt (et atom bygget, kædereaktionen startet, 3.000 elektroner skudt, "Vis mig" i Stjerneovnen og Reaktoren), og de ting, der bevæger sig, blev "filmet" som 4-5 billeder med mellemrum: Big Bang, Ny stjerne, Supernova, Betelgeuse, Kilonova, Tyngdebølger, Hvid dværg, Ormehul og Solstorm.
- **Ærlig begrænsning:** Testbrowseren har intet grafikkort og når kun få billeder i sekundet, så animationerne kører i slowmotion, og farver og glød kan se anderledes ud på jeres skærme. Lange forløb er kun set i nogle få billeder. Det, jeg siger om "glat" og "hurtigt", skal derfor ses efter på tabletten.
- **Det, der allerede er wow, og som ikke står på listen:** Sort hul (lysbøjningen), Mars, Jupiter, Jorden, Solstorm, Supernovaens eksplosion, Pulsar, Kvasar, Reaktorens spaltning (kernen strækkes, chokbølgen og "ca. 200 MeV"), atomerne i Værkstedet (glødende elektroner og konfetti, når et grundstof bliver opdaget), stearinlyset i Ild og Batteriet (lige poleret i tre PR'er).

## De 6 steder, sorteret efter værdi (mest wow for mindst arbejde først)
| # | Del | Hvad man ser i dag | Hvad der kunne gøre det til wow | Ydelse og tablet | Sværhed |
|---|---|---|---|---|---|
| 1 | **Tyngdebølger** (Kosmos) | To små lilla ringe på en flad dug. Bølgerne i dugen kan næsten ikke ses på tabletten, og sammensmeltningen er et kort, lille lilla glimt. Kun grafen nederst viser chirpet tydeligt. | Bølgetoppene får deres egen lyse farve (kun bølgen, ikke brøndene), så man ser ringene fare ud over dugen, hurtigere og tættere mod slutningen. Ved sammensmeltningen et stærkere glimt og én tydelig ring, der løber hen over dugen og rammer detektoren i samme øjeblik, armene trækkes. Kameraet lidt lavere over dugen. | Næsten gratis: Dugen regnes allerede punkt for punkt i JS (`gitterDug`, med færre linjer på touch), og farven sættes allerede pr. punkt. Glimtet bruger de fælles effekter. | Lav |
| 2 | **Kvantefysik**, bænken med dobbeltspalten (Atomer, status prøve) | En grå bænk som en tegning fra et CAD-program. Elektronerne lander som små, flade, lyseblå prikker på en mørk væg. Striberne kommer frem, men intet sker i det øjeblik, en prik lander. | Bagvæggen bliver en rigtig detektorskærm: Hver elektron lander med et lille glimt, der falmer til en blivende prik (sådan så det ud i Tonomuras forsøg fra 1989), og de tætte striber gløder blødt, så man ser mønstret vokse frem. Et svagt skær ved elektronkanonen, når den skyder. Banen tegnes stadig ikke ("På vejen: en bølge (tegnes ikke)" bliver). | Billigt: Prikkerne findes (`PointsMaterial`, med et loft over antallet). Kun de nye prikker skifter farve. Gløden i striberne kommer fra den fælles glød. | Lav til middel |
| 3 | **Stjerneovnen**, den første fusion (Kernerne) | Røde kugler i en orange dis. Når to protoner smelter sammen, kommer et lille glimt og "+1,44 MeV" i gul tekst, som er svær at se midt i mængden. Energitallet stiger, men selve øjeblikket går let forbi. | Den første fusion i en runde bliver et øjeblik: et kort sekund i slowmotion, et kraftigt glimt, en ring og en gammastråle og en neutrino, der farer væk med hale (de fælles effekter fra `js/effekter.js`, som Reaktoren bruger). Disen lyser kort op. Med `ROLIG` intet slowmotion. | Lavt: et par sprites og haler fra de fælles effekter, kun ved en fusion. | Lav til middel |
| 4 | **Kilonova** (Kosmos) | En flot opbygning (to stjerner, der kredser tættere og tættere), men eksplosionen bliver til én overbelyst hvid-lyserød klat med en "tegneserie-kant". Koden har allerede blåt stof mod polerne, rødt ved ækvator og guldglimt, men på billedet løber det sammen i hvidt. | Mindre overbelysning, så man ser det blå stof fare ud mod polerne og det røde ved ækvator, og så guldglimtene funkler i skyen (navnet "Guld" kort ved et af dem). Skyen skifter langsomt fra blå til rød, som den rigtige kilonova i 2017 gjorde på få dage (står allerede i "Vil du vide mere?"). | Bedre end i dag: Den store, gennemsigtige klat, der lægges oven på sig selv mange gange, er det dyreste på tabletten. Mindre af den gør det lettere. | Middel |
| 5 | **Reaktoren**, kædereaktionen | Et gitter af grøngule kugler (urankernerne) og hvide glimt hist og her. Neutronerne er små prikker uden hale, så man ser ikke kæden brede sig. Det blå lys i vandet findes, men er svagt. | Hver spaltning sender to brudstykker og 2-3 neutroner ud med korte haler, så man kan følge kæden fra kerne til kerne. Det blå lys (Tjerenkov-lyset, det er ægte) fylder hele tanken, når effekten stiger, og falder, når stavene går ned. | Lavt til middel: haler fra de fælles effekter, med et loft over antallet (lavere på touch). | Middel |
| 6 | **Ny stjerne** (Kosmos) | Skyen er spredte, flade prikker (som konfetti mere end gas). Den unge stjerne med jetstrålerne er flot, men bagefter står en lille gul stjerne i en tynd sky, og slutningen virker flad. | Skyen bliver glødende gas (bløde, mørkerøde skyer, der lyses op indefra), skiven kan ses skråt, og til sidst blæser stjernens vind og lys resten af skyen væk, så stjernen står klar og ren. Ingen eksplosion, når fusionen tænder: Den tænder langsomt i virkeligheden. | Middel: bløde sprites oven på hinanden er dyre på tabletten. Færre og mindre med `LAV_KVALITET`. | Middel |

**Set, men ikke på listen** (lavere værdi eller allerede ærligt, som det er): Big Bang starter som en glødende kugle (kortet "Var Big Bang en eksplosion?" forklarer det, og tågen letter i trin 5). Uranus og Neptun er flade, blågrønne kugler, men Uranus er næsten uden mønstre i almindeligt lys (Voyager 2). Saturns ringe er blege, men bygger på Cassinis måling. Årstider og Tid har små kloder i et stort, tomt billede (de er tegninger af en idé). Værkstedet og Molekyler starter med en tom scene, men Værkstedets forløb starter selv, og det første atom er et wow.

## Fysikken skal stadig være ærlig
- **Tyngdebølger:** "Ærligt talt" siger allerede, at bølgerne er tegnet enormt store. Bliver de tydeligere, skal den sætning blive.
- **Kvantefysik:** Glimtet er der, hvor elektronen bliver målt, og det er sådan, en rigtig detektor viser det. Vejen gennem sprækkerne må ikke tegnes som en kugle, der flyver.
- **Stjerneovnen:** Ringen er et tegn på energien, der bliver sluppet fri, ikke en rigtig bølge. Det skrives i nørd-teksten, og slowmowet siges ærligt ("tiden er sat ned").
- **Kilonova:** Blå mod polerne og rød ved ækvator følger den mest udbredte forklaring på kilonovaen fra 2017. Antallet af guldglimt er ikke et mål for, hvor meget guld der bliver lavet.
- **Reaktoren:** 2-3 neutroner pr. spaltning (2,4 i gennemsnit for uran-235) og det blå lys er rigtigt. Farten er sat ned (står allerede i delen).
- **Ny stjerne:** Ingen "eksplosion", når fusionen tænder. At vinden blæser skyen væk, sker over meget længere tid, end animationen viser, og det står i "Ærligt talt".

## Forslag til PR'er
Én del pr. PR, Opus med effort høj (ingen af dem kræver en ny shader, så ikke xhigh). Hver PR følger wow-runden i stilguiden C1 og tjekliste E: skærmbilleder før og efter (pc og tablet), "ville en 13-årig sige wow?", `LAV_KVALITET` og `ROLIG`, og en måling med `?maal` før og efter. Rækkefølgen er tabellens.

| PR | Del | Spor (er sporet optaget, så Småting) | Størrelse |
|---|---|---|---|
| W1 | Tyngdebølger: bølgetoppene og ringen ved sammensmeltningen | Solsystemet og Kosmos | lille |
| W2 | Kvantefysik: detektorskærmen med glimt og glød | Kvantefysik | lille til mellem |
| W3 | Stjerneovnen: den første fusion som et øjeblik | Småting | lille til mellem |
| W4 | Kilonova: farverne og guldet frem | Solsystemet og Kosmos | mellem |
| W5 | Reaktoren: neutronerne med hale og det blå lys | Småting | mellem |
| W6 | Ny stjerne: glødende gas, og vinden blæser skyen væk | Solsystemet og Kosmos | mellem |

**Prompt til hver PR** (ret W-nummeret og delen):

> Spor: (sporet i tabellen). Navngiv chatten "(Spor) · Wow W(n): (delen)". Læs CLAUDE.md, sporets fil, rækken for W(n) i `docs/plan-wow.md` (og afsnittet "Fysikken skal stadig være ærlig"), stilguiden C1, tjekliste E og den fil i `docs/kode/`, der beskriver delen. Tjek først i `origin/main`, at det ikke er lavet. Skriv wow-øjeblikket ned, tag skærmbilleder før (pc 1920×940 og tablet 1024×768), byg forbedringen, tag skærmbilleder efter, og forbedr mindst én gang til. Hold budgettet i `docs/retning.md` (Ydelse), og se efter med `LAV_KVALITET` og `ROLIG`. Snyder animationen mere end før, så skriv det i nørd-teksten eller "Ærligt talt". Nye tekster med fakta: `/faktatjek`. Afslut med `/faerdig` (tests `--ændret`, en linje i "Ikke afprøvet" om, hvad I skal se efter på tabletten), sæt kryds ved W(n) i `docs/plan-wow.md`, og lav commit, PR og merge.

## Status
- [x] W1 Tyngdebølger (4. december 2026: lyse bølgetoppe, ringen fra sammensmeltningen, der rammer detektoren, et stærkere glimt og kameraet lavere)
- [x] W2 Kvantefysik (4. december 2026, sporet Kvantefysik: glimtene, gløden efter de landede prikker, rammen om skærmen og kanonens skær, koden i [kode/kvante.md](kode/kvante.md))
- [x] W3 Stjerneovnen (4. december 2026: den første fusion af hver slags som et øjeblik, se docs/kode/skaerme.md)
- [x] W4 Kilonova (4. december 2026: set fra siden med blåt mod polerne og et rødt bælte, guldglimt, hvert navn én gang, mindre overbelyst, se [kode/kosmos-2.md](kode/kosmos-2.md))
- [x] W5 Reaktoren (4. december 2026: neutronerne med haler, brudstykkerne ved hver spaltning, vandet bliver blåt med effekten, og det blå skær samler sig om de spaltede kerner, se docs/kode/skaerme.md)
- [x] W6 Ny stjerne (4. december 2026: glødende gas, der lyses op indefra, en blød tænding uden glimt, og en glødende skal, der blæser skyen væk, så stjernen står klar, se [kode/kosmos-2.md](kode/kosmos-2.md))
