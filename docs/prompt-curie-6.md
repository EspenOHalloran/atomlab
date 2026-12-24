# Prompt: Curies bog, C5 Skuret (wow 2 og faren)

*Skrevet 24. december 2026 efter C4 (spor Videnskabsfolkene). Forsiden, turen, laboratoriet og gåden er lavet. C5 er bogens smukkeste øjeblik og dens sværeste tekst. Stor opgave, én PR. **Model: Opus. Effort: xhigh.***

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Curie C5: Skuret". Tjek først i `origin/main`, at det ikke er lavet (`git ls-tree origin/main js/bog/ | grep curie-skur`). Ny gren `claude/curie-c5` fra `main`.
>
> Byg opslag 4 "Skuret" i Curies bog efter drejebogens afsnit 7: et ton sten, tallet, der klatrede, mørket, hvor glassene lyser (wow 2), og det, ingen kunne mærke.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, `docs/kode/opdagelser-curie.md`, drejebogen (`docs/drejebog-curie.md`) afsnit 3, 7, 12, 14, 15 og 16, faktafilens afsnit 4, 5, 8 og 10 (`docs/fakta-videnskabsfolk/curie.md`), `docs/stilguide.md` og tjekliste B, D, E og F. I koden: `js/bog/curie-gaade.js` (den nyeste: jagten uden DOM, `an` og `VARER`, knapperne og `ROLIG`), og hvordan `vennen` og `sedlerne` har deres egen linje i `lavScene` i `js/opdagelser.js`.
>
> Det, der skal laves:
> 1. **Ny `js/bog/curie-skur.js`** og et opslag `skuret` i `OPSLAG` (og en linje i `lavScene` i `js/opdagelser.js`), med teksterne i `js/data/opdagelser/curie-skur.js`.
> 2. **Del 1 og 2:** gruset og det lille glas, og "Krystallisér igen ›" med tallene 138, 146, 174, 225 og 226,45, til brikken glider på plads som nummer 88. En lille linje siger, at hver omgang står for mange hundrede rigtige.
> 3. **Del 3, wow 2:** Lampen slukkes, og glassene lyser ét efter ét. Farven på radiums lys slås op, før glassene tegnes (drejebogen afsnit 14). Med `ROLIG` en blød toning. Følg wow-reglen i stilguiden C1 (billeder før og efter).
> 4. **Del 4:** de to spalter "Det vidste de" og "Det ved vi nu", ord for ord fra drejebogen. Rolig tone, ingen billeder af sår.
> 5. **Vejen fra gåden:** `videre: 'Men kunne nogen se det?'` i `GÅDE` i `js/data/opdagelser/curie-gaade.js`. Testen af gåden siger i dag, at vejen ikke findes (`!slut.videre`), så ret den.
> 6. **Tests** i `tests/opdagelser.mjs`: Node: 138 til 226,45, og teksterne om faren er drejebogens. Browser: mørket, `ROLIG`, 375×667 og 844×390.
>
> **Vurdér Blender** (reglen i CLAUDE.md): Drejebogen siger nej til skuret (glas og lys i mørke), men skriv valget i PR'en.
>
> **Rør ikke** `js/vaerksted.js`, `js/reaktor.js`, `js/lys.js`, `js/data/fakta.js`, `js/data/citater.js`, `js/scene3d.js` og hylden i `js/bog.js`. I `style.css` kun Opdagelsernes blok.
>
> Afslut med `/faerdig` og `/faktatjek`, `docs/kode/opdagelser-curie.md`, kryds ved C5 i drejebogens afsnit 15, status i sporets fil, "Ikke afprøvet" og `docs/prompt-curie-7.md` (C6 Find splinten). Commit, PR og merge.

## Husk
- **Mål med `ståStille(page)`** i testene, også med "reducer bevægelse" (erfaringen fra C4).
- **`tests/vaerktoejer/curie-gaade-billeder.mjs`** er hurtig at kopiere til skurets billeder.
- **Bliver bogen fire sider,** så tjek testene, der regner med tre opslag hos Curie.

## Status
**Lavet og merget 24. december 2026** ([koden](kode/opdagelser-curie.md), C5). Næste er [C6](prompt-curie-7.md).
