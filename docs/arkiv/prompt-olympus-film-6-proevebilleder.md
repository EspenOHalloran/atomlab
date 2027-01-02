# Prompt: Olympus Mons-filmen, session 6: prøvebilleder

*Lavet 2. januar 2027, se "Session 6" i [planen](../plan-olympus-film.md).*

*Skrevet 2. januar 2027 af orkestrator (63). Brugerens go samme dag: "go til dine idéer om prøvebilleder. jeg kan godt lide dine idéer." Goet gælder **kun stillbilleder**. Nye klip kræver et nyt go. **Model: Opus. Effort: high.***

**Spor:** Solsystemet og Kosmos. Startes, når Mørkt stof MS1 er merget (kun én session pr. spor). **Gren:** `claude/olympus-film-6` fra `origin/main` (hent kun grene ved navn). Chatten hedder "Solsystemet · Olympus-filmen 6: prøvebilleder". Ret kun `docs/` og `billeder/solsystem/`, intet i programmet.

**Læs først:** I [plan-olympus-film.md](../plan-olympus-film.md): "Jeres prøve af filmen", "Teksten i filmen", "Udkast til hele filmen", "Prøve 2, del A" (åbningen og bjerget) og "Sådan laves det igen". [erfaringer/blender-film.md](../erfaringer/blender-film.md) og [fakta-fælderne](../erfaringer/fakta-faelder.md).

**Lav:**
1. **Profilen** (2-3 billeder): hele bjerget fra siden i rigtigt forhold mellem højde og bredde, med Mount Everest og Danmark i samme mål. Pointen er, at det er meget bredt og fladt. Højden må ikke overdrives, medmindre det står på billedet. Prøv også en udgave, hvor filmens fem steder er mærket på bjerget.
2. **Slutningen** (3-4 billeder i forskellig højde): op af calderaen og højt op over toppen, så calderaen ligger under os, og siderne falder væk mod horisonten. Ikke fra jorden på toppen (horisonten er kun ca. 3 km væk). Find højden, og sig ærligt, hvis ingen af dem virker.
3. **Kortet, "hvor er vi?"** (en skitse oven på et billede fra filmen): et lille kort over bjerget med en prik og kameraets retning ud fra banerne. Det må ikke tage blikket fra filmen: Vis det, som det ser ud i de få sekunder efter et klipskift. Det skal ikke stå der hele tiden.
4. **Teksten** (samme to billeder fra filmen i hver udgave, på pc og telefon): nu, og med korte ord (brugeren har valgt A, se "Teksten i filmen" i planen): 3-6 ord pr. klip, små i et hjørne, uden boks, ca. 3 sekunder. Brugerens bekymring er, at teksten tager fokus fra filmen. Skriv forslag til ordene i alle klip, også de nye, og gerne med stedet på bjerget. Lav også en skitse af kortet efter filmen, hvor forklaringerne flyttes hen. Ordene skal kunne læses på lys og mørk baggrund.

5. **Kompressionen** (brugeren vil gerne have højere bitrate, hvis det kan ses): Komprimér den nuværende film i 1080p med crf 21 (nu), 18 og 16 fra den samme master (`olympus_film_saml.sh`, billederne ligger på `claude/olympus-film-billeder`, intet regnes om). Vis udsnit 1:1 ved siden af hinanden fra de hurtigste steder (siden og dykket) og himlen i åbningen, og skriv størrelsen for 45 og ca. 70 sekunder. Anbefal den mindste, hvor man ikke kan se forskel til masteren. Læg ikke filmene i repoet.

**Ingen tekst brændes ind i filmen** (den skal kunne oversættes, [plan-engelsk.md](../plan-engelsk.md)): Mål, navne og korte ord lægges på i koden. På prøvebillederne må de gerne være tegnet på.

Tal og påstande på billederne faktatjekkes (`/faktatjek`).

**Aflevering:** billederne i `docs/blender-proeve/` (ca. 1920 × 1080, JPG), et afsnit "Session 6" i planen med en ærlig dom, regnetid for klippene (skøn ud fra de målte) og din anbefaling, linjen i `docs/lige-nu/solsystemet.md`, denne prompt til `docs/arkiv/`, PR og merge. Skriv til orkestratoren med stierne til billederne, så brugeren kan få dem vist.
