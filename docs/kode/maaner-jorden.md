# Koden: Jorden tæt på i "Stå på månerne" (Europa, Enceladus og Titan)

*Lavet 11. december 2026 (spor Måner, [prompten](../prompt-grafik-hoej.md) session 2, brugerens go samme dag). Fællesdelen (fænomenet, motoren og lagene) står i [maaner-staa.md](maaner-staa.md), Titan i [maaner-titan.md](maaner-titan.md) og grafiktrinene i [grafiktrin.md](grafiktrin.md). Mars er ikke med (en senere session for sig).*

Lagene er 2 m pr. punkt i højderne og 2-4 m i billederne, så de første 30-50 m var bløde (Europa lignede sand). Ingen rumsonde har set Europa eller Enceladus tættere på end ca. 6 og 4 m pr. punkt, så detaljerne tæt på er **lavet** (med støj, ingen licens) og står i "Ærligt talt".

## Filerne
- `billeder/solsystem/lav_detalje.py` laver én flise pr. måne (1 × 1 m, 1024 × 1024, går i ét i begge retninger): `maaner-landskab/<måne>-detalje.png` (Normal og Høj), `-detalje-512.png` (Tablet) og `-detalje-lille.png` (testene). Kanalerne: R og G hældningen mod øst og nord (±`HÆLDNING`), B højden (0-`HØJ[måne]` m), A krogene (AO i 16 retninger, 1-27 punkter ud). Europa: kantede facetter af knust is, flager med lave trin, revner langs nogle af kanterne og lave rygge langs de andre. Enceladus: bløde buler og små klumper af sne. Titan: sand og småsten på 0,5-3 cm i pletter. `--kig` skriver et skyggebillede af 2 × 2 fliser (sømmene).
- `js/maaner/detalje.js`: `DETALJE` (pr. måne: `høj`, flisens to størrelser `s` i m og vinklerne `a`), `DETALJE_TRIN()` (efter grafiktrinnet, læst når shaderen bygges), `detaljeTrin(måne)` (Titan uden skygger i det små), `detaljeFil`, `detaljeHoved` (konstanter og uniforms `tDetalje`, `uDetalje`), `detaljeFragment` (funktionen `detaljer(en, fod, afst, sol, w)` fylder `dG`, `dAO`, `dB`, `dSk` og `dW`) og `DETALJE_VERTEX` (forskydningen i Høj, efter "vRel = p" i `netVertex`).
- `js/maaner/blokke.js` (`lavBlokke`): blokkene og stenene i 3D (fire former pr. måne i hver sin `InstancedMesh`, fast frø), `BLOKKE` (antal i Normal og Høj, radius, diametre, fordelingen, fladhed, kantede eller runde, farve), `BLOKKE_TRIN()`, skyggekortet fra Solen og `blokSkyggeGlsl` (funktionen `blokSkygge(rel, bias)` til landskabet og blokkene).
- `js/maaner/isverden.js` og `js/maaner/titanverden.js` bruger begge: flisen hentes i `gåTil` med de andre lag (`rundt: 'begge'`, `vendt`), blokkene lægges i `skift()` (`blokke.læg(kerne.hentet.h0, kerne.lagData[0], steder, uH0)`), og deres skyggekort følger Solen og kameraet i `opdater()` (kun under ca. 400 m). `test()` giver `detalje` (0/1) og `blokke` (`{ antal, kort, regnet }`).

## Detaljerne (shaderen)
- **To størrelser:** Europa 1,7 og 6,1 m, Enceladus 1,9 og 6,7 m, Titan 1,3 og 4,6 m, drejet hhv. ca. 20° og 110-140°. Forholdet er ikke et helt tal, og den store fylder mest i bløde pletter på 15-30 m (`skift`), så mønstret ikke ses gentaget. Hældningen drejes tilbage med matricen (`g * D_M`), og højden ganges med flisens størrelse (samme hældning i begge).
- **Tones ind og ud:** efter `fod / S` (m pr. skærmpixel i forhold til flisen, 0,025-0,09) og ud mellem 35 og 70 m fra kameraet. Ikke ude ved kloden (`tilKlode`) og ikke i Titans sø.
- **Skygger i det små:** strålen mod Solen følges 2 skridt hen over den lille flise (Normal) eller 8 + 4 i begge (Høj). Skridtene slår op med et fast niveau efter pixlens størrelse (`textureLod`), ikke med `textureGrad` og anisotropi: Det var det dyreste i hele landskabet (målt med kontakter, se nedenfor). Flisens middelhøjde er et tal (`middel` i `DETALJE`, målt i billedet), ikke et opslag. Skyggen får ca. 40 % lys fra isen lige ved siden af (`mix(0.42, 1.0, dSk)`), ellers blev revnerne helt sorte. Krogene (`dAO`) gør lyset fra isen omkring og planetens skær svagere (halvdelen).
- **Farven:** Europa: toppene lidt lysere (rim), krogene mørkere og blålige. Enceladus: lidt mørkere i krogene. Titan: flisens sten lysere end sandet (som på Huygens' billede) og mørkere mellem dem.
- **Med detaljerne** er det, der før var tegnet med støj helt tæt på (Europas kamme, krystaller og revner, korn og rim, Titans sten, og klumperne i isens shader), slået fra (`#ifdef DETALJE`), også i Tablet.
- **Høj langt ude (`D_TRE`, Høj som ægte Høj PR 2, 14. december 2026, [plan-hoej-2.md](../plan-hoej-2.md)):** Jeres fund (måling 7): bakkerne lidt væk havde ingen detaljer, og det så mærkeligt ud, når man drejede rundt. I Høj går den store udgave af flisen ud til 140-260 m (før 35-70 m). Længere ude hjælper flisen ikke: Dens mønster er fint, og det grove mipmap-niveau, der bruges langt væk, er næsten fladt (først prøvet med en tredje, større udgave af flisen: forskellen var 0,26 gråtone af 255). I stedet giver en kantet værdistøj (`dStoej`, med hældningen regnet ud) i tre størrelser (bølger på 1,1, 0,41 og 0,16 gange `s3`, dvs. ca. 24, 9 og 3,5 m på Europa, 5 % høje) hældningen (×3,5) og krogene (ned til 55 % i renderne) 20-60 m ind og 600-1.000 m ud. Hver størrelse toner ud, når den bliver under ca. 3-8 skærmpixel (`fod`). Ikke skygger i det små og ikke `dW`, så rim og revner bliver ved flisen. Styrken er valgt med billeder i testbrowseren (×10 og ×3 lignede bølger på vand). `s3`/`a3` i `DETALJE`: Europa 21,7 m drejet 67°, Enceladus 23,9 m drejet 53°, Titan ingen (disen). Normal og Tablet er uændrede. Pris: tre gange støj (fire opslag i en tabel af tal hver) pr. pixel langt ude (skøn +0,5-1 ms på RTX 4060, ikke målt). Tegnet af os, som resten af detaljerne.
- **Høj (`D_FLYT`):** nettet løftes tæt på kameraet (op til ca. 25 m, kun hvor nettets punkter ligger tæt nok) med flisens højder om dens middel (det groveste niveau), så kanten af isen er ujævn.

## Blokkene og stenene (3D)
- **Europa:** kantede isblokke og flager (kugler skåret til af seks planer, flad skygning), 15 cm-2,4 m, flere små end store (`hæld`), flest i pletter, 55 m ud. **Enceladus:** runde blokke under sne, 20 cm-1,8 m. **Titan:** rundede sten på 4-15 cm (ESA: de største ca. 15 cm), 14 m ud fra kanten og fra stranden.
- **Lagt på jorden:** højden fra lag 0 i en tabel (`højdeTabel`, ét `getImageData` i stedet for et lærred pr. opslag), sunket ca. en fjerdedel ned, hældet som jorden, ikke på de stejleste vægge og ikke i søen. De små kun tæt på (`d > rad · 0,0022`).
- **Overfladen:** flisen lagt på fra tre sider (halvt så stor som på jorden) og lyset som på isen (`BLOK_LYS` i `isverden.js`: Solen med landskabets skygge i lag 0, deres eget skyggekort, isen omkring, planetens skær og lidt glans) eller på Titans jord (`BLOK_LYS_TITAN`: lyset fra disen og tågen).
- **Skyggekortet:** dybden af blokkene set fra Solen (ortografisk, ±58 m om kameraet, ±60 m langs strålen, Normal 2048, Høj 4096, `DepthTexture` med `LessEqualCompare` og lineær filtrering = PCF), regnet igen, når Solen har drejet over 0,0002 radianer (`SOL_SKRIDT`, før 0,002: kanterne hoppede ca. 5 gange i sekundet med ▶, se [erfaringer/staa-paa-maaner-skygger.md](../erfaringer/staa-paa-maaner-skygger.md)) eller kameraet har flyttet sig over 8 m. Kun dybden skrives (`colorWrite: false`). `test().gange`: hvor mange gange kortet er regnet. Landskabet læser det (`sk *= blokSkygge(vRel, 0.00002)`), og blokkene læser det med god afstand og kun på siderne mod Solen (ellers en takket kant). Titan: kortet ses lige oppefra (±22 m) og giver en blød skygge under og om stenene (75 %).
- **Kortet laves med det samme**, når blokkene bygges (tømmes én gang): En `sampler2DShadow` uden en dybdetekstur bag sig får WebGL til at afvise hele tegningen ("Mismatch between texture format and sampler type"), og så manglede landskabet under landingen.

## Grafiktrinnet
| | Tablet | Normal | Høj |
|---|---|---|---|
| Flisen | 512, én størrelse, ingen anisotropi | 1024, to, anisotropi 2 | 1024, to, anisotropi 16, og en kantet støj langt ude (Europa og Enceladus) |
| Hvor langt ud | 35-70 m | 35-70 m | den lille 35-70 m, den store 140-260 m, støjen 20-60 m ind og 600-1.000 m ud |
| Skygger i det små | ingen | 2 skridt | 8 + 4 skridt |
| Forskydning tæt på | nej | nej | ja |
| Blokke i 3D | ingen (heller ikke klumperne i shaderen) | Europa 900, Enceladus 500, Titan 1.200 | 1.800, 1.000, 2.400 |
| Blokkenes skyggekort | – | 2048, ét opslag (2 × 2) | 4096, fem opslag |

Tablet er gjort lettere end før fra samme sted: Én flise i 512 uden anisotropi erstatter det tegnede med støj tæt på (Europas krystaller og revner var to løkker med 9 celler pr. pixel, og klumperne fire celler). Målingerne står i [maalinger/grafiktrin-2026-12.md](../maalinger/grafiktrin-2026-12.md) (måling 5).

## Kortene i grafikkortet (rykket)
Månens kort (`europa-8k.jpg`, `enceladus-8k.jpg`) i `staamaaner.js` og planetens kort (`jupiter-4k.jpg`, `saturn-4k.jpg`) i `isverden.js` hentes nu med `vendt: true`: Et vendt ImageBitmap pakkes ud uden for hovedtråden, og kortkøen (`js/solsystem/kortkoe.js`) lægger det i grafikkortet i strimler, ét stykke pr. billede. Før var de et `<img>` i ét stykke (RTX 4060: ca. 300 ms og 80-90 ms). Testbrowseren (`tests/vaerktoejer/maal-kort-op.mjs`): det længste kald fra 431 til 9 ms (europa-8k) og fra 496 til 11 ms (enceladus-8k).

## Skiftet mellem kloden og landskabet (rettelsen 12. december 2026)
Landskabet slås til under `LANDSKAB_FRA` (900 km), men Enceladus' kredsløb ligger ca. 690 km oppe, så det sprang frem, når flyvningen startede (brugerens fund). Nu ser landskabet ud som kloden, når det slås til: `uKlodeVaegt` i isens shader (`tilKlode = max(…, uKlodeVaegt)`, samme overgang som ved kanten) sættes af `kørFlyvning` med `klodeVægt(højde, t)` (`KLODE_VÆGT` i `staamaaner.js`: 1 over 800 km og i de første ca. 3 % af flyvningen, 0 under 250 km og efter ca. 22 %), kun for flyvningerne fra og til kredsløb (`flyv(…, { kredsløb: true })`), og 0, når man står. Titan skifter først 60 km oppe i disen og har ingen klodevægt. Testen: `skiftPrøve(vægt)` (maaner-staa-test.md).

## Konstanter, der hænger sammen
- `HÆLDNING` og `HØJ` i `lav_detalje.py` og `detalje.js` (`DETALJE[måne].høj`).
- `STEDER.europa.øst/nord` (−404, 148): 42 m øst og 8 m nord for kanten af klinten, i solen ved ankomsten (kl. 6,6, Solen 8,9° oppe), med ca. 70 % af jorden 2-20 m foran belyst (regnet i lagene). Laves lagene om, så tjek det igen.
- Blokkenes skyggekort (±58 m) skal dække blokkenes radius (55 m) plus det, kameraet kan gå (Titans strand: kortet følger kameraet).

## Værktøjer
- `tests/vaerktoejer/jorden-kig.mjs <trin> [navn]`: billeder af de første 0-50 m (ankomsten, skråt ned, mod fødderne, modlys og lav sol, Titan også fra stranden) i `tests/billeder/maaner/jorden/`.
- `tests/vaerktoejer/maal-kort-op.mjs [trin]`: de længste kald til `texImage2D`/`texSubImage2D` og målerens "kort i grafikkortet".
