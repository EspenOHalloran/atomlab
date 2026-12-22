# Prompt: Kosmos' forside uden paneler (fund 4)

**Lavet 22. december 2026** ([lige-nu/forloeb.md](lige-nu/forloeb.md)). Bruges ikke igen.

*Skrevet 22. december 2026 af sessionen, der lavede fund 2 (Værkstedet). Jeres go: [eftersyn-ture-ux.md](eftersyn-ture-ux.md) ("Valg til jer", nr. 7) og [koereplan.md](koereplan.md), "Har fået go", linje 4. Spor: Forløb. Opus, høj. Én PR.*

> Spor Forløb: Lav fund 4 i docs/eftersyn-ture-ux.md (del 3, billedet fund-2-3-4.jpg). På Kosmos' forside er panelerne væk, kortene står alene, og ét flot billede er bagved (fx det sorte hul). Når man vælger et fænomen, er panelerne der som før. Højre panel må ikke starte foldet inde i et fænomen (P2 prøves kun i Solsystemet). Du ejer js/kosmos.js, js/kosmos/oversigt.js, js/faenomenskaerm.js, js/paneler.js og Kosmos' blokke i style.css og index.html. Læs dette dokument, sporets fil, stilguiden A og tjekliste D og E. Skriv prøven i docs/ikke-afproevet.md, og kør /faerdig.

## Det ved vi om koden (læst 22. december 2026, ikke bygget)
- **Forsiden** er fænomenet `oversigt` (`js/kosmos/oversigt.js`): fire kort i `#kosmosOverlag`, og scenen er tom (kun stjernehimlen). `forside: 'oversigt'` står i `js/kosmos.js`. Solsystemet bruger også `forside` (`overblik`) og skal beholde sine paneler, så det skal være et valg, kun Kosmos slår til.
- **Panelerne:** `vælg(id)` i `js/faenomenskaerm.js` kender det valgte fænomen og er stedet at sætte en klasse på skærmen. Brug en egen klasse, ikke `kun-grafik` eller `skjul-højre`: De gemmes i `atomlabPaneler`, og så ville panelerne være væk inde i fænomenet. Klassen skal også skjule fanerne, "Kun grafik" (og tasten G) og greb-stregen på telefonen, og scenen skal fylde kolonnerne (reglerne ved `.kun-grafik > .vindue` i style.css viser hvordan). Kald `centrerVindue()`, når den skifter.
- **Det, der kun står i venstre panel, skal med over på forsiden:** "x af 14 set" (`#kosmosSet`), linket til Solsystemet (`.kosmos-videre`) og prikken ved det, man ikke har set (`ny`). Turene kan nås med "▶ Tur" i toplinjen.
- **Teksten i højre panel** ("Vælg et kort, eller brug listen") passer ikke mere, når listen er væk.
- **Knapperne på kortene** (`.kf-knap`) er 32 px høje. Stilguiden A4 siger 44 px.
- **Billedet bagved:** Lysbøjningen om det sorte hul er en shader over hele skærmen (`js/kosmos/linse.js`, et ekstra trin i `verden.komponist`, som skal fjernes igen, testadgang `efterbehandling()`). Mål den på forsiden, før den vælges. Er den for dyr med `LAV_KVALITET`, så brug dér et stillbillede af vores egen scene eller færre skridt i shaderen. Den må ikke gøre det langsommere at åbne Kosmos, og med `ROLIG` står den stille. Kortene skal kunne læses oven på den.
- **Tests, der nævner forsiden:** `tests/kosmos.mjs` (linje 20-41), `tests/kosmos-nye.mjs` (22), `tests/solsystem.mjs` (31-47) og `tests/sti.mjs`. Trykker en test på noget i listen fra forsiden, skal den vælge fænomenet på et kort først.

## Færdigt, når
- Forsiden er set på telefon (begge veje), tablet (begge veje) og pc, med et før- og efterbillede.
- 5-8 tjek: panelerne er væk på forsiden og tilbage i et fænomen, også når man går frem og tilbage. Det gemte valg i `atomlabPaneler` er urørt. Solsystemets forside er uændret. Det ekstra trin i efterbehandlingen er væk bagefter.
