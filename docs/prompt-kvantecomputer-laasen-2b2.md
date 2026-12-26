# Prompt: Låsen L2b, del 2 (byg laboratoriet "Byg din egen lås", og gør turen synlig for alle)

*Skrevet 25. december 2026. Spor: Kvantefysik. **Model: Opus. Effort: høj.** Gren: `claude/laasen-l2b` (findes, fortsæt på den). Første session lavede kun planen, skitsen og formerne i `lav_laas.py`: Intet i programmet er ændret.*

Navngiv chatten "Kvantefysik · Låsen L2b: laboratoriet og opsamlingen". Læs også [prompten til L2b](prompt-kvantecomputer-laasen-2b.md), [prompten til L2](prompt-kvantecomputer-laasen-2.md) punkt 3-5, [drejebogen](drejebog-kvantecomputer.md) afsnit 4 og 8, [faktagrundlaget](fakta-kryptering.md), [fælderne](erfaringer/fakta-faelder/kvantecomputer.md) og [kode/kvante-5.md](kode/kvante-5.md).

## Planen for laboratoriet (sendt til orkestratoren 25. december 2026, byg først efter svaret)
**Scenen** ([skitsen](blender-proeve/laasen-skitse-3.jpg), en ny måde `egen` i `MÅDER`): Låsen står i kransen fra trin 4 uden lamper. Primtallene står på de to blokke. Foran står beskeden på otte brikker.
1. **Lås:** Låsen smækker, og brikkerne vender én efter én fra bogstav til tal.
2. **Åbn med nøglen:** Nøglen drejer, og brikkerne vender tilbage til bogstaver.
3. **Find rytmen** (uden nøglen): Lyset løber rundt i kransen, mens et tal i skiltet tæller op til rytmen. Så springer låsen op, de to primtal kommer frem på blokkene, og brikkerne vender tilbage. Kransen har ingen lamper her, for rytmen kan være 396 lang. **Det er wow-øjeblikket.**

**Venstre panel, fem ting:**
1. Vælg: Din egen lås, Kassen, Blokkene, Hjulet, Kransen, Hylden (én gruppe med små knapper).
2. To primtal, hver med ‹ og › (5 til 37).
3. En besked på højst otte bogstaver (A til Å). Den gemmes ikke og sendes ingen steder. Fra start: HEMMELIG.
4. Den vigtige knap: Lås, så Åbn med nøglen, så Forfra (samme `kvlGør`).
5. Find rytmen (grå, til låsen er smækket).

Nye primtal eller en ny besked stiller låsen åben igen. De andre måder har kun Vælg, knappen og Forfra som nu.

**Højre panel:** titel, højst tre sætninger, tallet på låsen og rytmens længde (`kvTal`), fire spørgsmål som kort (drejebogen), "Vil du vide mere?" med formlen, og "Ærligt talt".

**Noget, man selv finder:** rytmerne vokser ujævnt, ens bogstaver får ens tal, og nogle starttal virker ikke.

## Blender eller kode
- **Blender:** stativet og brikken (`lav_brikker` i `lav_laas.py`, 1.716 og 396 trekanter, brikken tegnes otte gange med `InstancedMesh`). Kør `lys model` igen (kræver `pip install bpy==5.3.1 OpenEXR pillow`), og sæt `stativ_*` og `brik_*` ind i `FORMER` i `js/kvante/laas.js`. Mål, hvor meget filerne vokser (højst ca. 0,2 MB på tablet).
- **Genbrug fra Blender:** låsen, blokkene, kransen, nøglen og bordet.
- **Kode:** bogstaver og tal (de skifter), lyset i rillen og bevægelserne.

## Regnet efter (alle 45 par af primtal fra 5 til 37)
- Bogstaverne er tallene 2 til 30 (A er 2), så låsens tal skal være over 30. Derfor er 5 det mindste primtal. A må ikke være 1, for 1 bliver aldrig ændret.
- Rytmen med 2 som starttal er højst 396. Ti par åbnes ikke med 2 (fx 5 · 13 og 29 · 37). Så skal programmet prøve et nyt starttal og sige det.
- Med små primtal er der altid nogle tal, der ikke ændres. Vælg det `e`, der giver færrest blandt 2 til 30: 0 til 3 bogstaver for næsten alle par, men 6 ved 5 · 7. `lavLås` vælger i dag 17 først, og testen med 61 · 53 forventer det, så giv `e` med som et valg.
- HEMMELIG med 11 · 13 og e = 23 begynder 3, 128, 27, 27 (tallene på skitsen).

## Resten
- **Opsamlingen** (`hvorfor` og `betydning`), ordene kryptering, primtal og kvantesikker kryptering, og links til og fra (drejebogen afsnit 4 og 8).
- **Veje efter turen:** "Byg din egen lås", "Pilen på kuglen" og "Prikker bliver til striber".
- **Synlig for alle,** som K3 gjorde i PR #1140: id `laasen`, hele kernesætningen, `FORLØB` i `liste.js`, `VIS_LÅSEN` og `hidden` væk, tallet i `fremgangPrDel` i `main.js`, `tagVentForløb` i `kvante.js`, `billeder/ture/laasen.jpg` med `lav_ture.py`, `ANTAL_TURE` i `tests/karrusel.mjs`, antal ture i `kvante-toner` og `kvante-bakken`, linket i `tests/ordbog.mjs`, og hjælpen i `index.html`.
- **"Ærligt talt":** at den slags lås som regel kun låser en lille nøgle, at en stor nok kvantecomputer også kunne åbne de andre gamle slags, og at laboratoriets lås kun er til leg.
- **Nyheden om NSA:** `www.nsa.gov` er ikke åben, og orkestratoren tager anmodningen. Lad pladsen i "Ærligt talt" være klar til én sætning. Er siden ikke åben til sidst, udelades nyheden, og det skrives i Åbne punkter.
- **Rør ikke** Batteriets og Livs filer. I fælles filer kun egne linjer. De fælles dokumenter til sidst.
- **Før merge:** et ark (pc, tablet, telefon) og testene til orkestratoren (session_01VDmQuATdoQZa2ANdpzANiw), og vent på "main er åben for dig".
