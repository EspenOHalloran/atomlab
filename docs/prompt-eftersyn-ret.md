# Prompt: Ret fundene i bøgerne (én bog pr. session)

*Skrevet 24. december 2026 af orkestrator (38). **Model: Opus. Effort: xhigh** (fakta). Spor: Opdagelserne. Gren: `claude/ret-<bog>` fra `origin/main`. Rækkefølge: Bohr, Galilei, Huygens, Newton, Tycho, Ørsted, Curie, Rømer, Einstein. Sæt kryds nederst.*

**Brugerens go (24. december kl. ca. 23.40):** "Ryd op i nat", på spørgsmålet, om fundene i de ni bøger må rettes og merges: alle 14 hos Bohr, men ikke Einsteins fund 1 (GPS) og 2 (kernesætningen "Du har selv læst de tre ligninger"). De to venter på brugeren.

## Opgaven
1. Læs `docs/eftersyn-boeger/<bog>.md`, `docs/erfaringer/fakta-faelder.md` og bogens filer. Tjek først med git, om et fund allerede er rettet.
2. **Tjek hvert fund igen, før det rettes.** Eftersynet kan tage fejl. Fakta slås op (`/faktatjek`), især hvor kilden kun var et søgeresultat. Holder et fund ikke, så lad teksten være, og skriv hvorfor. Er du i tvivl om fakta, så vælg det forsigtige.
3. Ret det værste først. Ret samme påstand alle de steder, den står, også i faktafilen, fælderne og drejebogen, hvis de er forkerte.
4. Dansk, som en 13-årig forstår. En rettelse må ikke røbe svaret på et gæt eller en gåde. Se de ændrede tekster på pc og på en lav telefonskærm.
5. **Kræver et fund, at en tur eller gåde bygges mærkbart om** (ud over det, fundet foreslår), eller at en tekst, brugeren selv har valgt, ændres, så lad det være, og skriv det til orkestratoren.
6. Få nye tjek: kun til rettede fejl i koden. `node tests/koer-alle.mjs --ændret`, `/faerdig`, PR og merge. Skriv ved hvert fund i eftersynet: rettet, ikke rettet (hvorfor) eller venter på brugeren.

**Særligt:** Bohr 12-14 har brugeren selv sagt ja til. Punkt 14 skal faktatjekkes, og den må ikke røbe hoppene. Tychos fund 3-5 rettes også i `docs/erfaringer/fakta-faelder-videnskabsfolk.md` og faktafilen. Huygens 1: følg forslaget (trin 4 slutter ved ANNULO).

## Færdige
- [x] Bohr (25. december 2026, alle 14)
- [x] Galilei (25. december 2026, alle 10)
- [x] Huygens (25. december 2026, alle 12)
- [x] Newton (25. december 2026, alle 10)
- [x] Tycho (25. december 2026, alle 12)
- [x] Ørsted (25. december 2026, alle 12)
- [x] Curie (25. december 2026, ti af 11, nr. 11 kommer med i C8)
- [x] Rømer (25. december 2026, alle otte)
- [x] Einstein (25. december 2026, fund 3-10. Fund 1 og 2 venter på brugeren)
