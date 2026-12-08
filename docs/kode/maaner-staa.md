# Koden: Stå på månerne (spor Måner, L1-L5)

*Lavet i L1 (6. december 2026), L2 (6.-7. december 2026: kredsløbet, landingen, puslespillet og turen) og L3 (7. december 2026: Enceladus, se afsnittet nedenfor). Drejebogen er [docs/drejebog-maaner-landing.md](../drejebog-maaner-landing.md). Stå på Mars står i [staa-paa-mars.md](staa-paa-mars.md).*

## Filerne
- `js/maaner/staamaaner.js`: fænomenet "Stå på månerne" (id `staamaaner`, ikon 🧍). Det står under Saturn ("Forsøg") efter "Land med Huygens" (`js/solsystem.js` og `FÆNOMEN_IDER` i `js/data/faenomener.js`, drejebogens afsnit 18, svar 2), og "🧍 Stå på Europa ›" ved Europa i `js/data/sider/jupiter.js` og vejen "Stå på Europa ›" i "Under isen" åbner det.
  - **Tilstandene** (`tilstand`): `'kredsløb'` → `'ned'` (flyvningen og landingen, `FLYV_TID.ned` 10 s) → `'står'` (L1) ⇄ `'pusleOp'`/`'pusle'`/`'pusleNed'` (`FLYV_TID.pusle` 2,2 s) og `'op'` (op i kredsløb igen, 5 s). Med `ROLIG` er flyvningerne et hop.
  - **Én verden hele vejen ned (L2):** Kloden (`maaneklode.js`) og landskabet står i stedets retninger (1 enhed = 1 km, x mod øst, y op, z mod syd, stedet i 0), i gruppen `måne`. Kameraet er `kamM` og `kamQ` i de retninger. Højt oppe skaleres `måne` ned med `k` (`skalaVed(h)` = højst 1, så det synlige af kloden står inden for `HIMMEL` = 250 enheder), og verden flyttes, så kameraet står i verdens midte (`off`), som `rejse.js`. Så står kloden foran kuplen (500), Jupiter (300) og stjernerne (700+), og stjernerne flytter sig ikke. Stående er `k` = 1, `off` = 0 og kameraet i (0, 1,7 m, 0) som i L1.
  - **Kredsløbet:** Kameraet står over `KREDSLØB` (30° N, 94° Ø), nord for stedet, så skærmens "op" peger mod syd, Solen lyser fra venstre, og ringen står ved grænsen mellem dag og nat (`tilKredsløb`). Styringen drejer om kloden, og `følgKredsløb` flytter verden tilbage hvert billede. Ringens knap (`.maane-ring`, mindst 56 px, med navnet) står over ringen, når stedet vender mod kameraet. `EKS_KREDSLØB` 0,3.
  - **Flyvningen ned** (`vejNed`): Højden falder jævnt i logaritmer (en blød start og slutning, `blødt`), kameraet glider hen over stedet under ca. 40 km (`a`), og blikket går fra klodens midte (`qOrb`) til lige ned og så op til stedets blik (-90° over 40 km, -32° ved 1,2 km og `startBlik()` i 1,7 m). Skærmens "op" peger først mod stedet og drejer mod blikket mellem 60 og 3 km. Højden står øverst til venstre (`.maane-hoejde`, i midten lå den oven i Indstillinger på telefonen, L4). Landskabet vises under `LANDSKAB_FRA` (900 km), og eksponeringen glider fra kredsløbets til isens mellem 400 og 3 km. Flyvningen starter først, når landskabet er klar (`klar`: kortene i grafikkortet, shaderne og de første skygger, regnet i kredsløb, mens kameraet står stille). Baglæns (`op: true`) er det vejen op.
  - **Puslespillet** (`vejPusle`, `pusleTop`): Kameraet stiger lige op og glider hen over billedets midte, til det ser lige ned med nord opad så højt, at billedet fylder scenen (telefonen) eller er højst ca. 760 px bredt. `placerPusle` lægger laget præcis over landskabet (billedets hjørner regnet om til skærmen hvert billede).
  - **Billedet først (A6):** Under flyvningen og 2,2 s efter landingen har skærmen klassen `maane-flyver` (turens linje tonet ned), og trin 1 er først færdigt bagefter.
  - **Navnene** ("Navne" i Indstillinger, kun i laboratoriet): Jupiter (ved dens venstre kant, `.maane-navn`) og Solen (`.fl-skilt`). Turen har sit eget skilt "Jupiter: ca. 23 × Månen" (`skilte` i trin 1). **"Jupiter ›"** (`.maane-mod`) kommer ved kanten, når Jupiter har været uden for billedet i 1,2 s, og drejer hovedet tilbage (`drejMod`, 0,8 s).
  - **Bjælken:** "🧍 Land i Conamara" / "↑ Op i kredsløb" / "↓ Ned på isen" (samme knap), "🧩 Puslespillet" og "🌑 Solen bag Jupiter" (grå, når de ikke kan bruges, så bjælken ikke skifter højde). Indstillinger: "Klokken på Europa" og "Navne".
  - **Ankomsten (L1):** Et sort tæppe (`.maane-taeppe`) dækker, til klodens kort er hentet, og toner så ud på 0,8 s. Gløden er slået fra, og alt sættes tilbage i `stop()` (`gemt`, også `kamera.up` og polvinklerne).
  - **Kikkerten:** hjulet eller to fingre, 1-6 gange (`kamera.zoom`), kun mens man står.
  - **Klokken:** Europas klokke er 24 lige store dele af et døgn (`DØGN` = 3,554 jorddøgn). Ved ankomsten står klokken stille (`tiden('pause')`). ▶ lader dagen gå på 600 s, og ⏩ på 100 s (`DAG_TID`), også i kredsløb (grænsen mellem dag og nat flytter sig). `solenBagJupiter()` stiller klokken 0,25 før `formørkelsenStarter` og lader dagen gå.
  - **Skarpheden:** efter behov på touch (`lavSkarphedVagt`), kun mens man står. Med `?maal` kan isklumperne og rimfrosten slås fra i måleren.
- `js/maaner/maaneklode.js` (`lavMåneklode({ st, R })`, L2): Europa som en kugle i stedets retninger med samme lys og farver som isen i `isverden.js` (kortet ganges med 1,23 · 2, regnet ud fra `europa-8k.jpg` og `europa-f3.jpg`, korrelation 0,999, og samme brune tone i det mørke), så man ikke kan se, hvor landskabet holder op. Kloden står `SÆNK` (0,25 km) under landskabet. Den gule ring tegnes i shaderen (vinkelradius så ca. 30 px, pulserer). Kortet hentes gråt (`farve: false`, 2k/4k/8k), og er det hentet i farver før (ved Jupiter), regnes det tilbage i shaderen (`uSrgb`).
- `js/maaner/puslespil.js` (`lavPuslespil`, L2): Galileos billede i et `<canvas>` over scenen. Faserne `'billede'` → `'ud'` (1,4 s) → `'spil'` → `'lagt'` (ryggene lyser op over 1,6 s). Flagerne drejer tilbage, jo tættere de kommer (`vinkelVed`), og falder på plads inden for `PUSLE.fang` (26 px). Hullerne fyldes med det rodede felt længere mod øst (`PUSLE.fyld`) med skygge og lys kant efter Solen i billedet. Tastatur: en usynlig knap pr. flage (Tab, pilene, Enter).
- `js/maaner/isverden.js` (`lavIsverden({ renderer, data, hent, st })`): isverdenen, dvs. isens shader, himlen og Jupiter.
  - Den giver `gruppe` (landskabet, skaleres med månen), `himmelGruppe` (kuplen og Jupiter, følger kameraet i verden, L2), `gåTil(færdig, læg)`, `klar`, `tid` (get/set, Europas klokke), `sol`, `solSynlig`, `solLys`, `jupLys`, `fase`, `eksponering()`, `opdater(kamera, eks, kamM, midtM)` (kamM: kameraet i stedets retninger, midtM: Europas midte set fra kameraet, til Europas skygge på Jupiter), `forbered()`, `højde`, `højdeVed`, `nærTest(til)`, `test()`, `frigiv()` og `stop()`.
  - **Mellemskalaen (L2):** Fra ca. 50 m til 2 km væk tegnes svag uro i isen (ca. 25 og 8 m, hver kun så længe den er over ca. 4 skærmpixel), så isen ikke ser slørret ud under landingen. Blikket til lyset regnes mod kameraet (`uKam`), også når det er højt oppe.
  - `eksponering(solY, solSynlig, fase)` er eksporteret til tests.
- `js/data/maaner/staamaaner.js` (uden Three.js, kan testes i Node): tallene (`EUROPA`, `JUPITER`, `DØGN`, `SOL_BREDDE`, `SOL_DEKLINATION`), stederne (`STEDER`), himlens geometri, `KREDSLØB`, `FLYV_TID`, `PUSLE` (billedet, kanterne i m, flagerne, `fyld` og `rygge`), `KNAP`, `HVORFOR` (svarene, der bruges både i turens "Hvorfor …?" og i panelet), `TAL`, `SIDE` og `TEKST`.
- `js/data/forloeb/staa-paa-maanerne.js` (L2): turen "Stå på månerne", trin `land` og `pusle`, en midlertidig kernesætning og opsamling om Europa (L4 skriver dem for alle tre måner).
  - Himlens geometri: `solRetning`, `jupiterSet`, `højdeOgKompas`, `vinkel`, `dækket`, `formørkelsenStarter`, `jupiterFase` og `klokken`.
  - Faktatjekket står i kommentaren over teksterne.
- `js/solsystem/landskab-kerne.js`: den fælles motor med Stå på Mars (se nedenfor).
- `billeder/solsystem/lav_isverden.py` laver lagene i `billeder/solsystem/maaner-landskab/` (kilder og licens står i `KILDER.md`), og `lav_pusle.py` laver `europa-pusle.jpg` (et udsnit af E6ESBRTPLN01 i mosaikkens egne punkter) og skriver dets kanter ud til `PUSLE`.
- `tests/maaner-staa.mjs` er testen. `tests/vaerktoejer/maane-kig.mjs` tager prøvebilleder med fuld grafik (til wow-runden). Titan (L4) står i [maaner-titan.md](maaner-titan.md).

## Enceladus (L3)
- **Flere måner i ét fænomen:** `staamaaner.js` har alt, der hører til én måne, i variabler, som `sætMåne(id)` sætter (stedet, månen, planeten, kloden, isverdenen, fontænerne og en egen billedejer) og `fjernMåne()` fjerner og frigiver (`frigivBilleder(ejer)`, også i `stop()`). Teksterne, knapperne, siden og tallene pr. måne står i `PÅ_MÅNEN` (`js/data/maaner/staamaaner.js`).
  - **Rejsen** (`'rejse'`, `rejsTil(id)`): fra kredsløb (eller op fra isen først) trækker kameraet sig væk (`REJSE_TID.væk` 1,6 s), tæppet toner ind, månen skiftes bag tæppet, og når den nye klodes kort og landskab er hentet, flyver kameraet ind (`REJSE_TID.mod` 2,4 s). Med `ROLIG` kun toningen. Bjælken har "Europa" og "Enceladus" (den, man er ved, er grå, og de er grå under turen).
  - **Knappen ved Enceladus** (`js/data/sider/saturn.js`): `data-gaa="solsystem:staamaaner"` og `data-maane="enceladus"`. En lytter i `staamaaner.js` (capture, på hele siden) husker `data-maane`, før fænomenet vælges, og `lav()` starter dér. Så starter turen ikke selv.
  - **Panelets side følger månen:** Fænomenets `side()` giver `{ nøgle, side, tal }`, og `js/faenomenskaerm.js` bruger den i `sideNu()` og i nøglen i `visSted()` (to linjer, L3). Undertitlen er en getter.
- **Himlen** (`js/data/maaner/staamaaner.js`): `MÅNER` (radius, afstand, omløb, tyngde, planet og Solens deklination: Europa 0, Enceladus −8,8° i december 2026) og `PLANETER` (Jupiter og Saturn). `planetSet` (før `jupiterSet`, som stadig findes), `planetFase`, `døgnPå(m)` og `solBredde(m)`. Stedet: `STEDER.enceladus` (73,1627° S, 21,9212° Ø, `klokke` 10, `blik` 350, `vinkel` 2) og `KREDSLØB_PÅ.enceladus` (35° S, 15° Ø, Saturn bag kameraet).
- **Skyggerne på månerne** (7. december 2026): `lavKerne({ kant: true })`, kortene gemmer afstanden til kanten, og `skyggeAf` (`skyggeKantGlsl`) gør den skarp. Lag 0 er 2048 på pc (`skyggeStr`). Mars er uændret.
- **Europa tæt på** (7. december 2026, `#ifndef SNE` i `fragment`): revner (`celle`, celler på 3 m), krystallernes lysstyrke (12 cm), rim, glimt og glans, kam-støj på 4 og 1,3 m og farven hvid-blå is med brunt salt ud til ca. 1 km (`fod` under 2 m pr. pixel). Isklumperne er lysere og blålige med glans.
- **Isverdenen** (`isverden.js`) er fælles: `MÅNE_LYS` pr. måne (nettets rækkevidde, planetens albedo og farve, isens lysstyrke `is`, lyset fra isen omkring `omkring` og `eksSkala`), `fragment(sne)` med `#define SNE` (hvid sne, blåt i skyggerne, få runde klumper) og `lavEksponering(m)`. Europas shader og tal er uændrede.
  - **Saturn:** `lavGasplanet` med `ringTekstur` (ringenes skygge på Saturn). **Ringstregen** (`RINGSTREG_FRAGMENT`) og **ringskæret** på natsiden (`SKÆR_FRAGMENT`) tegnes på flader, der står 1,15 radier foran Saturn (gjort mindre, så de dækker de samme vinkler), og hver pixel regner selv strålen mod ringene og planeten. Stregens dækning regnes i pixlens vinkel mod ringenes plan (`fwidth(dn)`), så en ellipse på ca. 2 pixel er glat. Se erfaringerne om dybdebufferen.
- **Kloden** (`maaneklode.js`): `MÅNE_KLODE` pr. måne (`kortSkala`: Europa 2,46, Enceladus 2,29, isens lysstyrke og kappen). Kuglen er delt i to net: **kappen** under landskabet (Europa 75 km, Enceladus 48 km fra stedet), som skjules, mens landskabet vises (`visKappe`), for revnen er dybere end `SÆNK`.
- **Fontænerne** (`js/maaner/fontaener-naer.js`, `lavFontæner`): søjler (flader, der vender mod kameraet, 6 km høje, 60 m brede forneden og 0,11 bredere pr. km), et gardin langs revnen (0,9 km højt, pletvis), korn (gnister i strålerne, `ANTAL.korn` 6.000 / 2.500 på tablet / 600 i tests) og sne i en kasse om kameraet (3.000 / 1.000 / 300). Fra kredsløb søjler op til 250 km fra alle fire revner (over 40 km oppe). Lyset: Henyey-Greenstein (g 0,62), skyggen i revnen (`uSkyggeH` efter Solens højde) og Enceladus' skygge efter solnedgang. Styrken følger banen (`fontæneStyrke(middelAnomali(klokke))`, 0,25-1, kraftigst ved ankomsten). Kontakten "Fontæner" og målerens "Fontæner og sne". Slukket, mens man gætter i trin 3.
- **Hoppet** (`hopp()`, dobbelttryk, mellemrum eller "⤒ Hop"): lodret med `HOP.fart` (2,97 m/s) og Enceladus' tyngde, ca. 39 m og 52 s. Man kan dreje hovedet imens. Skiltet øverst siger fødderne over isen ("39 m over isen", `hopHøjde`, med en pil ned, `.maane-hoejde.hop`) og står øverst til venstre under banetegningen, hvis den er der. Mellemrum lytter i capture og kalder `preventDefault`, så tidsknappen (`js/pause.js`) ikke også skifter. Med `ROLIG` en toning op, 5 s og en toning ned.
- **Banetegningen** (`js/maaner/banetegning.js`, `.maane-bane` i style.css): øverst til venstre (i midten lå den oven i Indstillinger på tablet og telefon), i trin 4 efter gættet (foldet ud) og i laboratoriet, mens tiden går (foldet sammen til knappen "Banen og fontænerne", `fold`, valget huskes, mens man er der, `baneÅben`). Banen er tegnet med e = 0,5 (står under tegningen). SVG'en har også `width`/`height` og figuren `max-width` i sig selv, så den aldrig bliver kæmpestor med et ældre style.css i cachen (rodårsagen 7. december 2026).
- **Turen** trin 3 (`revne`: rejsen, kredsløbet, gættet, landingen og skiltene ved Saturn og fontænerne) og trin 4 (`banen`: ⏩ og en hel omgang, `baneStart`). I trin 4 står tidsknappen (`vis: ['.bjælke-række']`, bjælkens knapper er skjult med CSS), og ⏩ har en gul ring (`pegPåHurtig`, `.gul-ring`), til man har trykket. `DAG_TIDER.enceladus`: ▶ 240 s og ⏩ 20 s pr. døgn.
- **Lagene:** `billeder/solsystem/lav_enceladus.py` (fotoklinometri med Solen fra syd, revnens model, isblokke, fontænernes kilder `fontæner` og `revne`). Se konstanterne nedenfor.

## Den fælles motor (`landskab-kerne.js`)
Den blev trukket ud af `landskab.js` i L1, mens Mars var uændret (de samme billeder byte for byte, og tablettens tider i `staa-tid.mjs` var ens inden for støjen).
- `lavKerne({ renderer, R, bred, maks, hMaks, net, skyggeStr })` giver uniforms `u` til overfladens materiale:
  - `uSted`, `uH0`, `uSkridt`, `pxH`, `uKamH`, `uSol`, `uSkygger`, `uAO`, `uKam` og `uKamOp`
  - lagene `tH/tF/tS/tA/bH/rH` for k = 0-3
- Desuden: `lavNet`, `sætLag(k, L)`, `højdeVed`, `højdeVedSted`, `hentet.h0`, `nytSted()`, `følgSol(aktiv)`, `opdater(kamera)`, `forbered()`, `test()`, `venterAO()`, `frigiv()` og `stop()`.
- GLSL: `LAG_GLSL` (lagene i vertex-shaderen), `LAG_LÆS_GLSL` (`lagLaes` i fragment-shaderen) og `netVertex({ R, hoved, ekstra })`. Desuden `ØJE` = 1,7 m.
- Det, der er nyt pr. klode, er overfladens fragment-shader, himlen og det, der står på jorden. Mars har det i `landskab.js`, og månerne har det i `isverden.js`.

## Himlen over Europa
Retningerne regnes i Europas ramme: x mod Jupiter, z mod nord og y mod 90° Ø. Stedets øst, nord og op kommer fra bredde og længde. Jupiter ses fra stedet (ikke fra midten). Solen står lodret over længden λ − H, hvor timevinklen H = (klokke − 12) / 24 · 360°, og deklinationen er 0.
- **Formørkelsen:** Den starter, når Solens skive rører Jupiters kant (`dækket`). Jupiters fase regnes som en Lambert-kugle.
- **Jupiter:** Jupiter er `lavGasplanet` (som ved Jupiter) i `jupG`. Den er skaleret til `AFSTAND_J` = 300 enheder med den rigtige vinkelstørrelse og drejet efter aksen. Den drejer med tiden, og Europas skygge kommer fra `sætMåner`.
- **Kuplen:** sort med Solen som en skive på 0,1° og et skær, som et kamera ser det. Stjernerne dæmpes, når Solen er oppe.

## Lyset (tallene hænger sammen)
- `SOLLYS` 3,2 og `EKSPONERING` 0,55 gælder ved Solen 15° oppe (som i Galileos billede).
- `eksponering()` tilpasser sig lyset på isen med potensen 0,55, mellem 0,3 (middag) og 6 (natten i Jupiters skær). Jupiters egen eksponering følger med potensen 0,8 (`JUPITER_EKS` 2,4), så Jupiter kun bliver lidt lysere om natten.
- Jupiters skær er `JUPITER_SKÆR` = 0,538 · (Rj/d)² ≈ 0,0061 af sollyset gange fasen.
- Lyset fra isen omkring ("omkring" i shaderen) er `jord · (0,32 · (1 − n.y) + 0,2) · ao`, hvor `jord` er Solens lys på vandret is · 0,55. Det gør skyggerne mørkebrune i stedet for sorte.
- Isklumperne er tegnet (som Mars' sten), men flade og ikke lysere end isen: tæthed højst 0,22 og 0,4, højde `r · str · (0,35 + 0,4 · a.w)` og profilen `t^0,35`.
- Ændres `SOLLYS`, `EKSPONERING` eller "omkring", så tag billeder igen med `maane-kig.mjs` (ankomsten, ned mod klinten, formørkelsen kl. 17,25 og natten kl. 5,75).

## Konstanter, der hænger sammen med noget andet
- `STEDER.europa.øst/nord` (−446, 140) står på kanten af en flage med en klint på ca. 35 m mod vest. Den er fundet i lagene fra `lav_isverden.py`, så laves lagene om, skal stedet tjekkes igen (højden og udsigten).
- `blik` 262° og `vinkel` −3° ved ankomsten, og `klokke` 6,6: Solen står ca. 9° oppe i øst, og klinten kaster en lang skygge mod Jupiter. Testen tjekker Solens højde.
- I `lav_isverden.py` hænger tre ting sammen: `E_SOL` (15°, Solens højde i Galileos billede), `RELIEF` = 1,0 og klint-modellen (`SKYGGE_Q` 0,22, `KLINT` tan 68°).
  - De er afprøvet ved at lyse højderne op igen som i billedet: korrelationen var 0,909, og skyggen var 2,0 % i billedet mod 1,8 % i tegningen.
  - Med `RELIEF` = 2 lå for mange skråninger i skygge, så ret ikke i den uden at lave samme tjek.
- `MAKS` 90 km: så langt ud går nettet.
- Lagenes størrelser (`LAG` i `lav_isverden.py`) står i `europa.json`, og koden læser dem derfra.

- **Enceladus:** `KANT` (1000 m, stedet på voldens top lige ved kanten), `VOLD_S` (1000), `STÅ` (5000 m fra enden) og `AZ_SOL` (195°) i `lav_enceladus.py` hænger sammen med `STEDER.enceladus` (bredde og længde står i `enceladus.json`, og testen tjekker dem) og med startblikket: Laves lagene om, så tjek, at revnen kan ses fra øjenhøjde (kanten må ikke skjule den), og at Saturns underkant står over den anden kant. `klokke` 10 og `BANE_KLOKKE` (= stedets klokke) hænger sammen: ved ankomsten er fontænerne kraftigst.

## Testadgang (`atomlabTest.solsystem.fænomen()`)
Turens (`forløbTest()`) og desuden:
| Navn | Hvad den gør |
|---|---|
| `tilstand()` | `'kredsløb'`, `'ned'`, `'står'`, `'op'`, `'pusleOp'`, `'pusle'` eller `'pusleNed'` |
| `vist()`, `klar()` | Tæppet er tonet ud, og landskabet er klar til at blive vist |
| `stillet()` | Kameraet står på isen (ingen flyvning) |
| `land()` | `isverden.test()`: klokke, højde, net, stykker, skygger, ao, regner, solHøjde/solKompas, solSynlig, fase, jupiterKort, jupiterHøjde/jupiterKompas og jupiterBredde |
| `kamera()` | højde (m), near, zoom, eksponering, glød, kompas, vinkel, k, ret og afstand (km fra midten) |
| `scenen()` | landskab, ring, højde (teksten), modJupiter, navne og flyver |
| `ringPå()`, `jupiterSes()` | Ringens knap på skærmen ([x, y, bredde]) og om Jupiters midte er i hullet |
| `land1()`, `op1()`, `trykRing()`, `pusleOp()`, `pusleNed()` | Landingen, op i kredsløb, ringen og puslespillet (som knapperne) |
| `hop()`, `flyvTil(s)` | Gør flyvningen færdig, eller stil flyvningen ned på et sted (0-1) og hold den dér (billeder) |
| `pusle()`, `pusleFlyt(nr, x, y)`, `pusleSkærm(nr)`, `pusleLøs()` | Puslespillets fase, flagerne (lagt, afstand, vinkel), laget, ryggene, flyt en flage, dens ring og plads på skærmen, og "Vis mig" |
| `kig(kompas, vinkel, zoom)` | Drejer blikket og stiller kikkerten |
| `klokke(t)`, `solenBagJupiter()`, `formørkelse()` | Klokken, knappen og klokken, hvor formørkelsen starter |
| `veje()` | Vejene i "Det så du" |
| `måne()`, `rejsTil(id)` | Månen nu, og rejsen til en anden måne (L3) |
| `hopp()`, `hopTil(t)`, `hopNu()` | Hoppet: start det, stil det på t sekunder, og hvor højt man er |
| `fontæner()`, `fontænerTil(til)`, `bane()` | Fontænerne (antal, stråler, synlig nær/fjern/sne, styrke), slå dem til og fra, og banetegningen (vist, foldet, bund, prikken, måleren) |
