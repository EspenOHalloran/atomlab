# Koden: Ankomsten til en klode

*Hører til [oversigten](../kode.md). Lavet 22. december 2026 ([3D-reviewets](../review-3d.md) forslag 4). Kun Jorden har den.*

- `js/solsystem/ankomst.js`: `lavAnkomst({ id, rejse, verden, gruppe, radius, sol, min, max, klar })`. Første gang man åbner kloden, kommer kameraet ind over natsiden (5 s): byernes lys, Solen bryder frem over randen efter ca. 1 s, og fra ca. 1,5 s svinger det om på dagsiden og ender præcis, hvor `stilKamera` og `passerTil` ellers sætter det. `js/faenomenskaerm.js` ved ikke noget om den.
- **Første gang er én gang pr. besøg** (til siden hentes igen), uden gemte data (valgt af sessionen, kan ændres af jer). Så kan man se den igen ved at genindlæse.
- **Vejen:** en almindelig `rejse.flyv` med `bane`, så den også kører under pause. Kameraet går i planen gennem Solen og slutstedet, den korteste vej, og alle mål regnes af slutafstanden, så den passer på pc, tablet og telefon. Tiden regnes af modulets eget `gået`, ikke rejsens bløde `e`, så kameraet er i fart fra første billede.
- **Den venter** på natsiden, til gruppen er synlig (rejseskiltet og overblikkets mørke) og `klar()` er sand (kortet, byernes lys og skyerne), højst 8 s.
- **Den springes over** med et tryk eller en tast (mellemrum giver ikke også pause, medmindre en knap har fokus). `stop()` kaldes i begyndelsen af klodens `flyv()`, så et link til Månen går direkte derhen. Den sker ikke med `ROLIG`.
- **I testene** (`TEST_HURTIG`) er den slået fra, medmindre `globalThis.atomlabAnkomst` er sat, før siden åbnes. `fænomen().ankomst()` giver `kører`, `fremme` (0-1) og `test.hold(andel)` (stå stille et sted i turen, `null` = kør videre) og `test.glem()`.
- **Til Mars, Jupiter og Saturn:** `lavAnkomst` efter `lavRejse`, `rejse.opdater(ankomst.opdater(dt))` i hvert billede og `ankomst.stop()` i `flyv()` og `stop()`. Prøv den med `tests/vaerktoejer/ankomst-billeder.mjs`, og tjek, at en måne eller ring ikke står i vejen.
- På Jorden: Solens skær er `skærTekstur()` (`js/kosmos/faelles.js`, falder som 1/r²), fordi den bløde prik lignede en flad skive, da Solen stod op. Den gule prik ved Danmark toner frem til sidst.
