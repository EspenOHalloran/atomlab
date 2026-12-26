# Prompt: Millers glasopstilling, PR 2 (bord, stativ og apparater fra Blender)

*Skrevet 26. december 2026, da PR 1 blev færdig. **Model: Opus. Effort: xhigh.** Spor: Molekyler. Gren: `claude/miller-2` fra `origin/main`. Navngiv chatten "Molekyler · Miller PR 2".*

**Brugerens go:** givet 26. december 2026 ("gå med din anbefaling", [drejebog-miller.md](../drejebog-miller.md) afsnit 3, valg 3a: bord, stativ og apparater fra Blender, glasset i koden).

**Læs først:** drejebogens afsnit 0 (Millers artikel) og "Hvad der laves i Blender, og hvad der bliver i koden", "Forsøget" i [kode/begyndelsen.md](../kode/begyndelsen.md), [erfaringer/blender.md](../erfaringer/blender.md) og [blender-2.md](../erfaringer/blender-2.md), `docs/lige-nu/molekyler.md` og tjekliste D, E, E3 og F. Se et færdigt bord som forbillede: `billeder/ild/` eller `billeder/strom/` med `lav_*.py` og `js/strom/bord-blender.js`.

**Start med det ærlige spørgsmål** (drejebogens valg 3): Åbn `#begyndelsen` › Forsøget på 1440 × 900, 1024 × 768 og 892 × 412, og skriv kort, hvad Blender skal løfte. I PR 1 er det pladen, stangen, varmeskålen og hanen, der ser enkle ud. Glasset, vandet, dampen og gnisten er gode og bliver.

**Byg:**
1. `billeder/miller/lav_opstilling.py` (med `billeder/blender_faelles.py`): bordpladen (træet fra Ørsteds bord genbruges), stativ med klemmer om den store kolbes hals og røret til venstre, varmekappen under den lille kolbe, Tesla-spolen med ledning til den ene elektrode, køleslanger på de to studser, hanen og elektrodernes holdere. **Målene er i centimeter** med midten af den store kolbe i (0, 0), som i `js/liv/opstilling.js` (`LILLE`, `BUND`, `GNIST`, køleren ved y −14,4 til −24,6).
2. `js/liv/opstilling-blender.js`: hentes med `lavHentModel` (`js/blender/hent.js`, også modulet) og bytter `holder` ud. Uden modellen står PR 1's `holder` der (reserven). Varmekappen skal kunne gløde (`glød`), og gnistens lys må gerne ses på bordet.
3. Prøv en svag spejling af rummet (`rummet()` i `js/blender/bagt.js`) i glassets shader. Behold den tydelige kant.

**Grænser:** højst 0,35 MB nyt på pc og 0,25 MB på tabletten. Intet `transmission`. De fælles filer i `js/blender/` røres ikke uden en grund. Skiltene, dagene og skiltenes pladser skal stadig passe (`tests/begyndelsen-miller.mjs`). Bordet må ikke dække bøjningen nederst.

**Tjek:** reserven, langsomt net, før og efter fra samme vinkel, tid pr. billede før og efter, og punktet P i [ikke-afproevet.md](../ikke-afproevet.md) (Tab A11). Ret "stativet og varmen har vi selv fundet på" i "Ærligt talt", så det også nævner bordet og apparaterne.

**Er der plads:** PR 3 i samme session (drejebogen: ca. 4 sekunder i turens trin 1, hvor man ser hele opstillingen, og billedet glider ind i den store kolbe. "Næste ›" og et tryk springer over, `ROLIG` hopper direkte). Ellers skriv `docs/prompt-miller-3.md`.

**Filer, du ejer:** `js/liv/opstilling*.js`, `js/begyndelsen.js`, `js/data/liv/begyndelsen.js`, Begyndelsens blok i `index.html` og `style.css`, `billeder/miller/`, `tests/begyndelsen*.mjs`. Brug `/faerdig`, og vis brugeren et billede før og efter.
