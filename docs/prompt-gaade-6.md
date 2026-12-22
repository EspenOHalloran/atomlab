# Prompt: Gåde 6, byg kortet og scenen (Opus, høj)

*Skrevet 22. december 2026 af sessionen "Gåderne · Gåde 6", da den nåede 250.000 tokens. Faktagrundlaget og drejebogen er færdige.*

> Spor: Gåderne. Navngiv chatten "Gåderne · Gåde 6 (byg)". Fortsæt på grenen `claude/gaade-6` (merge `origin/main` ind først), én PR. Brugerens go 22. december 2026: "Byg løs. Vi må teste senere."
>
> **Læs kun:** docs/lige-nu/gaaderne.md, docs/fakta-gaader-grundstof119.md (hele), docs/kode/gaader.md, i docs/kode/gaader-scener.md kun `planet9.js`, stilguiden (`B4`, `B9`, `B14`, `B18`, `B20`, `C1`), tjekliste E's første 12 punkter og den øverste del af js/data/gaader.js (kommentaren) med kortet `planet9`. Skabelonen for koden er js/gaader/planet9.js (400 linjer), ctx står øverst i js/gaader/scene.js, og stregerne og stemplet i js/gaader/streg.js. Læs ikke de andre scener.
>
> **Byg:**
> 1. Tjek status for 119 og 120 igen ("Tjek igen" i faktafilen), og sæt kortet `grundstof119` ind i js/data/gaader.js med drejebogens tekster.
> 2. Lyset `grundstof119` og farven i js/gaader/lys.js, og scenen js/gaader/grundstof119.js (en linje i `SCENER` i scene.js). Kernerne er `InstancedMesh` med Værkstedets farver og pakning (`kerneRadius` i js/atom.js), højst ca. 300 kugler ad gangen, ingen nye objekter i løkkerne, `dt` fra `opdater`, `ROLIG` og `LAV_KVALITET`.
> 3. **Skinnen bliver en ring ved 8 gåder** (`LUKKES_VED` i js/gaader/skinne.js): Se den på pc, tablet på højkant og telefon, og tjek enderne, "Flere gåder er på vej", pilene og "Næste gåde ›". Ser ringen forkert ud, så hæv grænsen, og skriv det i planen.
> 4. Links: `seDet` er `system:118`. En knap til Værkstedet: `data-gaa` har ingen vej til Værkstedet i dag (js/gaa.js stopper ved `NØGLER`). Find den fælles vej, eller spørg. Ret ikke js/vaerksted.js eller js/system.js.
> 5. tests/gaader.mjs tæller syv gåder (linje 24-25) og har tjek for hvert kort: ret dem, og lav 5-10 nye (118 = 20 + 98, 297 − 3 = 294, kæden 118 → 116 → 114 → 112, øen kun stiplet og først efter gættet, intet "119 er fundet", 'Skyd' virker, og "Næste ›" uden skud).
> 6. `/faktatjek`, wow-runden (C1) med billeder før og efter, `node tests/koer-alle.mjs --ændret` i baggrunden, skærmbilleder i telefon, tablet og pc, `/faerdig`, og prøven som nr. 26 i docs/ikke-afproevet.md. Ret docs/plan-gaader-3d.md (tabellen og punktet "Senere"), docs/kode/gaader.md, gaader-scener.md og docs/plan-fable.md (omstridt stof).
>
> Du ejer js/gaader.js, js/gaader/, js/data/gaader* og tests/gaader.mjs. Rør ikke js/kosmos.js, js/kosmos/oversigt.js, js/faenomenskaerm.js, js/paneler.js eller den nye del i Elektricitet. I index.html, style.css og js/data/ordbog.js kun på din linjes plads. PR og merge efter orkestratorens regler, og meld med `send_message`.
