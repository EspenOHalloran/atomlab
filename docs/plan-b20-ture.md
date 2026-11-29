# Plan: Alle ture efter B20, og en introduktion i trin 1

*Jeres ønske 29. november 2026 ([lige-nu/forloeb.md](lige-nu/forloeb.md), "Næste"). Mønstret er Kvantefysiks "Prikker bliver til striber" og stilguidens B20: **Spørg** starter med det, scenen viser nu, **gør** peger på et mærke i scenen (samme ord), **små mærker** i scenen, **Så** = resultat, hvorfor, navn, og det svære har et **"Hvorfor …?"** (`mereSpørg` + `mere`, højst tre sætninger). Mindre på skærmen (B9-B19): kort tekst, "Kig efter" hører i et mærke, ikke i linjen.*

## 1. Introduktionen (alle ture på én gang, PR 1)
Første gang (turen er ikke taget) og kun i trin 1 står én linje over spørgsmålet: "En tur i 5 trin om, hvorfor lys giver striber. Bagefter leger du frit." Antallet tælles af klodsen, emnet står i et nyt felt `om` i hver tur i `js/data/forloeb/`. I Opdagelserne slutter linjen "Bagefter bladrer du selv i bogen." (feltet `bagefter`), fordi der ikke er et laboratorium. "Udforsk selv ›" står allerede i linjens hoved, så den nævnes ikke (kortere linje). *Valgt af orkestratoren 2026-11-29 (feltet `om`, og `bagefter` i Opdagelserne), kan ændres af jer.*

## 2. Turene (vurderet ud fra teksterne, mærkerne tjekkes i scenen i hver session)
| Tur (verden) | Følger B20? | Mangler kort |
|---|---|---|
| Prikker bliver til striber (Atomer) | Ja, mønstret | – |
| Dit første atom (Atomer) | Delvist | Trin 2-3 mangler sætningen om scenen. Gør peger ikke på et mærke (hvor er protonen?). "Hvorfor …?" ved protonerne, der skubber (3), og limen (4) |
| Når atomer mødes (Kemi) | Delvist | Mærker på atomerne (elektronparret, + og −). Gættene har intet `svar`. "Hvorfor …?" ved det delte par (1) og det bøjede vand (2) |
| Hvad brænder egentlig? (Kemi) | Næsten | "Hvorfor …?" ved byttet af partnere (3). Tjek mærkerne |
| Hvor kommer varmen fra? (Kemi) | Næsten | "Hvorfor …?" ved regnskabet (3) |
| Opskriften i dig (Liv) | Delvist | Gættene uden `svar`. "Hvorfor …?" ved A-T og G-C (3). Mærke på trinet med A |
| Hvad står der i opskriften? (Liv) | Delvist | Gættene uden `svar`. "Hvorfor 64?" (1) |
| Kopien (Liv) | Delvist | Gættene uden `svar`. "Hvordan mærker cellen fejlen?" (3) |
| Fejlen, der hjalp (Liv) | Næsten | Mærke ved kanten (2). "Hvorfor …?" ved naturligt udvalg (4) |
| Begyndelsen (Liv) | Delvist | Lange tekster. "Hvorfor kalk?" (2), "Hvorfor bobler?" (3) |
| Rejsen i tid (Kosmos) | Delvist | Gættene uden `svar`. Så mangler hvorfor (henviser til næste tur) |
| Hvordan kan det ske? (Kosmos) | Næsten | Gættene uden `svar`. "Hvorfor …?" ved myonerne (5) |
| Rundt om Solen (Solsystemet) | Næsten | Gættene uden `svar`. "Hvorfor er de inderste hurtigst?" (2) |
| Under isen (Solsystemet) | Delvist | "Se tavlen" som svar tre gange. "Hvorfor laver havet et felt?" (2) |
| Land med Huygens (Solsystemet) | Næsten | "Hvorfor …?" ved isen, der er hård som sten (3) |
| Saturns ører (Opdagelserne) | Næsten | "Hvorfor forsvinder ringen fra kanten?" (3) |
| Den nye stjerne (Opdagelserne) | Delvist | For lange tekster (trin 2 og 4), "Kig efter: …" i gør skal være mærker. "Hvorfor …?" ved parallaksen |
| Himlens ur (Opdagelserne) | Delvist | Trin 2 og 4 for lange. "Hvorfor …?" ved lyset (3) |
| Lige hurtigt for alle (Opdagelserne) | Nej | Trin 1 og 4 for lange, Så i trin 3 (E = mc²) skal deles i Så og `mere` |

## 3. Sessionerne (Opus høj, efter verden, én PR hver)
1. **Session 1 (29. november 2026):** introduktionen (PR 1), Dit første atom og Når atomer mødes (PR 2).
2. **Kemi:** Hvad brænder egentlig? og Hvor kommer varmen fra?
3. **Liv 1:** Opskriften i dig, Hvad står der i opskriften? og Kopien.
4. **Liv 2:** Fejlen, der hjalp, og Begyndelsen.
5. **Kosmos:** Rejsen i tid og Hvordan kan det ske?
6. **Solsystemet:** Rundt om Solen, Under isen og Land med Huygens.
7. **Opdagelserne 1:** Saturns ører og Den nye stjerne.
8. **Opdagelserne 2:** Himlens ur og Lige hurtigt for alle.

## 4. Prompten til sessionerne 2-8
> Spor Forløb: Ret turene **<navne>** efter stilguidens B20, som [docs/plan-b20-ture.md](plan-b20-ture.md) afsnit 2 siger (mønstret er `js/data/forloeb/kvante.js`, og Dit første atom og Når atomer mødes er gjort). Læs stilguiden B9-B20, `docs/kode/forloeb.md` (de sidste tre punkter) og delens fil i `docs/kode/`. For hver tur: Se scenen i trin for trin på 844×390 og 768×1024, før du retter (mærker, ringe, hvad der ses). Ret teksterne (Spørg med sætningen om scenen, gør med samme ord som mærket, `svar` på alle gæt, Så som resultat, hvorfor, navn, `mereSpørg` og `mere` ved det svære) og læg de mærker i scenen, der mangler. Nye og ændrede tekster: /faktatjek (læs fælderne først). "Fra rettelse til regel" og "Mindre på skærmen" (DESIGN.md) gælder. Kør `node tests/koer-alle.mjs --ændret` i baggrunden, og ret de tests, der læser turens tekster. Sæt kryds i planens afsnit 3. Når det er grønt: PR og merge selv.
