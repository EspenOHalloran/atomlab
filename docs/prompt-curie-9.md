# Prompt: Curies bog, C8 "Om Curie"

*Skrevet 25. december 2026 efter C7 (spor Videnskabsfolkene). Alt andet i bogen er lavet. C8 er den sidste side og linkene begge veje. Så er bogen hel. Én PR. **Model: Opus. Effort: høj** (fakta om faren, Nobelprisen og kisten).*

**Status: lavet 25. december 2026.** Bogen er hel.

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. C8 retter én linje i andre dele, så spørg orkestratoren, om nogen arbejder i Værkstedet, Lys, Tychos eller Einsteins bog.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Curie C8: Om Curie". Tjek først i `origin/main`, at det ikke er lavet (`git grep -n "export const OM" origin/main -- js/data/opdagelser/ | grep curie`). Ny gren `claude/curie-c8` fra `main`.
>
> Byg det sidste opslag "Om Curie" i Curies bog efter drejebogens afsnit 10, bygget som "Om Ørsted" (Ø6).
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, `docs/kode/opdagelser-oersted.md` (Ø6), `docs/kode/opdagelser-curie.md`, drejebogen (`docs/drejebog-curie.md`) afsnit 10, 12, 14, 15 og 16, faktafilens afsnit 5, 6, 8, 9 og 10 (`docs/fakta-videnskabsfolk/curie.md`), `docs/eftersyn-boeger/curie.md` (det om Bémont), `docs/stilguide.md` og tjekliste B, D og F. I koden: `OM` i `js/data/opdagelser/oersted.js` og `omHTML` i `js/bog.js`.
>
> Det, der skal laves:
> 1. **`OM`** i en ny `js/data/opdagelser/curie-om.js` (eksporteret fra `curie.js`) og opslaget `om` til sidst i `OPSLAG`: to tal, tre sætninger, fire spørgsmål, "For nørder" og "Ærligt talt". Gustave Bémont skal med.
> 2. **"Ærligt talt"** samler alle "Snyd til Ærligt talt (C8)" fra `docs/kode/opdagelser-curie.md` (C2-C7), kort og i almindeligt sprog.
> 3. **`BOGEN.sidst`** i `js/data/opdagelser/curie-sider.js`: spørgsmålet på den sidste side, der svares på i det første spørgsmål (fx "Men hvad gjorde Marie selv?").
> 4. **Den vigtige knap** "Se en radiumkerne henfalde ›" til Værkstedet med radium bygget, og **linkene begge veje** fra tabellen i afsnit 10. Kun én linje hvert sted.
> 5. **Slå op først** (afsnit 14): hvor mange der foreslog kun Becquerel og Pierre, artiklen i *Nature* fra 1995 om kisten og citatet `curie` i `js/data/citater.js`. Det usikre kommer ikke på skærmen.
> 6. **Tests** i `tests/opdagelser.mjs`: vejene, fælderne fra faktafilens afsnit 10 og "Ærligt talt" i Node, og i browseren den sidste side og linkene begge veje.
>
> **Vurdér Blender** (reglen i CLAUDE.md): siden er tekst, så nej.
>
> Afslut med `/faerdig` og `/faktatjek`, `docs/kode/opdagelser-curie.md`, kryds ved C8 i drejebogens afsnit 15, status "prøve" i sporets fil og oversigten `docs/lige-nu.md`, og et punkt om bogen i "Ikke afprøvet" (E. En bog fra hylden). Commit, PR og merge.

## Husk
- **`docs/kode/opdagelser-curie.md` er 20 KB.** Lav `opdagelser-curie-2.md` til C6-C8 (som Bohrs), og ret oversigten i `docs/kode.md`.
- **Budgettet for "Om …"** tjekkes for alle bøger øverst i `tests/opdagelser.mjs`.
- **Linkene ind i bogen** kan pege på et opslag: `opdagelser:curie:skuret`.
- **Den sidste side i "Siderne fra 1898"** får først knappen "Næste side", når `om` findes. Mål den på 667×375 og 375×667.
- **CSS:** Kommentaren sidst i en linje med en regel, og `@media` og `@container` på én linje.
