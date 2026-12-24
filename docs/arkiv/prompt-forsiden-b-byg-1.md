# Prompt: Forsiden B, PR 1 (lavet 23. december 2026)

*Flyttet fra [prompt-forsiden-b-byg.md](../prompt-forsiden-b-byg.md), da PR 1 var lavet.*

## Læs
- [review-karrusel.md](../review-karrusel.md): "Forslag B, skitse 2", "Reglerne for et kort i ringen" og tjeklisten "100 % i orden".
- [stilguide.md](../stilguide.md) A og B15, `docs/kode/menu.md`, tjekliste D, E og F.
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

