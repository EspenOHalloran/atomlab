# Koden: Supernovaen (stjernen og skyen)

*Skyen er lavet 24. december 2026 (løft nr. 1 i [introturens drejebog](../drejebog-introtur.md)) og stjernen 25. december (nederst). Før og efter: [supernova.jpg](../introtur/supernova.jpg). Resten af Kosmos står i [kosmos.md](kosmos.md) og [kosmos-2.md](kosmos-2.md).*

- `js/kosmos/supernova.js`: fænomenet (stjernen, lagene, sammenfaldet, neutrinoerne, neutronstjernen og teksterne). `trin` går fra 0 til 4, og `t` er sekunder siden trykket (stjernen sprænges ved 3 s, "En supernova-rest" kommer 6 s senere). Skyen laves af `lavSupernovaSky(LAG)`, så farver og startradius følger stjernens lag. Efter eksplosionen viser "Lige nu" lagene med farver (`skyListe`).
- `js/kosmos/kaempestjerne.js`: stjernens overflade og disen om den (se "Stjernen" nederst).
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

## Stjernen (25. december 2026)
*Jeres fund og go: "den stjerne der eksploderer ikke er ligeså flot som solen" og "kan du genbruge solen?". Før og efter: [arket](../supernova-stjerne/foer-efter.jpg).*

- **`lavKæmpestjerne(radius, { inde })`** i `js/kosmos/kaempestjerne.js` giver `kugle(bue)` (nettet, helt eller med et stykke skåret væk), `dis(styrke)`, `sætTid(t)`, `chok(f)` og `tilstand()`. Den hele stjerne og snittet deler materialet. **Vurderet til Blender: nej,** overfladen bevæger sig hele tiden.
- **Genbrugt fra Solen:** støjen og boblerne (`hash`, `stoej`, `celle`) ligger nu i `js/kosmos/stjernestoej.js` (`STJERNE_STØJ`) og bruges af begge. Solens samlede shadertekst er sammenlignet tegn for tegn med den gamle og er helt ens. Udseendet er kæmpestjernens eget.
- **Verdens retninger:** Mønstret regnes ud fra retningen i verden og ikke i nettet. Snittet drejer med kameraet, men boblerne bliver stående, og de springer ikke, når man skifter mellem hel og skåret op (før flyttede mønstret sig).
- **Overfladen:** store bobler (`STORE`, 1,75 pr. radius), små hvirvler (`SMAA`) og varme områder giver en varme `h`, som `gloed(h)` gør til farve. Randen følger tallene fra simuleringerne (`rand`). Helt yderst går farven over i disens (`KANT`), så kanten er blød. Tegnes indersiden (snittet), har den brintlagets farve fra listen.
- **Formen** (`form(n)`, `uUjaevn`) flytter hjørnerne i nettet ca. 5 % ud og ind. Kun blød støj: Boblernes egne kanter gav en stjerne, der lignede en asteroide.
- **Disen** er en flade gennem midten, der vender mod kameraet (som koronaen), begynder ved den ujævne kant og har klumper og ingen stråler. Den er svagere om snittet.
- **Chokket:** Kuglen `chok` ses kun inde i snittet og når aldrig ud gennem overfladen. I stedet lyser stjernen selv op de sidste 0,4 s (`uChok`), først i de varme bobler. Før stod kuglen som en skarp ring uden om stjernen lige før braget, også i introturen.
- **`puls`** (±1,5 %) gælder både den hele stjerne og snittet og fryser, når sammenfaldet begynder, så størrelsen ikke hopper.
- **Trinnet Tablet** (`LAV` med `efterTrin`): tre støjopslag færre, ingen fineste støj og et grovere net.

**Kilderne til udseendet** (læst på arxiv.org 25. december 2026):

| Hvad | Kilde |
|---|---|
| Få store bobler på 400-500 solradier (ca. 60 % af stjernens radius), der skifter over år, og små på 50-100 solradier, der lever fra få måneder til et år. Mørke render. Mørk rand: I(μ) = 1 − 0,93x + 2,03x² − 1,98x³ med x = 1 − μ (1,64 µm). Kanten svinger ca. 10 % | Chiavassa m.fl. 2009, arXiv:0907.1860 (simulering, der passer med målinger af Betelgeuse) |
| De samme størrelser set i målinger af Betelgeuse | Chiavassa m.fl. 2010, arXiv:1003.1407 |
| En varm plet, der er lige så bred som radius | Montargès m.fl. 2016, arXiv:1602.05108 (kun resuméet er læst) |
| Radius svinger op til ± 6 %, to varmere områder og klumpet gas udenom | Betelgeuse med ALMA, 2026, arXiv:2608.19339 |
| En kølig plet på overfladen i 2019-2020 | Montargès m.fl. 2021, arXiv:2201.10551 |
| 1,4-3 døgn fra kernens sammenfald, til chokket når ud | Antaget interval i arXiv:2201.03609. Teksten siger "fra mange timer til et par døgn" |

Solpletter som Solens og buer er ikke nævnt i dem, så de er ikke tegnet.

| Testbrowseren, tid pr. billede (kun til at sammenligne) | Før | Efter | Solen |
|---|---|---|---|
| Pc 1280 × 720, hel / skåret op / tæt på | 173 / 195 / 177 ms | 199 / 221 / 233 ms | 261 ms |
| Tablet 1340 × 800, hel / skåret op / tæt på | 138 / 163 / 151 ms | 160 / 187 / 191 ms | 174 ms |

I introturens scene laves der ingen nye shadere (43 fra det første billede til efter braget, før 42), og det første billede er ikke længere end de næste. Der er ét program mere (disen), og det laves, før scenen vises.

**Tab A11 og Iris Xe er ikke målt** (nr. 88 i [Ikke afprøvet](../arkiv/ikke-afproevet-25-dec-2026.md)). Er den for tung: sæt `LAV` også i Normal, eller fjern disens anden støj. Billeder og tid: `tests/vaerktoejer/supernova-stjerne.mjs`. Testadgang: `overflade()` giver `{ tid, chok, trin }`.
