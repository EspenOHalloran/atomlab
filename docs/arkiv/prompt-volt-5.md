# Prompt: Volt og ampere PR 5 (links og eftersyn)

*Kørt 2. januar 2027, alt er lavet undtagen målingen på Tab A11.*

*Skrevet 2. januar 2027 efter PR 4c (udfordringerne). **Kræver jeres go,** og helst efter prøven på Tab A11 (punkt X i `docs/ikke-afproevet.md`), så fundene kan rettes i samme omgang.*

> Spor Strøm og magneter, "Volt og ampere" PR 5, den sidste. Navngiv chatten "Volt · PR 5: Links og eftersyn". Opus, høj. Ny gren fra `origin/main`. Er der svar på punkt X, så ret fundene først.
>
> **Læs kun dette:** `docs/kode/volt.md`, afsnit 2 og 9 i `docs/drejebog-volt.md`, `js/data/volt.js`, `js/gaa.js` og `docs/tjeklister/e-*.md` (ydelsen). Resten med `grep`. Læs ikke `js/volt.js` hel: den er på over 50 KB.
>
> **1. Links begge veje.** Ud: Turens slutkort går til `#batteri` og `#strom`, og kortene har ingen links. Ind: Ingen del linker til `#volt` endnu. Foreslå 3-5 links, hvor spørgsmålet selv dukker op, og få dem godkendt, før de bygges. Kandidater:
> - Batteriet: et kort om spænding eller strøm → "Hvad er volt og ampere?" (`volt`).
> - Strøm og magneter: kortet, hvor ampere nævnes første gang → `volt`.
> - Volt: kortet `ohm` (kompasnålen) → `strom:felt`, hvor nålen kan prøves. Brug `gaa` i linket (`js/lag.js`). `kort()` i `js/volt.js` sender `link` videre.
> - Skal et link kunne gå direkte til bordet "Derhjemme" (`volt:hjem`), så lav det i `js/gaa.js` på samme måde som `strom:felt`.
> - Batteriets filer kan have en anden ejer (se `docs/lige-nu.md`). Spørg først.
>
> **2. Eftersyn.** Alle størrelser (`node tests/vaerktoejer/volt.mjs <størrelse>`, kun de scener, der kan gå galt: `watt4`, `labtraad`, `udfwatt`, `udfsmelt`, `labspil`), højst fire scener ad gangen, ellers når kameraet ikke frem, før billedet tages. Tab A11: indlæsning, turen ind i ledningen og trin 5 (`?maal#volt`).
>
> **3. Wow-runden** for hele delen (stilguiden): Hvad husker han bagefter, og hvad er det kedeligste sted?
>
> **Til sidst:** tjek i `tests/volt.mjs` for hvert link, `/faktatjek` af nye tekster, `node tests/koer-alle.mjs --ændret`, dokumenterne, `/faerdig`, PR og merge. Delen er så hel: Flyt planens status til `docs/arkiv/`, og opdater `docs/lige-nu.md`.
