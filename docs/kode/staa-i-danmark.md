# Koden: "Stå i Danmark" (Årstiderne, B1)

*Lavet 24. december 2026. Haven i Danmark, som man dykker ned i fra kloden i Årstiderne ([drejebogen](../drejebog-staa-i-danmark.md)). Resten af Årstiderne står i [kosmos-2.md](kosmos-2.md).*

## Filerne
| Fil | Hvad |
|---|---|
| `js/data/staa-i-danmark.js` | Ren regning uden Three.js: Solens retning og højde, skyggens længde, solopgangens retning og alt det, der følger datoen (løv, gule blade, bøgehæk, blomster, flag, tøj, krans, rim). 0-1 på dag 1-365, også med brøkdele |
| `js/kosmos/staa-i-danmark.js` | `hentHaven()` henter filerne, og `lavDanmark(renderer, filer, { let, pust })` bygger haven, himlen og lyset. Giver `sæt(dag)` (billigt, ændrer kun tal), `tegnLys(dt)` (skyggekortet og himlens lys, det dyre), `måltSkygge(dag)` (regnet af barnets egne punkter) og `frigiv()`. Uden filer bygges `enkleFormer` |
| `js/kosmos/staa-i-danmark-bane.js` | Solens buer (formes i shaderen), Solen, strålen over barnets hoved, målebåndet, skiltene og de to lysende biler |
| `js/kosmos/staa-i-danmark-scene.js` | `lavHaven(...)`: hentningen, dykket, skyen, lyset, kameraets grænser, "Tæt på barnet" og oprydningen. Bruges af `aarstider.js` og turen |
| `billeder/aarstider/` | `have.glb`, `trae.bin`, `mur.webp`, `mur-n.webp` og `jord.webp` (0,29 MB i alt), lavet af `lav_have.py` i Blender på ca. 6 s (`python3 lav_have.py alt`, kræver `bpy`) |

Rummet: x er øst, y er op, z er syd, 1 enhed er 1 meter, og barnet står i (0, 0, 0). Haven og kuplen har midten 3 m øst for barnet.

## Sådan hænger det sammen
- **`forbered()`** henter og bygger haven i småbidder. Turen kalder den, når trin `vinter` starter, så dykket ikke venter. **`åbn()`** dykker, også før haven er klar: Så venter skyen for kameraet, og efter 6 s (`VENT`) kommer de enkle former.
- **Dykket:** Kameraet flyver uden om kloden (vinklen drejes og er ikke en lige linje), for Danmark kan være på den anden side. `middag = 'dyk'` i `aarstider.js` drejer Jorden hurtigt til middag i Danmark. Under dykket står Jorden stille i banen, og datoen skifter bag skyen (`skift`).
- **Man lander ved barnet,** og kameraet trækker sig ud til hele haven. På telefoner (under 500 px) bliver man ved barnet, for hele kuplen er for lille til, at man ser skyggen vokse.
- **`sætNær(til)`** er "Tæt på barnet" og "Hele haven". Et tryk på barnet gør det samme. `nyNær` siger det til bjælken og turens linje.
- **`HELE.mest` (170)** er den længste afstand til kameraet. Den skal være større end det, `findPlads` kan give (121 på en tablet på højkant i laboratoriet), ellers holder OrbitControls kameraet for tæt på, og Solens skilt bliver skåret af.
- **De to biler** (`biler(til)`): turens Så siger "næsten så lang som to biler", og to lysende omrids på 4,3 m viser det. Kun efter dag 345. De er ikke med i laboratoriet.
- **Lyset:** Scenens egne lamper slukkes med styrken, ikke med `visible` (så skulle alle shadere laves om). `sluk()` stiller lamper, himlens lys og skygger tilbage.
- **Oprydning:** `stop()` kaldes, når Årstiderne forlades, også midt i haven eller dykket. Testen `staa-i-danmark` måler, at grafikkortets lager ikke vokser fra besøg til besøg.
- **Det, man selv finder (stilguiden C3):** Æbletræet blomstrer i maj. Ingen tekst siger det.

## Turens sidste trin
Trin `danmark` i `js/data/forloeb/aarstider.js` og `js/kosmos/aarstider-forloeb.js`: `forfra('danmark', { dag: JUNI, have: true, ... })`. De andre trin går selv op igen, fordi de ikke har `have`. Trykker man "Næste ›" under dykket, venter Vis mig, til man står i haven (`visNede`). Slipper man datoen helt ude i enden af skyderen (22.-31. december), tæller det som 21. december, også i trin `vinter`.

## Til tests
`atomlabTest.solsystem.fænomen().haven()` giver `inde`, `nær`, `fase` (dykkets del eller null), `nød`, `regnet` (hvor mange gange det dyre er lavet), `skilte`, `kanter` (hvor skiltene begynder og slutter i px), `barn` (fødder og isse i px), `biler`, `målt(dag)` (en funktion, så kald den inde i siden) og `uniforms`. Billeder af turens trin: `node tests/vaerktoejer/danmark-dyk.mjs <mappe> 1024 768 touch tur`.
