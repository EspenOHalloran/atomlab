# Prompt: Lys og farvers bord i Blender (2)

*Fortsat i [prompt-lys-blender-3.md](prompt-lys-blender-3.md): Brug kun "Tegningen" og "Erfaringer" herfra.* *Skrevet 23. december 2026 af sessionen "Lys og farver · Bordet fra Blender (1)". **Model: Opus. Effort: xhigh.** Spor: Lys og farver. Nummer på prøvelisten: 70. Kravene og selve prompten til session 2 står i [prompt-lys-blender-1.md](prompt-lys-blender-1.md) og gælder stadig.*

## Lavet i session 1
- **Modellen er bygget efter tegningen nedenfor og kan ses på pc og tablet** med `?lysbord=blender` (fx `/?test&lysbord=blender#lys`). Uden den hentes intet, og bordet er det gamle. Den er kun bagt med `--hurtig`.
- **`billeder/lys/lav_lysbord.py`** (`lys` og `model`, hurtig bagning 1½ minut, modellen alene få sekunder), **`js/lys/bord-blender.js`** og i `js/lys/bord.js`: `vis(ja)`, `klar()`, `blender()`, `skift` (de gamle former, der tages væk) og `hentModel`. Mens den hentes, er bordet skjult, og tiden på det står stille, så trinets lys tænder, når bordet er fremme. `todelt()` er lagt til i `blender_faelles.py` og bruges kun her. `bagt.js` og `hent.js` er ikke rørt.
- **Prøvet:** `lys` 50 af 50 og `roeg` 126 af 126 (begge uden `?lysbord`). Nødløsningen virker, når `lysbord.glb` ikke kan hentes (det gamle bord kommer frem). `heleBordet`, kilden, der flyttes, lampen bag flammen og `ryd` ("Elektronens trin") er set på billeder.
- **Værktøjet:** `BLENDER=1 node tests/vaerktoejer/lys.mjs <størrelse> <scene …>` (filerne ender på `-blender.png`). Nye scener tæt på: `taetkilde`, `taetflamme` og `taetprisme`.

## Tallene (1440×900, middel af lysstyrken 0-255 i et fast stykke af skærmbilledet)
| | I dag | Blender (hurtig) |
|---|---|---|
| Regnbuen på væggen: lysest / mørkest | 221 / 26 | 220 / 27 |
| Natriums streg: lysest / mørkest | 193 / 13 | 195 / 13 |
| Lampen bag flammen: lysest / mørkest | 212 / 30 | 213 / 31 |
| Bordet under regnbuen | 20 | 19 |
| Tegnekald, natrium på væggen (laboratoriet) | 103 | 84 |
| Trekanter med skyggen, pc / tablet | 13.800 / 13.800 | 99.100 / 47.000 |
| Hentes, pc / tablet | 0 | 1,30 / 0,54 MB |

## Mangler (i rækkefølge)
1. **Færre trekanter på pc.** Stativet til rørene står der tre gange, og skålen og skeen ni gange. Skær ned på dem og på skruerne først. Kvantebænken har 37.000. Tabletten er tæt på grænsen på 0,6 MB (`lysbord-lille.glb` er 418 KB), så det hjælper også der.
2. **Bordet må gerne være lysere.** Under regnbuen er det lige så mørkt som i dag, og kanterne forsvinder på tabletten. Skru på `bund` i `LYS` og farven på `M.bord`, og mål stregerne igen bagefter.
3. **Se tæt på:** skålene efter det lysere porcelæn (kun set på afstand), den hvide, blålige klat ved prismet i `taetkilde` (er den der også i dag?), kæberne ved sprækken, der bliver helt oplyste foran lampen og flammen, og om skeerne kan ses mod træet.
4. **Ikke set endnu:** trin 1, 3 og 4 i turen (især væggen, der åbner sig: rammen skal glide med, og det grønne lag skal tone væk), solspejlet foran sprækken, udfordringerne, telefon og tablet på højkant, en langsom fil, og om man kan forlade delen, mens der hentes.
5. **Den rigtige bagning** (uden `--hurtig`), når formerne er færdige. Bag ikke, mens testene kører.
6. Resten af prompten til session 2: målingen med hukommelse, et værktøj, der sammenligner fra præcis samme kamera (mønstret er `kvante-lampe.mjs`), `docs/blender-proeve/`, dommen, `tests/lys-blender.mjs` (også i `tests/koer-alle.mjs`), `billeder/lys/KILDER.md` og `/faerdig`.

## Erfaringer (skrives i `docs/erfaringer/blender.md` af session 2)
- **Et drejet stykke skal være ét lukket profil.** Skålen var delt i tre åbne stykker for at få en blå kant, og så vendte siderne forkert og var usynlige. Farv punkterne bagefter i stedet (`form.t`).
- **Et punktlys giver kun en prik på metal.** Med et bredt genskær (`GENSKÆR`) bliver messing og lak røde ved lithium og gule ved natrium, og det er den største gevinst på bordet. 0,42 var for meget: Fatningen og brænderen brændte ud.
- **En lys plade under prismet tog blikket fra regnbuen.** Mørkt stål (`PLADE`) virkede. Fælles `STANG` blev grønlig i det køligere lys her.
- **Behold nettet, og skift kun formen,** når koden selv viser og skjuler det (`klædOm`: skålene og bordpladen). Så virker `heleBordet`, `gådesalt` og `ryd` uden ændringer.

## Tegningen (valgt af sessionen, kan ændres)
**Lyset:** Lampen (`js/kvante/lampe.js`, styrke 3,4 som Ørsteds bord) regnes i browseren med ægte skygger fra det hele. Der bages kun rummets bløde lys på det **tomme** bord (`lys.webp`) og mørket fra det, der kan skjules, i hver sit lag (`kontakt.webp`): **rød** er pladen med sprækken og prismets fod (væk med `ryd`), **grøn** er væggen (toner væk, når den åbner sig). Kilderne, skålene og skeerne har ikke efterladt noget i bordet. Deres mørke er ét `InstancedMesh` af bløde pletter, der følger tingen. Hver del har sin tone og sit udsyn (AO) i punkterne, bagt med bordet under sig og uden naboerne.

**De farvede lys:** `kildeLys` og `vægLys` er punktlys, og `bagt.js` lader dem være i fred. Men et punktlys giver kun et lille blink på metal. Derfor lægger `bord-blender.js` et bredt, blødt genskær oveni (flammen og den oplyste væg er store lyskilder i virkeligheden). Det gøres i modulet, så `bagt.js`, Ørsteds bord og kvantebænken er uændrede.

**Mål (bordets egne enheder, som i `js/lys/bord.js`):** Bordet er 16,6 × 0,3 × 12,6 med midten i (−0,5, −2). Det er dybere i forhold til bredden end træets billede (27 × 19), så `SKALA` = 12,6 / 19, og 92,7 % af billedets bredde bruges (`TRAE_U`).
| Del | Hvad |
|---|---|
| Pladen med sprækken | Mørk lak, x −1,97 til −1,9, z ±0,85, y 0,35-3,1. Hullet præcis z ±0,04 og y 1,48-2,32, med to kæber af stål. Fod af lak med fingerskruer |
| Prismets fod | Drejet fod af lak, en rund plade af metal med toppen i y = 0,8, tre stilleskruer og tre små stopklodser ved glassets hjørner |
| Væggen | Den matte flade bliver i koden (så farverne er præcis lige tydelige). Nyt: ramme og fod af metal på hver halvdel. Rammen går ikke ind over \|x\| < 3,6 og y 0,4-3,2 |
| Glødelampen | Fod af lak, stang og fatning af messing. Toppen af fatningen i y = 1,53, hvor pæren (r 0,42 i 1,9) begynder |
| Gasbrænderen | Fod af lak, rør af messing med luftring og gasstuds. Toppen i y = 1,2 (`FLAMME_Y`) |
| Rørenes stativ | Fod af lak, stang, to arme og to holdere af metal ved y 0,75 og 3,05 med ringe af porcelæn |
| Solspejlet | Fod af lak, stang og en gaffel af messing, der holder rammen i spejlets egen akse. Fladen er mat og bliver i koden |
| Skål og ske | Porcelæn med en tynd blå kant, samme inderside som i dag. Løkke og tråd af metal, skaft af træ |
