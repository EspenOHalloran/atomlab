# Prompt: Lys og farver, PR 1 færdig (tredje session)

*Skrevet 22. december 2026, da den anden session nåede grænsen på ca. 250.000 tokens. Koden er på grenen `claude/lys-1`. Der er ingen PR endnu. Den gamle liste ([prompt-lys-1b.md](prompt-lys-1b.md)) er brugt.*

> Spor Lys og farver: Gør PR 1 færdig på grenen `claude/lys-1` (start fra `origin/claude/lys-1`, og merge `main` ind). Navngiv chatten "Lys og farver · PR 1 merges". Læs kun docs/lige-nu/lys.md, docs/kode/lys.md, denne fil og tjekliste A og F. Gør listen nedenfor færdig, og følg `/faerdig`: PR og merge, når testene er grønne. Opus, høj.

## Færdigt og set
Trækkene med mus og finger (testet), den rene regnbue, wow-øjeblikket (lampen tændes i mørke, og regnbuen folder sig ud over ca. 2 s), støvkornene, ordene i Ordbogen, linkene fra hydrogen, lithium, natrium og kalium, `/faktatjek`, `tests/lys.mjs` (12 tjek). Set på billeder: pc (salte, lampe, streg, laboratoriet), tablet på langs (streg, laboratoriet, slutkortet, menuen) og telefon på højkant (lampe, koder, laboratoriet).

## Mangler
1. **Turens billede på Ture-kortet** (fejl i `karrusel`: 404 for `stregkode`, også en konsolfejl for brugeren). Lav `billeder/ture/stregkode.jpg` med `tests/vaerktoejer/tur-billeder.mjs` (trin 2 med regnbuen, højst 90 KB), og skriv det i `billeder/ture/KILDER.md` (se docs/kode/menu.md).
2. **`tests/karrusel.mjs`:** Elektricitet har nu to dele. Tjekkene "i Elektricitet (én del) dækker Batteriets link hele kortet", "et tryk på Elektricitet (én del) åbner Batteriet" og "Elektricitet (alle dele klaret)" regner med én. Ingen verden har én del nu, så tjek i stedet, at begge dele kan åbnes, og at ✓ først kommer, når begge er klaret. Tallet 26 ture er nu 27. Se også efter, om "turlinjen" og "Overrask mig" kun fejler, fordi testens lister mangler `stregkode`, eller om det er en ægte fejl.
3. **Foldede paneler** (svaret er ja fra orkestratoren, men først når `claude/kosmos-forside` er merget til `main`): i `js/paneler.js` `lys: { ...SIDER, navne: ['Vælg lys', 'Om lyset'] }` og `'lys'` i `FOLD_LAVT`. Så `lys` ind i listerne i `tests/lag.mjs` (linje 55 og "de andre ti dele") og `tests/sti.mjs` (linje 38 og evt. en række i `DELE`), og et billede på telefon på langs af laboratoriet. Er den ikke merget, så skriv til orkestratoren.
4. **Ydelsen:** Mål med `?maal` (viften, støvkornene og skyggen, der regnes i hvert billede: `lampeOver.lys.shadow.needsUpdate` i `js/lys/bord.js`). Regn kun skyggen, når noget flytter sig, hvis den koster noget. Testmaskinen har intet grafikkort, så skriv i prøven, at tabletten skal måles.
5. **Alle tests:** `--ændret` vælger hele samlingen, fordi `js/main.js` er ændret (ca. 30 min, i baggrunden). Kørt alene 22. december: `lys` (12), `ordbog` (44) og `skaermliste` (19) består. `karrusel` har 17 fejl (punkt 1 og 2). `system`, `ordforklaring`, `forloeb` og `forloeb-plads` er ikke kørt endnu.
6. **Dokumenter, til sidst:** `docs/kode.md` (rækken om `kode/lys.md`), `docs/kode/testadgang-2.md`, `tests/README.md` og `tests/docs/` (`lys`), `docs/plan-verdener.md` (Elektricitet har to dele), CLAUDE.md's korte oversigt (`lys.js`) og prøven som nr. 25 i `docs/ikke-afproevet.md`. Flyt `prompt-lys-1b.md` og denne fil til `docs/arkiv/`, når PR'en er klar.

Rør ikke `js/kosmos.js`, `js/kosmos/oversigt.js`, `js/faenomenskaerm.js`, `js/gaader.js`, `js/gaader/` og `js/data/gaader*`, hvis de andre sessioner stadig er i gang.
