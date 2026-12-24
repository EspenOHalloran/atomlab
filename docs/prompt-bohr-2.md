# Prompt: Bohrs bog, B1 Forsiden

**Brugt 24. december 2026.** Forsiden er lavet, og næste er [B2](prompt-bohr-3.md).

*Skrevet 23. december 2026 af sessionen "Bohr: drejebog". Spor Videnskabsfolkene. **Model: Opus. Effort: høj.** Lille trin, én PR. Valgene i drejebogens afsnit 16 er besvaret 23. december 2026 (anbefalingen i alle fire). Titlen er "Det umulige atom".*

Navngiv chatten "Videnskabsfolkene · Bohr B1: Forsiden". Ny gren `claude/bohr-1` fra `main`.

## Læs
- [drejebog-bohr.md](drejebog-bohr.md) afsnit 1-4, 11, 15 og 16. Resten er til de næste trin.
- [lige-nu/videnskabsfolkene.md](lige-nu/videnskabsfolkene.md) og Ø1 i [kode/opdagelser-oersted.md](kode/opdagelser-oersted.md) som mønster (forsiden, "på vej", vignetten og hylden). [kode/opdagelser.md](kode/opdagelser.md) kun med `grep` efter `forside` og `lav_portraet`.

## Byg
1. **Bogen på hylden:** `bohr` i `js/data/opdagelser.js` får `titel`, `bygget`, `portræt`, `stil` (afsnit 3, `SKRIFT_1900` findes) og `tekster`. Uden `forløb` og `scene` (de kommer i B2). `spørgsmål` bliver, som det er.
2. **Lehmann bliver en grå ryg:** De næste to på hylden er nu Curie og Lehmann, og Lehmann mangler `spørgsmål`. Forslag: "Hvordan kan man vide, hvad der er inde i Jorden?" (foreløbigt, til hendes drejebog er skrevet).
3. **Hylden med otte bøger:** Regn bredderne om i `style.css`, som Ø1 beskriver (én række på pc og på en lav skærm på langs).
4. **Forsiden:** ny `js/data/opdagelser/bohr.js` med `FORSIDE` (med `påVej`, til turen findes) og `OPSLAG` (kun forsiden), og vignetten i `js/bog.js`: en kerne og en elektron på en ring. **Ingen spiral og ingen flere ringe:** Det er turens wow og svar.
5. **Portrættet:** `lav_portraet.py bohr` efter Commons `File:Niels Bohr.jpg` (ca. 1922). Læs licenslinjen på Commons, og skriv den i `billeder/biblioteket/KILDER.md`.
6. **Test:** `tests/opdagelser.mjs` (hylden, forsiden, at teksten ikke røber reglen). Skærmbilleder af hylden og forsiden på pc, tablet på højkant, 844 × 390 og 375 × 667.

## Ejer
`js/data/opdagelser.js` (rækkerne `bohr` og `lehmann`), `js/data/opdagelser/bohr.js`, vignetten i `js/bog.js`, Opdagelsernes blok i `style.css`, `billeder/biblioteket/` og `tests/opdagelser.mjs`.

**Rør ikke:** `js/kvante/`, `js/kvante-toner.js`, `js/lys.js`, `js/data/lys.js` og `js/scene3d.js` (andre spor). Links til dem kommer først i B8.

## Pas på
- `/faktatjek` på forsidens tekst mod [faktafilen](fakta-videnskabsfolk/bohr.md): Rutherfords kerne er fra 1911, så "to år før" skal passe med 1913. Skriv ikke, at Bohr *forklarede* noget: Han satte en regel.
- Wikimedia svarer 429, når flere filer hentes lige efter hinanden. Vent mindst 10 sekunder.
- Bohrs egne tekster er beskyttet til og med 2032. Intet foto af siden fra 1913.
- Brevene kan ikke læses på `einsteinpapers.press.princeton.edu` mere (kun en betalingsdatabase, faktafilen afsnit 5). Citér aldrig et brev efter hukommelsen.
- Skriv prompten til B2 (turens trin 1-2) til sidst: `docs/prompt-bohr-3.md`.
