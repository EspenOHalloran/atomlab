# Prompt: Olympus Mons-filmen, session 2b: regn sletten og skrænten

*Kørt og færdig 1. januar 2027.*

*Skrevet 1. januar 2027 af session 2, som stoppede ved grænsen for samtalens størrelse. Stedet, lyset, terrænet og banerne er færdige, og seks stillbilleder i fuld størrelse er set. Det, der mangler, er at regne de to klip, se efter og aflevere. Brugerens go til hele filmen gælder. **Model: Opus. Effort: høj.***

**Spor:** Solsystemet. **Gren:** `claude/olympus-film-2b` fra `origin/main`. Navngiv chatten "Solsystemet · Olympus-filmen 2b: klippene regnes". Ret kun `docs/` og `billeder/solsystem/`.

**Læs først:** "Session 2" i [plan-olympus-film.md](../plan-olympus-film.md) og "Regningen", "Ærligt" og "Aflevering" i [prompten til session 2](prompt-olympus-film-2.md). I koden kun `BANER`, `SE_FØRST`, `eksponering` og `klip` nederst i `olympus_film_skraent.py`. Læs ikke resten af koden eller planen.

**Rækkefølgen:**
1. **Klargør (ca. 15 minutter, i baggrunden med det samme):** `python3 -m venv <scratchpad>/bl`, `pip install bpy==5.3.1 numpy scipy numba pillow rasterio OpenEXR`, og i `billeder/solsystem/`: `python -c "import olympus_film_data as d; d.alt('<mappe>', 'nord')"`.
2. **Se bevægelsen først, for den er ikke set endnu:** Regn hvert 12. billede i 640 × 360 (`skraent-billede <mappe> slette 0,12,24,... 640 6`, og det samme for `op`), ét klip ad gangen, og se dem på ét ark. Kig efter flager, huller, svævende blokke og spring i lyset. Ret kun rigtige fejl.
3. **Regn klippene, ét ad gangen:** `skraent <mappe> op 1920 9` (ca. 2,5 timer) og så `skraent <mappe> slette 1920 9` (ca. 3,2 timer). Start løsrevet (`setsid nohup ... &`). Den kan stoppes og fortsætte. Kør intet andet tungt imens: To scener på én gang bruger al hukommelsen. Tager det for lang tid, så sæt `FIN` op fra .15 til .25 og se på et stillbillede først.
4. **Gem undervejs** på `claude/olympus-film-billeder` (merges aldrig) i `skraent_klip/op/` og `skraent_klip/slette/` for hver ca. 40 billeder, fra et `git worktree`. Se på de fem kontrolbilleder (0, 60, 120, 180, 239), så snart de er der.
5. **Saml:** `film <mappe> 24 skraent_op 20` og `film <mappe> 24 skraent_slette 20`. Højst ca. 15 MB hver. Mål flimmer med `olympus_film_sten.flimmer` (afstanden er i km, og dens grænser for "tæt på" passer ikke her, så ret dem i kaldet eller mål det hele under ét). Farten står allerede i loggen.
6. **Aflever** som i prompten til session 2: klippene i `docs/blender-proeve/`, dom og målinger i planen, linjen i `docs/lige-nu/solsystemet.md`, prompten til session 3 (`docs/prompt-olympus-film-3.md`, siden 26-34 s og åbningen 0-8 s), denne prompt til `docs/arkiv/`, PR og merge. Skriv til orkestratoren, når regningen starter (med forventet sluttid), og når alt er merget.

**Kendte svagheder, der må blive:** Støvet gør landet blødt og ensfarvet, og klip 1 er roligere end klip 2. **Skal prøves, hvis der er tid:** Ryk `slette` tættere på væggen, så den vokser mere (banen er fire punkter i `BANER`, og begge felter skal flyttes med).
