# Prompt: Gåden "Hvordan virker tyngdekraften i det allermindste?", trin 2 og 3

*Skrevet 23. december 2026 af byggesessionen til trin 1. Model: Opus. Effort: høj. Go er givet (jeres "Go" 23. december 2026 gælder hele gåden).*

> Spor: Gåderne. Navngiv chatten "Gåderne · Tyngdekraften (trin 2 og 3)". Ny gren `claude/gaade-tyngdekraft-byg-2` fra `origin/main`, én PR. Push efter hvert byggetrin, og hold samtalen under 250.000 tokens.
>
> **Læs kun:** docs/lige-nu/gaaderne.md, docs/kode/gaader-tyngdekraft.md, i docs/drejebog-gaade-tyngdekraft.md "Bygget med disse ændringer", "Trin 2: Sandkornet", "Trin 3 og det sidste billede", `ROLIG`-afsnittet, "Ærligt talt i scenen", "Tests" og "Fælder", i docs/fakta-gaader-tyngdekraft.md nr. 2-5, 13, 19, 25-28 og "Fælder", docs/erfaringer/gaader.md og js/gaader/streg.js. Kig i js/gaader/tyngdekraft.js (især `trin`, `lavPil` og `ton`) og i kortet `tyngdekraft` i js/data/gaader.js. Læs ikke de andre scener hele.
>
> **Byg:**
> 1. **Trin 2** i en ny fil, `js/gaader/tyngdekraft-sandkorn.js` (laves første gang, man kommer til trinet): de to sandkorn før gættet (ingen pile, intet om, hvad der er målt), så GÆT og de fire par fra `TRÆKKER` med pile (fuld farve = målt, stiplet = regnet ud) og mærket "her stopper målingerne", og "Dyk ned i sandkornet" med atomet, bølgen ad to veje og de tre lige store, stiplede bud på én gang.
> 2. **Trin 3 og det sidste billede** i `js/gaader/tyngdekraft-wien.js`: kælderen i Wien, stangen i tråden med guldkuglerne, lyspletten på væggen, "Vent til natten", så pletten følger guldkuglen, og "Guldkuglerne"/"Diamanterne" (stiplede, intet årstal).
> 3. Teksterne til scenerne (`scene` i kortet) og de sætninger om trin 2 og 3 i "Ærligt talt", der mangler (de står i drejebogen under "Ærligt talt i scenen"). Lampen fra lys.js bruges så ikke mere i trin 2 og 3.
> 4. Tjek 4, 5 og 6 i drejebogens "Tests" i tests/gaader.mjs (resten er lavet), og et billedvalg i tests/vaerktoejer/gaade-tyngdekraft-billeder.mjs.
> 5. Wow-runden (C1), `/faktatjek` af de nye linjer, `node tests/koer-alle.mjs --ændret` i baggrunden, skærmbilleder (telefon på højkant og på langs, tablet på højkant, pc), `/faerdig`, og nr. 49 i docs/ikke-afproevet.md udvides med trin 2 og 3.
>
> **Rekorden (nr. 4) er læst i selve artiklen:** firkantede plader af silicium, 2,6 × 2,6 × 0,5 mm og 7,6 mg. Skriv og tegn "plader", ikke "skiver", også hvor drejebogen siger skiver. Forfatterne kalder den ikke selv den mindste.
>
> **Fælder fra trin 1:** Gennemsigtige flader tegnes efter alle de andre, så en baggrund uden dybdetest males oven i tingene. Hvide og blanke ting gløder let: Hold farverne under ca. `#b5b5b5`, og se dem med `FULD_GRAFIK=1`. Ingen nye objekter i løkkerne. Navne i shaderkode kun med ASCII-tegn. Højst to knapper ad gangen.
>
> Du ejer js/gaader.js, js/gaader/, js/data/gaader.js, js/data/tyngdekraft.js og tests/gaader.mjs. I index.html, style.css og js/data/ordbog.js kun i din egen blok. PR og merge med `gh api`, og meld færdig. Flyt denne prompt til docs/arkiv/, når den er kørt.
