# Prompt: Stjernen, der eksploderer, skal være lige så flot som Solen

*Skrevet 25. december 2026 af orkestrator (43). Spor: Solsystemet og Kosmos. **Model: Opus. Effort: xhigh** (en shader). Én PR. Gren: `claude/supernova-stjerne`.*

**Brugerens ord 25. december 2026** efter introturen på pc: "jeg bemærkede at den stjerne der eksploderer ikke er ligeså flot som solen i solsystemet". Og: "go til stjernen, lav det først. kan du genbruge solen?"

## Svaret på "kan du genbruge Solen?"
Ja, teknikken og så meget af koden som muligt, men ikke udseendet. En stjerne, der ender som supernova, er en rød kæmpestjerne og ikke en lille gul stjerne som Solen.

## Det, der findes
- `js/kosmos/supernova.js` (ca. linje 75) bruger den enkle `stjerne()` fra `js/kosmos/faelles.js`. Materialet deles med **snittet** (stjernen skåret op, `DoubleSide`, tiden fra `stjerneTid()`), så begge skal virke med den nye overflade.
- `js/kosmos/solen.js` har Solens shader (`SOL_VERTEX`, `SOL_FRAGMENT`, `lavSolen()`): mørk rand, granuler, pletter og fakler, med en enklere udgave (`LAV`) til tablet. Koronaen og buerne ligger i `js/kosmos/korona.js`.
- Introturen viser fænomenet fra Kosmos, så rettelsen bør slå igennem begge steder. Tjek det.

## Opgaven
1. Læs [stilguiden](stilguide.md), [koden om supernovaen](kode/supernova.md), [introturens kode](kode/introtur.md) og tjekliste E. Læs [de kendte fælder](erfaringer/fakta-faelder.md), før tekster skrives.
2. Genbrug Solens shader. Vælg selv, om den fælles del flyttes til sin egen fil, som både Solen og kæmpestjernen bruger, eller om kæmpestjernen får sin egen shader med de samme funktioner. **Solen skal se præcis ud som før** (sammenlign billeder før og efter).
3. Kæmpestjernen skal have sit eget udseende: rødorange, få og meget store bobler, der langsomt skifter, og en blødere, ujævn kant. Tjek i kilder, hvordan røde kæmpestjerner som Betelgeuse ser ud (bobler, pletter, rand), før det tegnes. Ingen buer eller solpletter, hvis kilderne ikke støtter det.
4. Overgangene skal stadig hænge sammen: hel stjerne, snit, sammenfald og eksplosion, også på pause. Fænomenet bruger `dt` og `tid`.
5. Skriv kort i "Ærligt talt", hvad der er tegnet af programmet (`/faktatjek`).
6. **Rør ikke `stjerne()` i `faelles.js`.** Mange andre fænomener bruger den.
7. **Shader og ikke Blender,** fordi overfladen bevæger sig hele tiden og styres af koden.

## Færdig, når
- Der er før- og efterbilleder af stjernen i Kosmos (hel og skåret op) og i introturen, på pc og tablet, samlet i ét ark i `docs/`. Læg Solen ved siden af, så man kan se, om stjernen er lige så flot.
- Farten er målt før og efter, også med `LAV_KVALITET`. Introturen skal stadig køre på en tablet, og scenens første billede må ikke give et nyt, langt ryk (shaderen gøres klar på forhånd, som introturen gør med de andre).
- `/faerdig` er kørt, og `--ændret` er grøn. Dokumenterne er rettet: `docs/lige-nu/solsystemet.md` (er lidt over 5 KB, så flyt det ældste til historikken) og `docs/kode/supernova.md`.
- Send orkestratoren arket, før du merger. Den ser på det og svarer.
