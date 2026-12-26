# Prompt: Gennem bakken i Blender

*Skrevet 26. december 2026 af orkestrator (50). Brugerens go: listen "Frem mod version 1" ([koereplan.md](../koereplan.md), 25. december 2026). **Model: Opus. Effort: xhigh.** Spor: Kvantefysik. Én PR, kun med en adresse, som Atomets toner (PR #1158).*

## Prompt (kopiér)
> Navngiv chatten "Kvantefysik · Gennem bakken fra Blender". Gren: `claude/bakken-blender`, fra `origin/main`. Tjek først, at det ikke er lavet (`git log origin/main --oneline -30`, `git branch -r`). Læs `docs/lige-nu/kvantefysik.md`, nr. 4 i `docs/review-visuelt.md`, `docs/erfaringer/blender.md` og `blender-2.md`, "Atomets toner: dommen" i `docs/plan-grafisk-loeft.md`, afsnittene om bakken i `docs/kode/kvante*.md` og tjekliste E og F. Læs store filer med grep. Se selv hele turen og laboratoriet igennem, før du tegner noget.
>
> 1. **Modellen:** De faste apparater (kilden, detektorerne, bordet og det, der ellers står stille i `js/kvante/bakke.js` og filerne omkring den) laves i Blender på det samme bord, med den samme lampe og de samme skygger som kvantebænken og Atomets toner. Genbrug `billeder/blender_faelles.py`, `billeder/kvante/lav_toner.py`, `js/kvante/toner-blender.js`, `js/blender/`, træet og rummet. Lad de andre scener være uændret.
> 2. **Bakken er energi og ikke en ting.** Den bliver i koden og bliver ved med at være af lys. Den må ikke ligne træ, glas eller metal, og den må ikke se ud, som om den er bygget fast på bordet. Bølgen, partiklerne og alt lys bliver også i koden. Mål, pladser og fysik er de samme som i dag.
> 3. **Turen viser kun det, trinet handler om.** Læg ikke flere ting på skærmen i turen, og ret ingen tekster.
> 4. **Kun med `?bakke=blender`** i adressen (vælg et andet navn, hvis det er optaget). Uden den er alt som i dag. Kan modellen ikke hentes, vises den gamle. Tabletten henter højst 0,6 MB. Mål hentning, tegnekald, trekanter og tid pr. billede, før og efter.
> 5. **Se det igennem** i pc-, tablet- og telefonstørrelse. Bølgen, bakken og det, der slipper igennem, skal kunne ses mindst lige så godt som i dag.
> 6. **Til brugeren:** ét billede i `docs/blender-proeve/` med i dag til venstre og Blender til højre fra præcis samme vinkel, og en ærlig dom i `docs/plan-grafisk-loeft.md`: hvad er bedre, hvad er ikke, og hvad koster det. Er gevinsten lille, så sig det.
> 7. **Tests:** 5-10 tjek efter mønstret i `toner-blender`. `kvante-bakke` og `kvante-bakken` skal stadig bestå. `kvante-bakken` har en fast ventetid, der kan fejle under belastning (Åbne punkter): ret den, så den venter på hændelsen i stedet, uden at gøre testen svagere. Kør `--ændret`.
>
> Rør ikke Atomets toner, Batteriet (grenen `claude/batteri-skilte` venter) eller andre dele. Ved ca. 250.000 tokens: push, og skriv prompten til næste session. Afslut med `/faerdig`, status i sporets fil og et punkt i `docs/ikke-afproevet.md` med adressen til Tab A11, og flyt denne prompt til `docs/arkiv/`. Lav PR, og merge. **Afviser tilladelsessystemet PR'en eller merget, så gå ikke uden om det:** Stop, og skriv til orkestratoren.
