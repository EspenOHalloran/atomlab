# Prompt: Volt og ampere PR 3 (derhjemme)

*Skrevet 1. januar 2027 efter PR 2. **Startes først, når I har set PR 2 på Tab A11 og sagt go.***

> Spor Strøm og magneter, "Volt og ampere" PR 3. Navngiv chatten "Volt · PR 3: Derhjemme". Opus, xhigh. Ny gren fra `origin/main`.
>
> **Læs:** docs/lige-nu/strom.md, docs/kode/volt.md, docs/plan-volt.md (valgene), docs/drejebog-volt.md afsnit 1, 5 (trin 5 og "Det så du") og 8, docs/fakta-volt-og-ampere.md afsnit 3 og 4, brugerens svar på prøven af PR 2 (punkt X i docs/ikke-afproevet.md), docs/stilguide.md B og docs/tjeklister/e-animation-grafik-kamera.md. Resten med `grep`: PR 2 brugte over 200.000 tokens på at læse, før den byggede.
>
> **Først:** Ret det, brugeren fandt i prøven af PR 2. Gælder det alle forløb, så sig det.
>
> **Byg:**
> 1. **Elkedlen og cyklisten** i Blender som et nyt, lille bord i sin egen fil (højst 0,6 MB på tabletten). Hent det under trin 3, ikke ved indlæsningen. Cyklisten er én model, der gentages 20 gange i samme tegnekald.
> 2. **Trin 5 (derhjemme)** med det andet gæt: 2, 20 eller 200 cyklister. Svaret må ikke kunne ses på forhånd.
> 3. **Den hele kernesætning, kortere end drejebogens** (aftalt med brugeren: alle fire ord på én gang er meget). Foreslå to udgaver, anbefalingen først.
> 4. **Teksten om stikkontakten** skal gennem `/faktatjek`.
>
> **Pas på:** `ANTAL_TURE` ændres ikke. Nye shadere laves i ro (`forbered` i `js/volt/inde.js` er mønstret), og indlæsningen på Tab A11 må ikke blive længere. `tests/volt.mjs` tjekker, at turen har fire trin og ét gæt: Ret det.
>
> **Blender:** `python3 -m venv <scratchpad>/bl && <scratchpad>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow`. Billeder på ét ark: `node tests/vaerktoejer/volt.mjs <størrelse> <scener>`.
>
> **Til sidst:** wow-runde, `/faktatjek`, `node tests/koer-alle.mjs --ændret`, dokumenterne, `/faerdig`, PR og merge. Skriv prompten til PR 4.
