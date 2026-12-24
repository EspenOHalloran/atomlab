# Prompt: Bohrs bog, B2 Turen, trin 1-2

*Skrevet 24. december 2026 efter B1 (spor Videnskabsfolkene). Andet af otte byggetrin (B1-B8, [drejebogens](drejebog-bohr.md) afsnit 15). Mellemstor opgave, én PR. **Model: Opus. Effort: høj.***

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. Valgene i drejebogens afsnit 16 er besvaret.

**Brugt 24. december 2026.** Trin 1-2 er lavet, og næste er [B3](prompt-bohr-4.md).

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Bohr B2: Turen, trin 1-2". Tjek først i `origin/main`, at B2 ikke er lavet (`git ls-tree origin/main js/bog/bohr.js`). Ny gren `claude/bohr-b2` fra `main`.
>
> Byg B2 fra `docs/drejebog-bohr.md`: spiralen med lysets bånd (wow 1) og røret med de fire streger. Ikke trin 3 og laboratoriets kapitel "Reglerne" (B3), gåden (B4) eller resten.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1-3, 5, 12, 14 og 15, `docs/kode/opdagelser-bohr.md`, Ø2 i `docs/kode/opdagelser-oersted.md` (forbilledet for en halv tur), faktafilens afsnit 1 og 7 (`docs/fakta-videnskabsfolk/bohr.md`), `docs/stilguide.md` A og B og tjekliste D, E og F. Se på `js/bog/oersted.js` med `grep` efter `lavFortælling`, `forløbDel` og `fri`, ikke hele filen.
>
> Det, der skal laves:
> 1. **`js/bog/bohr.js`:** `lavFortælling` med atomet til venstre og lysets bånd til højre eller under. Tynde, sorte streger, og kun lyset har farve. Det, man kan trykke på, er lyseblåt (A7).
> 2. **Fysikken uden DOM** i `js/data/opdagelser/bohr.js`, så Node kan regne efter: bølgelængden 45,6 nm · (r/a₀)^1,5, start ved 7 a₀ (844 nm, kan ikke ses), rødt ved 6,2 a₀ og violet ved 4,3 a₀. De fire streger er 656, 486, 434 og 410 nm.
> 3. **Trin 1:** gættet, tryk på elektronen, spiralen på ca. 5 s, regnbuen, der bliver stående, "kan ikke ses" under violet, glimtet, "Prøv igen" og "Vis mig". Med `ROLIG` fire trin uden glimt. **Trin 2:** røret tændes, og stregerne kommer én for én med skiltene "Sådan burde det være" og "Sådan er det".
> 4. **`js/data/forloeb/bohr.js`** (i `liste.js`) med teksterne fra afsnit 5. "Det så du" siger kun det, trin 1-2 har vist, og siger ærligt, at resten er på vej, til B3 er lavet. Reglen må ikke røbes.
> 5. **`js/data/opdagelser.js`:** `forløb` og `scene`, og `OPSLAG` får fortællingen. Slet `påVej`. Så kommer "Begynd" af sig selv.
> 6. **Laboratoriet:** kapitlet "Faldet" (slip elektronen, hvor man vil. At lyset begynder et andet sted, er noget, man selv finder, og ingen tekst nævner det).
> 7. **Tests** (`tests/opdagelser.mjs`): Node: farven ved hver afstand. Browser: tryk, "Vis mig", `ROLIG` og telefon på langs. Brug `ståStille(page)` i stedet for faste pauser. Ret antallet af ture og bøger med en tur (`grep -rn "ture'" tests`).
>
> **Rør ikke** `js/kvante/`, `js/kvante-toner.js`, `js/lys.js`, `js/data/lys.js` og `js/scene3d.js`. Kun læsning: Findes farven for en bølgelængde allerede som en fælles funktion, så importér den i stedet for at skrive en ny.
>
> Afslut med `/faerdig`, B2 i `docs/kode/opdagelser-bohr.md`, kryds i drejebogens afsnit 15, status i sporets fil og `docs/prompt-bohr-4.md` (B3). Commit, PR og merge.

## Husk
- **Det mest usikre:** at et barn forstår, at faldet er det, der *burde* ske. De to skilte bærer det.
- Skriv ikke, at Bohr *forklarede* noget. Han satte en regel.
- Regnbuen skal kunne ses på det lyse papir: Lyset er dæmpet i turen (drejebogen afsnit 3), ellers gløder farverne ikke.
- Teksterne faktatjekkes mod faktafilen. Farverne i filen er tal i luft.
