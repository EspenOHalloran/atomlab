# Prompt: Eftersyn af turenes plads og UX/UI

*Skrevet af orkestratoren 21. december 2026 efter jeres ønske samme dag. Spor: Forløb. **Model: Opus. Effort: xhigh** (I skriver, at UX/UI er noget af det vigtigste i AtomLab). **Kun et dokument, ingen kode.** Go givet 21. december 2026 (i nat, før Asteroidebæltet A4).*

**Jeres ønske, ordret:** "jeg gerne vil have et eftersyn af om "turene" ligger det rigtige sted i ui. min pointe er, at vi har brugt rigtig meget krudt på dem, og det nok er noget af det mest wow i atomlab, og derfor skal man ikke overse dem. hvad tænker du? Skal de have en mere fremtrædende plads? Skal brugeren gøres mere opmærksom på dem? Skal man kunne tage en "tilfældig" tur fra forsiden? [...] generelt må du gerne anbefale steder, hvor ux / ui kan blive bedre. Det er noget af det vigtigste for mig i atomlab."

**Læs først:** [retning.md](retning.md), [stilguide.md](stilguide.md), [plan-menu.md](plan-menu.md) (jeres valg om forsiden: ringen, "Start her" og ✓), "Rejsen" i [plan-verdener.md](plan-verdener.md) og [koereplan.md](koereplan.md), [lige-nu/menuen.md](lige-nu/menuen.md), [plan-mindre-paa-skaermen.md](plan-mindre-paa-skaermen.md) og [proeven-svar-2026-11.md](proeven-svar-2026-11.md) (det, jeres søn faktisk gjorde). Er noget allerede besluttet, så sig det, i stedet for at foreslå det som nyt.

## Del 1: Turene
1. **Liste over alle ture** (`js/data/forloeb/`): hvor turen starter, hvor mange tryk der er fra forsiden, om man kan se på forsiden, at den findes, og hvordan man finder den igen, når man har sagt "Udforsk selv" eller har taget den.
2. **Gå vejen som en ny bruger** (tom localStorage) og som én, der kommer igen, på pc, tablet og telefon, med skærmbilleder. Hvor overser man en tur?
3. **Svar på de tre spørgsmål** med en klar anbefaling og grunden til den: en mere fremtrædende plads, mere opmærksomhed undervejs og en tilfældig tur fra forsiden. Sammenlign mindst: en samlet indgang til turene på forsiden, et mærke på delenes kort, én udvalgt tur som "start her", en tilfældig tur og et forslag til den næste tur, når en tur slutter.
   *Orkestratorens bud, som eftersynet skal be- eller afkræfte (skrevet uden at have set skærmene igennem):* en synlig indgang på forsiden og turen som det tydeligste valg, når man åbner en del. Den udvalgte tur fremhæves, og den tilfældige er en ekstra knap.
4. Turene foreslår og spærrer ikke (stilguiden), og forsiden må ikke blive fyldt igen.

## Del 2: UX/UI generelt
Gå de vigtigste skærme igennem i de samme størrelser. Højst **ti fund**, sorteret efter hvor meget de betyder for en 13-årig. Hvert fund: skærmbillede, hvad der er galt, forslag, størrelse (lille, mellem, stor) og hvilke filer det rører. Skriv også, hvad der fungerer og ikke skal røres.

## Resultatet
- `docs/eftersyn-ture-ux.md` (højst ca. 15 KB): anbefalingen først, så fundene og en kort liste med valg til jer (ja/nej, med anbefaling). Skitser af de to bedste forslag til forsiden, så I kan se dem.
- Skriv ærligt, hvad skærmbilleder ikke kan vise, og hvad der skal prøves med jeres søn.
- PR og merge, og skriv til orkestratoren. Intet bygges, før I har valgt.
