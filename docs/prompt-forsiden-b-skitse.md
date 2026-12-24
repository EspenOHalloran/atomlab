# Prompt: Forsiden, forslag B som skitse (runde vinduer på banen)

*Skrevet 23. december 2026 af orkestratoren (22). **Model: Opus. Effort: xhigh.** Spor: Småting. Startes først, når Forsiden PR 1 (`claude/forsiden-fejl`, nr. 67) er merget. **Jeres valg 23. december 2026: "B".***

> **Lavet 23. december 2026.** Resultatet og de tre spørgsmål står i [review-karrusel.md](review-karrusel.md) under "Forslag B, skitse 2". Næste er [prompten til byggeriet](arkiv/prompt-forsiden-b-byg-2.md), når brugeren har sagt go.

Navngiv chatten "Småting · Forsiden B: skitsen". Dette er **kun en skitse**, som brugeren skal se, før der bygges. Intet i programmet merges til `main`, kun dokumenter.

## Læs
- [review-karrusel.md](review-karrusel.md): fund 1, 4, 7, 8 og 11, "Hvad kan fjernes", forslag B og "Reglerne for et kort i ringen".
- [stilguide.md](stilguide.md), tjekliste D og E og det, der står om karrusellen i `docs/kode/` (find det med `grep`).
- Den første skitse på `claude/review-karrusel-skitse` (`?skitse=b`, `git diff origin/main...origin/claude/review-karrusel-skitse`). Den ligger før PR 1. Brug idéen, og lav en ny gren fra `main`: `claude/forsiden-b-skitse`.

## Det, skitsen skal vise
1. **Et billede til hver af de syv verdener** (Ture har sin portal). Helst taget fra programmets egne scener, så billedet er det, man møder i verdenen. Samme mørke baggrund, lys fra samme side, og motivet fylder lige meget. Biblioteket var for lyst i den første skitse. Hentes et billede udefra, skal kilde og licens med. Hold forsiden under 1,5 MB hentning i alt.
2. **Alle otte vinduer ved siden af hinanden** på ét billede, så man ser, om de er ens.
3. **Forsiden i brug:** pc 1280×800 og 1920×1080, Tab A11 på langs og på højkant, og **telefonen på højkant og på langs, som ikke er tegnet endnu**. Kun verdenen forrest folder sine dele ud. Naboerne viser kun billede og navn.
4. **Atomet i midten** kan ses i alle størrelser (fund 7), og vinduet er stort nok på tabletten på langs.
5. **Fjernet:** underteksten, "atomkernen … universet" over docken, regnbueringen, den violette glød og de 30 lys på Ture, og "Overrask mig" i turlinjen (den står kun på Ture-kortet). Brugeren er orienteret om de punkter og har ikke sagt nej.
6. Verdenens forklaring falder væk i B. Vis i skitsen, om en kort linje kan stå under navnet på verdenen forrest, uden at det bliver tungt, og sig, hvad du anbefaler.

Se selv kritisk på billederne som en, der ser dem første gang: Er det enkelt og lækkert, og er alle otte ens? Ret, til svaret er ja, før du viser dem.

## Når den er klar
- Push skitsen på sin gren. Den merges **ikke**.
- Lav en lille PR kun med dokumenter: billederne som jpg (højst ca. 200 KB hver) i `docs/review-karrusel/`, et afsnit "Forslag B, skitse 2" i review-karrusel.md med hvad der er svært, og hvor stort byggeriet er (én eller to PR'er), og prompten til byggeriet i `docs/prompt-forsiden-b-byg.md`. Merge den.
- Skriv til orkestratoren med stierne til billederne og højst tre spørgsmål til brugeren, hvert med en anbefaling. Orkestratoren viser dem til brugeren. **Byg ikke videre uden brugerens go.**
