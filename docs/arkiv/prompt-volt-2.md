# Prompt: Volt og ampere PR 2 (bremsen og watt)

*Skrevet 31. december 2026 efter PR 1. **Startes først, når I har set PR 1 på Tab A11 og sagt go.***

> Spor Strøm og magneter, "Volt og ampere" PR 2. Navngiv chatten "Volt · PR 2: Bremsen og watt". Opus, xhigh. Ny gren fra `origin/main`.
>
> **Læs:** docs/lige-nu/strom.md, docs/kode/volt.md, docs/plan-volt.md (valgene), docs/drejebog-volt.md afsnit 4, 5 (trin 3 og 4), 7 og 8, docs/fakta-volt-og-ampere.md afsnit 2 og 3, brugerens svar på prøven af PR 1 (punkt V i docs/ikke-afproevet.md), docs/stilguide.md A-C og docs/tjeklister/e-*.md. Koden i `js/volt/bord.js` og `js/volt.js`. Resten med `grep`.
>
> **Først:** Ret det, brugeren fandt i prøven af PR 1. Gælder det alle forløb, så sig det.
>
> **Byg:**
> 1. **Varmetråden** i stedet for lampen: 15 cm tynd tråd mellem to messingstolper med en klemme, man kan trække i (Blender). Den følger Ohms lov (`ohmsLov` findes i `js/data/volt.js`).
> 2. **Trin 3 (ohm):** turen ind i ledningen og varmetråden. Bordet og ledningen vises ikke samtidig: De toner over i hinanden. Med "reducer bevægelse" toner kameraet i stedet for at flyve.
> 3. **Trin 4 (watt):** firkanten over bordet, så høj som volt og så bred som ampere. Hver rude er 1 watt.
> 4. Slutningen er stadig foreløbig. Den hele, kortere kernesætning kommer i PR 3.
>
> **Pas på:** `ANTAL_TURE` ændres ikke (det er den samme tur, der bliver længere). `tests/volt.mjs` tjekker, at teksterne ikke nævner ohm: Ret det tjek. Tabletten henter højst 0,6 MB pr. bord. Shaderne laves, før kameraet flyver. Svaret på et gæt må ikke kunne ses på forhånd.
>
> **Blender:** `python3 -m venv <scratchpad>/bl && <scratchpad>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow`. Bag i en kopi af `billeder/volt`, `billeder/strom` og `billeder/blender_faelles.py` (ca. 7 minutter i fuld kvalitet).
>
> **Til sidst:** wow-runde, `/faktatjek`, `node tests/koer-alle.mjs --ændret`, dokumenterne, `/faerdig`, PR og merge. Skriv prompten til PR 3.
