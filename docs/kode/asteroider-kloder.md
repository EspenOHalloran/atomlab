# Vesta og Ceres i Asteroidebæltet

*Delt ud fra [asteroider.md](asteroider.md) 21. december 2026. Prompterne til resten: [prompt-asteroider-a3.md](../prompt-asteroider-a3.md).*

## Vesta og Ceres (A3a, 21. december 2026): kortene, tallene og Dawns vej
- `billeder/solsystem/asteroider/lav_kloder.py <kilde-mappe> <ud-mappe> [vesta] [ceres] [dawn]` (numpy, scipy, Pillow, ca. 1½ minut pr. klode, 1,6 GB kilder). **Kortene er jordens lysstyrke uden fotoets skygger:** Billedet deles med det lys, højdernes skrå sider giver (Solens retning findes i billedet selv med en lokal tilpasning), og slagskyggerne fyldes med jorden omkring dem. Middel er `MIDT` = 0,42 (sRGB-tallet i filen, i alle kort, også de lokale), så kortene kan ganges med en `tone`.
- **Filerne** i `billeder/solsystem/asteroider/`: `vesta-` og `ceres-hoejde-4k/2k.png` og `-kort-4k/2k.jpg` (hele kloden), `vesta-syd-hoejde-2k/1k.png` og `-kort-2k/1k.jpg` (set lige nedefra ud til 35° S: P = (x, -z) / (1 + |y|), længde 0° til højre og 90° Ø opad, kanten i planet tan(27,5°)), `vesta-snemand-…-1k`, `ceres-occator-…-1k`, `ceres-ahuna-…-1k` og `ceres-pletter-1k.png` (0-1, samme udsnit som Occator). Pc henter ca. 13 MB for Vesta og 12 MB for Ceres, tablet (2k og 1k) ca. 4,4 MB pr. klode. Højderne har trin på 3-5 m.
- `js/data/asteroider/kloder.js` (uden Three.js): `KLODER` (radius 255 og 470 km, `højdeMin`/`højdeMax` som i værktøjet, `midte` 0 og 180, polen og W fra NAIF pck00011, `syd` og `lokale` med grænserne), `STEDER`, `døgnTimer`, `meridian`, `pol`, `knude`, `underSolen(id, dato, au)`, `solHøjde(sted, u)`, `MØDER` (datoen og pladsen, da Dawn gik i bane, fra Horizons) og `dawnPlads(ms)` (Catmull-Rom gennem `dawn-vej-tal.js`, hver 10. dag 2007-2015).
- **Solen på Vesta i juli 2011** stod over 26° S, så den gik ikke ned ved Toppen (78,7° S): 12-40° oppe. Lavest, når Toppens længde er på natsiden.

## Vesta i scenen (A3b, del 1, 21. december 2026)
- **`dyk.js`, valgfrit mål:** `flyv(lavVej, besøg)` kører en anden vej med den samme flydende midte. `lavVej({ w, F, r, Q })` får stillingen nu og giver `{ T, stilling(t, ud) }`. `besøg` er `grænser()` (zoom i AU), `hold(p)` (kameraet over jorden) og `fokus(ud)` (det, kameraet ser på). `Q` er systemets drejning (ved et sted er "op" væk fra jorden, og stjernehimlen drejes med `drejHimmel`). Med et besøg er de nære klipper, tælleren og mærket væk. Uden er alt som før (samme tal som `main` i dykket, målt på tre tider).
- **`js/asteroider/klode.js`** (`lavKloder`): `rod` er i km. `VALG` (tone, sekunder pr. omgang, Dawns start), `BLIKKE` (kameraets afstand og højde, Solens højde og siden i forhold til Solen for hvert sted).
  - `vejTilKlode`: datoen spoler tilbage (1,2-3 s, bæltet tones ned imens), Dawn flyver sin rigtige vej (`T2` = 4,5 s), og det sidste stykke ned (`T3` = 3 s). **Kameraet følger kloden, hvor den er på datoen** (`klodePlads`: fra Keplers plads til Horizons'), ikke dens plads i 2011, ellers er den ude af billedet på halvvejen.
  - `vejTilSted`: kloden drejes (`fase`), til Solen står så lavt som ønsket. Blikkets retning og `Q` glider i scenens retninger, og afstanden regnes af kameraets højde over klodens midte (med en bue uden om), så det aldrig går gennem kloden.
  - Kortene har ejeren `asteroider-klode` og frigives i `ryd()`.
- **`js/kosmos/asteroider.js`:** `gåTil('vesta' | 'rheasilvia' | 'toppen' | 'snemanden')`. Datoen følger Dawn og glider tilbage til den gamle dato på vejen ud. Jorden (`lavPlanet`) vises kun på Dawns vej. Vestas egen prik i bæltet er væk imens (`setDrawRange`). Testadgang: `klode` (`tilstand`, `sol(sted)`, `højde()`) og `gå(id)`.

## Skyggerne, nettene og blikkene (A3b, del 2, 21. december 2026)
- **`js/solsystem/klippeskygge.js`** (`lavKlippeskygge`, valgfrit i `klippeplanet.js` med `skygge: { grov, skarp, skridt, fyld }` og `#ifdef SKYGGE`): kort over sol (1) og skygge (0), der ligger på kloden som højdekortet, så kanterne ikke blinker. Fra hvert punkt går en stråle mod Solen hen over højdekortet (32-48 skridt, så lange som afstanden til jorden tillader), og klodens krumning er med, så grænsen mellem dag og nat kommer herfra. Et kort til hele kloden og et til hvert lokalt net, der er tændt.
  - **Grove kort hvert billede, mens kloden drejer** (pc 1024 × 512 og 512², tablet 512 × 256 og 256²). **Står Solen stille** (ved et sted eller i pause), regnes de skarpe i strimler (pc 2048 × 1024 og 1536², tablet 1024 × 512 og 1024², 8 billeder pr. kort) og blandes ind over 20 billeder (`glid`).
  - *Prisen i testbrowserens software-grafik, 1280 × 800:* 165 ms for de grove kort mod 228 ms for hele scenen (med 2048 × 1024 hvert billede var det 940 ms). Ikke målt på et rigtigt grafikkort endnu.
  - `regnSkygge(renderer, sol)` kaldes hvert billede fra `klode.js`, hvor `sol` er i klodens egne retninger. `fyld` (0,6 på Vesta) er lyset fra den solbeskinnede jord i skyggerne, mest på skrå sider.
- **Hældningen** deles med 1 + h, når `skygge` er på (Vestas højder er ±15 % af radius).
- **Nettet over sydpolen:** `lokalt({ pol: -35 })` (negativ bredde, `POLSYD` i shaderen, trekanterne vendes, `højde()` spejler y). `VALG.vesta.net` siger, hvilke net der er. Snemandens er kun tændt ved Snemanden, og sydpolens ikke dér.
- **`BLIKKE`:** `ned` (så mange km under stedet ser kameraet, så bjerget står højere i billedet) og `morgen` (Solen i øst). Snemanden ses fra vestsydvest, så den står op med Marcia nederst og Minucia som hoved.
- **Toppen** ligger 237,6 km fra midten i kortet. Dens skygge når over 100 km (regnet for sig i Python fra højdekortet, og testen passer med det).
- **Merkur, Pluto, Mars og Venus er uændrede:** `tests/vaerktoejer/klippeplanet-pixel.mjs` giver de samme syv billeder på `main` og grenen, pixel for pixel. Blikkene prøves med `tests/vaerktoejer/asteroider-blik.mjs`.
- Testadgang (`klode`): `skygger()` (antal regnede kort, `glid` og de tændte net), `regn(grader, skarp)`, `iSol(sted, km)` (km væk fra Solen), `radius(sted)` og `blik(sted, {…})`.

## Teksterne, skiltene og navnene (A3b, del 3, 21. december 2026)
- **Siderne** `vesta`, `rheasilvia`, `toppen` og `snemanden` står i `SIDER` i `js/data/sider/asteroider.js` (kilderne i [fakta-asteroidebaeltet-vesta.md](../fakta-asteroidebaeltet-vesta.md)). `KORTET` er den fælles del af "Ærligt talt". Man kan komme til Vesta fra bæltets side og fra Mars og Jupiter (`gå('solsystem:asteroider:vesta')`).
- **Skiltene** på kloden har klassen `ab-sted` (mørk bund, for jorden bagved er lys) og `over` eller `under`, når de skal stå over eller under ringen (Rheasilvia og Toppen ligger tæt, og på telefonen er der ikke plads til siden).
- **Datoboksen** (`ab-tid`) får `ved-klode` (smallere, fordi datoen står stille) og `ved-sted` (skjult på telefonen, ellers dækker den stedet). **Dawns skilt** (`ab-dawn`) har en fast bredde efter "september 2007".
- **`skjuler(au)`** i `klode.js`: om et punkt langt væk er bag kloden. Strålen fra kameraet følges i 24 skridt mod højdetabellen (kloden er skæv, så en kugle er ikke nok). Bruges til navnene Solen, Mars og Jupiter.
- **Shaderne** laves i `byg`, når flyvningen starter (`lavShadereFørst` og `shadereFørst` i `klippeskygge.js`), ca. 6-10 s før kloden ses, og kun hvis browseren kan gøre det i baggrunden. Det er ikke målt på et rigtigt grafikkort.
- `fyld` er hævet fra 0,4 til 0,6, så de store skygger er mørke, men ikke sorte.
