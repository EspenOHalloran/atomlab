# Prompt: Volt og ampere PR 4c (de tre udfordringer)

*Skrevet 1. januar 2027 efter PR 4b (kortslutningen og kortene). 4b blev delt, fordi læsningen alene fyldte 200.000 tokens. Go: weekendpakken (jeres ord 1. januar 2027). Kommer der svar på punkt X i `docs/ikke-afproevet.md`, så ret fundene først.*

> Spor Strøm og magneter, "Volt og ampere" PR 4c. Navngiv chatten "Volt · PR 4c: Udfordringerne". Opus, høj. Ny gren fra `origin/main`.
>
> **Læs kun dette:** `docs/kode/volt.md` (afsnittene "Varmetråden" og "Kortslutningen"), `js/volt.js` fra "Kameraet" til "Panelet" (ca. 400 linjer), `js/data/volt.js` med `grep -n "export"`, `js/strom.js` afsnittet "Udfordringerne" (ca. 85 linjer) og `smelter` i `tests/volt.mjs`. Ikke stilguiden, planen eller de andre filer i `js/volt/`.
>
> **Byg de tre udfordringer på bordet "Kredsløbet"** på samme måde som i Strøm (`startUdf`, `slutUdf`, `tegnUdf`, `udfBund`, `udfStatus`, `opdaterUdf`): en fold i venstre panel, opgaven øverst i scenen med det, der mangler, og `visFærdig`, når den er løst. Brug de samme klasser (`.strom-udf`, `.strom-udf-fold`): Skriv `:is(#strom, #volt)` foran i `style.css` i stedet for at lave nye. Data i `UDFORDRINGER` i `js/data/volt.js`. Tallene er regnet efter med `trådKelvin` og `SMELTER`:
>
> | | Opgaven | Start | Løst, når tråden er i ro, og | Kan løses med |
> |---|---|---|---|---|
> | a | Lav 1 ampere på to måder | 4 batterier, 12 ohm | ampere er 1 (± 0,05) med to forskellige antal batterier | 6 V og 6 ohm, 4,5 og 4,5, 3 og 3, 1,5 og 1,5 (klemmen falder i hak ved hver halve ohm) |
> | b | Få fire gange så mange watt (fra 1,5 til 6), med firkanten fremme | 2 batterier, 6 ohm | watt er 6 (± 0,3) | 4 batterier og 6 ohm, 2 og 1,5 ohm, 3 og 3,5 ohm |
> | c | Få tråden til at gløde med kun to batterier | 2 batterier, 12 ohm | højst to batterier, og tråden er over 600 °C | 3 ohm (705 °C) ned til 1,5 (1.370 °C). 1 ohm smelter den |
>
> - **Det, kortet siger:** (a) Ohms lov med de to måder, man selv fandt ("6 : 6 = 1 og 3 : 3 = 1"). (b) Følger løsningen: dobbelt så mange volt giver også dobbelt så mange ampere, 2 gange 2 er 4, eller en fjerdedel så lang tråd giver fire gange så mange ampere. (c) Den korte tråd bremser mindre, og varmen er samlet på et kort stykke.
> - **Det, der mangler:** (a) "1 af 2: 6 volt og 6 ohm. Nu med et andet antal batterier", (b) "Nu: 3 watt", (c) trådens temperatur i hele tiere ("Tråden er 300 grader varm").
> - **Smelter tråden undervejs,** går udfordringen videre med "Ny tråd". Det er meningen, at man kan opdage det i (c).
> - **✓ og ★:** `fremgang.løs('v-ampere')`, `v-watt` og `v-gloed` (samme nøgle som de andre opgaver, `docs/kode/gemte-data.md`), ★ i kortet (`stjerne` i `visFærdig`) og "2 af 3 ✓" på folden. Menuen viser stadig turen, ikke opgaverne.
> - **Plads til dem:** Knappen "Kig ind i tråden" går ud af venstre panel og bliver et link i kortet `gloed` (`link: { tekst, handling }` i `js/lag.js`). Sidder lampen der, så byt til varmetråden først, og brug `kig = { ur: 0 }`. Mærkerne i scenen skal stå under opgaven (`øverst` i `tegnMærker`, som i `js/strom.js`).
>
> **Til sidst:** skærmbilleder på telefon på langs og på højkant (opgaven må ikke dække ringenes tal), 5-6 tjek i `tests/volt.mjs`, `/faktatjek` af kortenes tekster (kun regnestykker), `node tests/koer-alle.mjs --ændret`, dokumenterne, `/faerdig`, PR og merge. Skriv prompten til PR 5 (links og eftersyn) ud fra drejebogens afsnit 9. **PR 5 kræver jeres go.**
