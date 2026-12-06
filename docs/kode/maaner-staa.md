# Koden: Stå på månerne (spor Måner, L1-L5)

*Lavet i L1 (6. december 2026). Drejebogen er [docs/drejebog-maaner-landing.md](../drejebog-maaner-landing.md). Stå på Mars står i [staa-paa-mars.md](staa-paa-mars.md).*

## Filerne
- `js/maaner/staamaaner.js`: fænomenet "Stå på månerne" (id `staamaaner`, ikon 🧍). Det står under Saturn ("Forsøg") efter "Land med Huygens" (`js/solsystem.js` og `FÆNOMEN_IDER` i `js/data/faenomener.js`, drejebogens afsnit 18, svar 2). **L1:** Fænomenet åbner direkte på flagen i Conamara. Landingen fra kredsløb, turen og knapperne ved månerne kommer i L2.
  - **Ankomsten:** Et sort tæppe (`.maane-taeppe`) dækker, mens lagene hentes, shaderne laves (`lavShadereFørst`) og skyggerne regnes (`land.forbered()` i `altid`). Så toner det ud på 0,8 s (0,01 s med `ROLIG`). Kameraet stilles på jorden i det første billede i `altid` (`stilPåJorden`): near 0,3 m, gløden slået fra, og orbit-styringen bruges til at dreje hovedet (`rotateSpeed` −0,35 / kikkert). Alt sættes tilbage i `stop()` (`gemt`).
  - **Kikkerten:** hjulet eller to fingre, 1-6 gange (`kamera.zoom`).
  - **Klokken:** Europas klokke er 24 lige store dele af et døgn (`DØGN` = 3,554 jorddøgn). Ved ankomsten står klokken stille (`tiden('pause')`). ▶ lader dagen gå på 600 s, og ⏩ på 100 s (`DAG_TID`). Skyderen "Klokken på Europa" står i Styr-boksen, og knappen "🌑 Solen bag Jupiter" står i bjælken (`solenBagJupiter()` stiller klokken 0,25 før `formørkelsenStarter` og lader dagen gå).
  - **Skarpheden:** efter behov på touch (`lavSkarphedVagt`, som Stå på Mars). Med `?maal` kan isklumperne og rimfrosten slås fra i måleren.
- `js/maaner/isverden.js` (`lavIsverden({ renderer, data, hent, st })`): isverdenen, dvs. isens shader, himlen og Jupiter.
  - Den giver `gruppe`, `gåTil(færdig, læg)`, `klar`, `tid` (get/set, Europas klokke), `sol`, `solSynlig`, `fase`, `eksponering()`, `opdater(kamera, eks)`, `forbered()`, `højde`, `højdeVed`, `nærTest(til)`, `test()`, `frigiv()` og `stop()`.
  - `eksponering(solY, solSynlig, fase)` er eksporteret til tests.
- `js/data/maaner/staamaaner.js` (uden Three.js, kan testes i Node): tallene (`EUROPA`, `JUPITER`, `DØGN`, `SOL_BREDDE`, `SOL_DEKLINATION`), stederne (`STEDER`), himlens geometri, `KNAP`, `TAL`, `SIDE` og `TEKST`.
  - Himlens geometri: `solRetning`, `jupiterSet`, `højdeOgKompas`, `vinkel`, `dækket`, `formørkelsenStarter`, `jupiterFase` og `klokken`.
  - Faktatjekket står i kommentaren over teksterne.
- `js/solsystem/landskab-kerne.js`: den fælles motor med Stå på Mars (se nedenfor).
- `billeder/solsystem/lav_isverden.py` laver lagene i `billeder/solsystem/maaner-landskab/` (kilder og licens står i `KILDER.md`).
- `tests/maaner-staa.mjs` er testen. `tests/vaerktoejer/maane-kig.mjs` tager prøvebilleder med fuld grafik (til wow-runden).

## Den fælles motor (`landskab-kerne.js`)
Den blev trukket ud af `landskab.js` i L1, mens Mars var uændret (de samme billeder byte for byte, og tablettens tider i `staa-tid.mjs` var ens inden for støjen).
- `lavKerne({ renderer, R, bred, maks, hMaks, net, skyggeStr })` giver uniforms `u` til overfladens materiale:
  - `uSted`, `uH0`, `uSkridt`, `pxH`, `uKamH`, `uSol`, `uSkygger`, `uAO`, `uKam` og `uKamOp`
  - lagene `tH/tF/tS/tA/bH/rH` for k = 0-3
- Desuden: `lavNet`, `sætLag(k, L)`, `højdeVed`, `højdeVedSted`, `hentet.h0`, `nytSted()`, `følgSol(aktiv)`, `opdater(kamera)`, `forbered()`, `test()`, `venterAO()`, `frigiv()` og `stop()`.
- GLSL: `LAG_GLSL` (lagene i vertex-shaderen), `LAG_LÆS_GLSL` (`lagLaes` i fragment-shaderen) og `netVertex({ R, hoved, ekstra })`. Desuden `ØJE` = 1,7 m.
- Det, der er nyt pr. klode, er overfladens fragment-shader, himlen og det, der står på jorden. Mars har det i `landskab.js`, og månerne har det i `isverden.js`.

## Himlen over Europa
Retningerne regnes i Europas ramme: x mod Jupiter, z mod nord og y mod 90° Ø. Stedets øst, nord og op kommer fra bredde og længde. Jupiter ses fra stedet (ikke fra midten). Solen står lodret over længden λ − H, hvor timevinklen H = (klokke − 12) / 24 · 360°, og deklinationen er 0.
- **Formørkelsen:** Den starter, når Solens skive rører Jupiters kant (`dækket`). Jupiters fase regnes som en Lambert-kugle.
- **Jupiter:** Jupiter er `lavGasplanet` (som ved Jupiter) i `jupG`. Den er skaleret til `AFSTAND_J` = 300 enheder med den rigtige vinkelstørrelse og drejet efter aksen. Den drejer med tiden, og Europas skygge kommer fra `sætMåner`.
- **Kuplen:** sort med Solen som en skive på 0,1° og et skær, som et kamera ser det. Stjernerne dæmpes, når Solen er oppe.

## Lyset (tallene hænger sammen)
- `SOLLYS` 3,2 og `EKSPONERING` 0,55 gælder ved Solen 15° oppe (som i Galileos billede).
- `eksponering()` tilpasser sig lyset på isen med potensen 0,55, mellem 0,3 (middag) og 6 (natten i Jupiters skær). Jupiters egen eksponering følger med potensen 0,8 (`JUPITER_EKS` 2,4), så Jupiter kun bliver lidt lysere om natten.
- Jupiters skær er `JUPITER_SKÆR` = 0,538 · (Rj/d)² ≈ 0,0061 af sollyset gange fasen.
- Lyset fra isen omkring ("omkring" i shaderen) er `jord · (0,32 · (1 − n.y) + 0,2) · ao`, hvor `jord` er Solens lys på vandret is · 0,55. Det gør skyggerne mørkebrune i stedet for sorte.
- Isklumperne er tegnet (som Mars' sten), men flade og ikke lysere end isen: tæthed højst 0,22 og 0,4, højde `r · str · (0,35 + 0,4 · a.w)` og profilen `t^0,35`.
- Ændres `SOLLYS`, `EKSPONERING` eller "omkring", så tag billeder igen med `maane-kig.mjs` (ankomsten, ned mod klinten, formørkelsen kl. 17,25 og natten kl. 5,75).

## Konstanter, der hænger sammen med noget andet
- `STEDER.europa.øst/nord` (−446, 140) står på kanten af en flage med en klint på ca. 35 m mod vest. Den er fundet i lagene fra `lav_isverden.py`, så laves lagene om, skal stedet tjekkes igen (højden og udsigten).
- `blik` 262° og `vinkel` −3° ved ankomsten, og `klokke` 6,6: Solen står ca. 9° oppe i øst, og klinten kaster en lang skygge mod Jupiter. Testen tjekker Solens højde.
- I `lav_isverden.py` hænger tre ting sammen: `E_SOL` (15°, Solens højde i Galileos billede), `RELIEF` = 1,0 og klint-modellen (`SKYGGE_Q` 0,22, `KLINT` tan 68°).
  - De er afprøvet ved at lyse højderne op igen som i billedet: korrelationen var 0,909, og skyggen var 2,0 % i billedet mod 1,8 % i tegningen.
  - Med `RELIEF` = 2 lå for mange skråninger i skygge, så ret ikke i den uden at lave samme tjek.
- `MAKS` 90 km: så langt ud går nettet.
- Lagenes størrelser (`LAG` i `lav_isverden.py`) står i `europa.json`, og koden læser dem derfra.

## Testadgang (`atomlabTest.solsystem.fænomen()`)
| Navn | Hvad den gør |
|---|---|
| `vist()` | Om tæppet er tonet ud |
| `stillet()` | Om kameraet står på jorden |
| `land()` | `isverden.test()`: klokke, højde, net, stykker, skygger, ao, regner, solHøjde/solKompas, solSynlig, fase, jupiterKort, jupiterHøjde/jupiterKompas og jupiterBredde |
| `kamera()` | højde (m), near, zoom, eksponering, glød, kompas og vinkel |
| `kig(kompas, vinkel, zoom)` | Drejer blikket og stiller kikkerten |
| `klokke(t)` | Stiller klokken (og skyderen) |
| `solenBagJupiter()` | Det samme som knappen |
| `formørkelse()` | Klokken, hvor formørkelsen starter |
