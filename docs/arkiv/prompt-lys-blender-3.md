# Prompt: Lys og farvers bord i Blender (3): bagning, eftersyn, sammenligning og PR

*Skrevet 23. december 2026 af session 2 ("Lys og farver · Lysbordet fra Blender, session 2"), som stoppede ved grænsen på 250.000 tokens. **Model: Opus. Effort: xhigh.** Spor: Lys og farver. Nummer på prøvelisten: 70.*

## Prompt (kopiér)
> Navngiv chatten "Lys og farver · Lysbordet fra Blender (3)". Arbejd videre på grenen `claude/lys-blender`, og merge `origin/main` ind først. Læs denne fil (`docs/prompt-lys-blender-3.md`) og kun "Tegningen" i `docs/prompt-lys-blender-2.md`. Kravene står i "Prompt til session 2" i `docs/prompt-lys-blender-1.md`. Lav punkterne under "Mangler" i rækkefølge, commit og push efter hvert. `?lysbord=blender` må ikke blive standard. Rør ikke `js/kvante/`, `js/karrusel.js`, `js/skaerme.js` og forsidens blokke i `style.css`. Skal `blender_faelles.py`, `js/blender/bagt.js` eller `js/blender/hent.js` ændres, så spørg orkestratoren først. Læs ikke `js/lys/bord.js`, `bagt.js` og `blender_faelles.py` hele: Det er ikke nødvendigt for det, der mangler.

## Lavet i session 2
- **Færre trekanter:** Laboratoriets modeller gik fra 93.000 til 30.300 trekanter på pc og fra 40.900 til 24.400 på tabletten, og der er ingen forskel at se i almindelig afstand. `lysbord.glb` er 322 KB (før 912), `lysbord-lille.glb` 265 KB (før 418). Reglen står øverst i `billeder/lys/lav_lysbord.py` (`RUNDT`, `GLAT`, `rund`): Et rundt stykke får 46 gange roden af sin radius punkter rundt om (36 på tabletten), og et lille rundt hjørne er én skrå kant. `blender_faelles.py` er ikke rørt.
- **Lysere bord:** `bund` i `LYS` og `BUND_MØRKT` i `js/lys/bord-blender.js`. Bordets kanter kan nu ses på pc og tablet, også mens regnbuen står på væggen.
- **Skålene er hvide** (materialet `M.skål`). Før blev de brune af det varme rum. Set tæt på.
- **Værktøjet `tests/vaerktoejer/lys-bord.mjs`** sammenligner i dag og Blender fra præcis samme kamera og måler lysstyrken på væggen og bordet. `SCENE=1` er kun 3D-billedet, `TAL=1` giver også prisen, `KUN=1` er kun Blender, `SKARP=2` er dobbelt så skarpt. To-tre scener pr. kald tager ca. 1-2 minutter, så start to kald samtidig med hver sine scener.
- `lys` består 50 af 50 (uden `?lysbord`). `roeg` og `--ændret` er ikke kørt i session 2.

## Tallene (`lys-bord.mjs`, laboratoriet, middel af lysstyrken 0-255, modellen bagt med `--hurtig`)
| | I dag, pc | Blender, pc | I dag, tablet | Blender, tablet |
|---|---|---|---|---|
| Regnbuen / væggen lige over den | 171 / 15 | 171 / 15 | 170 / 15 | 172 / 17 |
| Natriums streg / 40 nm ved siden af | 234 / 48 | 233 / 44 | ikke målt | ikke målt |
| Bordet foran / til venstre (lampen) | 17 / 38 | 21 / 40 | 19 / 21 | 18 / 24 |
| Bordet under viften (lampen) | 44 | 74 | 50 | 63 |
| Tegnekald, hele scenen | 104 | 85 | 104 | 85 |
| Trekanter, hele scenen | 23.200 | 45.800 | 23.100 | 39.800 |
| Trekanter, mens skyggen regnes igen (noget trækkes) | 34.700 | 79.700 | 34.600 | 68.000 |
| Hentes | 0 | 0,71 MB | 0 | 0,38 MB |
| Billeder i grafikkortet | 0,3 MB | 28,4 MB | 0,3 MB | 7,3 MB |
| Formerne | 0,53 MB | 0,61 MB | 0,50 MB | 0,53 MB |

*(Trekanterne er talt på en anden måde end i prompt 2 og kan ikke sammenlignes med tallene dér. Farten er ikke målt på en rigtig tablet.)*

## Mangler (i rækkefølge)
1. **Den rigtige bagning** (`lav_lysbord.py alt` uden `--hurtig`). Bag ikke, mens testene kører. Blender: `python3 -m venv <scratchpad>/bl && <scratchpad>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow` (ca. 1 minut). `lys.webp` og `kontakt.webp` er stadig fra session 1's hurtige bagning.
2. **Se det, der ikke er set endnu,** med `lys-bord.mjs`: `trin1`, `trin3`, `aaben` (væggen på vej fra hinanden: rammen skal glide med, og det grønne lag skal tone væk), `sol`, `solen` (spejlet foran sprækken), `mørk`, `udf`, `trappe`, `taetprisme` (den hvide, blålige klat ved prismet: er den der også i dag?), `taetroer`, og telefon og tablet på højkant.
3. **Nødløsningen:** en fil, der mangler, en langsom fil, og at man kan forlade delen, mens der hentes.
4. **Test:** 5-10 tjek i `tests/lys-blender.mjs` efter `tests/kvante-blender.mjs`, også i listen i `tests/koer-alle.mjs`, hvis den har en. Hullet i pladen skal være præcis z ±0,04 og y 1,48-2,32 (stråler lige inden for og lige uden for kanten).
5. **Sammenligningen** i `docs/blender-proeve/`: `lysbord.jpg` (hele bordet, kilden og sprækken tæt på, prismet, i dag til venstre og Blender til højre) og `lysbord-tablet.jpg`. En ærlig dom i `docs/plan-grafisk-loeft.md` efter mønstret "Kvantebænken: dommen", og ret nr. 2 i køen.
6. **`/faerdig`:** `docs/kode/lys.md`, `docs/erfaringer/blender.md` (erfaringerne nedenfor og i prompt 2), `tests/README.md`, `tests/docs/`, `billeder/lys/KILDER.md` (mangler), `docs/kode/testadgang*.md` (`lys.blender()`), sporets fil, nr. 70 i `docs/ikke-afproevet.md` med de to adresser til Tab A11, og flyt de tre prompter til `docs/arkiv/`. PR og merge med `gh api`. Send stien til sammenligningen til orkestratoren.

## Set indtil nu (til dommen)
- **Bedre:** Træet, messingen og den mørke lak gør, at det ligner et rigtigt laboratorium. Metallet og træet bliver røde ved lithium og gule ved natrium. Væggen har en ramme, og skålene en blå kant. Forskellen ses også, når man ser hele bordet.
- **Ikke bedre:** Regnbuen og stregerne er de samme (det skal de være). Skeernes skaft er mørke mod træet. Fatningen lyser meget op under den tændte pære. Bordet svæver stadig i rummet.
- **Prisen:** ca. dobbelt så mange trekanter som i dag i hele scenen, men færre tegnekald.

## Erfaringer (skrives i `docs/erfaringer/blender.md` sammen med dem i prompt 2)
- **Regn antallet af punkter ud fra, hvad man kan se,** i stedet for at vælge et tal for hvert stykke. En regel (46 gange roden af radius, og små hjørner som én skrå kant med bløde normaler) fjernede to tredjedele af trekanterne, uden at det kunne ses.
- **Små skrå kanter kræver `glat` over 45 grader,** ellers bliver de til hårde kanter.
- **Hvide ting bliver brune i det varme rum.** Giv dem deres eget materiale med en kølig farve, mere lys fra rummet (`uRumMat`) og en anelse `uSelv`. Det koster ingen ny shader.
- **Bordet må ikke dæmpes helt sammen med lampen,** ellers forsvinder dets kant. Lad kun en del af bund-lyset følge lampen (`BUND_MØRKT`).
- **Mål ved siden af en streg 35-45 nm væk.** Tættere på måles gløden fra selve stregen.
