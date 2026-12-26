# Prompt: Atomets toner i Blender

**Kørt 26. december 2026** ([dommen](../plan-grafisk-loeft.md#atomets-toner-dommen-26-december-2026)).

*Skrevet 26. december 2026 af orkestrator (50). Brugerens go: listen "Frem mod version 1" ([koereplan.md](../koereplan.md), 25. december 2026). **Model: Opus. Effort: xhigh.** Spor: Kvantefysik. Én PR, kun med en adresse. Skiftet til alle er en lille PR for sig, når brugeren har set den.*

## Prompt (kopiér)
> Navngiv chatten "Kvantefysik · Atomets toner fra Blender". Gren: `claude/toner-blender`, fra `origin/main`. Tjek først, at det ikke er lavet (`git log origin/main --oneline -30`, `git branch -r`). Læs `docs/lige-nu/kvantefysik.md`, nr. 4 i `docs/review-visuelt.md`, `docs/erfaringer/blender.md`, afsnittene om Atomets toner i `docs/kode/kvante-2.md` og `kvante-3.md`, dommen om kvantebænken i `docs/plan-grafisk-loeft.md` og tjekliste E og F. Læs store filer med grep. Se selv scenen igennem i turen og i laboratoriet, før du tegner noget.
>
> 1. **Modellen:** De faste ting i `js/kvante-toner.js` (det, strengen er spændt op på, motoren, stolperne, lampen, skærmen og måleren, hvis de findes i scenen) laves i Blender som rigtige apparater på det samme bord og med den samme lampe og de samme skygger som kvantebænken. Genbrug `billeder/blender_faelles.py`, `js/blender/bagt.js`, `js/blender/hent.js`, træet og rummet. Lad kvantebænken, kvantecomputeren og Låsen være uændret.
> 2. **I koden bliver:** strengen, bølgen, atomet, skyen, trappen og alt lys, fordi de bygger på data og skifter form hele tiden. Mål, pladser og fysik er de samme som i dag. Trappen lyser så meget, at trinene løber sammen: dæmp den, så hvert trin kan ses.
> 3. **Turen viser kun det, trinet handler om** (`TUR_DELE`). Turen blev lavet om 6. december efter prøven, fordi den forvirrede. Det nye må ikke lægge flere ting på skærmen i turen, og ingen tekster ændres.
> 4. **Kun med `?toner=blender`** i adressen. Uden den er alt som i dag. Kan modellen ikke hentes, vises den gamle. Tabletten får sin egen lette udgave og henter højst 0,6 MB. Mål hentning, tegnekald, trekanter og tid pr. billede, før og efter.
> 5. **Se det igennem** i pc-, tablet- og telefonstørrelse: turens fem trin og laboratoriet. Strengen, atomet og trappen skal kunne ses mindst lige så godt som i dag.
> 6. **Til brugeren:** ét billede i `docs/blender-proeve/` med i dag til venstre og Blender til højre fra præcis samme vinkel (laboratoriet og ét trin i turen), og en ærlig dom i `docs/plan-grafisk-loeft.md`: hvad er bedre, hvad er ikke, og hvad koster det. Er gevinsten lille, så sig det.
> 7. **Tests:** 5-10 tjek efter mønstret i de andre Blender-tests, og de tests, der findes for Atomets toner, skal stadig bestå. Kør `--ændret`.
>
> Rør ikke "Gennem bakken", Batteriet (grenen `claude/batteri-skilte` venter) eller andre dele. Ved ca. 250.000 tokens: push, og skriv prompten til næste session. Afslut med `/faerdig`, status i sporets fil og et punkt i `docs/ikke-afproevet.md` med adresserne til Tab A11, og flyt denne prompt til `docs/arkiv/`. Lav PR, og merge. **Afviser tilladelsessystemet PR'en eller merget, så gå ikke uden om det:** Stop, og skriv til orkestratoren.
