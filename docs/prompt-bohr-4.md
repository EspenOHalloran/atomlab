# Prompt: Bohrs bog, B3 Reglen (turens trin 3) og laboratoriets kapitel "Reglerne"

*Skrevet 24. december 2026 efter B2 (spor Videnskabsfolkene). Tredje af otte byggetrin (B1-B8, [drejebogens](drejebog-bohr.md) afsnit 15). Mellemstor opgave, én PR. **Model: Opus. Effort: høj.***

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene.

**Brugt 24. december 2026.** B3 er lavet, og næste er [B4](prompt-bohr-5.md).

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Bohr B3: Reglen". Tjek først i `origin/main`, at B3 ikke er lavet (`git show origin/main:js/data/forloeb/bohr.js | grep "id: 'regel'"`). Ny gren `claude/bohr-b3` fra `main`.
>
> Byg B3 fra `docs/drejebog-bohr.md`: turens trin 3 med de tre kort, den rigtige "Det så du" og laboratoriets kapitel "Reglerne". Ikke gåden (B4) eller resten.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1-3, 5, 12 og 15 (med afvigelserne i B2), `docs/kode/opdagelser-bohr.md`, faktafilens afsnit 1, 2 og 7 (`docs/fakta-videnskabsfolk/bohr.md`), `docs/stilguide.md` A og B og tjekliste D og F. `js/bog/bohr.js` er ca. 640 linjer: læs den hele, for trin 3 bruger `geo`, `ramme`, `regnbue` og `stregbånd`.
>
> Det, der skal laves:
> 1. **Fysikken uden DOM** i `js/data/opdagelser/bohr.js`: ringene ligger ved n² Bohr-radier, og hoppene 3→2, 4→2, 5→2 og 6→2 giver 656, 486, 434 og 410 nm. En funktion giver lyset for hver af de tre regler: en regnbue, ingenting eller de fire streger. Node viser, at kun én passer.
> 2. **Trin 3 (`regel`):** gættet med tre svar, de tre kort ved kanten (træk eller tryk), og et tredje bånd med lyset fra den valgte regel lige under de rigtige streger. Den rigtige falder på plads med et klik og en tone pr. streg (`lyd.streng(900 / nm)`). Færdig, når den tredje regel er prøvet. "Vis mig" og ROLIG. Ringene op til 6 (36 a₀) kan ikke være på billedet i samme mål som faldet, så vælg et andet mål, og skriv det i toppen af filen og i `docs/kode/`.
> 3. **"Det så du"** med drejebogens tekster (kernesætning, hvorfor og betydning med hafnium). Slet den foreløbige udgave og "på vej" i `VEJE`. Gåden er først den vigtige vej, når B4 er lavet.
> 4. **Laboratoriet:** kapitlet "Reglerne" (de tre kort, og hvilket hop der gav hvilken streg). `fri(kap)` laver selv kapitelknapperne, når `FRI.kapitler` har to.
> 5. **Tests** (`tests/opdagelser.mjs`): Node: kun én regel giver fire streger. Browser: kortene, telefon på langs og ROLIG. Testen "Bohrs tur" siger nu, at intet må røbe reglen: Lad den gælde trin 1-2 og forsiden.
>
> **Rør ikke** `js/kvante/`, `js/kvante-toner.js`, `js/lys.js`, `js/data/lys.js` og `js/scene3d.js`. Kun læsning.
>
> Afslut med `/faerdig`, B3 i `docs/kode/opdagelser-bohr.md`, kryds i drejebogens afsnit 15, status i sporets fil og `docs/prompt-bohr-5.md` (B4). Commit, PR og merge.

## Husk
- Bliver `js/bog/bohr.js` for lang, så læg trin 3 i sin egen fil (`js/bog/bohr-regel.js`) som `newton-ud.js`.
- På 844×390 er lærredet under turen kun ca. 425 × 290 px. To bånd og navnene fylder allerede højden i trin 2, så tre bånd kræver lavere bånd, eller at regnbuen fra trin 1 går ud. Se det på et billede først (`node tests/vaerktoejer/bohr-billeder.mjs`).
- Skriv ikke, at Bohr *forklarede* noget. Han satte en regel. Skriv "hop" og "ringe", ikke "trin" (drejebogen afsnit 12).
- Bohrs tal lå ca. 6 % fra målingerne på konstanten, og så usikre var målingerne også (faktafilen afsnit 1).
