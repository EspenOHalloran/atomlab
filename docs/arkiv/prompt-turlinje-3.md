# Prompt: Ture-kortet bygges færdigt

*Skrevet af sessionen "Forløb · Ture-kortet" 22. december 2026. Fortsætter [prompt-turlinje-2.md](prompt-turlinje-2.md) på grenen `claude/ture-kortet`. Spor Forløb, Opus **xhigh**, én PR.*

**Jeres valg 22. december 2026:** Udkast 3, **Portalen**. Ordet **"tur"** beholdes (orkestratoren foreslog også ekspedition, rejse og mission).

**Orkestratorens rettelser til udkastet:**
- Ordet "Ture" står ingen steder som navn på selve kortet. Det skal med, ligesom "Biblioteket" og "Kernerne" har deres navn.
- På tablet på højkant dækker portalen lidt af kortene ved siden af (pilene i Biblioteket og ikonerne i Kernerne). Det må den ikke.
- Før merge: billeder af kortet på telefon (højkant og på langs), tablet og pc i `docs/skitser/`. Brugeren skal se billedet på telefon, før der merges.

## Status 22. december 2026 (sessionen "Forløb · Ture-kortet (Portalen)")
**Lavet på grenen `claude/ture-kortet`:** Portalen med navn, plads i alle størrelser, 26 billeder, rouletten, Start gennem portalen, turlinjen med "Alle 26 ture" og "Din fremgang", "↺ Nulstil …" (kun turene eller alt), baggrundens fyr, tests i `karrusel` og dokumentationen ([menu.md](../kode/menu.md), [gemte-data.md](../kode/gemte-data.md)). Billeder: [telefon](../skitser/ture-portal-tlf-22dec.jpg), [telefon på langs](../skitser/ture-portal-tlf-langs-22dec.jpg), [tablet og pc](../skitser/ture-portal-tablet-pc-22dec.jpg).

**Valgt af sessionen, kan ændres af jer:** "Alt" i Nulstil sletter også, hvilke guider man har set, beskederne under 🔔 og den del, man sidst var i.

**Orkestratorens svar 22. december 2026 (kan ændres af jer):** "Alt" må slette det, og dialogen skal sige hvad (lavet). Atomet må ikke stå bag navnet "Ture" (lavet: det glider op over navnet, `sætAtom` i karrusel.js, og på telefonen på langs har navnet en mørk bund). På telefonen må portalen gerne dække lidt af kortene ved siden af.

**Mangler (ny session, Opus medium, kort):**
1. **Vent med merge, til orkestratoren har sendt jeres ja** til billedet på telefonen. Alt andet gøres færdigt imens.
2. Merge `origin/main` ind, start `python3 -m http.server 8765`, og kør `node tests/koer-alle.mjs --ændret` i baggrunden. Kun `karrusel` er kørt på grenen: 177 OK og 1 fejl (portalen var for lille for en ny bruger på 1280×700). Fejlen er rettet og målt for sig selv i fem størrelser, men hele testen er ikke kørt igen bagefter. De andre berørte tests er ikke kørt endnu.
3. `docs/lige-nu/forloeb.md`: "I gang" bliver "Senest lavet" (status prøve), og det forrige flyttes øverst i `docs/arkiv/historik/forloeb.md`. Flyt denne prompt og [prompt-turlinje-2.md](prompt-turlinje-2.md) til `docs/arkiv/`, og ret linkene.
4. Skriv de to erfaringer ind (afsnittet nedenfor), og kør `/faerdig`. PR og merge med `gh api`, og send orkestratoren "færdig: Forløb · Ture-kortet, PR #...".

**Erfaringer til `docs/erfaringer/`:**
- Med "reducer bevægelse" gav `offsetHeight` lige efter en ændret CSS-variabel den gamle højde, og Ture-kortet stod 37 px for lavt (målt på 1280×700). Uden "reducer bevægelse" var målet rigtigt. `transition: none` på kortet og portalen skulle rette det. Mål derfor altid også layoutet med `reducedMotion: 'reduce'`.
- En animation, der dækker skærmen, mens den næste del hentes (portalen, man flyver ind i), skal også gå tilbage, når man fortryder, eller hentningen fejler. Testen fandt det, fordi den gik tilbage med det samme.
