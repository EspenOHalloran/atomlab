# Prompt: Volt og ampere PR 4 (laboratoriet)

*Skrevet 1. januar 2027 efter PR 3b (trin 5). Venter på jeres go. Trin 3-5 er ikke prøvet på Tab A11, da prompten blev skrevet: Se efter svar på punkt X i `docs/ikke-afproevet.md`, og ret fundene først.*

> Spor Strøm og magneter, "Volt og ampere" PR 4. Navngiv chatten "Volt · PR 4: Laboratoriet". Opus, xhigh. Ny gren fra `origin/main`.
>
> **Læs kun dette:** `js/volt.js` hele, `js/volt/hjem.js`, `js/data/volt.js`, `docs/kode/volt.md`, `docs/drejebog-volt.md` afsnit 6, 7 og "Jeres svar", `docs/plan-volt.md` (valgene), `docs/fakta-volt-og-ampere.md` afsnit 3 og 6 og `tests/volt.mjs`. Resten med `grep`. Hent kun den gren, du skal bruge (`git fetch origin main`): at hente alle grene tog over to minutter.
>
> **Byg:**
> 1. **To borde i laboratoriet:** "Kredsløbet" (det, der er) og "Derhjemme" (elkedlen fra trin 5, `js/volt/hjem.js`, som kan tændes og slukkes frit). Skiftet går gennem tæppet (`åbn` og `luk`). `hjem.js` mangler "sluk": Cyklisterne sætter farten ned og kører om bag elkedlen igen, og vandet køler af.
> 2. **Flere ting derhjemme, målt i cyklister:** telefonoplader (10 watt, en tiendedel cyklist), spilcomputer (ca. 400 watt, 4) og elkedel (2.000 watt, 20). Lynladeren til en elbil (drejebogens 150.000 watt og 1.500 cyklister) er ikke slået op: Slå den op først, og vis den som et tal, ikke som 1.500 figurer. Opladeren og spilcomputeren laves i Blender (`lav_hjem.py`), højst 0,6 MB i alt for `hjem`-filerne på tabletten.
> 3. **Tre udfordringer** fra drejebogens afsnit 6: 1 ampere på to måder, fire gange så mange watt, og få tråden til at gløde med kun to batterier (gør den kortere).
> 4. **Kortslutningen** (under 4 ohm, `OHM.mindst`) med en klar advarsel, og ordet i Ordbogen.
> 5. **Kortene:** "Hvordan ved vi det?" (Georg Ohm, 1827), "Hvorfor er stikkontakten farlig?" (teksten står i trin 5) og "Hvad er en kilowatt-time?". Budgettet for lag 1 i `docs/retning.md` gælder: Sig, hvad der flytter ned eller ud.
>
> **Til sidst:** wow-runde, `/faktatjek`, `node tests/koer-alle.mjs --ændret`, dokumenterne, `/faerdig`, PR og merge. Skriv prompten til PR 5 (links og eftersyn).
