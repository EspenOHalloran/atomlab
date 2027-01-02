# Prompt: Liv PR 3, proteinet og ribosomet

***Delt i to 1. januar 2027:** ribosomet, budbringerne og lyset (punkt 2-4, PR 3b) er lavet. Proteinet (punkt 1, PR 3a) har sin egen [prompt](prompt-liv-3a.md).*

*Skrevet af orkestrator (60) 1. januar 2027. **Model: Opus. Effort: xhigh.** Spor: Molekyler. Gren: `claude/liv-3`. Navngiv chatten "Liv · PR 3: proteinet og ribosomet".*

**Brugerens go:** 1. januar 2027: "Ja, start Liv PR 3 og kør resten af pakken". Det ændrer svaret fra 29. december (vent til efter version 1).

**Læs:** tabellen (nr. 2 og 3) og PR 3 i [review-liv.md](../review-liv.md), `docs/lige-nu/molekyler.md`, `docs/kode/liv-*.md`, [fakta-faelder-liv.md](../erfaringer/fakta-faelder-liv.md) og tjekliste E (og B, hvis tekster ændres). Reviewet er fra før cellen og væsken blev bygget, så se på de to skærme, som de er nu, først.

**Opgaven**
1. **Proteinet** foldes til hæmoglobinets rigtige form efter målte koordinater fra Protein Data Bank. Vælg selv strukturen, og skriv nummer, kilde og licens ind samme sted som DNA'ets. Koordinaterne skæres ned til det, der vises, og lægges i repoet. Intet hentes fra PDB, mens programmet kører.
2. **Ribosomet** får sin rigtige omtrentlige form i stedet for to glatte æg.
3. **Budbringerne og bogstaverne** skal kunne ses: intet, der brænder ud i hvidt eller drukner i glød.
4. Skærmene skal passe til cellens væske og lys (ikke stjernehimmel).

**Grafikken:** Blender er standard, men proteinet bygger på data, så det laves i koden (reviewets vurdering). Afgør selv ribosomet, og skriv grunden i PR'en.

**Grænser:** Ingen nye scener eller ture. Turens trin og gæt virker som før. Vejen, kæden foldes ad, er en forenkling: sig det i "Ærligt talt". Det skal kunne køre på Tab A11 (`LAV_KVALITET`), og filerne skal holdes små (cellens grænse var ca. 0,6 MB på tablet). Skriv en kort måleopgave med `?maal` i [ikke-afproevet.md](../ikke-afproevet.md).

**Domænet `files.rcsb.org`** var lukket, da prompten blev skrevet. Orkestratoren har bedt brugeren åbne det. Er det stadig lukket, så begynd med ribosomets udseende, lyset og budbringerne, og skriv til orkestratoren. Gæt aldrig koordinater.

**Andre sessioner kører samtidig:** Volt PR 3b (Elektricitet) og filmen over Olympus Mons (Solsystemet). Rør ikke deres filer. De fælles dokumenter rettes til sidst.

**Færdig:** billeder før og efter (pc, tablet og telefon), `/faktatjek` af ændrede tekster, `/faerdig`, PR og merge. Bliver opgaven for stor til én session (ca. 250.000 tokens), så del den i 3a (proteinet) og 3b (ribosomet), og skriv prompten til 3b.
