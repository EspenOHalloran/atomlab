# Prompt: Olympus Mons-filmen, session 1b: regn klippet ned langs væggen

*Skrevet 1. januar 2027 af session 1, som stoppede ved grænsen for samtalens størrelse. Væggen og banen er færdige og godkendt af sessionen selv. Det, der mangler, er at regne klippet og aflevere det. Brugerens go gælder stadig ("Så må du gerne fortsætte"). **Model: Opus. Effort: høj** (koden er færdig, resten er at regne, se efter og skrive).*

**Spor:** Solsystemet. **Gren:** `claude/olympus-film-1b` fra `origin/main`. Navngiv chatten "Solsystemet · Olympus-filmen 1b: klippet regnes". Ret kun `docs/` og `billeder/solsystem/`.

**Læs først:** "Session 1" i [plan-olympus-film.md](../plan-olympus-film.md) og afsnittet "Aflevering" i [prompt-olympus-film-1.md](prompt-olympus-film-1.md). Læs kun koden, hvis noget skal rettes (`olympus_film_vaeg.py` og `olympus_film_kant.py`).

**Rækkefølgen:**
1. **Klargør (ca. 15 minutter, i baggrunden med det samme):** `python3 -m venv <scratchpad>/bl`, `pip install bpy==5.3.1 numpy scipy numba pillow rasterio OpenEXR scikit-image`, og i `billeder/solsystem/`: `python -c "import olympus_film_data as d; d.alt('<mappe>', 'caldera')"`. HiRISE og stenene hentes og laves af sig selv, første gang scenen bygges. De store højder kommer fra MOLA (standard). Sæt ikke `OLYMPUS_STOR`.
2. **Regn klippet:** `python lav_olympus_film.py kant <mappe> 1920 9` (264 billeder, kan stoppes og fortsætte). Se tid og hukommelse under "Målingerne" i planen. **Kør intet andet tungt imens,** for der er kun få GB til overs. Stopper den uden en fejl i loggen, er det næsten altid hukommelsen: Sæt `FLADEFEJL` op (fx til 1,5), og start igen.
3. **Gem undervejs:** Læg de færdige billeder på grenen `claude/olympus-film-billeder` (merges aldrig) for hver ca. 40 billeder, fra et `git worktree`, så arbejdsgrenen ikke skifter under kørslen.
4. **Se efter tidligt:** Se på billede 0, 84, 140, 175, 205 og 262, så snart de er der. Kig efter huller, stribede flader, kanter mellem felterne og sten, der svæver. Er der en rigtig fejl, så stop, ret og start forfra med det samme.
5. **Saml:** `film <mappe> 24 kant_klip`. Bliver filen over 15 MB, så sæt `-crf` op fra 17 til ca. 20 for dette klip. Kør `olympus_film_kant.måling('<mappe>')` (flimmer og om banen er blød), og se klippet som 12 små billeder på ét ark.
6. **Aflever** som i prompten til session 1: klippet og to billeder i `docs/blender-proeve/`, dom og målinger i planen, linjen i `docs/lige-nu/solsystemet.md`, prompten til session 2 (`docs/prompt-olympus-film-2.md`, skrænten, 8-26 s), begge prompter (1 og 1b) til `docs/arkiv/`, PR og merge. Skriv til orkestratoren, når regningen starter (med forventet sluttid), og når alt er merget.

**Kendte svagheder, der må blive:** Forgrunden til venstre er sløret af farten, som i en rigtig film. Den nordøstlige calderavæg er udflydende med MOLA, men den er ikke med i billedet her.
