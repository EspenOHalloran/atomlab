# Prompt: Gennem bakken i Blender, del 2 (færdiggør)

*Skrevet 26. december 2026 af session 1, som stoppede ved ca. 250.000 tokens (reglen i CLAUDE.md). **Model: Opus. Effort: xhigh.** Spor: Kvantefysik. Målet og reglerne står i [del 1](prompt-bakken-blender.md) (læs den først, den gælder stadig). Én PR for begge sessioner.*

## Prompt (kopiér)
> Navngiv chatten "Kvantefysik · Gennem bakken fra Blender 2". **Fortsæt på grenen `claude/bakken-blender`** (`git fetch origin && git checkout claude/bakken-blender`, og merge `origin/main` ind). Den er ikke merget, og der er ingen PR endnu. Læs `docs/prompt-bakken-blender.md` og `docs/prompt-bakken-blender-2.md`, "Atomets toner: dommen" i `docs/plan-grafisk-loeft.md` og afsnittet om toner-blender nederst i `docs/kode/kvante-3.md`. Læs resten med grep.
>
> Første udgave er lavet og ses med `?bakke=blender`. Lav resten af del 1:
> 1. **Se den igennem** på tablet og telefon (langs og højkant), i alle fire trin og med lav, høj, tynd og tyk bakke. På pc er der kun set `inde`, `delt`, `trin3`, `trin4`, `taetvenstre` og `taetbakke` efter den sidste rettelse, og fangeren til højre er ikke set tæt på.
> 2. **Mål** før og efter: `TAL=1 TID=1` på pc og tablet, kun én fane ad gangen, mindst to gange. Bølgen, bakken og det, der slipper igennem, skal være mindst lige så tydelige som i dag (tallene nedenfor).
> 3. **Testen `tests/bakke-blender.mjs`** (5-10 tjek efter `tests/toner-blender.mjs`), med i `tests/README.md` og `tests/docs/kvantefysik.md`. Punkterne står nedenfor.
> 4. **Billedet** `docs/blender-proeve/bakke.jpg` (i dag til venstre, Blender til højre, præcis samme vinkel: laboratoriet og et trin i turen) og "Gennem bakken: dommen" i `docs/plan-grafisk-loeft.md`.
> 5. **Dokumenterne:** `docs/kode/kvante-6.md` (ny fil, koden henviser allerede til den) og linjen i `docs/kode.md`, `billeder/kvante/KILDER.md`, `docs/kode/testadgang-2.md` (`bakke.blender()`), erfaringerne i `docs/erfaringer/blender-2.md`, sporets fil, `docs/ikke-afproevet.md` (adressen til Tab A11), punktet om `kvante-bakken` ud af `docs/lige-nu/aabne-punkter.md` (det er rettet), og begge prompter til `docs/arkiv/`.
> 6. `--ændret`, `/faerdig`, PR og merge. **Afviser tilladelsessystemet noget, så stop, og skriv til orkestratoren.**

## Det, der er lavet
- **`billeder/kvante/lav_bakke.py`** → `bakke.glb` (222 KB), `bakke-lille.glb` (144 KB), `bakke-lys.webp` (4 og 2 KB). Fuldt bagt (`alt` tager ca. 100 s). Blender: `python3 -m venv <scratchpad>/bl` og `pip install bpy==5.3.1 OpenEXR pillow`.
- **`js/kvante/bakke-blender.js`** (`hentPynt()`): bordet, skinnen, fangerne og stålet til kuglerne. **`js/kvante/bakke-lys.js`** (`lavLysbakke(dybde)`): bakken af lys. Den lyser selv, kaster ingen skygge, er stærkest øverst og toner ud, før den når skinnen.
- **`js/kvante/bakke.js`:** `klædOm(pynt)` skifter de faste ting ud. Skærmene, åbningerne, prikkerne, bølgen, linjen, kuglernes form og protonen er kodens egne.
- **`js/kvante-bakke.js`:** `VIL_HAVE`, `BORDLAMPE`, `DÆMPET` (kugle 0,2, bølge 0,5, sol 0,65), `hentModel`, `klar()`, `frem()` og `tegnLampe()`. Skyggen regnes kun igen, mens kugler ruller.
- **`tests/vaerktoejer/bakke-billeder.mjs`:** billeder og tal (brugen står øverst i filen). Den bruger `baenk=gammel`, så bænkens filer ikke tælles med.
- **`tests/kvante-bakken.mjs`:** Den faste ventetid er væk. Testen venter på den anden kugle. `kvante-bakke` (11) og `kvante-bakken` (10) er grønne uden adressen. **`--ændret` er ikke kørt.**

## Målt på pc (lysstyrke 0-255, i dag → Blender)
| | I dag | Blender |
|---|---|---|
| Bølgen inde i bakken (på / lige ved siden af), scenen `inde` | 231 / 149 | 224 / 80 |
| Det, der slipper igennem, scenen `delt` | 193 / 18 | 193 / 20 |
| Bakkens kant / baggrunden, `inde` | 201 / 13 | 219 / 14 |
| Bakkens flade, `inde` | 130 | 95 |
| Tegnekald, `inde` | 42 | 40 |
| Trekanter, `inde` | 15.600 | 29.100 |

*Tid pr. billede og hentning er ikke målt med den nye. I dag: 187-231 ms på pc (målt én gang).*

## Pas på
- Første udgave af lysbakken var for stærk: Bølgen inde i den blev dårligere at se end i dag (233 mod 165). Skrues der op igen, så mål `inde` og `trin4`.
- `skrue` i `blender_faelles.py` er 0,07 høj og bliver til pigge på små ting. Brug `hoved` i `lav_bakke.py`.
- Skæret om protonen bag Solens bakke har en lige kant ved skinnen. Det har det også i dag.
- Fødderne under fangerne ser lidt rødlige ud tæt på.

## Tjek til testen
Uden adressen hentes intet nyt, og der er ingen `lysbakke` i scenen. Med den er alle dele der (`bakke_bord`, `skinne`, `apparat_lak`, `apparat_metal`, `lysbakke_flade`, `lysbakke_streg`, `lysbakke_skær`) og de gamle væk. Bakken følger formlen, når tykkelsen og højden ændres, og kaster ingen skygge. En kugle ruller frit ind i fangeren. Lampen dæmpes for bølgen og slukkes ved sceneskift. Tabletten henter kun `-lille` og højst 0,6 MB. Brudt fil: de gamle former uden lampe, og en proton lander stadig. Langsomt net midt i turen: intet halvt, ingen mærker, og intet lander uset. Modulet for sent: de gamle former bliver stående.
