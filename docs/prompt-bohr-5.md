# Prompt: Bohrs bog, B4 Stjernens streger (gåden)

*Skrevet 24. december 2026 efter B3 (spor Videnskabsfolkene). Fjerde af otte byggetrin (B1-B8, [drejebogens](drejebog-bohr.md) afsnit 15). Mellemstor opgave, én PR. **Model: Opus. Effort: høj.***

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Bohr B4: Stjernens streger". Tjek først i `origin/main`, at B4 ikke er lavet (`git ls-tree origin/main js/bog/bohr-gaade.js`). Ny gren `claude/bohr-b4` fra `main`.
>
> Byg B4 fra `docs/drejebog-bohr.md` afsnit 6: gåden "Stjernens streger". Ikke uenigheden (B5) eller resten.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 2, 3, 6, 12 og 15 (med afvigelserne i B2 og B3), `docs/kode/opdagelser-bohr.md`, faktafilens afsnit 1 og 7 (`docs/fakta-videnskabsfolk/bohr.md`), Ø4 i `docs/kode/opdagelser-oersted.md` (forbilledet for en gåde: hvordan opslaget kobles på i `js/bog.js` og `js/opdagelser.js`), `docs/stilguide.md` A og B og tjekliste B, D og F. Af `js/bog/bohr.js` kun `geo`, `ramme`, `regnbue`, `streg` og `xVed`.
>
> Det, der skal laves:
> 1. **Fysikken uden DOM** i `js/data/opdagelser/bohr.js`: stjernens fem streger (656,0, 541,2, 485,9, 454,2 og 433,9 nm) regnet fra helium, der har mistet en elektron (4 gange hydrogens energi, hop til ring 4, og R = 109.722 cm⁻¹). De tre atomer: hydrogen, helium (`STREGKODER` i `js/data/lys.js`, kun læsning) og helium uden den ene elektron. Node viser, at hver anden streg passer med hydrogen, og at kun ét atom giver alle fem.
> 2. **`js/bog/bohr-gaade.js`:** forordet (1896, Pickering), del 1 (træk hydrogens bånd hen over stjernens) og del 2 (find atomet blandt tre). "Tæt på" tæller (B5), tastatur og tryk virker også, ROLIG uden bevægelse. Stjernen tændes, når alle fem passer.
> 3. **Teksterne** fra afsnit 6, og `/faktatjek` på dem (Pickering 1896, Evans 1913, og om stjernen ζ Puppis kan ses fra Danmark, kun hvis det skrives).
> 4. **Vejene:** `OPSLAG` får gåden, og `VEJE` i "Det så du" får "Løs stjernens gåde ›" som den vigtige knap. "Leg med reglerne" og "Tag turen igen" bliver.
> 5. **Tests** (`tests/opdagelser.mjs`): Node som ovenfor. Browser: træk, tastatur og ROLIG på 844×390. Testen "Bohrs tur: tre trin og to gæt" siger, at `OPSLAG` er forsiden og fortællingen: Ret den.
>
> **Rør ikke** `js/kvante/`, `js/lys.js`, `js/data/lys.js` og `js/scene3d.js`. Kun læsning.
>
> Afslut med `/faerdig`, B4 i `docs/kode/opdagelser-bohr.md`, kryds i drejebogens afsnit 15, status i sporets fil, prøvelistens nr. 75 (samme prøve) og `docs/prompt-bohr-6.md` (B5). Commit, PR og merge.

## Husk
- Hydrogens tre streger ligger kun 0,1-0,3 nm fra stjernens. På båndet er det under en pixel, så lup'en er det eneste sted, forskellen kan ses.
- Farven ved 541 nm er grøn og ved 454 nm blå (`farveNavn`). Skriv ikke, at stjernen er grøn.
- Bohr *regnede* det ud. Skriv ikke, at han så stjernen, og ikke, at Pickering var dum: Hver anden streg passede jo.
- Kør Bohrs egne blokke i `tests/opdagelser.mjs` alene først (hele filen tager flere minutter). `--ændret` kører næsten alt, fordi `js/data/forloeb/bohr.js` hører til listen over ture. Rører B4 ikke den fil, bliver kørslen kortere.
