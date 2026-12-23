# Prompt: Ørsted Ø3, turens trin 3-4, "Det så du" og laboratoriet

*Skrevet 23. december 2026 efter Ø2 (spor Videnskabsfolkene). Tredje af seks byggetrin (Ø1-Ø6, [drejebogens](../drejebog-oersted.md) afsnit 15). Mellemstor opgave, én PR.*

**Model og effort:** Opus, effort høj. **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. Jeres go 23. december 2026: "Det er fine valg, byg bare videre på Ørsted".

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Ørsted Ø3: Turen, trin 3-4". Tjek først i `origin/main`, at Ø3 ikke er lavet (`git show origin/main:js/data/forloeb/oersted.js | grep "id: '"`: der må kun være `kreds` og `kasser`). Gren: `claude/oersted-o3`.
>
> Byg Ø3 fra `docs/drejebog-oersted.md`: trin 3 "Glas, træ og sten", trin 4 "Under nålen", "Det så du" og resten af laboratoriet. Ikke gåden (Ø4) eller siderne.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 3, 5, 14 og 15, `docs/kode/opdagelser-oersted.md` (Ø2), faktafilens afsnit 2 og 7 (`docs/fakta-videnskabsfolk/oersted.md`), `docs/stilguide.md` B (B4, B9, B13, B14, B16, B17, B20) og tjekliste D, E og F. Læs hele `js/bog/oersted.js` og `js/data/opdagelser/oersted.js` (de er små).
>
> Det, der skal laves:
> 1. **Trin 3** (gæt med tre svar, drejebogens tekster): Fem ting ved kanten med navne på (glas, træ, metal, vand og sten). De trækkes ind mellem tråden og nålen, er halvgennemsigtige, og nålen bliver stående på 45°. Færdig efter tre ting, eller når to ligger oven på hinanden. Pladen af metal er kobber. Mens man gætter, må intet røbe svaret (B13).
> 2. **Trin 4** (gæt med tre svar): Tråden trækkes ned under nålen og ses stiplet på vejen. Nålen svinger gennem nord og over til 45° mod øst. Fysikken er den samme med modsat fortegn (kun importeret fra `js/data/strom.js`). Skriv, at minus stadig er mod nord.
> 3. **"Det så du"** med drejebogens rigtige tekster (kernesætning i du-form uden ringen, hvorfor og betydning). **Tjek telegrafen først** (`/faktatjek`, faktafilen afsnit 5). Holder den ikke, så behold den om Schweiggers apparat fra Ø2.
> 4. **`VEJE`:** Turen er hel, så sætningen "Turen er kun halv færdig" ud. Resten af bogen er stadig på vej, til Ø4 er lavet: Sig det kort og ærligt. "Find formen ›" kommer af sig selv med Ø4.
> 5. **Laboratoriet:** "Tråden" får over, under, til siden og på tværs (på tværs står nålen stille: det er det, man selv finder, så ingen tekst nævner det), "Ting imellem" (også en jernplade) og "Andre nåle" (magnet, messing og glas). Med tre kapitler kommer kapitelknapperne (`hs-kapitler`, se `fri` i `js/bog/newton.js`). Se efter, at knapperne kan være på 844×390.
> 6. **Tests:** Node: vest over, øst under, ingen ændring med de fem ting, stille på tværs. Browser: træk, telefon på langs og `ROLIG`. Ret Node-testen af Ø2's tekster (den kræver to trin uden gæt).
>
> Afslut med `/faerdig`, Ø3 i `docs/kode/opdagelser-oersted.md`, kryds i drejebogens afsnit 15, status i sporets fil og `docs/prompt-oersted-5.md` (Ø4, effort xhigh). Commit, PR og merge.

## Husk
- **Tegn aldrig en ring om tråden,** heller ikke som glød eller et glimt: Det er gådens svar (Ø4).
- Skriv altid, hvor **minus** sidder, når nålen drejer mod vest eller øst. Skriv "kraften", ikke "magnetfeltet".
- "Intet kan stoppe den" er forkert: Jern kan ændre den. Det står i `mere` i trin 3.
- Ligger det glødende skær oven på nålen, bliver den røde ende hvid. Brug de to lag i `skær`.
- Er lærredet højere end bredt, ligger batteriet under kompasset (`geoHøj`). De fem ting og den nye plads til tråden skal prøves begge veje.
- En ny tur ændrer `js/data/forloeb/`, så `--ændret` vælger næsten alle tests (ca. 30 min). Kør `opdagelser`, `karrusel`, `forloeb` og `forloeb-plads` først.
