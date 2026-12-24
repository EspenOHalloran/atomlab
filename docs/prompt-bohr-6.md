# Prompt: Bohrs bog, B5 Vennen, der sagde nej

*Skrevet 24. december 2026 efter B4 (spor Videnskabsfolkene). Femte af otte byggetrin (B1-B8, [drejebogens](drejebog-bohr.md) afsnit 15). Mellemstor opgave, én PR. **Model: Opus. Effort: høj.***

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Bohr B5: Vennen, der sagde nej". Tjek først i `origin/main`, at B5 ikke er lavet (`git ls-tree origin/main js/bog/bohr-ven.js`). Ny gren `claude/bohr-b5` fra `main`.
>
> Byg B5 fra `docs/drejebog-bohr.md` afsnit 7: opslaget "Vennen, der sagde nej". Ikke spillet (B6) eller resten.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 2, 3, 7, 11, 12 og 15, faktafilens afsnit 3, 4, 6 og 7 (`docs/fakta-videnskabsfolk/bohr.md`), B4 i `docs/kode/opdagelser-bohr.md`, `docs/stilguide.md` A og B og tjekliste B, D og F. Se med `grep`, hvordan `js/bog.js` og `js/opdagelser.js` laver et opslag efter `slags`, før du vælger, hvordan det nye kobles på. I dag er kun `gaaden` og `fortaelling` scener.
>
> Det, der skal laves:
> 1. **Fotoet** (Ehrenfests foto fra Leiden, 11. december 1925): Tjek rettighederne i faktafilens afsnit 6, hent det til `billeder/biblioteket/bohr-einstein.webp`, og skriv kilden og licensen i `KILDER.md`. Er domænet lukket, så spørg med en anmodning til miljøet. Fotoet hentes først, når opslaget åbnes.
> 2. **`js/bog/bohr-ven.js`:** fotoet, linjen under og de fire årstal (1920, 1927, 1930 og 1935) med hver sin lille tegning, der gør noget. Tastatur og tryk, ROLIG uden bevægelse.
> 3. **Valget** "Hvem holder du med?" (Einstein, Bohr, Ved ikke). Det har intet facit, gemmes ikke, og man kan gå videre uden at vælge. Husk det i bogen, så B6 kan bruge det til én linje.
> 4. **Boksen** "Troede Einstein ikke på kvantefysikken?" og `/faktatjek` på alle tekster. *Kvantefysik* forklares første gang her (drejebogen afsnit 12).
> 5. **Vejene:** `OPSLAG` får opslaget efter `gaaden`, og `GÅDE.videre` får "Men én var ikke tilfreds" (så kommer knappen af sig selv). "Kan man afgøre det? ›" kommer først i B6 (stilguiden A9).
> 6. **Tests** (`tests/opdagelser.mjs`): fotoet hentes først her, valget gemmes ikke, videre uden valg, ROLIG på 844×390. To gamle tjek skal rettes: "Bohrs tur: tre trin og to gæt" (listen i `OPSLAG`) og "Bohrs gåde: luppen …" (der er nu en knap videre, og "Tilbage til hylden" er væk; tjekket tåler begge dele).
>
> **Rør ikke** `js/kvante/`, `js/scene3d.js` og Einsteins bog. Kun læsning.
>
> Afslut med `/faerdig`, B5 i `docs/kode/opdagelser-bohr.md`, kryds i drejebogens afsnit 15, status i sporets fil, prøvelistens nr. 75 (samme prøve) og `docs/prompt-bohr-7.md` (B6, effort xhigh). Commit, PR og merge.

## Husk
- Brevet fra 1920 er kun omtalt i kilder. Skriv det som omtale og ikke som citat, og lav ikke "Læs brevet ›", før originalen er læst.
- Samtalerne i 1927 og 1930 kender vi fra Ehrenfest og Bohr selv. Skriv ikke, at Bohr vandt, eller at Einstein tog fejl.
- Kør kun Bohrs blokke i `tests/opdagelser.mjs` først (kopiér dem til en midlertidig fil med starten og slutningen af testen, ca. 1 minut, og slet den igen). `--ændret` valgte i B4 kun fire tests, fordi forløbet ikke blev rørt.
