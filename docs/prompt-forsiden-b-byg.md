# Prompt: Forsiden B, byg de runde vinduer

*Skrevet 23. december 2026 af sessionen, der lavede skitse 2. **Model: Opus. Effort: xhigh.** Spor: Småting. Navngiv chatten "Småting · Forsiden B: byg 1" (og "byg 2"). **Brugeren har sagt go 23. december 2026** og ja til de tre spørgsmål i [review-karrusel.md](review-karrusel.md) ("Forslag B, skitse 2"): byg som skitsen, med den korte linje og fem vinduer fra 1600 px.*

## Læs
- [review-karrusel.md](review-karrusel.md): "Forslag B, skitse 2", "Reglerne for et kort i ringen" og tjeklisten "100 % i orden".
- [stilguide.md](stilguide.md) A og B15, `docs/kode/menu.md`, tjekliste D, E og F.
- Skitsen: `git diff origin/main...origin/claude/forsiden-b-skitse -- js style.css`. Den kan prøves med `?skitse=b`, `&linje=0` og `&fem=1`. Grenen merges ikke. Hent billederne derfra: `git checkout origin/claude/forsiden-b-skitse -- billeder/verdener tests/vaerktoejer/verden-billeder.mjs tests/vaerktoejer/forsiden-b-billeder.mjs`.

## PR 1: ringen og vinduerne (stor)
1. Gør skitsens vej til den eneste: `lavVindue`, `lægVinduer`, `tegnBanen`, `tegnVinduer` og feltet `.verden-info` i `js/karrusel.js`. Fjern `B`, `VALG`, `SYNLIG`, den gamle `lavVerden`, `lægBanen`, kortenes tegning, `lidt-plads`, `OPSLAG`-teksten og alt CSS til glaskortene. Skitsens CSS (nederst i `style.css`) flyttes op på kortenes plads uden `.skitse-b`.
2. Den korte linje flyttes til `tekst` i `VERDENER` (`js/skaerme.js`). Følg brugerens svar om linjen og om fem vinduer (kun fra 1600 px bredde).
3. Vinduernes billeder hentes, når de skal vises, og ringen må ikke hoppe, før de er hentet. Hent højst 1,5 MB i alt.
4. ✓ på en klaret verden skal stadig kunne ses ved navnet og i docken, og den del, man sidst var i, skal stadig have sin prik (`sidst`).
5. "Reducer bevægelse", piletaster, Tab, hjul og træk virker som før. Kun delene forrest kan nås med Tab (skitsen bruger `inert`).
6. Mål kontrasten med `tests/vaerktoejer/menu-eftersyn.mjs` (ret `TEKSTER` til `.vi.midt .vi-navn`, `.vi-linje`, `.verden-navn` og knapperne). Kravet er 4,5:1 i alle otte verdener, også for naboernes navne.
7. Ret testene `karrusel` og `ordbog`, `docs/kode/menu.md`, `docs/kode/testadgang.md` og tjeklisten i reviewet.
8. Tag skitsens rettelse i `js/scene3d.js` med, hvis den ikke er på `main` endnu: `dt = Math.max(0, Math.min(0.05, …))`. Ellers kan forsidens baggrund blive overbelyst i nogle sekunder ved en langsom start.

## PR 2: Ture (mellem, ny session)
1. Ture som de andre: "Overrask mig", "Alle ture" og "Din fremgang" i feltet, og turen i vinduet på turlinjens knap (`tureVist`, `skrivTure` i skitsen). Fjern portalens ring, glød, lys og knapper.
2. "Overrask mig": Ringen står på Ture, billederne skifter og bremser, og turens navn lander på knappen. Skærmlæseren får kun den tur, der landes på.
3. Turenes billeder: beskær dem til et vindue uden tekst (motivet i midten, samme mørke kant som i `lav_vinduer.py`), og se dem alle samlet. Skitsen zoomer 1,34 og dæmper seks lyse med CSS. Det skal væk igen. Ret `billeder/ture/KILDER.md`.

## Grænser
- Baggrunden bag ringen, docken og dialogerne ændres ikke ud over det, der står her.
- Skærmbilleder i alle otte størrelser med `forsiden-b-billeder.mjs`. Bliver baggrunden kridhvid, så se efter rettelsen af `dt` i `js/scene3d.js` (punkt 8 i PR 1).
- Status "prøve" bagefter, og et punkt i [Ikke afprøvet](ikke-afproevet.md): kører ringen glat på Tab A11, og kan jeres søn efter 10 sekunder sige, hvad man kan lave her?
