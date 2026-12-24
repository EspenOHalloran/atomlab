# Billederne på Ture-kortet

Alle billeder i mappen er taget i AtomLab selv (skærmbilleder af turenes egne 3D-scener, december 2026) med
`tests/vaerktoejer/tur-billeder.mjs`, og er beskåret til portalen i menuen (`js/turekort.js`). Filen hedder turens id
fra `js/data/forloeb/liste.js`. Der er ingen billeder udefra ud over dem, scenerne selv bruger: Kilderne til planeternes
og månernes overflader står i [billeder/solsystem/KILDER.md](../solsystem/KILDER.md) og i "Om AtomLab" i menuens hjælp.

**En ny tur:** Kør `UD=mappe node tests/vaerktoejer/tur-billeder.mjs <turens id>`, vælg det flotteste øjeblik, og beskær det
til et kvadrat på 640×640 (ca. 30 KB, højst 90 KB). Motivet skal stå i de øverste 55 %, for turens navn står nederst.

`stregkode.jpg` (22. december 2026): trin 2, når lampens regnbue står på væggen. Scenen blev spolet frem med
`atomlabTest.lys.spol()`, før billedet blev taget i dobbelt opløsning, for lampen tænder først efter lidt tid.

`stenen-og-maanen.jpg` (22. december 2026): trin 2, lige før stenen er tilbage ved bjerget. Tegningen er klippet ud og sat øverst
på et stykke af samme papir, så turens navn har plads nederst.

`naalen.jpg` (23. december 2026): trin 3 i Strøm og magneter, når ringene af små nåle har bredt sig ud. Scenen blev spolet frem med
`atomlabTest.strom.spol()`, før billedet blev taget. Taget igen samme dag med bordet fra Blender.

`den-urolige-naal.jpg` (23. december 2026): trin 2 i Ørsteds bog, når tråden gløder, og nålen står 45° mod vest. Tegningen er klippet ud
og sat øverst på samme mørke farve, så turens navn har plads nederst.

`det-umulige-atom.jpg` (24. december 2026): trin 1 i Bohrs bog, mens elektronen falder, og spiralen står i lysets farver. Beskåret med
`lav_ture.py` til vinduet uden zoom. Linjen til `T` dér: `'det-umulige-atom': dict(fil='det-umulige-atom-1b', x=.264, y=.357, r=.215,
fyld=.90, styrke=1.6)` (det rå billede er taget med `TRIN=1 SKARP=2 VENT=14`).

`aarstider.jpg` (24. december 2026): trin 4 i Årstidernes tur, når lyset rammer Danmark den 21. juni. Beskåret, så lyset og pilen står midt i det
runde vindue på forsiden med dets zoom (1,34). Bliver zoomet fjernet, så beskær billedet til det, vinduet viser nu.
