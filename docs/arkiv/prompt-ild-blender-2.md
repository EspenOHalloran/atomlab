# Prompt: Ilds bord i Blender (2): måling, test og sammenligning

*Færdig og merget 24. december 2026 ([dommen](../plan-grafisk-loeft.md#ilds-bord-dommen-24-december-2026)). Tegningen herunder gælder stadig.*

*Skrevet 24. december 2026 af session 1. Grenen `claude/ild-blender` er pushet, og der er ingen PR endnu. Kravene, "Lyset" og "Grænser" står i [prompt-ild-blender-1.md](prompt-ild-blender-1.md). **Model: Opus. Effort: xhigh.** Spor: Molekyler. Nummer på prøvelisten: 80.*

## Prompt (kopiér)
> Navngiv chatten "Molekyler · Ilds bord fra Blender (2)". Arbejd videre på grenen `claude/ild-blender`, og merge `origin/main` ind først. Læs `docs/prompt-ild-blender-2.md` (hele) og "Prompt til session 2" og "Grænser" i `docs/prompt-ild-blender-1.md`. Følg listen "Mangler" i rækkefølge. `?ildbord=blender` må ikke blive standard. Skriv stien til sammenligningen til orkestratoren, når PR'en er merget.

## Lavet i session 1
- **Modellen:** `billeder/ild/lav_ildbord.py` (delene `lys` og `model`), `ildbord.glb`, `ildbord-lille.glb`, `lys.webp` og `lys-lille.webp`. Udsynet bages på 2-3 sekunder, og rummets lys på ca. et halvt minut. Den rigtige bagning er altså allerede brugt, og `--hurtig` er ikke nødvendig.
- **Koden:** `js/ild/bord-blender.js` (materialerne, flammens lys, genskær og skygge, pletterne, `klæd` og `opdater`). `lavVisning(bord, gryde)` nederst i `js/ild/bord.js` viser, skjuler og henter. `dele` fra `lavBord()` og `væk` og `lampe` fra `lavGryde()` er det, der byttes ud. `js/ild.js` bruger `visning.vis`, `visning.klar` og `visning.opdater`.
- **Kun med `?ildbord=blender`.** Uden den importeres `bord-blender.js` ikke, og intet hentes. Nødløsningen er `lavHentModel` (6 sekunder), men den er **ikke prøvet**.
- **Testadgang:** `atomlabTest.ild.blender()` (null uden adressen, ellers `{ på, klædt, pletter, teksturer }`) og `låg()` (lægger låget på uden for turen).
- **Billedværktøjet:** `node tests/vaerktoejer/ild-billeder.mjs [pc|tablet|telefon] [vinkler]` (13 vinkler, `KUN=`, `TAL=1`, `LILLE=1`, `MED_UI=1`). Højst fire vinkler ad gangen.
- **Tests uden adressen, alle bestået:** `ild` (11), `ild-forloeb` (16), `ild-forloeb2` (13), `ild-forloeb3` (14) og `ild-knaldgas` (32). `roeg` og `--ændret` er **ikke kørt**. Ingen test er kørt **med** adressen.

## Tallene (pc, 960 × 600, lysstyrke 0-255)
| Vinkel | | Flammen | Ved siden af | Bordet | Stearin | Røgen | Tegnekald | Trekanter |
|---|---|---|---|---|---|---|---|---|
| `lys` | i dag | 248 | 62 | 44 | 185 | | 13 | 9.818 |
| | Blender | 249 | 70 | 43 | 172 | | 14 | 16.764 |
| `slukket` | i dag | (200) | 0 | 38 | 181 | 188 | 12 | 9.816 |
| | Blender | (192) | 0 | 31 | 157 | 191 | 13 | 16.762 |
| `gas` (blå) | i dag | 95 | 3 | 38 | | | 17 | 10.194 |
| | Blender | 99 | 5 | 32 | | | 16 | 17.264 |
| `gryde` | i dag | 253 | 105 | 96 | | | 30 | 12.898 |
| | Blender | 253 | 112 | 141 | | | 28 | 17.326 |

- Bordet ved gryden blev for lyst (141), så grydens flamme er bagefter dæmpet til 0,6. **Det nye tal er ikke målt.** (Ved `slukket` ligger flammens punkt i røgen.)
- Tabletten henter ca. 395 KB i alt, når intet er gemt i forvejen: modellen 292, træet 71, træets flade 19, rummet 12 og lyset under 1 (loftet er ca. 0,6 MB). Pc'ens model er 405 KB.
- Teksturer 27 mod 23 og programmer 42 mod 34 ved lyset. Hukommelsen og tiden pr. billede er ikke målt.

## Tegningen
Målene er bord.js' og gryde.js' egne (`BORD_Y` = −3,4, og y herunder er over bordet). "Bages" er kun udsynet (AO) i hvert punkt og rummets svage lys på det tomme bord.

| Del i filen | Form |
|---|---|
| `bord` | 26 × 0,6 × 12, tre planker af Ørsteds træ (`TRAE_U`, `TRAE_V`) |
| `stage_metal` | messing: flad bund i 0,14, krave om lyset (0,90-0,99, op til 0,375), kant ved 1,67 og en ring til venstre. Glasset (r 1,22) står mellem kraven og kanten |
| `stearin_lak` | radius 0,85, ujævn kant højst ca. 0,07 over `LYS_TOP`, fire løbere |
| `braender_lak`, `braender_metal` | foden (r 1,05), røret (r 0,30 med tyk kant), en møtrik og studsen til slangen. To mørke huller foran og bagved på røret |
| `luftring_metal` | r 0,36, to vinduer. Lukket vender de til siderne, og åben står de foran hullerne i røret |
| `slange_lak` | som før til (−9, −3), og så videre ud over bordets venstre kant. Delt i to med hanen imellem |
| `hane_metal`, `greb_lak`, `greb_metal` | gruppens egne koordinater (skala 1,5). Grebet er i `håndtag`, som drejer |
| `pind_lak`, `skaal_metal`, `skaft_metal`, `slukker_metal` | hver i sin gruppe. Skålens underside er præcis den gamle, og oversiden er hulet ud |
| `plade_lak`, `plade_metal`, `plade_glas` | 3,7 × 0,28 × 3,6 med midten under gryden |
| `gryde_metal`, `gryde_lak` | den bageste halvdel med en tyk væg, bund, kant og to håndtag |
| `laag_metal`, `laag_lak` | hvælvingen (radius R + 0,085 med den rullede kant) og knoppen |

**Bliver i koden:** flammerne, røgen, dampen, CO₂, ildkuglen, prikkerne, vægen, søen, duggen, tændstikkens hoved, alt glas og vand, olien, kogezonens glød, lampen på kogepladen og grydens forside.

**Lyset i `bord-blender.js`:** `FLAMMELYS` 4,6, `GENSKÆR` 0,5 (flammen er en lodret streg, så den spejles aflangt), `RUM` 15 (rummets lys på bordet), `KANTER` (den kant, der skygger for flammen) og `uGloed` (stearinen gløder indefra). Den blå flamme giver næsten intet (`uFlammeLys` efter `sod`).

## Valgt undervejs (skal nævnes i dommen, kan ændres)
1. **Luftringen:** I dag vender hullerne ud til siden, når den er helt åben, så forskellen næsten ikke ses. Nu ses hullet forfra, når den er åben.
2. **Kogepladen er større** (3,7 × 3,6 mod 3,4 × 2,8), for den glødende ring stak ud over forkanten og hen over knappen. Lampen og knappen er flyttet med ud på den nye forkant.
3. **Stagen er af messing og større** (radius 1,67 mod 1,35), så glasset kan stå i den.
4. **Skeens skål er hulet ud for oven.** Undersiden med duggen er uændret.

## Mangler, i rækkefølge
1. **Se det igennem i pc, tablet og telefon:** glasset ned over lyset i stagen, skeen med sod, brænderens gule flamme, låget på vej, vandet i gryden og ildkuglen, vægtløsheden og de tre ture. Kun `lystaet` og `kant` er set i tabletstørrelse, og intet på telefon eller med panelerne.
2. **Nødløsningen og et langsomt net** (`page.route`): filen mangler, og filen er langsom, mens man trykker. **Tjek især turens ure:** `vent()` (fx pustet efter 1,8 sekunder) går videre, mens bordet hentes, for kun `opdater` venter på modellen.
3. **Pynt, hvis der er tid:** Studsen på brænderens fod ligner en spids, der ligger oven på lakken. Gløden om stearinens kant er kraftig helt tæt på. Skaftet på skeen fik en køligere tone til sidst, og det er ikke set.
4. **Mål** gryden igen (`TAL=1`), hentning, tegnekald, trekanter, hukommelse og tid pr. billede, pc og tablet.
5. **Sammenligningen** i `docs/blender-proeve/` og dommen i `docs/plan-grafisk-loeft.md`.
6. **`tests/ild-blender.mjs`** med 5-10 tjek efter `lys-blender`: intet hentes uden adressen, modellen er på, luftringens vindue står foran hullet, når den er åben, skålens underside er uændret, pletterne følger det, der ses, og nødløsningen virker. Kør de fem gamle tests med adressen også, og `--ændret`.
7. **`/faerdig`** med dokumenterne fra punkt 5 i den første prompt.

## Erfaringer (skal ind i `docs/erfaringer/blender.md`)
- **En flamme spejles som en streg og ikke som en prik:** Find det sted på stregen, spejlingen kommer nærmest, og læg en smal og en bred del sammen. Så ligner det en flamme i messingen.
- **Stearin gløder indefra:** Lad den lyse varmt øverst og tone ud nedad efter højden. Det gav mest for lyset.
- **Udsynet i en skjult ende smitter:** Slangens punkter inde i hanen fik udsynet 0, og derfor blev stykket udenfor sort. Del formen, hvor noget sidder udenpå.
- **Mål bordet, når flammen er slukket.** Første udgave havde 22 mod 38 i dag, og det kunne ikke ses på billedet med flammen tændt.
- **Se efter, om det gamle selv har fejl,** før målene kopieres (luftringens huller og kogezonen).
