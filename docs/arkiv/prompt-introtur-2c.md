# Prompt: Introturen (2c), testen, det sidste kig og merge

*Skrevet 24. december 2026. Session 2b ([prompten](prompt-introtur-2b.md)) stoppede ved projektets grænse for samtalens størrelse. **Model: Opus. Effort: xhigh.** Spor: Forløb. Samme gren og samme PR (der er ingen PR endnu).*

**Det haster lidt:** Familien skal kunne se turen snart. Turen kører allerede fra start til slut. Lav punkt 1-4, merge, og tag resten bagefter.

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: test og merge". Gren: `claude/introtur-motor` (`git fetch origin claude/introtur-motor`, skift til den, og merge `origin/main` ind). Læs `docs/prompt-introtur-2c.md`, `docs/kode/introtur.md`, `js/introtur.js`, `js/data/introtur.js` og drejebogens afsnit "Den korte udgave", "Fakta" og "Spørgsmål til jer". Resten kun, når du skal bruge det. Lav punkterne i rækkefølge, og push efter hvert.

## Det, der mangler
1. **Stjernen** (`tilIntro` nederst i `js/fusion.js`): Kerner i forgrunden dækker carbonkernen sidst i scenen (set ved 7,5 s). Skub dem, der er mellem kameraet og midten, til side i dørens `opdater`. Se også, om glimtet ved 5,3 s er for hvidt.
2. **Testen** `tests/introtur.mjs` (5-10 tjek), og skriv den i `ALLE` i `tests/koer-alle.mjs`: Turen kører til slutkortet. Pause, næste og stop virker. Intet er gemt bagefter (✓, "set", guider). Stop giver en almindelig forside. Delene virker som før efter turen: Ilds lys er sat tilbage, og Månen ved Jorden og Enceladus har deres kort igen. Gør scenerne korte med `LISTER.kort` og `sek`, så testen tager under et minut.
3. **Se hele turen** på pc, tablet på langs og på højkant. DNA og flammen er set på højkant, resten kun i pc-form. Prøv også "reducer bevægelse" og at gå ud til den del, turen er i (fx fra Ild-scenen til `#ild`).
4. **Færdig:** `/faktatjek` på teksterne og `/faerdig`. Skriv filerne ind i `docs/kode.md` og et punkt i "Ikke afprøvet" (ser overgangene glatte ud på Tab A11, og hvor længe ventes der på Enceladus?). PR og merge. Send linket til orkestratoren: `https://espenohalloran.github.io/atomlab/#introtur:kort`.
5. **Prompten til byggetrin 2** (`docs/prompt-introtur-3.md`).

## Målt i 2b (testbrowseren, uden grafikkort, så kun forholdet mellem scenerne siger noget)
| Scene | Klar efter |
|---|---|
| Flammen | 3-4 s, men den bygges bag startkortet |
| DNA, stjernen, supernovaen, solopgangen | 3-4 s |
| Det sorte hul | 1 s |
| Enceladus | 16 s (før 28 s). 12 s er delens egen forberedelse af isen |

Røgtesten bestod (129 tjek). `--ændret` er ikke kørt. Den rører `js/hentning.js` og `js/kosmos/jorden.js`, så den kører mange tests.

## Pas på
- **Supernovaens sky** løftes i sin egen session (gren `claude/supernova-sky`). Rør kun `intro` i `js/kosmos/supernova.js`. Er skyen merget, så se scenen igen: Nye ting, der først vises ved eksplosionen, får lavet deres shadere på forhånd, fordi døren ikke siger `kunSynligt`.
- **Ilds bord fra Blender** er ikke standard endnu, og turen skal ikke slå det til. Scenen følger den samme kontakt som Ild og er set med begge borde.
- **Rør ikke** `js/bog/` (Bohr).
- **Startkortet** er mit valg og ikke i drejebogen: Uden et tryk må browseren ikke spille lyd eller bruge fuld skærm, og imens hentes delene. Sig det til brugeren.
- **GitHub Pages' cachetid** betyder ikke noget mere for turen: Filerne ligger i hukommelsen, til turen stopper.
