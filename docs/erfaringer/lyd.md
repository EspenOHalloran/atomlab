# Erfaringer: Lyd og musik

*Startet 24. december 2026 med introturens lytteprøve (`lyd/introtur/`).*

- **Claude kan ikke høre.** Sig det ærligt, og lad brugeren høre lyden, før den kommer med. Vælg ud fra målinger: styrken for hvert sekund, toneklasser (hvilke toner der er stærkest) og de største spring. Et billede med spektrum og styrke for hele turen viser huller og for hårde overgange med det samme.
- **Hvorfor de gamle lyde var fesne (målt):** Supernovaen havde 90 % af kraften under 120 Hz, som små højttalere næsten ikke spiller, og var væk på 1,4 s. Sammenstødene var 14-18 dB svagere end supernovaen og væk på 0,4 s. De nye har mellemtoner (120-800 Hz), rumklang, flere lag og 50-120 ms stilhed lige før slaget: 35 % under 120 Hz, og de klinger 3-10 s. Om de også lyder bedre, afgør brugeren.
- **Musik til en film:** Find først det sted i optagelsen, hvor slaget ligger, og læg det på billedets slag. Regn så baglæns. I Brahms passede 79 sekunder uden et eneste klip.
- **Klip i musik:** Klip, hvor et nyt stykke af melodien begynder, i samme toneart, og find anslaget på en hundrededel. Løft ikke hele stykket på én gang: Regn styrken før og efter et stort slag hver for sig, ellers bliver slaget fladt.
- **Afspiller på en side:** `python -m http.server` kan ikke sende en fil i bidder, så lyden sprang tilbage til start, når man spolede. Hent filen med `fetch`, og spil den fra en blob.
- **`np.convolve` med et langt vindue på minutters lyd** er meget langsom (over to minutter). Brug en løbende sum.
- **Film af en scene:** `setAnimationLoop(null)` og faste trin giver 1-8 billeder i sekundet i testbrowseren (854 × 480, bøgerne er langsomst), så hele turen tager ca. 6 minutter med tre ad gangen.
- **Rigtige optagelser frem for toner og støj:** Brugeren kaldte sammenstødet fra koden "kunstig". Versilian Community Sample Library (CC0) har pauker, gonger, vinglas, klokker og bækkener og kan klones. Find musikkens toneart med toneklasser, og stem optagelserne efter den (`optag(fil, stem)`).
- **Mål styrken mod musikken og ikke for sig selv:** Den gamle lyd lå 12-14 dB over et stille sted i musikken. De nye ligger 3-8 dB over (`OVER` i `lav_sammenstoed.py`).
- **Tjek, at billede og lyd falder sammen:** Filmen fra `introtur-video.mjs` begynder lidt inde i scenen (0,35 s målt i Stjernen), så lyden kom for sent. Mål billedets lysstyrke for hvert billede, find springet, og flyt filmen, før prøven sendes.
- **Et sted i en lydfil må aldrig være negativt:** `start(0, -0.01)` kaster en fejl. Her kom den, efter at det gamle stykke var begyndt at tone ud, så næste forsøg også fejlede, og overgangen låste i 2,6 s. Start det nye først, og rør så det gamle.
- **Et værktøj, der optager eller måler, lytter også efter `pageerror`** og ikke kun efter konsollen. Ellers ligner en fejl i koden en langsom maskine.
- **Mål lagene hver for sig, og med ørets følsomhed** (filmen over Olympus Mons, 2. januar 2027): Kladden havde vind på papiret, men den lå 20-30 dB under tonerne og kunne næppe høres. Den samlede styrke viste det ikke. Mål hvert lag alene, og læg en A-vægtning på (`øre` i `tests/vaerktoejer/olympus-lyd.mjs`). Nu ligger vinden 3-17 dB under det samlede, som øret hører det.
- **Lad lyden følge filmens tilstand i hvert billede** i stedet for at lytte efter hændelser (pause, spol, slut, gået i stå): ét sted afgør, om den spiller, og intet kan glemmes. Står lydkortets ur stille (`state` er ikke `running`), skal der ventes, ellers begynder lyden forfra igen og igen.
- **Stop en lyd med sit eget led:** En toning ud fra `gain.value` midt i en planlagt toning kan springe, fordi ikke alle browsere melder den rigtige værdi. Et ekstra `GainNode`, der står på 1 og kun bruges til at lukke, kan ikke.
- **Knald måles højt oppe:** Et hak giver et udslag over 2.500 Hz, hvor rolig lyd næsten intet har. Sammenlign 5-10 sekunder før med selve trykket.
- **`DynamicsCompressorNode` skruer selv op:** Med tærsklen -3 dB og forholdet 20 kommer alt 1,7 dB kraftigere ud (målt med `OfflineAudioContext`). Sæt også `knee` til 0. Den er 30 dB fra starten.
- **Prøv lyden uden billederne:** Kør turens ur i rigtig tid uden 3D, og optag udgangen (`introtur-lyd.mjs`). Testbrowseren er for langsom til at spille turen i rigtig tid.
