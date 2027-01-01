# Prompt: Olympus Mons-filmen, session 3 af 4: siden og åbningen

*Skrevet 1. januar 2027 af session 2b. Brugerens go til hele filmen, én session ad gangen, gælder ("Kan den laves 1 session ad gangen? Så må du gerne fortsætte"). **Model: Opus. Effort: xhigh** til stedet, banen og lyset på siden. Er de færdige, kan selve regningen køres i en session 3b med effort høj.*

**Spor:** Solsystemet. **Gren:** `claude/olympus-film-3` fra `origin/main`. Navngiv chatten "Solsystemet · Olympus-filmen 3: siden og åbningen". Ret kun `docs/` og `billeder/solsystem/`. Intet i programmet (`js/`, `index.html`, `style.css`).

**Læs først:** I [plan-olympus-film.md](../plan-olympus-film.md): "Session 2", "Prøve 2, del A" (åbningen), "Udkast til hele filmen" og "Sådan laves det igen". [erfaringer/blender-film.md](../erfaringer/blender-film.md) hele (11 KB). I koden: `SCENER` i `lav_olympus_film.py`, `BANER`, `bane`, `klip`, `felt` og `læg_blokke` i `olympus_film_skraent.py` og `kamera`, `aabning` i `olympus_film_aabning.py`. Se et billede midt i og sidst i de to klip fra session 2, så lyset og farverne passer.

**Mål:** To klip i 1920 × 1080, 24 i sekundet:
- **Siden, 26-34 s:** hurtigt op ad den lange side, hen over størknet lava. 9 sekunder (216 billeder), for der skal være et halvt sekund ekstra i hver ende til overgangene.
- **Åbningen, 0-8 s:** solopgangen med hele bjerget, 9 sekunder (kun slutningen skal tone over, men `sek` er et helt tal).

**Siden, det der skal løses:**
1. **Stedet og lyset, allerførst.** Filmen er om morgenen med Solen ved kompas 73°, 13° oppe. Prøvens billede af siden (18,1° N, 137,9° V) havde aftensol. Find et sted på nord- eller østsiden med tydelige lavastrømme, hvor CTX (20 m) og helst HiRISE dækker. Mål dækning og retning i hele området, før der hentes store data.
2. **Siden skråner kun nogle få grader** og kan se flad ud. Strømmenes kanter, kanaler og lange skygger er motivet, ikke hældningen. Flyv lavt nok til, at man mærker farten, og vinkl ned.
3. **Overgangene:** Klippet `op` slutter ved 22,99° N, 136,18° V i 6,55 km højde med kompas 116° over den flade kant, med modlys til venstre. Session 1 begynder ved calderaens sydlige kant (17,73° N, 133,39° V) lavt over sten. Siden skal kunne stå imellem dem.
4. **Blokke skal være rigtige sten** (`sten=True` i `BANER`), hvis kameraet er under ca. 300 m over jorden.

**Åbningen, det der skal løses:** `aabning <mappe> 1920 16 24 9`. Koden er der, men klippet var kun 4 sekunder. Den sorte himmel fylder en tredjedel (god til en titel, ellers vinkles kameraet lidt ned), og det blå bånd må gerne være lidt svagere, så det ikke ligner Jorden. Begge dele er vores valg og kan ændres af brugeren. Skift ikke udsigten.

**Rækkefølgen:**
1. **I baggrunden med det samme:** `python3 -m venv <scratchpad>/bl`, `pip install bpy==5.3.1 numpy scipy numba pillow rasterio OpenEXR scikit-image`, og data til hele bjerget (`bjerg <mappe>`, ca. 4 minutter).
2. Sidens sted og lys i 640 × 360, og så banen med hvert 12. billede på ét ark. Fire-fem billeder i fuld størrelse. **Se også på udsnit 1:1.**
3. **Regn ét klip ad gangen** løsrevet (`setsid nohup ... &`): siden (ca. 2-2,5 timer, skøn) og åbningen (ca. 1 time, skøn). Vent med et baggrundskald (højst 2 timer ad gangen). Kør intet andet tungt imens.
4. **Gem undervejs** på `claude/olympus-film-billeder` (merges aldrig) i `siden_klip/` og `aabning_klip/` for hver ca. 40 billeder, fra et `git worktree`.
5. **Saml** med `film <mappe> 24 <mappe med billeder> 16` (ikke 20, det giver striber i himlen). Højst ca. 15 MB hver. Mål flimmer (`olympus_film_sten.flimmer` med `grænser=(5, 5)`, når afstanden er i km) og se efter spring i lyset.

**Ærligt:** Højderne må ikke gøres større. Skriv, hvad der er målt, og hvad der er tilføjet, og skriv farten. Passer underteksten ikke til det, man ser, så ret udkastet. Nye påstande faktatjekkes.

**Aflevering:** klippene i `docs/blender-proeve/` med to billeder, et afsnit "Session 3" i planen (dom, målinger), linjen i `docs/lige-nu/solsystemet.md`, en linje i `billeder/solsystem/KILDER.md`, prompten til session 4 (`docs/prompt-olympus-film-4.md`: overgange, undertekster, lyd og pladsen i programmet. Den venter på brugerens svar på, hvor filmen skal bo, og om der skal være lyd. Klippene fra session 1 og prøverne skal samles igen, fordi farvestandarden mangler i dem), denne prompt til `docs/arkiv/`, PR og merge. Skriv til orkestratoren, når regningen starter (med forventet sluttid), og når alt er merget.
