# Koden: Supernovaens sky

*Lavet 24. december 2026 (løft nr. 1 i [introturens drejebog](../drejebog-introtur.md)). Før og efter: [supernova.jpg](../introtur/supernova.jpg). Resten af Kosmos står i [kosmos.md](kosmos.md) og [kosmos-2.md](kosmos-2.md).*

- `js/kosmos/supernova.js`: fænomenet (stjernen, lagene, sammenfaldet, neutrinoerne, neutronstjernen og teksterne). `trin` går fra 0 til 4, og `t` er sekunder siden trykket (stjernen sprænges ved 3 s, "En supernova-rest" kommer 6 s senere). Skyen laves af `lavSupernovaSky(LAG)`, så farver og startradius følger stjernens lag. Efter eksplosionen viser "Lige nu" lagene med farver (`skyListe`).
- `js/kosmos/supernovasky.js`: gassen. **Vurderet til Blender: nej,** gas laves i en shader.
  - **Kortet:** `MØNSTER` tegner trådene én gang i et kort hele vejen rundt (`WebGLCubeRenderTarget`, 1024 pr. side, 512 i trinnet Tablet), én side pr. billede, mens stjernen lever (`forbered()`). Trykker man, før det er færdigt, tegnes resten med det samme (`forbered(true)`). Kanalerne: r = store tråde, g = fine tråde, b = blød gas, a = hvor der er gas.
  - **Skallerne:** kugler i ét instanset net, én for hvert lag plus chokfronten: 8 på pc og 5 i Tablet, hvor to lag deler en skal (`efterTrin`). På pc følges de to og to næsten ad (0,05 drejet), så de ligner gardiner. Drejet hver for sig lignede de garn.
  - **Rækkefølgen:** To net med den samme shader. Den fjerne halvdel (`renderOrder` −1, trekanterne vendt om) udefra og ind, så neutronstjernen og det blå skær (0), så den nære halvdel (1) indefra og ud. Farven lægges til, og `daek` dæmper det bagved, så skyen får dybde.
  - **Bulerne** læses i kortets små udgaver (`uBloed`) i vertex-shaderen, som gennemsnit af fire opslag. Læses de skarpere, ligner skyen krøllet papir.
  - **Tæt på:** Gas under ca. 45 enheder fra kameraet (`taet` i shaderen) og det blå skær (`onBeforeRender`, virker også på pause) toner ned, så det ikke bliver hvidt, når man zoomer ind i skyen.
  - `opdater(et)` sætter alt ud fra sekunder siden eksplosionen (intet tilfældigt undervejs, så pause og spoling virker). `ryd()` frigiver kortet og kaldes fra fænomenets `stop`.
- **Testadgang:** `atomlabTest.kosmos.fænomen().sky()` giver `{ klar, synlig, skaller, strakt }`.
- **Billeder og målinger:** `tests/vaerktoejer/supernova-billeder.mjs`.

| Testbrowseren (kun til at sammenligne) | Før | Efter |
|---|---|---|
| Tegnekald, 12 s efter | 52 | 14 |
| Pc 1280 × 720, tid pr. billede 3 s / 12 s efter | 140 / 156 ms | 278 / 354 ms |
| Tablet 1340 × 800, 3 s / 12 s efter | 115 / 134 ms | 166 / 216 ms |
| Kortet i grafikkortet | 0 | ca. 34 MB på pc, 8 MB på tablet |

Testbrowseren regner hver pixel på processoren, så den siger ikke, hvordan det kører på et rigtigt grafikkort. Prikkerne blev før flyttet én for én i JavaScript (2.600 på pc) i hvert billede, og det er væk. **Tab A11 er ikke målt** (nr. 81 i [Ikke afprøvet](../arkiv/ikke-afproevet-25-dec-2026.md)). Er den for tung: færre punkter i kuglen, så uden skallen med jern, og til sidst uden chokfronten.
