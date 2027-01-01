# Prompt: Volt og ampere PR 4b (udfordringerne, kortslutningen og kortene)

*Skrevet 1. januar 2027 efter PR 4a (de to borde). Go: weekendpakken ("Ja, start Liv PR 3 og kør resten af pakken", jeres ord 1. januar 2027). Trin 3-5 og bordet "Derhjemme" er ikke prøvet på Tab A11, da prompten blev skrevet: Kommer der svar på punkt X i `docs/ikke-afproevet.md`, så ret fundene først.*

> Spor Strøm og magneter, "Volt og ampere" PR 4b. Navngiv chatten "Volt · PR 4b: Udfordringerne og kortslutningen". Opus, xhigh. Ny gren fra `origin/main`.
>
> **Læs kun dette** (PR 4a brugte 200.000 tokens på at læse, før der blev bygget): `docs/kode/volt.md`, `js/volt.js` fra "Handlingerne" til "Panelet", `js/volt/traad.js`, `js/data/volt.js`, `docs/drejebog-volt.md` afsnit 6 og "Jeres svar" nr. 5, og i `tests/volt.mjs` funktionerne `åbn`, `pc` (fra "Laboratoriet") og `derhjemme`. Ikke `hjem.js`, `cyklist.js`, `lav_*.py` eller hele stilguiden. Resten med `grep`. Udfordringer i et laboratorium findes i Strøm og magneter (`grep -n "udf" js/strom.js js/data/strom.js`): Brug den samme udgave.
>
> **Byg (kun bordet "Kredsløbet", ingen ny grafik fra Blender):**
> 1. **Tre udfordringer** (drejebogens afsnit 6): (a) 1 ampere på to måder (6 volt og 6 ohm, og fx 3 volt og 3 ohm eller 4,5 volt og 4,5 ohm), (b) fire gange så mange watt, (c) få tråden til at gløde med kun to batterier (gør den kortere). Regn efter, at de kan løses med de ohm, klemmen kan nå. Et klaret forsøg får "✓" og en ★ i kortet (stilguiden B16), og stjernerne gemmes (`docs/kode/gemte-data.md`).
> 2. **Kortslutningen:** Klemmen kan trækkes under 4 ohm (`OHM.mindst` i `js/data/volt.js`, `traad.js`). Aftalt med jer: en klar advarsel, der også siger hvorfor (rigtige batterier kan blive så varme, at man brænder sig, og nogle typer kan gå i brand). Teksten faktatjekkes. Udfordring (c) kræver måske ohm under 4, så find grænsen mellem "gløder" og "kortslutning" først. Ordet "kortslutning" skal i Ordbogen.
> 3. **To kort:** "Hvordan ved vi det?" (Georg Ohm, 1827) ved Kredsløbet og "Hvad er en kilowatt-time?" ved Derhjemme (`KORT` og `KORT_HJEM`). Så har de to borde fire og tre spørgsmål, og der er ikke plads til flere.
> 4. **Budgettet:** Venstre panel ved Kredsløbet har fem valg med lampen og seks med varmetråden. Kommer udfordringerne i panelet, skal noget ud (fx "Kig ind i tråden" over i kortet om den glødende tråd). Højre panel har to tal, og det skal det blive ved med.
>
> **Filer, du ikke må røre:** `js/liv/` og Solsystemet, hvis de sessioner stadig kører.
>
> **Til sidst:** wow-runde (kortslutningen: tråden bliver hvid og knækker lyset?), `/faktatjek`, `node tests/koer-alle.mjs --ændret`, dokumenterne, `/faerdig`, PR og merge. Skriv prompten til PR 5 (links og eftersyn) ud fra drejebogens afsnit 9.
