# Prompt: Volt og ampere PR 1, resten

*Skrevet 31. december 2026 af sessionen, der byggede første halvdel og stoppede ved grænsen på 350.000 tokens. Alt er pushet på grenen `claude/volt-1`. Der er ingen PR endnu, og intet er på `main`.*

> Spor Strøm og magneter, "Volt og ampere" PR 1, resten. Navngiv chatten "Volt · PR 1b: Færdiggør bordet". Arbejd på den gren, der findes: `git fetch origin && git checkout claude/volt-1`, og merge `origin/main` ind. Opus, xhigh. Vinduet går hurtigt, så læs kun det her:
>
> **Læs:** docs/plan-volt.md (valgene), docs/drejebog-volt.md afsnit 5 (trin 1-2) og 8, docs/prompt-volt-1.md ("Du ejer", "Pas på", "Test" og "Til sidst"), og koden i `js/volt.js`, `js/volt/bord.js`, `js/volt/lys.js` og `js/volt/bord-blender.js`. Slå op med `grep` i docs/tjeklister/d-ny-del.md og docs/stilguide.md, når noget er i tvivl. Læs ikke `js/strom.js`, `billeder/blender_faelles.py` eller docs/erfaringer/blender.md hele.
>
> **Det, der er lavet og set på pc (1280×800, fire billeder):** fysikken (`js/data/volt.js`), turens tekster (`js/data/forloeb/volt.js`), modellen (`billeder/volt/lav_bord.py`, kun bagt med `--hurtig`), bordet, turen, laboratoriet, sektionen, hjælpen, menukortet, CSS og registreringen i `skaerme.js`, `main.js`, `paneler.js` og `forloeb/liste.js`. Ingen fejl i konsollen.
>
> **Set på billederne, skal rettes:**
> 1. Rumstøvet svæver i værelset: `visRumstøv(false)` i `start` og tilbage i `stop` (se, hvordan de andre dele gør).
> 2. Den hvide pil brænder ud i gløden. Gør den mørkere, og ton den væk i trin 2 (dér fylder den bunden af billedet).
> 3. Sløret om pæren er for stort og lyst i trin 2 (`skær` og `sky` i `bord.js`). Ringene og kuglerne skal stå skarpt.
> 4. Den gule ring om batteriet er for stor og går hen over navnet. Batteriet er langt og smalt, så brug en mindre ring eller en oval, og sæt navnet fri af den.
> 5. Med ét batteri kan man næsten ikke ane bordet. Lidt mere nattelys (`uNat`, `RUM_NAT`), så formerne kan anes koldt, men stadig "næsten sort".
> 6. Toplinjen mangler stien, hvis `tests/sti.mjs` kræver den (`visSti`).
>
> **Ikke prøvet endnu:** træk og tryk med mus og finger, trin 2 efter trykket, slutkortet, telefon og tablet, nødløsningen (`?bord=gammel`, og filen holdt tilbage), om kuglerne kan tælles, og ydelsen.
>
> **Mangler:**
> - **Bag i fuld kvalitet:** `python3 -m venv <scratchpad>/bl && <scratchpad>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow` (ca. 1 minut), og så `<scratchpad>/bl/bin/python billeder/volt/lav_bord.py alt` i baggrunden. Tabletten må højst hente 0,6 MB i alt (`bord-lille.glb` er 355 KB, og dertil kommer træet og rummet fra `billeder/strom/`). Er det for meget, så gør ringen, gavlene og fatningen lettere. Skriv `billeder/volt/KILDER.md`.
> - **Wow-runden:** Sammenlign ét og fire batterier før og efter, og forbedr mindst én gang.
> - **Billedet til Ture-kortet** `billeder/ture/volt.jpg` (se `billeder/ture/KILDER.md`), `ANTAL_TURE`, listen `DELE` og tjekket "alle dele i Elektricitet" i `tests/karrusel.mjs`. Søg også efter `'strom'` i `tests/lag.mjs`, `tests/skaermliste.mjs`, `tests/sti.mjs` og `tests/koer-alle.mjs`, som har lister over delene.
> - **Test** `tests/volt.mjs` (5-10 tjek, står i prompt-volt-1.md), og linjer for de nye filer i `tests/koer-alle.mjs`. `node tests/koer-alle.mjs --ændret`.
> - **`/faktatjek`** på alle tekster i `js/data/volt.js` og `js/data/forloeb/volt.js`. Nye påstande, der ikke står i faktafilen: Volta og det første batteri i 1800, Ampère, "et stik har mindst to ben" og "V og A står på næsten alt med et stik eller et batteri". Volt og ampere skal pege på *spænding* og *strøm* i Ordbogen.
> - **Dokumenterne til sidst** (docs/kode/volt.md, docs/kode.md, docs/lige-nu/strom.md, docs/lige-nu.md, docs/ikke-afproevet.md og prompten til PR 2), så `/faerdig`, PR og merge.
>
> **Billeder:** `python3 -m http.server 8765 &` og `node tests/vaerktoejer/volt.mjs pc|tablet|tablet-hoej|telefon|telefon-hoej [et to tre fire flyver gaet tryk lab labtaet]` (fire scener tager ca. 35 sekunder).
>
> **Samtidig kører "Småting · Hakkene del 2"** (js/kvante/, js/blender/hent.js, js/kosmos/, Neptuns åbning). Rør ikke de filer.
>
> **Når du er færdig,** så skriv til orkestratoren: linket med `?maal` til Tab A11, 3-5 korte ting, brugeren skal se efter, og hvad der ikke er afprøvet.
