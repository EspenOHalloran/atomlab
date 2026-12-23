# Prompt: Ørsteds bog, Ø1 Forsiden

*Skrevet 23. december 2026 af sessionen "Ørsted: fakta og drejebog". Spor Videnskabsfolkene. **Model: Opus. Effort: høj.** Lille trin, én PR. Jeres go 23. december 2026 (givet i orkestratorens chat): "Det er fine valg, byg bare videre på Ørsted".*

Navngiv chatten "Videnskabsfolkene · Ørsted Ø1: Forsiden". Ny gren `claude/oersted-1` fra `main`.

## Læs
- [drejebog-oersted.md](../drejebog-oersted.md) afsnit 1-4, 11, 15 og 16. Resten er til de næste trin.
- [lige-nu/videnskabsfolkene.md](../lige-nu/videnskabsfolkene.md), [kode/opdagelser.md](../kode/opdagelser.md) (med `grep` efter `forside`, `lav_portraet` og `lav_skrift`) og N1 i [kode/opdagelser-newton.md](../kode/opdagelser-newton.md) som mønster.

## Byg
1. **Bogen på hylden:** `oersted` i `js/data/opdagelser.js` får `titel: 'Den urolige nål'`, `bygget`, `portræt`, `stil` og `tekster`. Uden `forløb` og `scene` (de kommer i Ø2), så "Begynd" er skjult.
2. **Bohr bliver en grå ryg:** De næste to på hylden er nu Curie og Bohr, og Bohr mangler `spørgsmål`. Forslag: "Hvorfor falder elektronen ikke ind i kernen?" (foreløbigt, til hans drejebog er skrevet).
3. **Forsiden:** ny `js/data/opdagelser/oersted.js` med `FORSIDE` og `OPSLAG` (kun forsiden), og vignetten i `js/bog.js`.
4. **Portrættet:** `lav_portraet.py oersted` efter Eckersbergs maleri fra 1822 (Commons `File:Ørsted.jpg`). **Tjek årstal og licens på kildens egen side, og skriv begge i `billeder/biblioteket/KILDER.md`.** Er noget uklart, så brug C.A. Jensens (Statens Museum for Kunst, KMS8176).
5. **Skriften:** Bodoni Moda fra `raw.githubusercontent.com/google/fonts/main/ofl/bodonimoda/` gennem `fonts/lav_skrift.py`, med licensen i `fonts/KILDER.md`. Tjek, om navnet er reserveret i `OFL.txt`. Den hentes kun, når bogen åbnes.
6. **Test:** `tests/opdagelser.mjs` (hylden, forsiden, skriften). Skærmbilleder af hylden og forsiden på pc, tablet på højkant og 375 × 667.

## Ejer
`js/data/opdagelser.js` (rækkerne `oersted` og `bohr`), `js/data/opdagelser/oersted.js`, vignetten i `js/bog.js`, Opdagelsernes blok i `style.css`, `billeder/biblioteket/`, `fonts/` og `tests/opdagelser.mjs`.

**Rør ikke:** `js/strom.js`, `js/strom/`, `js/data/strom.js` og `tests/strom.mjs` (sporet Strøm og magneter bygger dér).

## Pas på
- Wikimedia svarer 429, når flere filer hentes lige efter hinanden. Vent mindst 10 sekunder.
- `/faktatjek` på forsidens tekst mod [faktafilen](../fakta-videnskabsfolk/oersted.md). Skriv "1820", ikke en dag.
- Skriv prompten til Ø2 (turens trin 1-2) til sidst: `docs/prompt-oersted-3.md`.
