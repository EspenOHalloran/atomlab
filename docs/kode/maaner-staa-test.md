# Koden: Stå på månerne, testadgang (`atomlabTest.solsystem.fænomen()`)

*Flyttet fra [maaner-staa.md](maaner-staa.md) 10. december 2026 (filen var over 20 KB).*

Turens (`forløbTest()`) og desuden:
| Navn | Hvad den gør |
|---|---|
| `tilstand()` | `'kredsløb'`, `'ned'`, `'står'`, `'op'`, `'pusleOp'`, `'pusle'` eller `'pusleNed'` |
| `vist()`, `klar()` | Tæppet er tonet ud, og landskabet er klar til at blive vist |
| `indre()` | `hentet`, `shadere` (anden runde), `shadereFørst` (månens shadere bag tæppet: `'i gang'` eller `'klar'`), `læg`, `landKlar`, `kortHentet` og `rejse` (fasen) |
| `stillet()` | Kameraet står på isen (ingen flyvning) |
| `land()` | `isverden.test()`: klokke, højde, net, stykker, skygger, ao, regner, groveSkygger, strimler (i den sidste runde) og strimmel (pixel pr. billede), solHøjde/solKompas, solSynlig, fase, jupiterKort, jupiterHøjde/jupiterKompas, jupiterBredde, `detalje` (1, når flisen tæt på er hentet) og `blokke` (`{ antal, kort, regnet }`, blokkene i 3D, [maaner-jorden.md](maaner-jorden.md)) |
| `kamera()` | højde (m), near, zoom, eksponering, glød, kompas, vinkel, k, ret og afstand (km fra midten) |
| `scenen()` | landskab, ring, højde (teksten), modJupiter, navne og flyver |
| `ringPå()`, `jupiterSes()` | Ringens knap på skærmen ([x, y, bredde]) og om Jupiters midte er i hullet |
| `land1()`, `op1()`, `trykRing()`, `pusleOp()`, `pusleNed()` | Landingen, op i kredsløb, ringen og puslespillet (som knapperne) |
| `hop()`, `flyvTil(s)` | Gør flyvningen færdig, eller stil flyvningen ned på et sted (0-1) og hold den dér (billeder) |
| `hulPrøve()` | Tegner billedet (uden skygger, `land().udenSkygger`, så kun et hul er sort, Jorden tæt på 11. december 2026) og læser pixlerne i et gitter (9 × 9) over hullet i kloden under landskabet, der vender mod kameraet og er i billedet: `{ mørkest, antal, landskab, kappe }`. Sort (`mørkest` under ca. 12) betyder, at man ser gennem hullet. Vent et helt billede efter `flyvTil` (to `requestAnimationFrame`) |
| `skiftPrøve(vægt)` | Tegner billedet med kloden (kappen, uden den gule ring) og med landskabet (med `vægt` i stedet for den nuværende klodevægt) og giver `{ forskel, maks, antal, km }`: middel og største forskel (0-255) i et gitter over stedet. Lille, når landskabet slås til (rettelsen 12. december 2026) |
| `pusle()`, `pusleFlyt(nr, x, y)`, `pusleSkærm(nr)`, `pusleLøs()` | Puslespillets fase, flagerne (lagt, afstand, vinkel), laget, ryggene, flyt en flage, dens ring og plads på skærmen, og "Vis mig" |
| `kig(kompas, vinkel, zoom)` | Drejer blikket og stiller kikkerten |
| `klokke(t)`, `solenBagJupiter()`, `formørkelse()` | Klokken, knappen og klokken, hvor formørkelsen starter |
| `veje()` | Vejene i "Det så du" |
| `måne()`, `rejsTil(id)` | Månen nu, og rejsen til en anden måne (L3) |
| `hopp()`, `hopTil(t)`, `hopNu()` | Hoppet: start det, stil det på t sekunder, og hvor højt man er |
| `fontæner()`, `fontænerTil(til)`, `bane()` | Fontænerne (antal, stråler, synlig nær/fjern/sne, styrke), slå dem til og fra, og banetegningen (vist, foldet, bund, prikken, måleren) |
