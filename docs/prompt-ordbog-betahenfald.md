# Prompt: Betahenfald, alfahenfald og den svage kernekraft i ordbogen

*Skrevet af orkestrator (52) 26. december 2026. **Model: Opus. Effort: high.** Spor: Småting. Gren: `claude/ordbog-betahenfald` fra `origin/main`. Startes først, når `claude/intro-knap` er merget (samme spor).*

**Brugerens go:** Brugeren spurgte 26. december 2026: "Skal vi have beta henfald med i ordbogen? Evt andre relevante steder." og svarede "Ja" på forslaget om de tre opslag herunder. Der er ikke go til mere (intet nyt forløb eller laboratorium, for der er lukket for nye emner).

## Lav tre opslag i `js/data/ordbog.js`
1. **Betahenfald:** En neutron bliver til en proton, og en helt ny elektron skydes ud. Atomet bliver til et andet grundstof. Under `mere`: det omvendte (beta-plus), og hvor elektronen kommer fra, når der ingen er i kernen.
2. **Alfahenfald:** Står i dag kun i en parentes under "Alfapartikel". Undgå at gentage den tekst.
3. **Den svage kernekraft:** Den, der står bag betahenfald. "Den stærke kernekraft" har allerede et opslag, så brug samme form.

**Navnene (brugerens ønske 26. december 2026):** "Kom også gerne ind på hvorfor det hedder beta og alpha". Lav et kort `mere`-punkt under betahenfald eller alfahenfald (det andet kan henvise til det), fx "Hvorfor hedder det alfa og beta?". **Udkast efter hukommelsen, skal faktatjekkes:** Alfa (α) og beta (β) er de to første bogstaver i det græske alfabet. Ernest Rutherford fandt omkring 1899, at strålingen fra uran bestod af to slags: én, der let blev stoppet, og én, der gik længere igennem. Man vidste ikke, hvad de var, så han kaldte dem bare alfa og beta. Den tredje slags, som Paul Villard fandt i 1900, fik senere navnet gamma, det tredje bogstav. Først bagefter fandt man ud af, at beta er elektroner, og alfa er heliumkerner. Se efter, om "Gammastråling" bør have en kort sætning om det samme.

## Undersøg og tjek
- **Bøjningerne (`former`):** Ordet skal også findes i sammensætninger som "alfa- og betahenfald", "beta-plus-henfald" og "dobbelt betahenfald". Afgør, om "betastråling" skal være en form af betahenfald.
- **Bliver ordet trykbart de steder, det bruges?** Værkstedet (`js/vaerksted.js`, `js/data/isotoper.js`), hjælpen (`index.html`, "Hvad betyder det, at kernen skyder en elektron ud?"), Reaktoren (`js/reaktor.js`), kilonovaen (`js/kosmos/kilonova.js`), opgaverne (`js/data/opgaver.js`) og siden om uran (`js/data/grundstoflag.js`). Er et sted ikke koblet til ordbogen, så ret det kun, hvis det er let. Ellers skriv det i åbne punkter.
- **Pas på "den svage kernekraft" i `js/data/forloeb/kvante-bakken.js`** og i hjælpen: Teksterne skal passe sammen.
- **Teksterne** skal være korte og på dansk, en 13-årig forstår. Læs de kendte fælder først, og brug `/faktatjek`. Kilderne skrives i `docs/fakta-ordbog.md` som ved de andre ord. En tegning er ikke bestilt.

Læs `docs/kode/`-filen om ordbogen og tjekliste B og F. Test med røgtesten og `--ændret`, og brug `/faerdig`. PR og merge med `gh api` (se [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2). Brugerens ja dækker at bygge og merge det. Giv orkestratoren besked, når du er færdig, med de tre færdige tekster i beskeden.
