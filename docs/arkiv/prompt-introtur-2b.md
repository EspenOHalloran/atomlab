# Prompt: Introturen (2b), den korte udgave gøres færdig

**Status 24. december 2026:** Punkt 1, 3, 4 og 5 er lavet. Resten står i [prompt-introtur-2c.md](prompt-introtur-2c.md).

*Skrevet 24. december 2026. Den første session ([prompten](prompt-introtur-2.md)) stoppede ved projektets grænse for samtalens størrelse. **Model: Opus. Effort: xhigh.** Spor: Forløb. Samme gren og samme PR (der er ingen PR endnu).*

**Det haster lidt:** Turen skal kunne vises for familien snart. Gør den korte udgave flot og stabil, før du laver noget ekstra.

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: den korte udgave færdig". Gren: `claude/introtur-motor` (findes, `git fetch origin claude/introtur-motor` og skift til den, merge så `origin/main` ind). Læs `docs/prompt-introtur-2b.md`, `docs/kode/introtur.md`, `js/introtur.js`, `js/data/introtur.js` og drejebogens afsnit "Den korte udgave", "Overgangene", "Fakta" og "Spørgsmål til jer". Resten kun, når du skal bruge det. Lav punkterne nedenfor i rækkefølge, og push efter hvert.

## Det, der er lavet
Motoren, startkortet, knapperne, slutkortet og seks scener. Røgtesten bestod (129 tjek), også efter at `main` med Ilds bord blev merget ind. `--ændret` er ikke kørt. Scenerne er set på billeder i pc-størrelse. Enceladus og solopgangen er flotte, som de er.

## Det, der mangler
1. **Flammen, den første scene** (`tilIntro` i `js/ild.js`, Ilds bord fra Blender er merget): mørkt, en flamme tændes, og kameraet går langsomt tættere på. 6 sekunder, "Hvad er du lavet af?". `FLAMMEN` står i `js/data/introtur.js`, men mangler `kamera` og `tekst`, og den er ikke med i `KORT`. `startIld` må ikke starte sine ture (flaget klarer `starterSelv`).
2. **Stjernen:** Kerner i forgrunden dækker carbonkernen sidst i scenen (set ved 7,5 s). Skub dem, der er mellem kameraet og midten, til side i dørens `opdater`. Se også, om glimtet ved 5,3 s er for hvidt.
3. **Billederne på forhånd:** Kun delene hentes nu (`hentPåForhånd`). Billederne til Enceladus og Jorden skal hentes med `fetch` uden at komme i grafikkortet. Navnene afhænger af kvaliteten (`filerFor` og `strFor` i `js/kosmos/jorden.js`, `hent` i `js/maaner/staamaaner.js` og `maaneklode.js`). `introtur-film.mjs` skriver, hvilke filer der hentes.
4. **En langsom scene:** Efter 9 sekunder (`VENT_MAKS`) vises scenen, også hvis den ikke er klar. Enceladus tog 14 sekunder i testbrowseren. Vis hellere "Henter …" og vent.
5. **Ventetiden:** `shadere()` venter på alt i hele 3D-verdenen, også andre deles materialer. Prøv at lave dem, mens startkortet står.
6. **Se hele turen** på pc, tablet på langs og på højkant: hver scene og hver overgang. DNA, supernovaen og det sorte hul er kun set i pc-form. Prøv også pause, næste, stop, "reducer bevægelse" og at gå ud til den del, turen er i. Intet af det er prøvet endnu.
7. **Testen** `tests/introtur.mjs` (5-10 tjek): turen kører til slutkortet, intet er gemt bagefter (✓, "set", guider), stop giver en almindelig forside, og delene virker som før efter turen. Skriv den i `ALLE` i `tests/koer-alle.mjs`.
8. **Færdig:** `/faktatjek` på teksterne og `/faerdig`. Skriv filerne ind i `docs/kode.md`, et punkt i "Ikke afprøvet" (ser overgangene glatte ud på Tab A11?) og prompten til byggetrin 2 (`docs/prompt-introtur-3.md`). PR, merge, og send linket til orkestratoren: `https://espenohalloran.github.io/atomlab/#introtur:kort`.

## Pas på
- **Supernovaens sky** løftes i sin egen session. Rør kun `intro` i `js/kosmos/supernova.js`.
- **Rør ikke** `js/bog/` (Bohr).
- **Startkortet** er mit valg og ikke i drejebogen: Uden et tryk må browseren ikke spille lyd eller bruge fuld skærm, og imens hentes delene. Sig det til brugeren.
- **GitHub Pages' cachetid** er ikke målt. `espenohalloran.github.io` er ikke åbent i miljøet.
