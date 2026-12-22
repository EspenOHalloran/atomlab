# Prompt: Ture-kortet bygges færdigt

*Skrevet af sessionen "Forløb · Ture-kortet" 22. december 2026. Fortsætter [prompt-turlinje-2.md](prompt-turlinje-2.md) på grenen `claude/ture-kortet`. Spor Forløb, Opus **xhigh**, én PR.*

**Jeres valg 22. december 2026:** Udkast 3, **Portalen**. Ordet **"tur"** beholdes (orkestratoren foreslog også ekspedition, rejse og mission).

**Orkestratorens rettelser til udkastet:**
- Ordet "Ture" står ingen steder som navn på selve kortet. Det skal med, ligesom "Biblioteket" og "Kernerne" har deres navn.
- På tablet på højkant dækker portalen lidt af kortene ved siden af (pilene i Biblioteket og ikonerne i Kernerne). Det må den ikke.
- Før merge: billeder af kortet på telefon (højkant og på langs), tablet og pc i `docs/skitser/`. Brugeren skal se billedet på telefon, før der merges.

## Lavet på grenen (udkast, ikke testet, må ikke merges)
- **Tre udkast** i `js/turekort.js`, valgt med `?udkast=1`, `2` eller `3`: Ruten, Plakaten og Portalen. Billeder: [pc](skitser/ture-kort-pc-22dec.jpg) og [tablet](skitser/ture-kort-tablet-22dec.jpg). Anbefalet: **Portalen**.
- Ture er verden nr. 8 i `VERDENER` (sidst, efter Biblioteket, så den i ringen står mellem Biblioteket og Kernerne), med ikon i docken og baggrunden `ture` i `js/menubaggrund.js` (ruten fra atomet og ud, guld for tagne ture).
- Turlinjen er skitse B. Ved Ture-kortet står "Alle 26 ture" og "Din fremgang" på de samme pladser, så rækken har samme højde.
- Den næste tur på kortet er `næsteTur()` efter den, man sidst har taget (tidspunktet i `atomlabFremgang`), og "Dit første atom" for en ny bruger.
- Værktøjer: `tests/vaerktoejer/menu-billeder.mjs` og `tur-billeder.mjs`.

## Mangler
1. Slet de to andre udkast og `?udkast`, og flyt stilen fra `STIL` til style.css.
2. **"Overrask mig"** (knappen på kortet gør intet endnu): Et lys løber rundt på portalens 26 lys som en roulette, billederne skifter hurtigt, og det lander på turen. Fra de andre verdener snurrer ringen hen til Ture-kortet. Med `ROLIG` uden løb.
3. **Knapperne "Alle 26 ture" og "Din fremgang"** er kun tegnet: kald `visTureDialog`.
4. **26 billeder** i `billeder/ture/` (udkastet har 8, og "Dit første atom" mangler). Vælg det flotteste øjeblik i hver tur, ca. 30 KB, og hent kun det, der vises. Skriv i en `KILDER.md`, at de er taget i AtomLab.
5. Klik på en knap i et kort til siden må kun dreje det frem (`preventDefault` stopper ikke knappernes egen lytter), og `sætMidt` skal også styre `tabindex` på kortets knapper.
6. `læg()`: Ture-kortet må ikke gøre de andre kort højere. Telefon på højkant og på langs er ikke set endnu (på langs: dok, knap og stille tekster på én linje).
7. Baggrundens fyr skal tegnes om, når en tur er taget. Stands animationerne, når kortet ikke er forrest, og ved `ROLIG`.
8. **Nulstil** (punkt 3 i den første prompt), tests (`karrusel` tæller 7 verdener), menu.md, gemte-data.md, hjælpen og `/faerdig`. Arkivér begge prompter.
