# Prompt: Strøm og magneter PR 1, anden halvdel

*Skrevet 23. december 2026 af sessionen PR 1, som blev for stor (ca. 300.000 tokens). Delen er bygget og ligger på grenen `claude/strom-1`, men der er ingen PR endnu.*

> Spor Strøm og magneter, PR 1 "Ørsteds bord", anden halvdel. Navngiv chatten "Strøm og magneter · PR 1b: test og færdig". Fortsæt på grenen `claude/strom-1` (merge `main` ind først). Opus, høj.
>
> **Læs kun:** docs/plan-strom.md, `js/data/strom.js`, `js/data/forloeb/strom.js` (teksterne) og `js/strom.js` (ca. 480 linjer). `js/strom/bord.js` og `js/strom/felt.js` med `grep`. Læs ikke drejebogen, stilguiden og Lys og farver igen: Det er brugt.
>
> **Sådan er den bygget:** 1 i scenen er 1 cm, +x er nord (højre), +z er øst (mod kameraet). Strøm med fortegn: + drejer nålens røde ende ud mod kameraet. `sted(navn)` regner kameraets kasse ud fra punkterne i `STEDER` og vinklerne i `VINKEL`. `bord.opstil()` stiller op uden at glide, `bord.frigør(true)` løfter nålen ud på ringen (trin 3), `felt.sæt(vinkel)` sætter en lille nål, og `felt.blomst()` breder ringene ud. Testadgang: `atomlabTest.strom` (`tilstand`, `tænd`, `vendBatteri`, `flytTil`, `plads`, `ringPlads`, `spol`).
>
> **Mangler:**
> 1. **De andre størrelser.** `ADRESSE=http://localhost:8000 node tests/vaerktoejer/strom.mjs [tablet|tablet-hoej|telefon|telefon-hoej] taendt fri ringe felt` (start en server først, kør størrelserne samtidig). Set: pc (`start`, `sving`, `vender`, `blomst`, `ringe`, `felt`) og telefon på langs (`start`, `ringe`), og de ser godt ud. Ikke set: tablet begge veje, telefon på højkant og kortet "Det så du". Kig efter: Står navnene inden for scenen og ikke oven i hinanden? Dækker linjen ringene i trin 3 på tabletten? Linjen i trin 1 var for høj på 844×390 (gættene fyldte resten), så spørgsmålet er gjort kortere bagefter. Mål, om den stadig ruller.
> 2. **`tests/strom.mjs`** (navnet står allerede i `tests/koer-alle.mjs`, så filen skal findes, ellers fejler hele samlingen): 5-10 tjek. 45° ved 1,7 A og 2 cm, −45° når batteriet er vendt, 0° slukket, 0° på tværs ved 0,5 A og 180° ved 5 A (`udslag` med `drejet: 90`). Turens tre trin med mus og med finger. 12 små nåle efter en hel tur og 160 bagefter. "Næste ›" før handlingen i trin 3 (`visMig`). Navnene inden for scenen på telefonen. Et skærmskift midt i et træk rydder op.
> 3. **Listerne i andre tests,** der tæller delene: `tests/karrusel.mjs` linje 23 (`elektricitet`), `tests/skaermliste.mjs` linje 37, `tests/sti.mjs` linje 38, `tests/lag.mjs` linje 55, `forloeb` og `forloeb-plads`. Så `node tests/koer-alle.mjs --ændret`.
> 4. **`/faktatjek`** på teksterne. Ikke tjekket mod en kilde endnu: "Før 1820 mente mange forskere, at strøm og magneter var to helt forskellige ting" (opsamlingen), "langsommere end en snegl" er bedre end "nogle centimeter i timen" i `ÆRLIGT` (farten afhænger af strøm og tykkelse, 8 cm i timen gælder 1 A i 2 mm), "få måneder efter var mange i gang" (kortet om Ørsted), og rådet om AA-batteriet.
> 5. **Dokumenterne til sidst:** docs/kode/strom.md, linjer i docs/kode.md, docs/lige-nu.md (nyt spor), docs/kode/testadgang-2.md, docs/plan-verdener.md, `tests/README.md` og `tests/docs/`, og punkt **48** i docs/ikke-afproevet.md. Skriv prompten til PR 2 i docs/plan-strom.md. Så PR og merge i to adskilte kald, og besked til orkestratoren.
>
> **Rør ikke:** Newton N5 (Opdagelserne, `tests/opdagelser.mjs`, `js/data/sider/overblik.js`, `js/kosmos/rumtid.js`) og Småting (`js/maaner/`, `tests/maaner-staa.mjs`).
