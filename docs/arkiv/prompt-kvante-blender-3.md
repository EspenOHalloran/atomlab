# Prompt: Kvantebænken i Blender (3)

*Færdig 23. december 2026. Skrevet 23. december 2026 af sessionen "Kvantefysik · Bænken fra Blender (2)". **Model: Opus. Effort: xhigh.** Spor: Kvantefysik. Nummer på prøvelisten: 69. Jeres go: "Ja, lav kvantebænken i Blender". Kravene (punkt 1-7) står i [prompt-kvante-blender-1.md](prompt-kvante-blender-1.md) og gælder stadig. Modellen er bygget og kan ses med `?baenk=blender`. Intet er merget endnu: Det hele ligger på grenen.*

## Prompt (kopiér)
> Navngiv chatten "Kvantefysik · Bænken fra Blender (3)". Arbejd videre på grenen `claude/kvante-blender-2` (ikke fra `main`), og merge `origin/main` ind først. Læs `docs/prompt-kvante-blender-3.md` (denne fil), punkt 3-7 i `docs/prompt-kvante-blender-1.md`, `js/kvante/baenk-blender.js` og `billeder/kvante/lav_baenk.py`. Læs ikke hele `baenk.js`, `lav_bord.py` eller `blender_faelles.py` (grep). Lav listen "Mangler" i rækkefølge. Afslut med `/faerdig`, status i sporets fil, et punkt i `docs/ikke-afproevet.md` med de to adresser til Tab A11, og flyt prompt 1 og 3 til `docs/arkiv/`. Én PR, og merge den. `?baenk=blender` må ikke blive standard.

## Lavet i session 2
- **`billeder/kvante/lav_baenk.py`** (delene `lys` og `model`): bordet, kilden, væggen, huset og listen til lukkerne, fatningerne, rammen om bagvæggen, og karrets kant, bro, motor og bølgemaskine, 11 dele. `model --hurtig` tager 3 sekunder, `alt --hurtig` 92.
- **`js/kvante/baenk-blender.js`**: `klæd`, `sæt(d, a)` (flytter væggens punkter med `flyt`), `kar(ja)`, `opdater(lys)`. Hentningen går gennem `lavHentModel`. I `baenk.js` er kun `vis`, `kar`, `bygVæg` og `opdater` ændret, og uden `?baenk=blender` hentes intet.
- **`tests/vaerktoejer/kvante-lampe.mjs`**: `BLENDER=1` giver i dag til venstre og Blender til højre. `SCENE=1` er kun 3D.
- **Set og målt på pc:** tom, striber, vand og måler, ingen fejl i konsollen. Striberne 195 (i dag 193), vandet 64 (i dag 64). Testen `kvante` bestod med 31 tjek, før de sidste rettelser i scriptet (JS er ikke ændret siden).
- **Filerne:** pc ca. 1,0 MB (`baenk.glb` 625 KB), tablet ca. 0,45 MB (`baenk-lille.glb` 328 KB). Trekanter 37.000 og 19.000. Regnet ud fra filerne, ikke målt i browseren.

## Mangler (i rækkefølge)
1. **Tabletten: Striberne er lidt svagere** (155 mod 162, det mørke sted 67 mod 60). Find ud af, om det er kameraet, der ikke stod helt ens, eller noget, der lyser. Kravet er mindst lige så tydeligt som i dag.
2. **Ikke set endnu:** lukkerne med listen, skyderne d og a i yderpunkterne (d 0,6-1,6 og a 0,1-0,45), fatningerne med pærerne (skiltet dækkede dem på billedet), kugler og fodbold, turen, telefonen, og nødløsningen (filen kan ikke hentes, eller den er langsom).
3. **Sprækkerne:** Man ser brunt træ gennem dem, hvor der før var mørkt, så de er lidt sværere at få øje på. Prøv et mørkere træ (`color` i `M.bord`) eller mere mørke bag væggen. Se også, om bordet tager opmærksomheden fra detektoren.
4. **Småt:** listen af messing på husene ses som en stiplet linje (den er for tynd: gør den højere eller fjern den).
5. **Den rigtige bagning:** `lav_baenk.py alt` uden `--hurtig`. Lyset på bordet og udsynet er kun bagt med få samples.
6. **Punkt 4-7 i den første prompt:** mål hentning, tegnekald, trekanter og hukommelse (`bænk.blender().teksturer` giver billederne i shaderne), se det igennem i tre størrelser, lav sammenligningen fra præcis samme vinkel (hele bænken, tæt på kilden og væggen) og dommen, og 5-10 tjek i `tests/kvante-blender.mjs` efter mønstret i `strom-blender`. "striber" på pc stod med lidt forskelligt kamera før og efter i det første billede, så lad værktøjet tjekke kameraet.
7. **Dokumenter:** `docs/kode/kvante-3.md`, `docs/erfaringer/blender.md`, `tests/README.md` og `billeder/kvante/KILDER.md` (alt er lavet af scriptet, træet er Ørsteds bords). Slet [det foreløbige billede (nu erstattet)](../blender-proeve/kvantebaenk.jpg), når det rigtige er der.

## Erfaringer, der skal ind i `docs/erfaringer/blender.md`
- **Stål, der står lodret, ligner træ:** Det spejler de varme vægge. Tonen `KOLD` (kølig og blålig) gør det til stål, som `STANG` gjorde for messing.
- **To plader, der mødes i en flade, må ikke overlappe eller have en fas i samlingen:** Så blinker en stiplet linje af prikker langs den. `fas=0` fjernede den.
- **Er lampen stærkere end på Ørsteds bord** (13 mod 3,3), så bag med 3,3, gør farverne tilsvarende mørkere, og løft `rumlys` lige så meget. Så passer det hele sammen fra første forsøg.

**Blender:** `python3 -m venv <scratchpad>/bl && <scratchpad>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow` (ca. 3 minutter). Serveren til testene er `python3 -m http.server 8765`.
