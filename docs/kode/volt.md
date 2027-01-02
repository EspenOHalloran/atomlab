# Kode: Volt og ampere (`#volt`)

Første del i Elektricitet (31. december 2026, status prøve). Planen er [plan-volt.md](../arkiv/plan-volt.md), fakta [fakta-volt-og-ampere.md](../fakta-volt-og-ampere.md). Turen har fem trin (trin 5 er fra PR 3b, 1. januar 2027), og laboratoriet har to borde: "Kredsløbet" (trin 1-4, kortslutningen er fra PR 4b og udfordringerne fra PR 4c) og "Derhjemme" (PR 4a). Delen er hel (PR 5, 2. januar 2027).

| Fil | Hvad |
|---|---|
| `js/volt.js` | Skærmen: kameraets to steder (`STEDER`: `hele`, `ringe`, `traad`, `watt` og `firkant`), træk og tryk, mærkerne i scenen, panelet, turen (`DEL`) og `testAdgang` |
| `js/volt/bord.js` | Alt, der følger tallene: batteriernes vej, kontakten på skinnen, ledningen med elektronerne, ringene, glødetråden, pilen, den gule ring og de simple former (nødløsningen) |
| `js/volt/traad.js` | Varmetråden: klemmen, tråden i to stykker (det, strømmen løber gennem, og resten), temperaturen og gløden |
| `js/volt/firkant.js` | Firkanten: ruderne, kanterne og de fire gamle firkanter, der lægger sig ind i den nye (`fireGange`) |
| `js/volt/inde.js` | Turen ind i ledningen: atomerne, elektronerne, kameraets vej, tæppet og `forbered` (shaderen i god tid) |
| `js/volt/lys.js` | Lyset: `uPaere` (pærens farve og styrke), `uNat` (nattens kolde lys), `lavMateriale` og `medTone` |
| `js/volt/bord-blender.js`, `hent-bord.js` | Formerne fra Blender, der byttes ind i de samme grupper. `?bord=gammel` viser de simple |
| `js/volt/hjem.js` | Trin 5: det runde bord, elkedlen, tilstanden (lyset, farten, cyklisterne, varmen, dampen), tæppet, hentningen og de simple former |
| `js/volt/ting.js` | De andre ting derhjemme: spilcomputeren (spillet på skærmen, blæserne) og telefonen med opladeren (batteriet), knappens plads (`KNAP`) og skyggen på cyklisterne (`SKYGGE`) for hver ting |
| `js/volt/cyklist.js` | De 20 cyklister i ét tegnekald og deres skygge |
| `js/volt/damp.js` | Dampen fra tuden: én flade med støj |
| `js/volt/hjem-blender.js` | Formerne til trin 5 fra Blender og det runde bords lys (`hentPynt`), og de andre ting (`hentTing`) |
| `js/data/volt.js` | Fysikken (volt, ampere, trådens temperatur og farve, kugler i sekundet) og panelets tekster. Uden Three.js |
| `js/data/forloeb/volt.js` | Turen "Skubbet, bremsen og watt" (`volt`) |
| `billeder/volt/` | `lav_bord.py`, `lav_hjem.py` (elkedlen og cyklisten til trin 5) og `lav_ting.py` (spilcomputeren og telefonen) og det, der er bagt ([KILDER.md](../../billeder/volt/KILDER.md)) |

## Sådan hænger det sammen
- **Målene** (1 = 1 cm) står både i `bord.js` og `lav_bord.py`: `RØR`, `PLADS`, `LØS`, `HØJDE`, `RING` og `TRÅD`, og i `traad.js` `LÆNGDE`. Ændres et af dem, skal bordet bages igen.
- **Lyset er ikke en lampe i Three.js.** Bordet har to bagte lag: pærens lys (ganges med `uPaere`) og nattens (ganges med `uNat`). På tingene regnes pærens skær i shaderen (`SKÆR`). Batteriernes skygger ligger i hver sin kanal og tones, når et batteri flyttes.
- **`lampeSkær`** presser lysstyrken sammen. I virkeligheden giver ét batteri under 1 % af lyset fra fire.
- **`NAT`** i `lys.js` er nattelysets styrke: så lavt, at rummet er næsten sort, men så højt, at bordet kan anes.
- **Kredsen er åben, mens et batteri lægges i.** Kontakten (`LUK`) kører hen til det sidste batteri, og først da løber der strøm. Pilen og "volt" tæller kun batterier, der ligger på plads.
- **`tætPå(til)`** bruges, når kameraet går hen til ringene: Pilen tones væk, og sløret om pæren bliver mindre, så ringene står skarpt.
- **`dæk(til)`** skjuler elektronerne efter lampen, til gættet er prøvet. Ringen efter lampen viser "?" imens.
- **Kuglerne:** Én kugle er 10¹⁸ elektroner, og der er 1,25 cm mellem dem (`AFSTAND`). Ved 0,5 ampere går ca. tre gennem ringen i sekundet.
- **Den hvide pil** er grålig i koden (`0xc3cadb`). Er den lysere, brænder den ud i gløden.
- **Den gule ring** om et batteri er en oval (`gulOval`), og om en ring er den rund.
- **Rumstøvet** er slået fra i delen (`visRumstøv`), for det hører ikke til i et værelse.
- **Glødetråden dirrer,** når man trykker på pæren. Det står ingen steder i programmet (stilguiden C3).

## Varmetråden, turen ind i ledningen og firkanten (PR 2)
- **Lampen og varmetråden bytter plads** (`byt`, 1,8 sekunder): Det, der ikke er i brug, er løftet 18 cm op og skjult. Ringene glider fra 6,2 til 10,5, og der er en ledning til hver. Kredsen er åben imens. `opstil(antal, { som, ohm })` gør det med det samme.
- **Strømmen løber** fra den venstre stolpe gennem tråden til klemmen og ad skinnen til den højre. Kun stykket til venstre for klemmen bremser og gløder. `OHM` er fuld 12, start 6, mindst 0,5 og i turen 4 (`lås`). I laboratoriet falder klemmen i hak ved hver halve ohm (`hvil`).
- **Gløden følger watt pr. centimeter** (`trådKelvin`), ikke watt. Det bagte lys (`traad.webp`) er fra halvdelen ved 6 ohm og bruges ved alle længder.
- **Lyset kommer fra en streg** (`uStreg`) i stedet for et punkt: Pæren er en streg uden længde. `uTraad` toner mellem de to bagte lys. Det gav ingen nye shadere. Med varmetråden er nattelyset 2,5 gange stærkere (øjet vænner sig til mørket).
- **Firkanten:** 1 volt er 1,25 cm, og 1 ampere er 7,5 cm. En rude er 2 volt høj og en halv ampere bred, altså 1 watt. Der er plads til 5 gange 3 ruder (2,5 ampere og 6 volt). Hjørnet nederst til venstre står fast.
- **Turen ind i ledningen** (ca. 8 sekunder) starter af sig selv i trin 3, hvis man ikke selv er gået i gang, og kan tages igen med "Kig ind i tråden" (i laboratoriet er det linket i kortet `gloed`, `kigFraKort`, som først sætter en hel varmetråd i). Et tryk i scenen eller en af knapperne fører ud. Bordet er skjult imens, og et tæppe foran kameraet toner imellem. `opdater` i `js/volt.js` standser bordet.
- **Alle atomer og elektroner er runde skiver i to tegnekald** med én shader. Den laves i trin 2 (`forbered`), mens scenen er i ro, så der er lige så mange shadere ved indlæsningen som før PR 2 (34). Elektronerne i varmetråden flyver fra atom til atom (`sigt`), og et ramt atom lyser op.
- **En varm tråd hænger i en bue,** fordi den bliver længere. Det står ingen steder i programmet.

## Links og scenens størrelse (PR 5)
- **Ind:** `data-gaa="volt"` (`js/gaa.js`) åbner delen, og turen starter første gang. Brugt i `batterisag` (`js/data/hvorfor.js`) og `tvaers` (`js/data/strom.js`). Der er med vilje intet `volt:hjem`: Det ville røbe svaret i trin 5.
- **Ud:** `link` på kortene `ohm` (`strom:felt`) og `kwh` (`strom:moelle`) i `js/data/volt.js`.
- **Stien** sættes af `tegnSti()`, som også kaldes ved hvert trin: Trin 5 er "Derhjemme".
- **Folden "Udfordringer"** gør scenen lavere på tabletten på højkant. `toggle` og `startUdf` kalder derfor `centrerVindue()`, før kameraet stilles (også i `js/strom.js`).
- **Mærket ved klemmen** står under den og på én linje (`volt-linje`), når firkanten er fremme. Pilens "volt" er skjult, mens tråden er smeltet.

## Kortslutningen (laboratoriet, PR 4b)
- **Grænsen er ampere:** `SMELTER` (2,2) i `js/data/volt.js`, for watt pr. centimeter følger kun ampere. Det er 2,7 ohm med fire batterier, 2 med tre, 1,4 med to og 0,7 med ét. `bord.js` ser efter i hvert billede, så et ekstra batteri kan også smelte tråden.
- **Forløbet** (`brud` i `traad.js`): `smelt()` gør tråden hvid på 0,8 sekunder (`smelter()`), så går den over (`brudt()`), og kredsen er åben (`åben()`). Et glimt, 28 gnister (16 på tabletten, ingen med "reducer bevægelse"), og enderne falder og køler af. Gnisterne har samme slags materiale som elektronerne, så der kommer ingen ny shader.
- **Fingeren slipper klemmen,** når tråden smelter, og `sætOhm(x, volt)` standser klemmen lige ved grænsen, så ringene aldrig viser 12 ampere.
- **Advarslen** er `SMELTET` (en fast besked, `glemAdvarsel` fjerner den), og panelet viser `PANEL.smeltet`. "Ny tråd" ved hullet kommer efter 1,3 sekunder (`klarTilNy`). `ny({ glid: true })` lader klemmen glide til 6 ohm, før strømmen løber igen.

## Udfordringerne (laboratoriet, PR 4c)
- **Samme slags som i Strøm:** `startUdf`, `slutUdf`, `tegnUdf`, `udfBund`, `udfStatus` og `opdaterUdf` i `js/volt.js` og klasserne `.strom-udf` og `.strom-udf-fold` (`:is(#strom, #volt)` i `style.css`). Teksterne og tallene er `UDFORDRINGER` i `js/data/volt.js`. `tekst` er en funktion af det, man fandt (`fundet`: `{ antal, ohm }`).
- **Løst** er den først, når alt har været i ro i et halvt sekund (`iRo`). I `gloed` skal både trådens temperatur nu og den, den ender på (`trådGrader`), være over 600.
- **Ændres `OHM`, `SMELTER` eller `hvil`** (den halve ohm), skal løsningerne regnes efter: Testen skriver dem op for hver udfordring.
- **Gemt** i `js/fremgang.js` som `v-ampere`, `v-watt` og `v-gloed`.
- **Mærkerne** står under opgaven (`øverst` i `tegnMærker`). Er der ikke plads over et andet mærke, går de ved siden af. `sted()` giver tingene plads under opgaven.

## Elkedlen og cyklisterne (trin 5, PR 3b)
- **Hentningen:** `hjem.hent()` kaldes, når trin 3 starter, `forbered()` i trin 4, når intet har bevæget sig i et sekund (formerne på og shaderne lavet), og `åbn()` i trin 5. Hoppes der direkte til trin 5, hentes det dér med bjælken "Henter elkedlen …". Mangler filen, kommer de simple former.
- **Tæppet** har tilstandene `lukket`, `ind` (toner op), `venter` (på filerne) og `åben`. Bordet fra trin 1-4 skjules, når tæppet er helt oppe. Trykkes der på "Tænd elkedlen" før det, huskes trykket (`snart`).
- **Lyset** er egne tal (`L` i `hjem.js`) til de samme shadere, givet gennem `ekstra` i `lavMateriale`. De fælles tal i `lys.js` røres ikke, så intet skal stilles tilbage. Ændres shaderen, skal materialet have sit eget `navn`, ellers deler det program med bordets.
- **Cyklisterne:** Formens punkter ved, hvilken del de hører til (`aDel`, 0-9), og shaderen drejer delen om sit led. Ledene står også i `LED` i `lav_hjem.py`. Der er 20 faste pladser i ringen, og en cyklist kommer frem, når hans plads passerer elkedlens bagside set fra kameraet. 16,2 cm/s giver en ny plads hvert kvarte sekund.
- **Skyggen** er den samme form trykt flad ned i højden 0,13 fra lampen. `LessDepth` gør, at den er lige mørk, hvor delene ligger oven i hinanden. Elkedlens skygge på cyklisterne regnes som en keglestub i vertex-shaderen (`vSol`).
- **Træet og rummet** deles med bordet (`hentFælles` i `bord-blender.js`).

## Bordet "Derhjemme" (laboratoriet, PR 4a)
- **Skiftet:** `vælgBord('hjem' | 'kreds')` i `js/volt.js` går gennem tæppet i `hjem.js` (`åbn({ iLab: true, id })` og `luk`). `tegnValg()` viser knapperne, kortene og stien, der hører til bordet (`data-volt-ved`). Starter turen, er det altid Kredsløbet.
- **Tingene** står i `HJEMME` i `js/data/volt.js` (navn, watt og tekster). `cyklisterTil(id)` giver antallet og, hvor meget hver træder (`andel`): opladeren er én cyklist, der kører en tiendedel så hurtigt (watt er kraft gange fart). Skal et tal rettes, er det kun dér.
- **En ny ting** kræver: en linje i `HJEMME`, en gruppe og `KNAP`/`SKYGGE` i `ting.js`, former og lys på bordet i `lav_ting.py` (`PLADS` står begge steder) og navnet i `hentTing`.
- **Sluk** (`sluk()`): Cyklisterne ruller videre med 70 % af farten og forsvinder, når de er bag tingen set fra kameraet. Den første standser, når han er alene og foran. Med "reducer bevægelse" toner de væk, hvor de er. Strømmen (kuglerne) stopper med det samme.
- **Skift af ting** (`vælg(id)`): Tæppet går op på 0,3 sekunder, tingen skiftes i mørket (`stilTing`), og så er alt forfra. Det bagte lys på bordet skiftes i `L.bord.tPaere`.
- **Hentningen:** `ting.glb` og de to lys hentes først, når man vælger bordet i laboratoriet, ikke i turen. I alt under 0,5 MB på tabletten med elkedlen. Kommer de ikke inden 6 sekunder, bruges de simple former.
- **Lampen** lyser med 65 % på tingen, mens den er slukket (`LYS_SLUKKET`). I turen er der mørkt, til man har svaret.
- **Det, man selv finder:** Et tryk på skærmen får figuren i spillet til at hoppe.

## Tests
`atomlabTest.volt`: `tilstand()`, `ting()`, `lægI()`, `tagUd()`, `trykRing('før' | 'efter')`, `antal(n)`, `forfra()`, `plads(id)`, `rørPlads(i)`, `blender()`, `trin()`, `spol(sek)`, `vælgDel('lampe' | 'tråd')`, `glidTil(ohm)`, `kigInd()`, `udIgen()`, `inde()`, `hjem()` (trin 5 og bordet derhjemme), `tændElkedlen()`, `vælgBord(id)`, `vælgTing(id)`, `skiftTændt()`, `nyTråd()`, `startUdf(id)` og `udf()`. `tilstand()` har også `smelter` og `brudt`. Testen er `tests/volt.mjs`, og billederne tages med `tests/vaerktoejer/volt.mjs`.
