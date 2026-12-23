# Prompt: Lys og farvers bord i Blender (2)

*Skrevet 23. december 2026 af sessionen "Lys og farver · Bordet fra Blender (1)". **Model: Opus. Effort: xhigh.** Spor: Lys og farver. Nummer på prøvelisten: 70. Kravene og selve prompten til session 2 står i [prompt-lys-blender-1.md](prompt-lys-blender-1.md) og gælder stadig.*

## Tegningen (valgt af sessionen, kan ændres)
**Lyset:** Lampen (`js/kvante/lampe.js`, styrke 3,4 som Ørsteds bord) regnes i browseren med ægte skygger fra det hele. Der bages kun rummets bløde lys på det **tomme** bord (`lys.webp`) og mørket fra det, der kan skjules, i hver sit lag (`kontakt.webp`): **rød** er pladen med sprækken og prismets fod (væk med `ryd`), **grøn** er væggen (toner væk, når den åbner sig). Kilderne, skålene og skeerne har ikke efterladt noget i bordet. Deres mørke er ét `InstancedMesh` af bløde pletter, der følger tingen. Hver del har sin tone og sit udsyn (AO) i punkterne, bagt med bordet under sig og uden naboerne.

**De farvede lys:** `kildeLys` og `vægLys` er punktlys, og `bagt.js` lader dem være i fred. Men et punktlys giver kun en lille blink på metal. Derfor lægger `bord-blender.js` et bredt, blødt genskær oveni (flammen og den oplyste væg er store lyskilder i virkeligheden). Det gøres i modulet, så `bagt.js`, Ørsteds bord og kvantebænken er uændrede.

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
