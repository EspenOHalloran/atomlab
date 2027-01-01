# Prompt: Olympus Mons-filmen, session 2 af 4: sletten og skrænten

*Skrevet 1. januar 2027 af session 1b. Brugerens go til hele filmen, én session ad gangen, gælder ("Kan den laves 1 session ad gangen? Så må du gerne fortsætte"). **Model: Opus. Effort: xhigh** (banen og lyset er svære at ramme første gang).*

**Spor:** Solsystemet. **Gren:** `claude/olympus-film-2` fra `origin/main`. Navngiv chatten "Solsystemet · Olympus-filmen 2: skrænten". Ret kun `docs/` og `billeder/solsystem/`. Intet i programmet (`js/`, `index.html`, `style.css`).

**Læs først:** [plan-olympus-film.md](plan-olympus-film.md): "Filmen, én session ad gangen", "Session 1" og "Udkast til hele filmen". [Prøve 1](arkiv/plan-olympus-film-proeve-1.md) (skrænten: dommen og "målt og tilføjet"). I koden: `SCENER`, `HJØRNE` og `BILLEDER` i `lav_olympus_film.py` og så `olympus_film_kant.py` (felterne, stenene, `bane`, `klip`, `måling`) og `olympus_film_vaeg.py`. [erfaringer/blender.md](erfaringer/blender.md) kun med `grep`.

**Mål:** Filmens klip fra ca. 8 til 26 sekunder (18 sekunder, 432 billeder, 1920 × 1080, 24 i sekundet): lavt over sletten, mens skrænten vokser frem af disen (8-17 s), og så langs skrænten og op over kanten (17-26 s). Det må gerne blive to klip med hver sin scene. Kvaliteten skal passe til klippet fra session 1 (`blender-proeve/olympus-vaeggen-klip-1920x1080.mp4`).

**Det, der skal løses:**
1. **Lyset, allerførst.** Filmen er om morgenen med Solen i øst (kompas ca. 73°). Skrænten fra prøve 1 (21,8° N, 137,9° V) **vender mod vest** og blev lavet med aftensol (kompas 240°). Om morgenen ligger den i skygge. Prøv med små billeder: (a) et sted på skrænten, der vender mod nord, nordøst eller øst, hvis CTX dækker det, (b) det samme sted med Solen højere og lys langs kanten, eller (c) turen starter i skyggen og kommer op i lyset ved kanten, som kan blive det flotteste, hvis skyggen ikke er for flad. Undersøg dækningen, før der hentes store data.
2. **Forgrunden.** Højderne har 20 m mellem punkterne, så jorden er blød under ca. 1 km. Vælg højden efter det, eller brug felterne og stenene fra session 1, hvor kameraet er lavt. HiRISE dækker kun små områder: Se efter, før banen lægges.
3. **Farten.** Skrænten er ca. 8 km høj, og klippet er 18 sekunder, så kameraet skal flyve hundreder af meter i sekundet. Session 1 flyver højst ca. 39 m/s. Det skal stadig ligne den samme fugl: blødt, uden ryk og uden for meget sløring. Skriv farten ærligt.
4. **Overgangene:** Begyndelsen skal kunne tone over fra åbningen (0-8 s), og slutningen over i den lange side (26-34 s).

**Rækkefølgen:** (1) `pip` og data i baggrunden med det samme (se "Sådan laves det igen" i planen). (2) Lyset og stedet med små billeder. (3) Banen i lille størrelse. (4) Fire stillbilleder i fuld størrelse, spredt over klippet. (5) Regn klippet, når 2-4 er gode. Er det ikke godt nok efter tre ordentlige forsøg, så regn ikke klippet: Skriv en ærlig dom, og spørg orkestratoren.

**Regningen (ca. 3,5-5 timer, skøn: session 1 tog 29 s pr. billede i klippet, men 44 s i prøven):**
- Start den løsrevet (`setsid nohup ... &`), for et baggrundskald stoppes efter højst 2 timer. Skriv en fil, når den slutter, og vent på den med et baggrundskald.
- Lad kontrolbillederne blive regnet først (`SE_FØRST` i `olympus_film_kant.py`), så en fejl sent i klippet ses tidligt.
- **Push koden, før den starter,** og gem færdige billeder på `claude/olympus-film-billeder` (merges aldrig, egen mappe `skraent_klip/`) for hver ca. 40.
- Kør intet andet tungt imens. Hold scenen under ca. 13 mio. trekanter (12,2 mio. brugte ca. 10 GB, 19,7 mio. blev stoppet af hukommelsen).
- Hold samtalen lille, før den starter.

**Ærligt:** Højderne må ikke gøres større. Skriv, hvad der er målt, og hvad der er tilføjet. Underteksterne kommer først i session 4. Passer de ikke til det, man ser (fx "ca. 8 km høj her", hvis stedet flyttes), så mål igen, og ret udkastet. Nye påstande faktatjekkes.

**Aflevering:** klippet (eller de to) i `docs/blender-proeve/` (højst ca. 15 MB hver) med to billeder, et afsnit "Session 2" i planen (dom, målinger, hvad session 3 skal vide), linjen i `docs/lige-nu/solsystemet.md`, prompten til session 3 (`docs/prompt-olympus-film-3.md`, siden 26-34 s og åbningen 0-8 s), PR og merge. Flyt denne prompt til `docs/arkiv/`. Skriv til orkestratoren med et link til klippet og dommen på højst fem linjer. Arbejd kun på session 2.
