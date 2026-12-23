# Prompt: Forsiden B, PR 2 "Ture"

*Skrevet 23. december 2026 og rettet samme dag efter PR 1. **Model: Opus. Effort: xhigh.** Spor: Småting. Navngiv chatten "Småting · Forsiden B: byg 2". Gren `claude/forsiden-b-2` fra `main`. **Brugeren har sagt go 23. december 2026** til hele forslag B.*

**PR 1 er lavet** (ringen, vinduerne, telefonen, testene og også det meste af Ture, fordi den gamle portal ikke kunne stå i den nye ring).

## Læs
- [review-karrusel.md](review-karrusel.md): "Bygget 23. december 2026", "Reglerne for et kort i ringen" og tjeklisten "100 % i orden".
- [kode/menu.md](kode/menu.md) (`js/turekort.js` og `js/turlinje.js`), stilguiden A, tjekliste E og F, `billeder/ture/KILDER.md` og `billeder/verdener/KILDER.md`.

## Er allerede lavet i PR 1
- Ture har vindue, navn, linje og tre knapper ("Overrask mig", "Alle ture" og "Din fremgang"), og turen i vinduet står på turlinjens knap. Portalens ring, glød, lys, tekst og knapper er væk, også fra CSS.
- "Overrask mig" virker: Billederne skifter og bremser, turens navn kommer først på knappen, når det lander, og skærmlæseren hører kun den. Knappen er dæmpet imens. Med "reducer bevægelse" vises turen med det samme.

## Mangler
1. **Turenes 30 billeder** (`billeder/ture/*.jpg`): beskær dem til et rundt vindue uden plads til tekst: motivet i midten og samme mørke kant og lys som i `billeder/verdener/lav_vinduer.py`. Se alle 30 ved siden af hinanden og sammen med de syv verdener. "Land med Huygens" (`land-med-huygens`) og "Hvor kommer strømmen fra?" (`batteri`) er skåret dårligt i dag. `tests/vaerktoejer/tur-billeder.mjs` kan tage et nyt råbillede, hvis motivet ikke kan reddes. Hold hvert under 90 KB, helst ca. 30 KB.
2. **Fjern nødløsningen:** `LYSE` i `js/turekort.js` og CSS-blokken `.verden-ture` i `style.css` (zoom 1,34, mørk kant og dæmpning).
3. **"Overrask mig", finpudsning (wow-runden, stilguiden C1):** Se den i bevægelse. Bremser billederne godt? Skal vinduet have et kort glimt, når det lander (højst 0,7 s, kun `transform` og `box-shadow`, ikke ved "reducer bevægelse")? Ingen lys på kanten og ingen regnbue.
4. Ret `billeder/ture/KILDER.md` (reglen "motivet i de øverste 55 %" gælder ikke mere), testen og `docs/kode/menu.md`.
5. **Set i PR 1, tag det med, hvis det er billigt:** På telefonen på langs glider ordene i Bibliotekets baggrund bag logoet i hjørnet (`js/menubaggrund.js`). Og `tests/solsystem.mjs` linje 138 måler `.verden.midt`, som nu altid har bredden af skærmen. Det nyttige tjek står i `karrusel`, så linjen kan pege på `.verden.midt .verden-rund` eller fjernes (spørg først, om Solsystemets spor har filen åben).

## Grænser
- Ringen, felterne, baggrunden, docken og dialogerne ændres ikke ud over det, der står her.
- Skærmbilleder: Ture på pc, Tab A11 begge veje og telefonen begge veje med `forsiden-b-billeder.mjs <mappe> pc-ture tablet-ture tabletlangs-ture tlf-ture tlflangs-ture`.
- Tjeklistens første punkt i reviewet sættes af bagefter, og nr. 71 i [Ikke afprøvet](ikke-afproevet.md) rettes ("Turenes billeder beskæres i næste PR" fjernes).
