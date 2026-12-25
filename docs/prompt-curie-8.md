# Prompt: Curies bog, C7 Siderne fra 1898

*Skrevet 25. december 2026 efter C6 (spor Videnskabsfolkene). Forsiden, turen, laboratoriet, gåden, skuret og splinten er lavet. C7 er de fire rigtige sider fra 1898. Én PR. **Model: Opus. Effort: høj** (oversættelser fra fransk).*

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Curie C7: Siderne fra 1898". Tjek først i `origin/main`, at det ikke er lavet (`git ls-tree origin/main billeder/biblioteket/ | grep curie-s`). Ny gren `claude/curie-c7` fra `main`.
>
> Byg opslag 6 "Siderne fra 1898" i Curies bog efter drejebogens afsnit 9: fire sider fra *Comptes rendus* med glødende steder, bygget som Ørsteds fire sider (Ø5).
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, `docs/kode/opdagelser-oersted.md` (Ø5), `docs/kode/opdagelser-curie.md` (C6), drejebogen (`docs/drejebog-curie.md`) afsnit 9, 11, 12, 14, 15 og 16, faktafilens afsnit 1, 3 og 9 (`docs/fakta-videnskabsfolk/curie.md`), `docs/stilguide.md` og tjekliste B, D og F. I koden: `BOGEN` i `js/data/opdagelser/oersted.js` og opslag af slags `sider` i `js/bog.js`.
>
> Det, der skal laves:
> 1. **De fire sider** med `lav_bogsider.py curie` (der står allerede `vogn` fra C6): bind 126 `n1100` og `n1101` (s. 1101-1102) og bind 127 `n178` og `n1218` (s. 177 og 1217). Filens navn i adressen er et andet end arkivets id (faktafilen afsnit 9), så værktøjet skal have `url` og `fil`. Rent sort-hvide, ca. 80-150 KB hver, samme udsnit-størrelse, og en række i `KILDER.md` til hver.
> 2. **`BOGEN`** i en ny `js/data/opdagelser/curie-sider.js` med faner, glødende steder, linjerne på fransk og vores oversættelser (drejebogen har dem). **Tjek hver oversættelse mod selve siden.** BnF's linje "Source gallica.bnf.fr / Bibliothèque nationale de France" står ved hver side.
> 3. **"Læg mærke til":** "Jeg har undersøgt" på s. 1101 og "vi" på s. 177.
> 4. **Vejen fra splinten:** `videre` i `SPLINT` i `js/data/opdagelser/curie-splint.js` (fx "Læs siderne fra 1898"). Knappen kommer af sig selv.
> 5. **Tests** i `tests/opdagelser.mjs`: stederne ligger inden for siden, BnF's linje står ved hver, siderne hentes først på opslaget, og splintens test kræver vejen videre.
>
> **Rør ikke** `js/vaerksted.js`, `js/reaktor.js`, `js/lys.js`, `js/data/fakta.js`, `js/data/citater.js`, `js/scene3d.js` og hylden. I `style.css` kun Opdagelsernes blok.
>
> Afslut med `/faerdig` og `/faktatjek`, `docs/kode/opdagelser-curie.md`, kryds ved C7 i drejebogens afsnit 15, status i sporets fil, "Ikke afprøvet" og `docs/prompt-curie-9.md` (C8 Om Curie: samler alt "Snyd til Ærligt talt" fra `docs/kode/opdagelser-curie.md`). Commit, PR og merge.

## Husk
- **Splinten får tre knapper til sidst,** når vejen videre kommer. Mål den på 375×667, 667×375, 844×390 og 1280×700 med begge bokse åbne (`tests/vaerktoejer/curie-splint-billeder.mjs <mappe> "" slut,boks`). På en telefon på langs er kolonnen til knapperne 136 px bred, og der er plads til to rækker.
- **Skriften:** `fonts/lav_skrift.py` fik de franske bogstaver i C1. Tjek de tegn, siderne bruger.
- **Stederne måles med blækket** (et lille script), ikke med øjet, og tegnes oven på siden for at se, at de rammer.
- **CSS:** Kommentaren sidst i en linje med en regel, og `@media` og `@container` på én linje.
