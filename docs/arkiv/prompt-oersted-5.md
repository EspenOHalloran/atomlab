# Prompt: Ørsted Ø4, gåden "Fire svar"

*Lavet 23. december 2026 (Ø4). Flyttet hertil bagefter.*

*Skrevet 23. december 2026 efter Ø3b (spor Videnskabsfolkene). Bogens wow (wow 2) og dens kernesætning. Mellemstor opgave, én PR.*

**Model og effort:** Opus, **effort xhigh** (skiftet fra "set oppefra" til "set langs tråden" er svært at ramme første gang, og det er bogens fedeste øjeblik). **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. Jeres go 23. december 2026: "Det er fine valg, byg bare videre på Ørsted".

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Ørsted Ø4: Fire svar". Tjek først i `origin/main`, at det ikke er lavet (`git ls-tree origin/main js/bog/ | grep oersted`: der må kun være `oersted.js`). Gren: `claude/oersted-o4`.
>
> Byg gåden "Fire svar" (`docs/drejebog-oersted.md` afsnit 6). Ikke siderne fra 1820 (Ø5) eller "Om Ørsted" (Ø6).
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1, 2, 6, 13 og 15, faktafilens afsnit 2 og 7 (`docs/fakta-videnskabsfolk/oersted.md`), `docs/kode/opdagelser-oersted.md`, `docs/stilguide.md` B (B5, B9, B13, B16, B17, B21) og C1-C2 og tjekliste D, E og F. Se, hvordan en gåde er bygget i `js/bog/newton-gaade.js` eller `js/bog/galilei-gaade.js` og i `js/bog.js` (slagsen `gaade` og `.ag-videre`), og brug den samme klods. I `js/bog/oersted.js` er `kompas`, `nål`, `tråden`, `skær` og `varmeFarve` de dele, der kan genbruges.
>
> Det, der skal laves:
> 1. **Forordet** og "Se de fire svar ›".
> 2. **Del 1, "Sæt pilene":** Billedet drejer i én bevægelse fra "set oppefra" til "set lige ind langs tråden" (en rund prik midt i). Fire kort med Ørsteds linjer og fire pladser. Et tryk drejer pilen, en forkert ryster og bliver stående. Set mod nord med øst til højre og minus i den fjerne ende.
> 3. **Del 2, "Find formen":** tre former over de fire pile. "Rundt om tråden" lukker sig, lyser op og løber rundt, og flere ringe breder sig ud.
> 4. **Kernesætningen** (drejebogen afsnit 1) vises først nu og kommer i "Det ved jeg nu". "Find formen ›" bliver den vigtige vej fra turens "Det så du", og `VEJE.sætning` siger, hvad der stadig er på vej (siderne og "Om Ørsted").
> 5. **Tests:** Node: facit mod `ringRetning` i `js/data/strom.js`, og kun ringen passer til alle fire pile. Browser: mus, tryk og tastatur, 844×390, 360×640 og `ROLIG`. Ret de to tjek, der siger, at ringen ikke må nævnes i turen (de skal stadig gælde turen og laboratoriet).
>
> Afslut med `/faerdig`, Ø4 i `docs/kode/opdagelser-oersted.md`, kryds i drejebogens afsnit 15, status i sporets fil og `docs/prompt-oersted-6.md` (Ø5, de fire sider, effort høj). Flyt denne prompt til `docs/arkiv/`. Commit, PR og merge.

## Husk
- **Facit** (minus i den nordlige, fjerne ende, set mod nord): under tråden mod vest (venstre), over den mod øst (højre), øst for den ned og vest for den op. Altså med uret. "Tråden på vestsiden" betyder, at **nålen** er øst for den.
- Skriv "kraften" og "ringen om tråden", ikke "magnetfeltet". Kernesætningen er forsigtig med vilje ("passede med").
- Turen og laboratoriet må stadig ikke røbe ringen: ingen ringe, buer eller runde skær om tråden.
- Laboratoriet (Ø3b) har tråden "til siden" **over** nålen, aldrig i samme højde. Løftet og trykket ned er derfor nyt i gåden.
- På tværs af nålen står den helt stille. Det er det, man selv finder i laboratoriet, så ingen tekst nævner det (stilguiden C3).
- Ligger det glødende skær oven på nålen, bliver den røde ende hvid. Brug de to lag i `skær`.
- En ny linje i `js/data/forloeb/` får `--ændret` til at vælge næsten alle tests (ca. 30 min). Kør `opdagelser` først.
