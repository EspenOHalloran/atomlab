# Prompt: Bordet i Lys og farver fra Blender til alle (4)

*Lavet 24. december 2026. Skrevet samme dag af orkestrator (29). **Jeres go samme dag: "Det kører glat på Tab A11, giv det til alle".** **Model: Opus. Effort: high.** Spor: Lys og farver. Én lille PR. Mønsteret er [kvantebænken til alle](prompt-kvante-blender-4.md).*

## Prompt (kopiér)
> Navngiv chatten "Lys og farver · Bordet fra Blender til alle (4)". Gren: `claude/lys-blender-4`, fra `origin/main`. Læs denne fil (`docs/prompt-lys-blender-4.md`), `docs/lige-nu/lys.md`, punktet om bordet fra Blender i `docs/kode/lys.md`, "Når den nye bliver den, alle får" i `docs/erfaringer/blender.md` og tjekliste F.
>
> 1. **Alle får bordet fra Blender:** `VIL_HAVE` i `js/lys/bord.js` bliver sand uden noget i adressen. `?lysbord=gammel` viser det gamle og henter intet (som `?baenk=gammel` i `js/kvante/baenk.js`). `?lysbord=blender` må gerne stadig virke. Nødløsningen (det gamle bord, når filen mangler eller er langsom) skal være der stadig. Ret også kommentarerne øverst i `js/lys/bord-blender.js` og i `bord.js`.
> 2. **Se det igennem i pc-, tablet- og telefonstørrelse uden noget i adressen:** hele turen "Flammens stregkode", laboratoriet, udfordringerne og "Elektronens trin". Prøv et langsomt net, også mens man trykker på knapperne: "Henter bordet …" må ikke forstyrre turens første trin.
> 3. **Tests:** Vend `tests/lys-blender.mjs` om (det gamle med `?lysbord=gammel`), og ret værktøjerne i `tests/vaerktoejer/` (`git grep lysbord tests`), så de stadig kan sammenligne. Hele `lys` og de andre tests, der åbner delen, skal bestå med det nye bord.
> 4. **Dokumenter:** `git grep "lysbord=blender" -- docs tests` uden arkivet: `docs/kode/`, `docs/plan-grafisk-loeft.md` (dommen og nr. 2 i køen), sporets fil og nr. 70 i `docs/ikke-afproevet.md`. Farten på Tab A11 er prøvet af brugeren 24. december 2026 og er glat, så det punkt er færdigt. Flyt denne prompt til `docs/arkiv/`.
> 5. `/faerdig`, commit, PR og merge. Skriv til orkestratoren, når den er merget.
>
> Lav ikke modellen om. Rør ikke `js/scene3d.js`, `js/flamme.js`, `js/ild/`, `js/kvante/`, `js/strom/`, `js/blender/` eller `billeder/blender_faelles.py`: Ilds bord fra Blender bygges samtidig.
