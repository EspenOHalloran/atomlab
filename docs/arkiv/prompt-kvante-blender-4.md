# Prompt: Kvantebænken fra Blender til alle (4)

*Skrevet 23. december 2026 af orkestrator (24). **Jeres go samme dag: "Ja"** til "Skal kvantebænken fra Blender være den, alle får?". **Model: Opus. Effort: high.** Spor: Kvantefysik. Én lille PR. Farten på Tab A11 er ikke målt endnu (nr. 69), så den gamle bænk skal stadig kunne vises.*

## Prompt (kopiér)
> Navngiv chatten "Kvantefysik · Bænken fra Blender til alle (4)". Gren: `claude/kvante-blender-4`, fra `origin/main`. Læs denne fil (`docs/prompt-kvante-blender-4.md`), `docs/lige-nu/kvantefysik.md`, punktet om bænken fra Blender i `docs/kode/kvante-3.md` og tjekliste F.
>
> 1. **Alle får bænken fra Blender:** `VIL_HAVE` i `js/kvante/baenk.js` bliver sand uden noget i adressen. `?baenk=gammel` viser den gamle og henter intet, som `?bord=gammel` i `js/strom/hent-bord.js`. `?baenk=blender` må gerne stadig virke. Nødløsningen (den gamle bænk, når filen mangler eller er langsom) skal være der stadig.
> 2. **Se det igennem i pc-, tablet- og telefonstørrelse uden noget i adressen:** alle tre ture i Kvantefysik og laboratoriet, og at "Henter bænken …" ikke forstyrrer turens første trin. Se også, om andre dele bruger bænken (`git grep lavBænk`).
> 3. **Tests:** Vend `tests/kvante-blender.mjs` om (den gamle med `?baenk=gammel`), og ret værktøjet `tests/vaerktoejer/kvante-lampe.mjs`, så det stadig kan sammenligne. `kvante` og de andre tests, der åbner bænken, skal bestå.
> 4. **Dokumenter:** `git grep "baenk=blender" -- docs tests` uden arkivet: `docs/kode/kvante-3.md`, `docs/kode.md`, `testadgang-2.md`, `docs/plan-grafisk-loeft.md` (dommen og køen), sporets fil og nr. 69 i `docs/ikke-afproevet.md` (adresserne er nu uden noget og med `?baenk=gammel`, og spørgsmålet er, om den kører lige så glat på Tab A11). Flyt denne prompt til `docs/arkiv/`.
> 5. `/faerdig`, commit, PR og merge. Skriv til orkestratoren, når den er merget.
>
> Lav ikke modellen om. Rør ikke `js/scene3d.js`, `js/karrusel.js`, `js/lys/`, `js/strom/` eller `js/blender/`.
