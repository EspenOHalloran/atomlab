# Prompt: Eftersyn af turenes plads, sidepanelerne og UX/UI

*Skrevet af orkestratoren 21. december 2026 efter jeres ønske samme dag. Spor: Forløb. **Model: Opus. Effort: xhigh** (I skriver, at UX/UI er noget af det vigtigste i AtomLab). **Kun et dokument, ingen kode.** Go givet 21. december 2026 (i nat, før Asteroidebæltet A4).*

**Jeres ønske, ordret:** "jeg gerne vil have et eftersyn af om "turene" ligger det rigtige sted i ui. min pointe er, at vi har brugt rigtig meget krudt på dem, og det nok er noget af det mest wow i atomlab, og derfor skal man ikke overse dem. hvad tænker du? Skal de have en mere fremtrædende plads? Skal brugeren gøres mere opmærksom på dem? Skal man kunne tage en "tilfældig" tur fra forsiden? [...] generelt må du gerne anbefale steder, hvor ux / ui kan blive bedre. Det er noget af det vigtigste for mig i atomlab."

**Læs først:** [retning.md](retning.md), [stilguide.md](stilguide.md), [plan-menu.md](plan-menu.md) (jeres valg om forsiden: ringen, "Start her" og ✓), "Rejsen" i [plan-verdener.md](plan-verdener.md) og [koereplan.md](koereplan.md), [lige-nu/menuen.md](lige-nu/menuen.md), [plan-mindre-paa-skaermen.md](plan-mindre-paa-skaermen.md) og [proeven-svar-2026-11.md](proeven-svar-2026-11.md) (det, jeres søn faktisk gjorde). Er noget allerede besluttet, så sig det, i stedet for at foreslå det som nyt.

## Del 1: Turene
1. **Liste over alle ture** (`js/data/forloeb/`): hvor turen starter, hvor mange tryk der er fra forsiden, om man kan se på forsiden, at den findes, og hvordan man finder den igen, når man har sagt "Udforsk selv" eller har taget den.
2. **Gå vejen som en ny bruger** (tom localStorage) og som én, der kommer igen, på pc, tablet og telefon, med skærmbilleder. Hvor overser man en tur?
3. **Svar på de tre spørgsmål** med en klar anbefaling og grunden til den: en mere fremtrædende plads, mere opmærksomhed undervejs og en tilfældig tur fra forsiden. Sammenlign mindst: en samlet indgang til turene på forsiden, et mærke på delenes kort, én udvalgt tur som "start her", en tilfældig tur og et forslag til den næste tur, når en tur slutter.
   *Orkestratorens bud, som eftersynet skal be- eller afkræfte (skrevet uden at have set skærmene igennem):* en synlig indgang på forsiden og turen som det tydeligste valg, når man åbner en del. Den udvalgte tur fremhæves, og den tilfældige er en ekstra knap.
4. Turene foreslår og spærrer ikke (stilguiden), og forsiden må ikke blive fyldt igen.

## Del 2: Sidepanelerne
**Jeres ønske 21. december 2026, ordret:** "i forhold til ui / ux må du også gerne tage et kig på sidepanelerne. fungerer de? Skal de kunne vises automatisk ved mouse over? Skal der laves noget grundlæggende om? Brug din ekspertise til at vurdere det. Det er også ok at komme frem til at det er ok som det er, evt. med mindre justeringer. giv din ærlige mening."

**Læs først:** [kode/paneler.md](kode/paneler.md) (sådan virker de i dag: foldning, fanen ved kanten, toning), budgettet for lagene i [retning.md](retning.md), regel 6, 15 og 19 i [stilguide.md](stilguide.md) og afsnit 2 (F4-F6) i [plan-mindre-paa-skaermen.md](plan-mindre-paa-skaermen.md).
1. **Mål dem** på pc, tablet og telefon i de vigtigste dele: hvor meget af scenen de dækker, hvor mange valg, tal og ord der er fremme, og om budgettet i Retningen er overholdt.
2. **Virker foldningen?** Ser man fanen, forstår man den, og kan man finde det foldede igen? Er venstre og højre panel ens i alle dele?
3. **Mouse over:** Vurder det ærligt mod det, der er nu, og mod en mellemvej (fanen reagerer på musen og viser, hvad der er i panelet, men et klik åbner). Husk, at det ikke findes på touch, at musen tit kører ud til kanten, når man drejer scenen, og at et panel, der åbner af sig selv, kan dække det, man ser på.
4. **Konklusion:** behold, justér eller lav grundlæggende om, med grunden til den. "Det er godt, som det er" er et fuldt gyldigt svar. Foreslås noget stort, så vis det i én del først.

*Orkestratorens bud, som eftersynet skal be- eller afkræfte (skrevet ud fra dokumenterne, ikke skærmene):* ingen automatisk åbning ved mouse over og ingen grundlæggende ændring. Gevinsten ligger nok i mindre indhold i panelerne og en tydeligere fane.

## Del 3: UX/UI generelt
Gå de vigtigste skærme igennem i de samme størrelser. Højst **ti fund**, sorteret efter hvor meget de betyder for en 13-årig. Hvert fund: skærmbillede, hvad der er galt, forslag, størrelse (lille, mellem, stor) og hvilke filer det rører. Skriv også, hvad der fungerer og ikke skal røres.

## Resultatet
- `docs/eftersyn-ture-ux.md` (højst ca. 20 KB): anbefalingen først, så fundene og en kort liste med valg til jer (ja/nej, med anbefaling). Skitser af de to bedste forslag til forsiden, så I kan se dem.
- Skriv ærligt, hvad skærmbilleder ikke kan vise, og hvad der skal prøves med jeres søn.
- PR og merge, og skriv til orkestratoren. Intet bygges, før I har valgt.
