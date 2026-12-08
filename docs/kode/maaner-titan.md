# Koden: Titan i "Stå på månerne" (spor Måner, L4)

*Lavet i L4 (7.-8. december 2026, Opus max). Drejebogen er [docs/drejebog-maaner-landing.md](../drejebog-maaner-landing.md) (afsnit 5-6 trin 5-6, 9-11). Fællesdelen (fænomenet, rejsen, kloden og motoren) står i [maaner-staa.md](maaner-staa.md).*

## Filerne
- `js/data/maaner/titan.js` (uden Three.js, testes i Node): `TITAN` (radius, afstand, omløb, tyngden 1,354 m/s² og Solens deklination 26,7° som i 2017), `STED_TITAN` (lagenes midte, kanten, `blik` 282° og `vinkel` −11°, `klokke` 18), `KREDSLØB_TITAN` (40° N, 105° Ø: Titan oplyst fra venstre, ca. 66° fra fuld), `DIS` (skalahøjden 60 km og den lodrette tykkelse 4,8, `disOver`, `jordenSesFra`), `TÆTHED` (metan, ethan, is, luft og vand), `KLUMP` (isklumpens synkefart, ca. 0,6 m/s, regnet), `REGN`, `saturnHøjde` og teksterne (`KNAP_TITAN`, `HVORFOR_TITAN`, `TAL_TITAN`, `SIDE_TITAN`, `TEKST_TITAN`, `REJSE_TITAN`). `js/data/maaner/staamaaner.js` tager Titan ind i `MÅNER`, `STEDER`, `KREDSLØB_PÅ`, `MÅNE_KNAP`, `REJSE` og `PÅ_MÅNEN`.
- `js/maaner/titanverden.js` (`lavTitanverden`, samme form som `lavIsverden`, så `staamaaner.js` vælger efter månen):
  - **Disen** (`LUFT_GLSL`, eksporteret og brugt af himlen, landskabet, kloden og isklumpen): `disVej(h0, h1, L)` (optisk dybde langs en ret linje, tætheden aftager med e^(−h/60 km)), `disOp(h, mu)` (ud i rummet, Chapman ca. 8,2 vandret), `dagslys`, `disLys(d, op, h)` (disens eget lys inde i disen: Huygens' farver som i `nedtur.js`, lysere højere oppe, et bredt skær mod Solen og et smallere tæt om den), `disUde(n, d)` (toppen af disen udefra: dagsiden, en blød grænse til natten og lysere i modlys) og `disFarve` (glider fra inde til ude mellem 120 og 350 km). Tågen regnes langs synslinjen fra kameraet til punktet, ingen fast længde (tjekliste E).
  - **Himlen** (`himmelFragment`): en kuppel om kameraet. Op: disens lys gange (1 − e^(−τ)), så stjernerne ses højt oppe og er væk ved jorden. Forbi kanten (højt oppe): strålen gennem disen på begge sider af tangentpunktet og det løse, blålige lag ca. 500 km oppe. Solen ses kun som en skive højt oppe.
  - **Dislagene** (`DISLAG_FRAGMENT`, kun under faldet, `dislag` 0-1): vandrette lag i faste højder (3 km · 1,35^k, k = 0-16, de øverste toner ud mellem 250 og 400 km), som kameraet falder igennem, med pletvis dis, der følger højden, lidt lysere end disen omkring (tegnet).
  - **Jorden og søen** (`fragment`, nettets vertex med `NET_HOVED`/`NET_EKSTRA`): Under havets højde (`uHav`, 0 m) lægges nettet fladt, og `vDyb` er dybden. Jorden: mørk og brun (`jordFarve`), lysere lag på væggene (fra lagenes foto), sten tæt på (runde, 4-15 cm, i pletter), våd lige over væsken, lyset fra disen (`himmelLys`, mest oppefra og lidt fra Solens side) og AO. Søen: Fresnel (n ≈ 1,29), himlen spejlet, kysten spejlet på pc (`#define SPEJL`: strålen følges hen over landskabet i 20 skridt, ×1,5, 2 m til ca. 6,6 km, og 4 halveringer), bunden svagt i lavt vand (forskudt efter brydningen) og den mørke væske, ringe fra plasket (`uPlask`) og regnen (`uRegn`, ringe i celler) og millimeter-krusninger langt væk.
  - **Regnen** (`regn`, punkter i en kasse på 36 m om kameraet, bevæger sig i vertex-shaderen, 3.200 / 1.000 / 300) og `regnStyrke` (0-1).
  - Lyset og eksponeringen: `eksponering()` glider efter kameraets højde (`højdeKm`) fra ca. 1,9 ved jorden (mere, når Solen står lavt) til 0,95 i kredsløb. Ingen skyggekort: `lavKerne({ skygger: false })` regner kun AO (Mars er uændret, standard `true`).
  - `test()`: som isverdenen, og `kamH`, `regn`, `dislag` og `spejl`. `skygger` er AO's status, så værktøjerne, der venter på skyggerne, virker.
- `js/maaner/maaneklode.js`: Titans klode (`TITAN_VERTEX`/`TITAN_FRAGMENT`) er dis set fra kameraet (`luft(lu, kamKm, kamH, op)` hvert billede), med svage bånd højt oppe og den gule ring ved Ligeia Mare. Intet kort (jorden ses ikke gennem disen herfra), og kappen under landskabet (125 km).
- `js/maaner/isklump.js` (`lavIsklump`): klumpen (20 cm, kantet is), banen (tyngden og luftens modstand, `KLUMP.luft`, farten findes ved halvering, ca. 5 s for 18 m), plasket (dråber, der falder højst ca. 1,7 m/s, og ringene via `vedPlask`), synkningen (`KLUMP.synk`) og lupen (`.maane-lupe`, et lærred med snittet ned i søen, boblerne, dybden og "Isen synker", når den ligger på bunden). Lupens størrelse står også i elementet (rodårsagen med det gamle style.css).
- `js/maaner/staamaaner.js` (Titan-delene):
  - **Faldet** (`vejNedTitan`, `FLYV_TID_TITAN.ned` 14 s): højden i logaritmer gennem knudepunkterne `TITAN_K` (420 km ved 17 %, 35 km ved 44 %, 1,2 km ved 74 %, glattet monotont), blikket skråt ned i disen (−48° ved 60 km), stejlere, hvor jorden dukker frem (−62° ved 30 km), og op til stedets blik. Landskabet vises under `LANDSKAB_FRA_TITAN` (60 km). Dislagene ses under faldet mellem ca. 2 og 400 km (helt fra 6 til 250 km), ikke med `ROLIG` (der toner faldet over).
  - **Stranden** (`tilStrand`, `tilKant`, `påStrand`, `vejStrand`, `STRAND_TID` 4,5 s): kameraet går i en bue ud over kløften og ned til stranden (`data.strand`) og op igen. `stedNu` er `'kant'` eller `'strand'`. "↑ Op i kredsløb" fra stranden går først op på kanten.
  - **Kastet** (`kastVed(x, y)`): et tryk (uden at trække) på søen ved stranden, eller "🧊 Kast en isklump" (ca. 18 m frem). Kun på søen 3-45 m væk og dybere end 0,25 m.
  - Bjælken på Titan: land/op, "🌊 Ned til søen"/"↑ Op på kanten", "🧊 Kast en isklump", månerne, klokken og "Regn (sjælden)" (kun i laboratoriet). Ingen "Saturn ›" og intet navn ved Saturn (den står under horisonten).
  - **Turen** trin 5 `disen` (rejsen, gættet, faldet og skiltene ved søen og floden, `titanPunkt`, `flodPunkt`) og trin 6 `isklump` (ned til stranden, gættet, kastet, mærket "Isen synker" og Så, når klumpen har ligget lidt på bunden).
- `billeder/solsystem/lav_titan.py` laver lagene i `billeder/solsystem/maaner-landskab/` (se konstanterne nedenfor), `tests/vaerktoejer/titan-kig.mjs` tager prøvebilleder med fuld grafik (`TRIN`), og `tests/vaerktoejer/titan-trin.mjs` tager billeder af turens trin 5-6, "Det så du" og laboratoriet med regn i de seks størrelser.

## Konstanter, der hænger sammen med noget andet
- `STED_TITAN` (bredde, længde, øst og nord) skal være de samme som `sted` og `kant` i `titan.json`. Laves lagene om (`lav_titan.py`), flytter kanten og stranden sig (de findes i højderne: kanten, hvor væggen holder op med at være stejl, og stranden lige inden for bredden), så ret `STED_TITAN` og tjek billederne fra kanten (man skal kunne se ned i kløften, `KANT_TILBAGE` −1 m) og fra stranden (isklumpen skal kunne nå vand, der er 1-3 m dybt, ca. 18 m ude). Testen tjekker, at tallene passer.
- `blik` 282° og `vinkel` −11° (ned ad kløften mod bugten, kløften til venstre) og `klokke` 18 (Solen ca. 26° oppe mod 278°, næsten lige frem, så disen er lysest over bugten, og floden spejler den lyse himmel).
- `DIS` i `titan.js` og `LUFT_GLSL` hænger sammen med `LANDSKAB_FRA_TITAN` (60 km: derover når under 5 % af lyset fra jorden op) og med dislagenes højder.
- I `lav_titan.py`: `HOVED` (28,55 km, hvor den brede, oversvømmede dal ender), `KANT_T`, `STRAND_T`, `FLOD_B`, `BRED_B`, `VÆG_B` og `PLATEAU` (kløften ca. 300 m dyb ved stedet). Kløften er under 1 km bred (kanten ca. 420 m fra flodens midte).

## Testadgang (`atomlabTest.solsystem.fænomen()`, når Titan er valgt)
| Navn | Hvad den gør |
|---|---|
| `tilStrand()`, `tilKant()` | Ned til stranden og op på kanten igen (som knappen) |
| `sted()` | `'kant'` eller `'strand'` (null ved de andre måner) |
| `kast(x, y)` | Kast en isklump mod skærmpunktet (uden x og y: ca. 18 m frem). Giver true, hvis den blev kastet |
| `isklump()` | `{ fase ('klar', 'luft', 'synker', 'bund'), under, dybde, plaskT, lupe, synk, klump, buen (s), x, z }` |
| `regn(til)` | Kontakten "Regn (sjælden)" (uden til: regnens styrke 0-1 nu). Sætter ikke fluebenet i Indstillinger |
| `skærmPunkt(øst, nord, h)` | Et punkt (m fra lagenes midte, h km over havet) på skærmen |
| `land()` | Som isverdenen, og `kamH` (kameraets højde over havet, km), `regn`, `dislag` og `spejl` |

## Til grafikindstillingen "Høj" (senere, en egen session)
Titan er bygget, så den kan skrues op uden at blive bygget om: `SPEJL` (spejlingen af kysten, kun på pc: 20 skridt, ×1,5, 4 halveringer), nettet (`lavKerne({ net })`, på tablet 640 × 640), regnens dråber (3.200 / 1.000 / 300), dislagene (17 lag, 3 lag støj) og AO's opløsning. Tab A11 er ikke målt ved Titan endnu (L5, [ikke-afproevet.md](../ikke-afproevet.md)).

