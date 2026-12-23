# Prompt: Forsiden B, skitsen del 2 (selve forsiden med vinduerne)

*Skrevet 23. december 2026 af sessionen, der lavede billederne. **Model: Opus. Effort: xhigh.** Spor: Småting. Navngiv chatten "Småting · Forsiden B: skitsen 2".*

Arbejd videre på grenen **`claude/forsiden-b-skitse`** (den merges ikke). Opgaven og reglerne står i [prompt-forsiden-b-skitse.md](prompt-forsiden-b-skitse.md). Denne fil siger kun, hvad der er lavet, og hvad der mangler.

## Lavet
- **Punkt 1, de syv billeder:** `billeder/verdener/<verden>.webp` (512×512, 88 KB i alt), se dem samlet i `docs/review-karrusel/b2-vinduer-raa.jpg`. Kilderne og værktøjerne står i `billeder/verdener/KILDER.md`. Brugeren har ikke set dem endnu.
- Målt: kanten af alle syv er næsten sort (lysstyrke 0,03-0,09 af 1), og det lyseste i motiverne er 0,66-0,91. Stearinlyset er lysest, og Biblioteket er ikke længere for lyst (0,68).
- **Intet i `js/`, `index.html` og `style.css` er ændret.** Forsiden med vinduerne er altså ikke tegnet eller prøvet endnu.

## Mangler (punkt 2-6 i den første prompt)
1. `?skitse=b` i `js/karrusel.js` (`lavVerden`, `lægBanen`, `tegn`), `js/turekort.js` og `style.css`. Forbilledet er `git diff origin/main...origin/claude/review-karrusel-skitse`, men `læg` er delt i `læg` og `lægBanen` siden PR 1.
2. Alle otte vinduer på ét billede, også Ture.
3. Skærmbilleder: 1280×800, 1920×1080, Tab A11 på langs (1280×700) og på højkant (800×1160), telefonen på højkant (412×780 og 360×640) og på langs (892×380 og 740×360).
4. PR'en med dokumenter, prompten til byggeriet og højst tre spørgsmål til brugeren.

## Idéer til layoutet (regnet, ikke prøvet)
- **Delene på én række** under navnet på pc og tablet i stedet for tre rækker under hinanden. Det sparer ca. 110 px i højden, som atomet og vinduet kan få, især på tabletten på langs (fund 7). På telefonen på højkant står de under hinanden.
- **Telefonen på langs:** ringen i venstre halvdel og navnet og delene i en kolonne til højre, som turens linje allerede gør (stilguiden B15).
- **Docken:** 8 × 44 = 352 px, så på 360 px bredde er der plads, hvis kapslen går næsten ud til kanten uden luft i siderne. På 740×360 frigiver "Overrask mig" ca. 110 px, og turens knap kan stå på to linjer som på højkant.
- **Ture:** Turenes billeder har motivet i de øverste 55 %, fordi navnet stod nederst. I B står navnet på knappen, så billedet skal flyttes og måske zoomes, og det skal have samme mørke kant som de andre (i CSS). Prøv også de lyse: `stenen-og-maanen` og `toner`.
- **Den korte linje under navnet** (punkt 6), forslag: Kernerne "Smelt dem sammen, eller flæk dem" · Atomer "Byg et atom, og mød de 118 grundstoffer" · Kemi "Atomer, der finder sammen, og ild" · Liv "Opskriften i dine celler" · Elektricitet "Batterier, farvet lys og magneter" · Rummet "Planeter, sorte huller og supernovaer" · Biblioteket "Ord, gåder og store opdagelser" · Ture "Bliv vist rundt, ét trin ad gangen". Vis med og uden.

## Værktøjer
- Serveren startes med `setsid nohup python3 -m http.server 8765 &` (den stopper i lange pauser).
- `SKALA=2 node tests/vaerktoejer/menu-billeder.mjs <mappe> <verden> skitse=b pc tablet …` (mangler 1920×1080 og de smalle telefoner i `STR`), og `menu-eftersyn.mjs` måler kontrast og trykflader (den har alle størrelser undtagen 740×360, men åbner `/?test#` uden `skitse=b`, så tilføj det).
- Hentningen er ikke målt med billederne. Før var den 1,0 MB, budgettet er 1,5.
