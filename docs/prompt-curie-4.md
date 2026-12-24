# Prompt: Curies bog, C3 Stenen og laboratoriet

**Punkt 1-3 og 5 er lavet 24. december 2026. Laboratoriet (punkt 4) har sin egen prompt: [prompt-curie-4b.md](arkiv/prompt-curie-4b.md).**

*Skrevet 24. december 2026 efter C2 (spor Videnskabsfolkene). Tredje af otte byggetrin (C1-C8, [drejebogens](drejebog-curie.md) afsnit 15). Mellemstor opgave, én PR. **Model: Opus. Effort: høj.***

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. Byggeriet venter ikke på valgene i drejebogens afsnit 16: Uden et svar gælder anbefalingen.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Curie C3: Stenen". Tjek først i `origin/main`, at C3 ikke er lavet (`git grep -n "'sten'" origin/main -- js/data/forloeb/curie.js`). Ny gren `claude/curie-c3` fra `main`.
>
> Byg C3 fra `docs/drejebog-curie.md`: turens trin 3 (stenen giver 52, Maries egen giver 9), "Det så du" og laboratoriet med 12 prøver. Ikke gåden (C4) eller resten.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1, 3, 5, 12, 15 og 16, `docs/kode/opdagelser-curie.md` (C2), faktafilens afsnit 1 og 2 (`docs/fakta-videnskabsfolk/curie.md`), `docs/stilguide.md` A og B og tjekliste D, E og F. I koden: `js/bog/curie-maaler.js` og `js/data/opdagelser/curie.js` helt, `js/bog/curie.js` med `grep` efter `scener`, `forløbDel` og `fri`.
>
> Det, der skal laves:
> 1. **Trin 3 `sten`** (`js/bog/curie-sten.js` eller en tilstand i måleren): Den grønne sten lægges på pladen, loddet er allerede stillet, og søjlen bryder gennem stregen ved 24 og fortsætter til 52, mens stregen ryster. Så gættet. Så et glas med en blågrøn opløsning, der varmes, grønne krystaller, der vokser, og man lægger dem på pladen: Søjlen stopper ved 9. De to sten skal ligne hinanden på en prik, og kun skiltene "fra bjerget" og "Maries egen" er forskellige. "Vis mig" og `ROLIG`.
> 2. **Pladsen:** Skalaen for søjlerne går til 26 (`TOP`) i dag. 52 skal ses bryde igennem, så aksen glider sammen (0,4 s), eller loddet og søjlerne får hver sin skala. Loddets dybde er lig søjlens højde i trin 2, så sig det i billedet, hvis det ikke gælder mere. Prøv på 375×667 og 844×390 først: Dér er der 33 px til hver søjle.
> 3. **Teksterne** i `js/data/forloeb/curie.js`: trin 3 fra afsnit 5 med gæt, svar og "Hvordan kan to ens sten være forskellige?", og `om`, kernesætningen og opsamlingen skrives om til den fulde tur (uden at sige det samme som trinenes Så, B17). `VEJE.sætning` ("på vej") slettes. Så længe C4 ikke er lavet, er "Leg med måleren" den primære vej.
> 4. **Laboratoriet:** 12 prøver fra tabellen (faktafilen afsnit 1) i `PRØVER`, thoriumoxid i tyndt og tykt lag (22 og 53), og det sorte oxid (27), der slår rent uran uden en forklaring i teksten (noget, man selv finder, C3 i stilguiden). `PRØVER` bruges også af trin 2 og testen, så giv de tre i trin 2 et mærke, i stedet for at regne med hele listen.
> 5. **Slå op:** farven på den grønne sten (torbernit) og på krystallerne, hun selv lavede. Forklaringen med kobber, uran og fosfat står i faktafilens afsnit 2.
> 6. **Tests** i `tests/opdagelser.mjs`: Node: 52 og 9 og de 12 tal er tabellens, og trin 1-2 røber dem stadig ikke. Browser: trin 3 med mus og finger, `ROLIG` med "Næste ›" hele vejen, de 12 prøver på telefon på langs. Tjekkene fra C2 om to trin og "på vej" rettes.
>
> **Rør ikke** `js/vaerksted.js`, `js/reaktor.js`, `js/lys.js`, `js/data/fakta.js`, `js/data/hvorfor.js`, `js/data/citater.js` og `js/scene3d.js`. I `style.css` kun Opdagelsernes blok.
>
> Afslut med `/faerdig` og `/faktatjek`, C3 i `docs/kode/opdagelser-curie.md`, kryds i drejebogens afsnit 15, status i sporets fil, prøven i "Ikke afprøvet" (ret Curies punkt) og `docs/prompt-curie-5.md` (C4 Følg strålingen). Commit, PR og merge.

## Husk
- **Det mest usikre:** om et barn forstår, at de to sten er *det samme*. Vis dem side om side, når søjlen er stoppet ved 9.
- Billedværktøjet `tests/vaerktoejer/curie-billeder.mjs` kører hele turen på 35 sekunder. Kør fire størrelser på én gang.
- Et ur i tegningen står stille med `ROLIG`: Vent aldrig på det uden at holde løkken i gang (C2, to fejl).
- "Chalcolit" siges ikke i turen (afsnit 12). Den hedder "den grønne sten".
