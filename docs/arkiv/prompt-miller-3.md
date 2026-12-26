# Prompt: Millers glasopstilling, PR 3 (indgangen i turen)

*Skrevet 26. december 2026, da PR 2 blev færdig. **Model: Opus. Effort: høj.** Spor: Molekyler. Gren: `claude/miller-3` fra `origin/main`. Navngiv chatten "Molekyler · Miller PR 3".*

**Brugerens go:** givet 26. december 2026 ("gå med din anbefaling", [drejebog-miller.md](../drejebog-miller.md) afsnit 3, valg 1a: en ny scene og en kort indgang i turens trin 1).

**Læs først:** "Hvor den skal bo" i drejebogen, "Forsøget" og "Delen" i [kode/begyndelsen.md](../kode/begyndelsen.md), [kode/forloeb.md](../kode/forloeb.md) (kun det om `fokus` og `layout`), `docs/lige-nu/molekyler.md` og tjekliste D, E og F.

**Byg:** Turens trin 1 begynder med hele opstillingen i ca. 4 sekunder: Varmen og gnisten er tændt, dampen er på vej rundt, og så glider billedet ind i den store kolbe og toner over til scenen "Kolben", hvor turen er som i dag.
- "Næste ›" og et tryk i scenen springer over. `ROLIG` hopper direkte til Kolben. "‹" og "Stop" må ikke efterlade scenen eller kameraet halvvejs.
- Uret er `dt` fra `opdater` og ikke `setTimeout`, så pause virker, og ventetid på modellen ikke tæller med.
- Der er ingen skilte, dage eller nye tekster i de fire sekunder. Skal der stå noget, så højst én linje, faktatjekket.
- **Modellen fra Blender:** `hentBordet()` i `js/begyndelsen.js` henter den kun i laboratoriet (`!trin`). Turen må ikke vente på den: Er den ikke klar, bruges det enkle bord, eller indgangen springes over. Vælg det, der ser bedst ud, og skriv hvorfor. Se i `docs/lige-nu/molekyler.md`, om brugeren har sagt ja til, at alle får den.
- Introturen og forsidens billede af turen må ikke ændre sig (`tests/begyndelsen.mjs` og `forloeb-plads`).

**Tjek:** 5-8 nye tjek i `tests/begyndelsen-miller.mjs` (indgangen kommer, slutter i Kolben, springes over på begge måder, `ROLIG`, pause, "Stop" midt i den), og billeder på 1440 × 900, 1024 × 768 og 892 × 412.

**Filer, du ejer:** `js/liv/opstilling*.js`, `js/begyndelsen.js`, `js/data/forloeb/begyndelsen.js`, Begyndelsens blok i `index.html` og `style.css`, `tests/begyndelsen*.mjs`. Brug `/faerdig`.
