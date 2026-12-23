# Prompt: Kvantebænken i Blender (2)

*Skrevet 23. december 2026 af sessionen "Kvantefysik · Bænken fra Blender (1)". **Model: Opus. Effort: xhigh.** Spor: Kvantefysik. Nummer på prøvelisten: 69. Jeres go: "Ja, lav kvantebænken i Blender". Kravene (punkt 1-7) står i [prompt-kvante-blender-1.md](../prompt-kvante-blender-1.md) og gælder stadig. Første session delte det fælles ud og lavede tegningen nedenfor. Selve modellen er ikke begyndt.*

## Prompt (kopiér)
> Navngiv chatten "Kvantefysik · Bænken fra Blender (2)". Gren: `claude/kvante-blender-2`, fra `origin/main`. Læs `docs/prompt-kvante-blender-2.md` (denne fil) og kravene i `docs/prompt-kvante-blender-1.md`. Byg modellen efter tegningen. Læs kun `js/kvante/baenk.js` (`lavBænk` fra "Bordet" til "Vandet" og `vis`, `kar`, `sæt`, `tjekSkygge`), `js/blender/bagt.js`, `js/blender/hent.js`, `js/strom/bord-blender.js` som mønster, `billeder/blender_faelles.py` (funktionernes navne og `sæt_rum`) og `lav_model` i `billeder/strom/lav_bord.py`. Kør så punkt 3-7 i den første prompt, og flyt begge prompter til `docs/arkiv/`.

## Klar til brug
- **`billeder/blender_faelles.py`:** `Form` (`drejet`, `kasse`, `plade`), `rund`, `skrue`, `rillet`, `Noder`, `metal`, `lak`, `sæt_rum(lampe, til_spejl, skala)`, `gengiv`, `ovenfra(bredde, midt, højde)`, `gem(mappe, …)`, `bag_punkter`, `punkt_tone`, `gem_glb`, `kør`. Det skal kopieres til samme sted i forhold til scriptet, hvis der prøves uden for repoet.
- **`js/blender/bagt.js`:** `bagt(materiale, slags, uniforms, { navn, lys: { rumlys, bund, loft }, bord })`, `glasMateriale`, `lavMappe`, `tekstur`, `rummet`, `former`, `sætForm`, `fjern`. **`js/blender/hent.js`:** `lavHentModel` (ventetid, bjælke og nødløsning).
- **Blender:** `python3 -m venv <scratchpad>/bl && <scratchpad>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow` (1 minut). Ørsteds model bages på 45 sekunder.

## Tegningen (valgt af sessionen, kan ændres)
**Lyset:** Lampen (`js/kvante/lampe.js`) regnes i browseren og giver ægte skygger fra det hele, som i dag. **Der bages ingen skygge fra lampen**, så lukkerne, målerens lamper og sprækker, der flyttes, ikke kan efterlade mærker. Kun to ting bages: det bløde lys på bordet (billeder, set ovenfra, med væggen, bagvæggen og kilden) og udsynet (AO) i hvert punkt af formerne (`metal` og `lak`). Kilden er væk med karret, så dens mørke på bordet skal i sit eget lag (rød i `kontakt.webp`, som batteriets på Ørsteds bord). Det bagte ganges med `uLampe` = lampens styrke / fuld styrke, eventuelt med en lille bund, så apparatet kan ses, når der skydes.

**Mål (bænkens enheder):** bordet 9,1 × 0,16 × 6,0, midte x = −0,25. Det svarer til 27 cm på Ørsteds bord, så `skala` = 9,1 / 27, og `trae`, `trae-flade` og `rum` fra `billeder/strom/` kan bruges, som de er (1 enhed = 2,967 cm i billedet). Lampen: `LAMPE` i `baenk.js`.
| Del | Hvad |
|---|---|
| Kilden | En rund tromle af mørk lak langs x (fra −4,55 til −3,85, radius 0,31, midte y = 0,9) med ringe af messing og køleribber, et rør med en flange, der ender ved x = −3,37 (kuglerne er 0,07 i radius), en sadel og en fodplade med fire skruer. Den må ikke ligne et bestemt forsøg |
| Væggen | Præcis z ±2,3, y 0-1,8, tykkelse 0,12. Fast ramme af metal og fem plader af lys lak. Åbningerne er præcis som i `bygVæg`: y 0,2-1,6, kanterne ved ±d/2 ± a/2, med en tynd læbe af stål |
| Sprækker, der flyttes | Skyderne ændrer d (0,6-1,6) og a (0,1-0,45). Byg væggen med d = 1 og a = 0,25, og flyt punkterne i browseren med én stykvis lige funktion af \|z\|: stift 0,06 til hver side af hver kant, jævnt strakt imellem, 0 og 2,2-2,3 bliver stående. Punkterne er 16 bit i filen, så lav dem om til `Float32Array` først. Rammen flyttes ikke |
| Lukkerne | Plade i kobberfarve (samme farve som i dag, det er signalet for "lukket"), `scale.y` som nu, en liste forneden, der flytter med, og et lille hus over sprækken |
| Målerens lamper | Kun holderen skiftes (en fatning af messing). Pæren og skæret bliver i koden |
| Bagvæggen | Den mørke, matte flade bliver, som den er (`bagMat`), i en ramme af metal med fødder. Rammen må ikke dække \|z\| < 2,56 eller y 0,14-1,66, og den må højst stå 0,04 frem |
| Karret | Glasset bliver i koden. Nyt: en mørk bund (farven 0x1b2440, ellers bliver vandet brunligt af træet), en tynd kant af metal, og en bro med en lille motor over bølgemaskinen, så armene hænger i noget. `skyggeLåg` bliver |
| Bliver i koden | kuglerne, fodbolden, prikkerne, glimtene, gløden, den blå ramme, vandet, ringene |

**I `baenk.js`:** `lavBænk` giver sine net videre som `dele`, `klæd(p)` bytter dem ud, `bygVæg` kalder `p.sæt(d, a)` i stedet for at bygge kasser, og `kar(ja)` siger til, når kilden er væk. `vis(ja)` går gennem `lavHentModel`. Mærkerne "På bagvæggen …" skal være væk, mens bænken hentes. Modellen i `js/kvante/baenk-blender.js`, scriptet i `billeder/kvante/lav_baenk.py`.

## Tallene fra i dag (at slå)
`SCENE=1 node tests/vaerktoejer/kvante-lampe.mjs pc …` (lysstyrke 0-255 på detektoren, den midterste stribe / det mørke sted / forskel): striber 215 / 20 / **195**. Vand 247 / 183 / **64**. Tablet og telefon måles før og efter med det samme værktøj (det skal have `baenk=blender` med i adressen).

## Pas på
- `NUM_SPOT_LIGHT_SHADOWS` og `shadowMap.type` må ikke ændres (så får alle dele nye shadere).
- Skyggen regnes i hvert billede, når kugler flyver, så hold formerne, der kaster skygge, lette (tabletten: `F.DETALJE = 0.5`).
- Blanke ting ved siden af bagvæggen må ikke ramme gløden: hold `loft` lav.
