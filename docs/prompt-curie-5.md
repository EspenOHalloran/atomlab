# Prompt: Curies bog, C4 Følg strålingen (gåden)

*Skrevet 24. december 2026 efter C3 del 2 (spor Videnskabsfolkene). Forsiden, turen og laboratoriet er lavet. C4 er bogens gåde i tre dele. Mellemstor til stor opgave, én PR. **Model: Opus. Effort: høj.***

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene.

## Resten af C4 (skrevet 24. december 2026, da den første session blev for stor)
> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Curie C4: merge". Grenen `claude/curie-c4` er færdig: gåden, tests, fakta og alle dokumenter er skrevet og pushet. Skift til grenen, merge `origin/main` ind, og kør `node tests/koer-alle.mjs --ændret` i baggrunden. Ret det, der fejler. Kig på ét billede af gåden på en telefon (`tests/vaerktoejer/curie-gaade-billeder.mjs`). Lav så PR'en og merge den (`/faerdig` trin 9). Skriv i PR'en, at Blender er fravalgt (2D-bog). Læs ikke drejebogen eller faktafilen. **Model: Opus. Effort: medium.**

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Curie C4: Følg strålingen". Tjek først i `origin/main`, at det ikke er lavet (`git ls-tree origin/main js/bog/ | grep curie-gaade`). Ny gren `claude/curie-c4` fra `main`.
>
> Byg gåden "Følg strålingen" (opslag 3) i Curies bog efter drejebogens afsnit 6: del stenen op, mål begge glas, og følg det, der stråler mest, til man finder polonium og så radium.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, `docs/kode/opdagelser-curie.md`, drejebogen (`docs/drejebog-curie.md`) afsnit 3, 6, 11, 12 og 15, faktafilens afsnit 3 (`docs/fakta-videnskabsfolk/curie.md`), `docs/stilguide.md` og tjekliste B, D og F. I koden: `js/bog/curie-maaler.js`, `js/data/opdagelser/curie.js`, og hvordan en anden bog har sin gåde (`lavGåde` i `js/opdagelser.js`, `js/bog/tycho-gaade.js` eller Ørsteds).
>
> Det, der skal laves:
> 1. **Ny `js/bog/curie-gaade.js`** og et opslag `gaaden` i `OPSLAG` med teksterne i `js/data/opdagelser/curie.js`.
> 2. **Del 1, polonium:** tre delinger (uranet bliver i væsken, kobberet bliver i væsken, røret bliver varmet op). Man måler begge glas og vælger. Undervejs siger måleren kun "stærkere" og "svagere", for de skrev ikke tallene mellem 2,5 og 400. Vælger man det svage glas, er der en vej tilbage og et vink, ingen fejl.
> 3. **Del 2, radium:** Et af de glas, man stillede fra sig, stråler stadig: 60 og så 900 gange uran.
> 4. **Del 3, stregen:** Barium trækkes hen over stoffets lys, og én streg passer ikke. Kun den ene streg (381,48 nm, lige uden for det, øjet ser) er i faktafilen. Slå bariums streger op, før de tegnes. Link til Lys og farver.
> 5. **"begblende" i Ordbogen** (`js/data/ordbog.js`, på sin plads i alfabetet). Laboratoriets linje siger "en sort, tung malm med uran i". Brug de samme ord.
> 6. **Turens veje:** "Bladr videre: Side 3, Følg strålingen ›" bliver den vigtige vej af sig selv, når opslaget findes (`js/opdagelser.js`). Fjern `primær` fra "Leg med måleren" i `VEJE`.
> 7. **Tests** i `tests/opdagelser.mjs`: Node: der er altid en vej til begge stoffer, og tallene 2,5, 400, 60 og 900 er faktafilens. Browser: det forkerte glas giver et vink, hele gåden med finger på 375×667 og 844×390, og `ROLIG`.
>
> **Vurdér Blender** (reglen i CLAUDE.md): Bogen er tegnet i 2D med tynde streger, så anbefalingen er nej, men skriv valget i PR'en.
>
> **Rør ikke** `js/vaerksted.js`, `js/reaktor.js`, `js/lys.js`, `js/data/fakta.js`, `js/data/hvorfor.js`, `js/data/citater.js` og `js/scene3d.js`. I `style.css` kun Opdagelsernes blok.
>
> Afslut med `/faerdig` og `/faktatjek`, `docs/kode/opdagelser-curie.md`, kryds ved C4 i drejebogens afsnit 15, status i sporets fil, "Ikke afprøvet" og `docs/prompt-curie-6.md` (C5 Skuret, Opus xhigh). Commit, PR og merge.

## Husk
- **Knapper på en lille telefon:** Laboratoriets gitter i `style.css` (`[data-cu-lab]:has(.cu-proeve)`) viser, hvordan 16 knapper kan stå på 375×667 og 844×390. `tests/vaerktoejer/curie-lab-billeder.mjs` er hurtig at kopiere til gådens billeder.
- **Bliver bogen tre sider,** så tjek testene, der regner med to opslag hos Curie.
- **Uranet er ikke det stærke:** Det er delens første "nå!". Lad måleren vise det, før teksten siger det.
