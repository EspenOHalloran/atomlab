# Prompt: Asteroidebæltet A4, del 2 (eftersynet)

*Skrevet 24. december 2026 af sessionen, der byggede turen. Spor Solsystemet, Opus, xhigh. Én PR (turen og eftersynet sammen). Navn: "Solsystemet · Asteroidebæltet A4b: Eftersynet". Grenen: `claude/asteroider-a4` (fortsæt på den, `git fetch` og merge `origin/main` ind først). Brugeren gav go til hele A4 23. december 2026, så der skal ikke spørges, før der bygges.*

> Turen "Ind i asteroidebæltet" er bygget og kører uden fejl på 1280×800 (alle fem trin) og 844×390 (trin 5 og slutningen). Resten er eftersynet. Læs: CLAUDE.md-læsekortet, docs/lige-nu/solsystemet.md, denne fil, js/asteroider/tur.js, js/data/forloeb/asteroider.js og tjekliste A, B, E og F. Drejebogen (docs/drejebog-asteroidebaeltet.md) kun afsnit 6, 7, 9 og 14, og faktagrundlaget med grep.

## Det, der er lavet
- `js/data/forloeb/asteroider.js` (teksterne, `ASTEROIDEBÆLTET`, id `asteroidebaeltet`), `js/asteroider/tur.js` (trinene), `js/asteroider/slag.js` (slaget på Vesta: punkter i vertex-shaderen), `js/asteroider/lupe.js` (lupen under Occator, et lærred). Kroge i `js/kosmos/asteroider.js` (api til turen, `startTaktTur`, `rammeMål`, knapperne "Se slaget" og "Se under krateret") og `js/asteroider/klode.js` (`begræns`, `rod`, `stedKm`, `sydVinkel`, `sydpol`). Turens blok i `style.css`, linjen i `liste.js`, Meteorit i Ordbogen.
- Værktøjet: `node tests/vaerktoejer/asteroider-tur.mjs 1280x800 <udmappe> dyk,saml,huller,vesta,ceres,slut` (server på port 8765, `TOUCH=1`, `DPR=2`, `SLAG=0.6,1.15`). Kør ét trin pr. kald, højst fire på én gang (30-90 s hver).

## Valg, der er truffet (skal i drejebogen, PR'en og Ikke afprøvet)
- **To gæt i stedet for fem** (stilguiden B4 fra 22. december 2026): afstanden (trin 1) og kuglen (trin 2). Begge svar ses i scenen lige efter.
- **Takten i trin 3** kører selv under Så i ét stræk (8 måneder i sekundet, mellem jeres ▶ og ⏩): de tre møder med skilte, banen, klippen, der slynges væk, og hullet. De fem dele, der står stille, er stadig knappen "Jupiters takt" i laboratoriet.
- **Egen lupe:** `lavLupe` i `js/maaner/snit.js` tegner Europas lag og måler på en skåret måne, så den kunne ikke bruges uden at ændre den.
- **"Vesta har en jernkerne"** er ude (F3, omstridt siden 2025). Opsamlingen siger "så varm, at den smeltede".
- **Blender:** nej. Kloderne er rigtige kort, slaget er punkter, der flyver, og lupen er en tegning. Der er ingen ny fast 3D-ting.

## Det, der mangler
1. **Merge `origin/main`** (Bohr B2 er merget, PR #953, Forsiden B måske). `ANTAL_TURE` i `tests/karrusel.mjs` passes til det rigtige antal.
2. **Turbilledet** til forsidens runde vindue: de fire trin i `billeder/ture/KILDER.md`. Forslag: Bæltet med Solen i midten eller Vesta under slaget.
3. **Skærmbilleder** af alle trin på 844×390, 892×412, 1024×768, 1280×800, 800×1280 og 1920×1080. Set indtil nu: 1280×800 og en del af 844×390. Kig især efter: skinnen og fortælleren på telefonen (trin 3), rammen med Månen på telefonen (168 px), Jupiter inden for scenen under takten, skiltene ved møderne, lupen mod datoboksen på 800×1280, og om linjen ruller.
4. **Prøv i laboratoriet:** "Se slaget" ved Rheasilvia og "Se under krateret" ved Occator (kun synlige dér), "Leg frit" (scenen centreres), "‹" fra hvert trin, hurtige tryk på "Næste ›" under en flyvning, `ROLIG`, pause (slaget og lupen står stille), og at andre skærme rydder op.
5. **Træk i Vesta** med mus og finger (ikke prøvet, kun "Næste ›"): Sydpolen er 74° fra kameraet, når man kommer, og fanges ved 38° (`FANG`). Tryk på ringen i bæltet, pletten på Ceres og træk i skinnen er heller ikke prøvet med rigtige tryk.
6. **Wow-runde nummer to på hele turen.** Fra A2 (orkestratoren): bevægelsesstriber på de nærmeste prikker og en svag whoosh (`lyd.sus`) under dykket. Den rigtige tæthed går forud. En idé: en tynd streg fra lupen til saltet.
7. **Faktatjek** (`/faktatjek`) af alle nye tekster mod docs/fakta-asteroidebaeltet.md (V og C også i `-vesta.md` og `-ceres.md`). Tjek især: "Vesta var engang så varm, at den smeltede", Ordbogens Meteorit ("nogle få kommer fra Månen og Mars"), "det forsvinder på nogle hundrede år", "over en million klipper" og "Jupiter blev tung meget tidligt".
8. **Links begge veje:** Ordbogens Asteroidebælte til delen, hjælpen i `index.html` (knap med `data-forloeb`), og se efter, om overblikket, Mars og Jupiter allerede peger ind.
9. **Tests:** `tests/asteroider-tur.mjs` (5-10 tjek: to gæt, alle trin kan gennemføres med rigtige tryk, kuglen og Månen i samme skala, takten slutter med hullet, slaget og lupen kommer og ryddes, slutkortet på telefonen), linjen i `tests/koer-alle.mjs` og beskrivelsen i `tests/docs/`. De fire gamle asteroide-tests (`asteroider`, `-kloder`, `-vesta`, `-ceres`) bestod med turen på grenen 24. december 2026. Resten af samlingen, også `forloeb` og `karrusel`, er ikke kørt.
10. **Dokumenter til sidst:** ny `docs/kode/asteroider-tur.md` og oversigten i `docs/kode.md`, sporets fil (og historikken), køreplanen, `docs/ikke-afproevet.md` nr. 76 (turen, og at Vesta og Ceres ikke er set af jer endnu, med målepakken til Tab A11: bæltet, dykket, takten, slaget og Occator med `?maal`), en linje i `docs/plan-fable.md`, kryds ved A4 i drejebogen, "Stå på Ceres" og Psyche i `docs/ideer.md`, og erfaringerne.
11. **Hele testsamlingen** én gang til sidst i baggrunden, `/faerdig`, PR og merge. Send orkestratoren besked, når den er merget.
