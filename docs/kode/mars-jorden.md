# Koden: Jorden tæt på i Stå på Mars (Jezero og Gale)

*Delt ud af [staa-paa-mars.md](staa-paa-mars.md) 24. december 2026. Planen og stenene fra Blender (ikke lavet) står i [prompt-mars-jord.md](../prompt-mars-jord.md).*

`lavLandskab` i `js/solsystem/landskab.js` laver `J` (`{ art, trin, sten3d, glsl }`, `art` er krateret), og `lavFragment(J)` og `lavVertex(J)` lægger delene ind. Flisen og stenene er månernes (`js/maaner/detalje.js` og `js/maaner/blokke.js`) med hver sin nøgle i `DETALJE` og `BLOKKE`.

## Gale tæt på (24. december 2026)
*Før og efter: [efter-gale.jpg](../mars-jord/efter-gale.jpg). Tegnet efter Curiositys foto fra Naukluft (PIA20332).*

- **Flisen** (`landskab/gale-detalje*.png`, `gale()` i `lav_detalje.py`, `DETALJE.gale`): sandsten i tynde lag med trin, revner, skarpe brudstykker i bunker og sand i det lave. `middel` skal rettes, hvis flisen laves om (scriptet skriver tallet).
- **Lagene** (`LAGENE_GLSL`, erstatter `PLADER_GLSL`): Klippen er skåret i trin på ca. `TRIN` (5,5 cm) langs højdekurverne. Højden er landskabets egen (`vRel.y`) plus bløde buler, to takkede bølger (`z1`, `z2`: brudte kanter med hjørner) og flisens højde. Lagene er ikke lige tykke (`qf`), nogle er ét trin og andre tre tynde, og kanterne kommer og går (`st`). Skyggen under et trin regnes af afstanden og højden, uden opslag.
- **Sandet** (`pSand`): mørkt, med vindbølger (ca. 9 cm), i det lave og mest hvor fotoet fra kredsløb er mørkt.
- **Skiverne i 3D** (`BLOKKE.gale`, formen `skive`, Normal 2.000 og Høj 4.000, 3,5 cm-1 m): `bunke` samler dem, og `lag` (1,1 cm) tegner de tynde lag på siderne. `fri` i `læg` holder dem `ROVER_FRI` (2,1 m) fra roverens midte (mars.js giver pladsen). Roverens skygge falder også på dem (`roverSk`).
- **Farven** er ganget med (1,5, 1,72, 1,8) i hele landskabet ved Gale, målt mod fotoet, men varmere: NASA's foto er hvidbalanceret som i dagslys på Jorden.
- **Mellemlaget** begynder 46 m væk (`MELLEM_FRA`), som ved Jezero.
- **Tablet:** flisen i 512, lagene, sandet og de store malede plader. Ingen 3D-sten.
- **Billeder i shaderen:** 16 på Normal og Høj, præcis loftet (roveren er med). Der er ikke plads til flere.
- **Tid pr. billede** (testbrowseren, 1280 × 800, `main` og den nye skiftevis to gange, middel i ms, usikkerhed ca. ±15 %):

| Naukluft | Vandret | Ned (−40°) | Lodret ned |
|---|---|---|---|
| Tablet, før → nu | 1.131 → 1.270 | 1.348 → 1.276 | 1.892 → 2.036 |
| Pc (Normal), før → nu | 1.128 → 1.028 | 1.346 → 1.251 | 2.193 → 2.219 |

  Hos Curiosity (pc, én gang): 786 → 805, 956 → 1.040, 1.727 → 1.697 og mod roveren 1.104 → 874. Forskellen er altså mindre end usikkerheden, men tabletten er måske lidt langsommere (op til ca. 12 % vandret). **Ikke målt på Iris Xe og Tab A11.**
- **Testadgang:** som ved Jezero, og `stå().blokke.vedFri` (m fra roverens midte til den nærmeste sten).

## Jezero tæt på (24. december 2026)
*Før og efter: [efter-jezero.jpg](../mars-jord/efter-jezero.jpg).*

- **Flisen** (`landskab/jezero-detalje*.png`, `jezero()` i `lav_detalje.py`, `DETALJE.jezero` i `js/maaner/detalje.js`): sand i lave bølger og kantet grus i pletter, 1,7 og 5,6 m stor. Den erstatter kornet og de små malede sten. Solens retning regnes i forhold til jordens hældning (`solT`, `solN`), så de små skygger passer på skråningen ved randen. `middel` er flisens middelhøjde, som scriptet skriver ud: Laves flisen om, skal tallet rettes.
- **Klippepladerne** (`PLADER_GLSL`): celler på ca. 0,72 m med ujævne kanter i felter, der følger fotoets lysstyrke. Hver plade har sin højde (3-6,6 cm), og sandet (tre størrelser støj) ligger hen over dem. Naboens skygge regnes af højdeforskellen, uden opslag. De erstatter de flade sekskanter.
- **Stenene i 3D** (`BLOKKE.jezero` i `js/maaner/blokke.js`, Normal 2.000 og Høj 4.000, 3-90 cm, ud til 55 m, formen `kantet`): `tæt` samler dem om stedet, og `nær` 0,055 holder de store væk fra fødderne (højst 22 cm 4 m væk). Lyset er `BLOK_LYS_MARS`. `frigivKort` og `lavKort` tager skyggekortene ud af grafikkortet og ind igen, når man letter og lander.
- **Mellemlaget** (`ramLag`) begynder ved Jezero først 46 m væk (`MELLEM_FRA`).
- **Farven** er ganget med (0,76, 0,66, 0,6) i hele landskabet ved Jezero, målt med øjet mod Perseverances foto.
- **Tablet** (trinnet): flisen i 512 i én størrelse, pladerne og de store malede sten. Ingen 3D-sten.
- **Billeder i shaderen:** 15 på Normal (16 er loftet). Roverens skygge er taget ud ved Jezero, for den står kun i Gale.
- **Flisens opslag** (`lod` i `detaljeFragment`, kun Mars på Tablet og Normal): `textureLod` med et fast niveau i stedet for `textureGrad`. Pladerne bruger tilfældige tal uden sinus (`pHash4`, `pStoej`).
- **Tid pr. billede** (testbrowseren, 1280 × 800, `main` og den nye skiftevis to gange, ms, usikkerhed ca. ±15 %):

| Landingsstedet | Vandret | Ned (−40°) | Lodret ned |
|---|---|---|---|
| Tablet, før → nu | 1.005 → 1.068 | 1.214 → 1.102 | 1.674 → 1.700 |
| Pc (Normal), før → nu | 1.098 → 907 | 1.213 → 1.062 | 2.003 → 2.021 |

  Ved randen (pc, én gang): 797 → 782, 975 → 868 og 1.444 → 1.341. Stenenes skyggekort er ikke med i tallene (det regnes igen, mens dagen går, som på månerne). **Ikke målt på Iris Xe og Tab A11.**
- **Grafikkortet:** Når man letter, er der lige så mange teksturer som før (28 efter første gang og 32 efter anden, det samme på `main`). Kan flisen ikke hentes, er jorden glat, men alt andet virker.
- **Testadgang:** `stå().detalje` (1: flisen er hentet) og `stå().blokke` (`antal`, `tættest`, `regnet`, `trekanter` m.fl.).
