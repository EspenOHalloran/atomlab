# Kode: Plasmaet i Stjerneovnen og lampen ved glimtene

*Lavet 22. december 2026 (3D-reviewets nr. 3 og 6, [review-3d.md](../review-3d.md)). Status prøve.*

## Plasmaet (`js/plasma.js`)
- **`lavPlasma({ ovn, lag, ringe, størrelse })`** giver en trekant, der dækker hele billedet bag kernerne. Den skriver sin dybde 300 enheder væk (`BAG`), så stjernerne og tågerne bagved ikke tegnes. Kameraet kan højst være 250 væk, så kernerne er altid foran.
- **Støjen er ét færdigt billede** (`lavStøj`, 512² på pc og 256² på touch, 35 og 16 ms i testmiljøet), der gentager sig i kanten. Hver pixel slår op i det 2 gange (3 med to lag). r og g bøjer trådene, b er trådene (dér, hvor støjen krydser midten), og a er skyerne.
- **Roligst i midten:** Shaderen måler afstanden til ovnens midte i forhold til `ovn` (`R_OVN`), og trådene er en femtedel så lyse derinde.
- **Kameraet drejer:** `følg` lægger drejningen siden sidste billede til trådenes plads, så de står stille i rummet. Det forreste lag flytter sig mindre.
- **`ring(pos, { styrke, radius, varighed })`:** En ring skubber trådene udad og lyser dem op. En svag ring afbryder ikke en kraftig, der lige er startet.
- **`vis(false)`** tegner nul trekanter i stedet for at skjule nettet, så shaderen bliver lavet, når skærmen åbnes, og ikke midt i rejsen ind i Solen.
- **I Stjerneovnen (`js/fusion.js`):** `PLASMA_FARVER` er farverne efter temperaturen (mellem trådene, trådene og trådenes midte, lineære farver). Bunden er mørk ved alle temperaturer, ellers ligner det sten, og protonerne drukner. Ændres de, så mål med `tests/vaerktoejer/plasma-tydelig.py`. `opdaterPlasma` følger ovnens tid (slowmotion, pause, ⏩) og går hurtigere, når det er varmt. Fysikken er ikke rørt (`R_OVN`, `BAKKE`, `termiskFart`).
- **`LAV_KVALITET`:** ét lag, to ringe og det lille billede. **`ROLIG`:** en fjerdedel af farten og svagere ringe.
- **Måleren (`?maal`)** har kontakten "Plasmaet" i Stjerneovnen, så prisen kan måles med og uden.
- Toplinjen i Stjerneovnen har et mørkt skær bag sig (`#fusion .topbjælke::before`), så navnet kan læses.

## Lampen ved glimtene (`Glimtlampe` i `js/effekter.js`)
- **Én lampe pr. del, som findes fra start med styrken 0.** Et andet antal lamper laver alle shaderne om. Brug derfor styrken, aldrig `visible` eller `remove`. Den ligger i delens gruppe, så den ikke tælles med i de andre dele.
- `new Effekter(gruppe, { lampe: kraft })` tænder den ved hvert `glimt` (0,35 s). Kraften er 6 i Stjerneovnen (røde kugler skal have meget lys, før man ser det) og 0,6 i Reaktoren (grå neutroner bliver hurtigt hvide). Uden `lampe` (Kosmos og Batteriet) er alt som før.
- **Reaktoren:** I del 1 står lampen 5 enheder foran kernen (`LAMPE_FREM`). I kædereaktionen lyser højst én spaltning hvert 0,4 s (`LAMPE_PAUSE`), så det ikke blinker hurtigt.
- **Værkstedet:** `lampe.tænd` ved et nyt grundstof.
- **`forvarm()`** laver shaderne til glimt, kugle og hale i delens første billede. Før gav det første glimt 2-3 nye shadere.
- **Testadgang:** `fusion.plasma()` (`{ tid, lys, vist, lag, traad, ringe }`), `fusion.lampe()`, `reaktor.lampe()` og `vaerksted.lampe()` (`{ styrke, pos }`).
