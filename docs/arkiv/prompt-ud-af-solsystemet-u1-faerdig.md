# Prompt: Yderst ude U1, anden halvdel (gør den færdig)

*Brugt 2. januar 2027, U1 er færdig. Skrevet 2. januar 2027. Første session stoppede ved ca. 360.000 tokens, som reglen siger. Spor: Solsystemet. Model: Opus, effort xhigh. Gren: `claude/yderst-u1` (pushet, ikke merget). Go er givet.*

> Spor Solsystemet: gør byggetrin U1 ("Yderst ude med Kuiperbæltet") færdigt på grenen claude/yderst-u1. Læs docs/prompt-ud-af-solsystemet-u1-faerdig.md, docs/kode/yderst.md og "Ud af solsystemet" i docs/lige-nu/solsystemet.md. Læs kun drejebogens afsnit 4, 6 og 8 og faktagrundlagets afsnit 1, 3 og 7. Merge origin/main ind først.

**Lavet og pushet:** værktøjet og dataene, fænomenet `yderst` med Neptun, bølgen, bæltet, de fire dværgplaneter, sonderne med spor, linealen, mærket, kontakterne, skyderen "År", overblikkets rigtige bælte og mærket "Voyager 1 ›", tal-testene i `tests/yderst.mjs` og kodebeskrivelsen. Røgtesten er grøn (140 OK).

**Mangler:**
1. **Telefonen på langs (844×390):** Ringens tekst "Hvad er der udenfor?" bliver skåret af til venstre ved Neptun (sæt den over ringen, klassen `midt`, når der ikke er plads). Ved "Voyager 1 og 2" ligger Voyager 2 bag datoboksen, og navnet er skjult: Træk datoboksens og knappens højde fra i `afstandForBoks` og flyt målet, som `bund` i `blik` i asteroider.js. Pluto og Neptun mister navnet af samme grund ved hele bæltet.
2. **Ikke set endnu:** 800×1280, 1024×768, 1920×1080, `ROLIG=1`, "Vis også dem, vi ikke kender" (billedværktøjet fandt måske ikke kontakten), årene 1979 og 2060, og turen tilbage fra Yderst ude til overblikket. Panelets tekster er ikke læst på skærmen.
3. **Faktatjek** af `js/data/yderst/tekster.js` (`/faktatjek`, intet er tjekket endnu ud over tallene fra JPL). Særligt: David Jewitt og Jane Luu 1992, Neptuns nordpol 1989, Titan 1980, 450 gange fuldmånen (regnet: 10^(0,4 · 6,65) = 457), Eris fundet 2005 og ordet dværgplanet, Haumea "som et æg", Makemake 1.430 km, "6 minutter til New York", antennen 3,7 m, og hvor sonderne gik ud af solvinden.
4. **Hullerne (fælde 9):** Kilden Sheppard m.fl. 2011 (arXiv:1107.5309) kalder felterne i Mælkevejens plan "crowded" og måtte trække stjernebaggrunden fra for at se Pluto ("remove the high stellar density background"). Den siger ikke direkte, at hullerne skyldes det, så find gerne én til, og behold "det er nok".
5. **Links begge veje:** "Gå videre" på Pluto (`js/data/sider/pluto.js`), Neptun og asteroidebæltet, og Ordbogens Kuiperbælte. Ret teksten i `js/data/sider/overblik.js` under "Ærligt talt" ("Kuiperbæltet er tegnet med tilfældige prikker" passer ikke mere).
6. **Testen i browseren** i `tests/yderst.mjs` (5-10 tjek): åbner ved Neptun med ringen, ringen fører til bæltet og tænder det, de fire navne, sondernes plads i scenen, linealen mod `afstandPx`, skyderen og "Til i dag", mærket i overblikket, og at alt frigives. Filen skal i `ALLE` og listerne i `koer-alle.mjs`, `tests/README.md` og `tests/docs/`. Ret tests, der tæller 19 fænomener.
7. **Wow-runden** (C1), ydelsen med `?maal`, og `KILDER.md` (JPL SBDB og Horizons som egne linjer, efter merge af main).
8. Dokumenterne (oversigten i docs/kode.md, CLAUDE.md's filliste, hvis den skal røres, `gemte-data`, punkt i "Ikke afprøvet"), `/faerdig`, PR og merge, og besked til orkestratoren (session_01VDmQu7v7vB4u7RwfDHxL72).
