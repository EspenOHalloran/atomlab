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
| `ringPrøve()` | Tegner billedet med og uden den gule ring (pulsen på sit højeste) og giver `{ forskel, antal, a, r, landskab }`: middel af forskellen (0-255) i 72 punkter på cirklen, ringens synlighed og størrelse, og om det er landskabet, der ses |
| `land1()`, `op1()`, `trykRing()`, `pusleOp()`, `pusleNed()` | Landingen, op i kredsløb, ringen og puslespillet (som knapperne) |
| `hop()`, `flyvTil(s)` | Gør flyvningen færdig, eller stil flyvningen ned på et sted (0-1) og hold den dér (billeder) |
| `hulPrøve()` | Tegner billedet (uden skygger, `land().udenSkygger`, så kun et hul er sort, Jorden tæt på 11. december 2026) og læser pixlerne i et gitter (9 × 9) over hullet i kloden under landskabet, der vender mod kameraet og er i billedet: `{ mørkest, antal, landskab, kappe }`. Sort (`mørkest` under ca. 12) betyder, at man ser gennem hullet. Vent et helt billede efter `flyvTil` (to `requestAnimationFrame`) |
| `skiftPrøve(vægt)` | Tegner billedet med kloden (kappen, uden den gule ring) og med landskabet (med `vægt` i stedet for den nuværende klodevægt) og giver `{ forskel, p90, maks, antal, km }`: middel, 90 %-værdien og største forskel (0-255) i et gitter over stedet (`maks` er ét tilfældigt punkt på en fin streg og bruges ikke som grænse). Lille, når landskabet slås til (rettelsen 12. december 2026). Uden tonekurven og kun i få punkter: Det, man ser på skærmen, måles med `tests/vaerktoejer/maane-skift.mjs` |
| `pusle()`, `pusleFlyt(nr, x, y)`, `pusleSkærm(nr)`, `pusleLøs()` | Puslespillets fase, flagerne (lagt, afstand, vinkel), laget, ryggene, flyt en flage, dens ring og plads på skærmen, og "Vis mig" |
| `kig(kompas, vinkel, zoom)` | Drejer blikket og stiller kikkerten |
| `klokke(t)`, `solenBagJupiter()`, `formørkelse()` | Klokken, knappen og klokken, hvor formørkelsen starter |
| `veje()` | Vejene i "Det så du" |
| `måne()`, `rejsTil(id)` | Månen nu, og rejsen til en anden måne (L3) |
| `hopp()`, `hopTil(t)`, `hopNu()` | Hoppet: start det, stil det på t sekunder, og hvor højt man er |
| `fontæner()`, `fontænerTil(til)`, `bane()` | Fontænerne (antal, stråler, synlig nær/fjern/sne, styrke), slå dem til og fra, og banetegningen (vist, foldet, bund, prikken, måleren) |
| `skyggeFelter()` | Antal pixel med skygge i blokkenes store og nære felt (`[store, nære]`, læst fra dybden), `null` på Tablet |
| `målDel(navn, til)` | Målepakken (L5): en del til og fra som kontakterne i måleren (`'nær'`, `'blokke'`, `'skygger'`, `'planet'`, `'spejl'` og `'fontæner'`). Giver delenes tilstand (`land.målDele()`) |

## Målepakken (Måner L5, 17. december 2026)
- **Kontakterne i måleren** (kun med `?maal`, `måleKontakter()` i `staamaaner.js`, kun dem, der gør noget på månen, og de står til igen ved en ny måne): "Detaljerne tæt på" (`nærTest`: flisen med hældningen, krogene og skyggerne i det små, og uden flisen de tegnede klumper, revner og rim; hed "Isklumper og rimfrost"), "Detaljer længere ud" (kun Normal på Europa og Enceladus, `kunStoej`), "Blokke i 3D" eller "Sten i 3D" (kun Normal og Høj, `BLOKKE_TRIN`), "Skygger" (Europa og Enceladus: kortene regnes ikke, og shaderen springer opslagene over), "Jupiter på himlen" / "Saturn på himlen" (`jupG` med ringene), "Fontæner og sne" (Enceladus), "Spejling af kysten" (Titan, kun med `SPEJL`, uniformen `uSpejl`), "Skarphed 1,0", skyggernes to kontakter og Høj-kontakterne.
- `land.målDel(navn, til)` i `isverden.js` (`'skygger'`, `'blokke'`, `'planet'`) og `titanverden.js` (`'blokke'`, `'spejl'`). Med alt til er billedet det samme som før: Shaderens `uSkygger > 0.0 ? … : 1.0` giver det samme som `mix(1.0, …, uSkygger)`, for `uSkygger` er 0 eller 1.
- **`tests/vaerktoejer/maane-vagt.mjs`** (21. december 2026): en browser, der bliver stående på månen og tager billeder på bestilling (klokke, retning, uniforms, sted i landingen).
- **`tests/vaerktoejer/nedtur-hoejder.mjs`** (23. december 2026): stiller landingen i faste højder og tager et billede ved hver (`HOEJDER`, `MAANER`, `TRIN`, `STAA=1` også ankomsten). `UDEN=…` slår dele fra, `FLIMMER=1` måler flimmer og `TID=1` tiden pr. billede (kun til før og efter). Brugen står øverst i filen.
- **Værktøjet** `tests/vaerktoejer/maane-tid.mjs [tablet|pc] [europa,enceladus,titan]` (som `staa-tid.mjs`): står på hver måne med fuld grafik, stopper billedløkken og tegner hele billeder selv (opdateringerne, styringen og tegningen) og måler blikket (ankomsten, ned og op), næsten uden pixel (pixelRatio 0,1), hver del fra og skyggernes runde efter 0,3 time. Testbrowseren har intet grafikkort, så kun forholdet tæller. Tallene står i målepakken i [arkivet](../arkiv/ikke-afproevet-dec-2026.md).
