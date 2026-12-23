# Prompt: Prøve med Blender, Ørsteds bord

*Skrevet 23. december 2026 af orkestrator (20) efter jeres go samme dag: "Ja, lav prøven med Ørsteds bord i Blender". Overblikket: [plan-grafisk-loeft.md](../plan-grafisk-loeft.md). Prøvelistens nummer: 62.*

**Model og effort:** Opus, effort xhigh (første gang, svært at ramme). **Spor:** Strøm og magneter (bordet i 3D ligger i `js/strom/bord.js`. Ørsteds bog i Biblioteket er et kobberstik i 2D og røres ikke, så den kan køre samtidig med Videnskabsfolkene).

## Prompt (kopiér)

> Navngiv chatten "Strøm og magneter · Prøve: bordet fra Blender". Gren: `claude/blender-bord`. Tjek først i `origin/main`, at det ikke er lavet.
>
> Lav en prøve, der viser, hvor meget flottere Ørsteds bord i 3D (Strøm og magneter, bordet "Nålen") bliver med en model og bagt lys fra Blender. **Programmet må ikke se anderledes ud for sønnen endnu:** Det nye bord vises kun med `?bord=blender` i adressen, og uden det hentes hverken modellen eller teksturerne. Brugeren sammenligner de to og bestemmer bagefter.
>
> Læs: `docs/lige-nu/strom.md`, `docs/plan-grafisk-loeft.md`, `docs/kode/strom.md`, `docs/stilguide.md`, tjekliste D, E og F, hele `js/strom/bord.js`, og hvordan `js/solsystem/rover.js` bruger `GLTFLoader`.
>
> **Det, der er prøvet på forhånd (23. december 2026):** Blender 5.3.1 kører i skyen uden skærm og grafikkort. Lav et miljø uden for repoet (`python3 -m venv <scratchpad>/bl`, `<scratchpad>/bl/bin/pip install bpy==5.3.1`, 10 sekunder, 1,1 GB, Python 3.13). `download.blender.org` er lukket og skal ikke bruges. Cycles på CPU'en bagte 1024×1024 med 128 samples på 55 sekunder (fire kerner, meget enkel scene), og `.glb` kunne gemmes. Draco og Meshopt findes ikke i pakken, så modellen gemmes uden dem. Bag i baggrunden, med få samples, til formen er rigtig.
>
> Det, der skal laves:
> 1. **Et Python-script i repoet** (fx `billeder/strom/lav_bord.py`, som `lav_*.py` i Solsystemet), der bygger bordet, kompassets hus og batteriet med afrundede kanter og rigtige materialer (træ, messing, glas) og bager lyset. Alt skal kunne laves igen fra scriptet. Lav selv træet i Blender, og hent ingen færdige modeller eller teksturer. Skriv `KILDER.md`.
> 2. **Kun det, der står stille, bages.** Nålen, ledningen, afbryderen, elektronerne og batteriet, når det vendes, skal stadig bevæge sig og styres af den samme fysik. Undgå dobbelte skygger, og find ud af, hvad der sker med det bagte lys, når batteriet vendes. Mål, placeringer og trykflader skal passe med dem i `bord.js`.
> 3. **Vægt:** Sigt efter højst 3 MB i alt og en mindre udgave ved `LAV_KVALITET`. Skriv de rigtige tal.
> 4. **Sammenlign:** Skærmbilleder af de to borde fra den samme vinkel, helt og tæt på, på pc og i Tab A11's størrelse, sat ved siden af hinanden i ét billede. Se på dem med kritiske øjne, og ret, til forskellen er tydelig. Er den ikke det, så sig det ærligt. Mål tegnekald, trekanter og hukommelse for begge (rigtig fart på Tab A11 kan kun brugeren måle).
> 5. **Tests:** Uden `?bord=blender` hentes filerne ikke. Med den virker afbryderen, batteriet og nålen som før.
> 6. **Dom i `docs/plan-grafisk-loeft.md`:** hvad det kostede i tid og megabyte, hvad der blev bedre, hvad der ikke gjorde, og hvilke 3-5 andre steder det kan betale sig. Byg ikke videre på andre borde.
>
> Afslut med `/faerdig`, nr. 62 på prøvelisten med begge adresser, og status i `docs/lige-nu/strom.md`. Send orkestratoren stien til sammenligningsbilledet i repoet.
