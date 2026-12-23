# Prompt: Årstiderne, review og løft

*Skrevet 23. december 2026 af orkestrator (24). **Jeres ønske samme aften:** "Lav også gerne et lille review af årstiderne. Jeg kunne godt tænke mig at det blev løftet lidt, både ui / ux og 3d". **Model: Opus. Effort: xhigh** til reviewet, **high** til PR'en bagefter. Spor: Solsystemet. To sessioner.*

## Prompt til session 1: reviewet (kopiér)
> Navngiv chatten "Solsystemet · Årstiderne: review". Gren: `claude/aarstider-review`, fra `origin/main`. Kun dokumenter og billeder, ingen kode i `js/`. Læs denne fil (`docs/prompt-aarstider-review.md`), `docs/lige-nu/solsystemet.md`, `js/kosmos/aarstider.js` (333 linjer), `docs/retning.md`, `docs/stilguide.md`, tjekliste D og E og "Skal det laves i Blender?" i `docs/erfaringer/blender.md`. Jorden er `js/kosmos/jorden.js` og deles med Formørkelser.
>
> 1. **Brug det selv i browseren** i pc-, tablet- og telefonstørrelse, som en 13-årig, der åbner det første gang: alle seks trin, skyderen med datoen, tabellen med de fire steder og sidens tekster. Tag billeder af hvert trin.
> 2. **UI og UX:** Hvad skal man kigge på, og hvad skal man gøre? Er der for meget tekst på én gang, noget, der dækker for Jorden, eller for små trykflader? Kan man selv finde svaret på "Er det ikke afstanden til Solen?", før det bliver sagt? Vurdér, om trinene bør blive et rigtigt forløb med Forløb-klodsen (`js/forloeb.js`) med gæt og wow, eller om det er for stort.
> 3. **3D:** Solen, Jorden, banen, skiltene, aksen og lyset. Hvad er wow-øjeblikket i dag, og hvad kunne det være? Overvej fx at se årstiden nede fra jorden i Danmark (Solens bue over himlen og skyggens længde i juni og december), og sollys, der spredes over et større stykke jord om vinteren. Vurdér alt nyt 3D til Blender (kloden selv hører til i koden).
> 4. **Skriv `docs/review-aarstider.md`** (højst ca. 8 KB): en ærlig dom øverst (hvad er godt og skal blive, hvad er svagt), højst ti punkter efter gevinst med størrelse (lille, mellem, stor), og en anbefaling delt i to: **A** er det sikre, som kan bygges med det samme i én PR (rettelser i UI, tekst, lys og kamera), og **B** er de større idéer med en enkel skitse eller et billede, som brugeren skal vælge imellem.
> 5. Skriv prompten til A i `docs/prompt-aarstider-2.md` (filer, tests og punkter), status i sporets fil, commit, PR og merge (kun dokumenter). Skriv til orkestratoren med dommen i tre linjer.

## Session 2: løftet (A)
Startes af orkestratoren, når reviewet er merget, med `docs/prompt-aarstider-2.md`. Brugeren har ønsket løftet, så A kræver ikke et nyt go. Billeder af før og efter fra samme vinkel lægges i `docs/`, så brugeren kan se forskellen. **B venter på brugerens valg.**

## Grænser
- Tallene i `js/data/solbane.js` er tjekket mod almanakker og ændres ikke. Nye tekster med fakta: `/faktatjek`.
- Ændres `js/kosmos/jorden.js`, skal Formørkelser og Jorden se ens ud som før. Rør ikke `js/scene3d.js`, `js/karrusel.js`, `js/lys/` eller `js/kvante/`.
- Tests: `aarstider`, `formoerkelser`, `jorden` og de tests, `--ændret` vælger.
