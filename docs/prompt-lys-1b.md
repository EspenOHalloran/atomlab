# Prompt: Lys og farver, PR 1 færdig (anden session)

*Skrevet 22. december 2026, da den første session nåede grænsen på 350.000 tokens. Koden er på grenen `claude/lys-1`. Der er ingen PR endnu.*

> Spor Lys og farver: Gør PR 1 færdig på grenen `claude/lys-1` (den findes, start fra `origin/claude/lys-1`, og merge `main` ind). Navngiv chatten "Lys og farver · PR 1 færdig". Læs kun docs/lige-nu/lys.md, docs/plan-lys.md, docs/kode/lys.md, denne fil og fælderne om Strøm og Lys i docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md (de første 30 linjer), og tjekliste A og F. Drejebogen, stilguiden og retningen er brugt og skal kun slås op ved tvivl. Gør listen nedenfor færdig, og følg `/faerdig`: PR og merge, når testene er grønne. Opus, høj.

## Set på billeder
Trin 1 (saltene, pc, før lampen over bordet blev dæmpet), trin 2 med regnbuen (pc og tablet på højkant) og trin 3 med hydrogen (pc og telefon på langs). Farverne, viften, stregerne og tavlen ser rigtige ud.

## Mangler
1. **Se det, der ikke er set efter de sidste rettelser:** trin 1 (skålene var overbelyste), trin 2 med den gule streg, laboratoriet med panelerne, tablet på langs, telefon på højkant, kortet "Det så du", menukortet med ikonet `ikon-lys` og Elektricitet med to dele.
2. **Prøv trækkene** med mus og touch: `lavTræk()` er skrevet, men ikke prøvet. Kun knapperne og `vælgSalt`/`vælgKilde` er set virke. Tjek, at kameraet ikke drejer med, at et tryk ved siden af drejer, og at et skærmskift midt i et træk slår styringen til igen.
3. **Lyspletten midt i regnbuen:** Viften lægger sig oven i spektret på væggen, så midten er hvid. Ton viften ned nær væggen (`mix(1.0, 0.55, s)` i vifteshaderen i `js/lys/bord.js`), og se, om regnbuen så er ren hele vejen.
4. **Wow-runden** (tjekliste E): Regnbuen skal ses folde sig ud, når trin 2 starter. Mens kameraet flytter sig, kan det være overset, så giv den evt. et øjeblik. Mål prisen med `?maal` (viften, og skyggen, der regnes i hvert billede), og sænk den, hvis tabletten har brug for det.
5. **Ordbogen:** prisme, spektrum og spektrallinje står i turens `ord`, men findes ikke i `js/data/ordbog.js` og `js/data/ordbogliste.js` endnu.
6. **`/faktatjek`** af alle tekster (`js/data/lys.js`, `js/data/forloeb/lys.js`, `#lys` og `#hjælpLys` i `index.html`). Ingen tekst er tjekket endnu ud over linjerne fra faktagrundlaget. Se især på: de gule gadelamper, "river atomer løs fra saltet", årstallet 1859 for Bunsen og Kirchhoff (cæsium er 1860, rubidium 1861), "ganske små mængder" i opsamlingen, hydrogen, der "ikke kan strøs i en flamme", og prismets spredning i "Ærligt talt".
7. **Tests:** `tests/lys.mjs` med 5-10 tjek (delen åbner, tre salte giver Så, trin 2 giver natriums streg, trin 3 giver tre stregkoder, et træk med musen, linjerne mod NIST, stop rydder op, ingen konsolfejl). Den nye del skal også ind i `tests/koer-alle.mjs` (`ALLE` og kortene over filer), `DELE` i `tests/karrusel.mjs`, `tests/lag.mjs`, `tests/skaermliste.mjs`, `tests/sti.mjs` og evt. listerne i `forloeb` og `forloeb-plads`.
8. **Links ind:** mindst ét sted skal pege på delen (Retningen, "Links begge veje"). `js/gaa.js` kender ikke `lys` endnu. Kandidater: lithium, natrium og kalium i Det periodiske system.
9. **Dokumenter:** `docs/kode.md` (rækken om `kode/lys.md`), `docs/kode/testadgang-2.md`, `tests/README.md` og `tests/docs/`, `docs/plan-verdener.md` (Elektricitet har to dele), CLAUDE.md's korte oversigt og prøven som nr. 25 i `docs/ikke-afproevet.md`.

Rør ikke `js/kosmos.js`, `js/kosmos/oversigt.js`, `js/faenomenskaerm.js`, `js/gaader.js`, `js/gaader/` og `js/data/gaader*`, hvis de andre sessioner stadig er i gang. `js/paneler.js` hører også til Kosmos' forside.

10. **Foldede paneler (venter på Kosmos' forside):** Delen skal have to linjer i `js/paneler.js`, når den session er merget, eller orkestratoren siger ja: `lys: { ...SIDER, navne: ['Vælg lys', 'Om lyset'] }` i listen over skærme og `'lys'` i `FOLD_LAVT`. Uden dem har delen ingen faner til at folde panelerne, og højre panel står fremme på telefon på langs. Den første session havde sat dem ind og tog dem ud igen.
