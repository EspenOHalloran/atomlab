# Prompt: Review af karrusellen på forsiden

*Skrevet 23. december 2026 af orkestrator (20) efter jeres ønske samme dag: "Karrusellen på forsiden skal lig have et review på xhigh når der er en ledig plads." Kun et review: Intet rettes, før I har valgt.*

**Model og effort:** Opus, effort xhigh (jeres ønske). **Spor:** Småting (Menuen er lukket). Kan køre samtidig med alle andre, fordi den kun skriver i `docs/`.

## Prompt (kopiér)

> Navngiv chatten "Småting · Review af karrusellen". Gren: `claude/review-karrusel`. Lav et grundigt og ærligt review af karrusellen på forsiden (menuen som en ring af verdener). **Ret ingen kode.**
>
> Læs: `docs/kode/menu.md`, `docs/stilguide.md`, `docs/retning.md`, det om menuen i `docs/review-3d.md` og `docs/plan-menu.md` (med `grep`), hele `js/karrusel.js` og `js/menubaggrund.js` og menuens del af `index.html` og `style.css`. Se efter, hvad der allerede er besluttet eller fravalgt, så det ikke foreslås igen uden en grund.
>
> Kør den rigtige side, og brug den som sønnen: med mus, hjul, tastatur, tryk og swipe, i `ROLIG` og på pc (1920×1080 og 1280×800), Tab A11 (begge veje) og telefon (360×640 og 844×390). Se på:
> 1. **Første indtryk:** Forstår en 13-årig på få sekunder, hvad det er, og hvad man kan gøre? Får man lyst til at trykke?
> 2. **Navigation:** Finder man alle verdenerne og delene, også dem bagest? Hvor mange tryk er der til en del? Er det tydeligt, hvor man er, og at man kan dreje? Kommer man det rigtige sted tilbage?
> 3. **Bevægelse og følelse:** drejningens fart, inerti og stop, utilsigtede tryk under et træk, og om det føles ens med finger og mus.
> 4. **Udseende:** 3D-motiverne, lyset, dybden, teksten oven på billedet, og om verdenerne passer sammen og kan kendes fra hinanden.
> 5. **Tekster:** navne og undertekster, kort og på et sprog, en 13-årig forstår.
> 6. **Tilgængelighed og robusthed:** tastatur, fokus, kontrast, størrelsen på trykflader, hurtige tryk og skift af størrelse.
> 7. **Ydelse:** tegnekald, trekanter, hentet data og tid til første billede. Skriv, hvad kun kan måles på Tab A11.
>
> Skriv `docs/review-karrusel.md` (højst ca. 10 KB) med skærmbilleder i `docs/review-karrusel/`: først dommen på 3-5 linjer og det, der er godt og skal blive. Så fundene efter vigtighed, hvert med hvad man ser, hvor (størrelse og fil:linje), hvorfor det betyder noget, et forslag og størrelsen (lille, mellem, stor). Skeln mellem fejl, du har set, og smag. Er der et større greb, så beskriv højst to, med fordele og ulemper. Slut med en anbefalet rækkefølge og de spørgsmål, kun brugeren kan svare på.
>
> Commit, PR og merge (kun dokumenter), og status i `docs/lige-nu/smaating.md`. Send orkestratoren dommen, de fem vigtigste fund og stierne til de 2-3 bedste billeder.
