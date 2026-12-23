# Prompt: Bohrs bog, brevene og drejebogen

**Brugt 23. december 2026.** Drejebogen er skrevet, og næste er [B1](prompt-bohr-2.md). Punkt 1 (brevene) mangler stadig, fordi Princetons side var lukket.

*Skrevet 23. december 2026 af sessionen "Bohr: fakta og drejebog", som stoppede ved ca. 250.000 tokens, da faktagrundlaget var færdigt. Spor Videnskabsfolkene. **Model: Opus. Effort: xhigh** (i stedet for Fable). Kun dokumenter, ingen kode. Jeres go 23. december 2026: Bohrs bog med uenigheden med Einstein og brevene.*

Navngiv chatten "Videnskabsfolkene · Bohr: drejebog". Ny gren `claude/bohr-drejebog-2` fra `main`.

## Læs (og ikke mere, så samtalen holder sig lille)
- **[fakta-videnskabsfolk/bohr.md](fakta-videnskabsfolk/bohr.md)** hele filen. Afsnit 9 er forslagene til drejebogen.
- [drejebog-oersted.md](drejebog-oersted.md) som mønster for formen (afsnit 1-8, 11, 13, 15 og 16).
- [stilguide.md](stilguide.md) del B og C, og afsnit 3 i [plan-videnskabsfolk.md](plan-videnskabsfolk.md) (de fem lag).
- [erfaringer/fakta-faelder-videnskabsfolk-2.md](erfaringer/fakta-faelder-videnskabsfolk-2.md) (Einstein til Bohr).
- Med `grep`: "Elektronens trin" i [kode/lys.md](kode/lys.md), turen i "Atomets toner" i [plan-kvante-forloeb-2-3.md](plan-kvante-forloeb-2-3.md), og `Sammenfiltring` i [drejebog-kvantefysik.md](drejebog-kvantefysik.md) og [koereplan.md](koereplan.md). `fakta-kvantefysik.md` er stor og behøver ikke læses.

## Lav
1. **Brevene** (faktafilens afsnit 5): Find den tyske tekst til 2. maj 1920, januar 1923 og 4. december 1926. **Princetons side er åben, men viser ikke brevene mere** (kun en betalingsdatabase), så brug ikke tid på den. Prøv artikler på arxiv.org, der citerer brevene på tysk (fx om EPR's forhistorie), med `WebSearch` og `grep`. Findes ordlyden ikke i en god kilde, så gengiv brevene med vores egne ord uden citationstegn, og stil det som et spørgsmål til brugeren: *Niels Bohr Collected Works* bd. 3 kan lånes gratis på archive.org med en konto, og et billede af siden med brevet er nok. Bekræft om muligt `original` i `einsteinTerninger` i `js/data/citater.js` (en fejl meldes, koden røres ikke).
2. **Det, der står "Usikker" i faktafilen,** og som drejebogen bruger: slås op eller udgår (Evans og helium i 1913, sporvognen, tavlen, Mermin, "musicality" på tysk). `nbarchive.dk`, `history.aip.org` og `cds.cern.ch` var lukkede. Bed kun om dem, der skal bruges.
3. **`docs/drejebog-bohr.md`** med de 16 afsnit som Ørsteds: forsiden, turen (3-4 trin, højst to gæt), gåden, bogen selv, "Om Bohr", links begge veje og byggetrin med én PR pr. trin. Ét wow og en kort kernesætning.
   - **Uenigheden med Einstein skal med** og være ærlig: Einstein troede godt på, at kvantefysikken virkede. Forsøgene udelukkede den slags forklaring, han håbede på, men gav ikke Bohr ret i alt.
   - **"Bogen selv"** kan ikke vise siderne fra 1913 (beskyttet til og med 2032). Find en form uden foto: vores egen tegning af ringene, korte citater og brevene i vores egen opsætning.
   - **Bells forsøg:** Afgør, om spillet med svarsedlerne (faktafilens afsnit 8) bor i bogen, og 3D-forsøget i Kvantefysik. Skriv hvorfor.
4. **`docs/prompt-bohr-2.md`:** prompten til første byggetrin, med hvilke filer den ejer.

## Regler
- Valgene skrives sidst i drejebogen som spørgsmål, brugeren kan forstå uden at have læst den, hver med din anbefaling, og tydeligt mærket "ubesvaret". De samme spørgsmål skrives i færdig-beskeden til orkestratoren. Vent ikke på svar, før dokumenterne merges.
- Skrifterne til 1900-tallets bøger er Old Standard TT og findes allerede (`SKRIFT_1900` i `js/data/opdagelser.js`). Spørgsmålet på den grå ryg er "Hvorfor falder elektronen ikke ind i kernen?" og er foreløbigt.
- Send aldrig projektets eller brugerens navn til andre netsider. archive.org's søgning inde i lånebøger svarer 403 og skal ikke omgås.
- Rettes til sidst efter merge af `main`: sporets fil, planen og linjen om Bohr i [plan-fable.md](plan-fable.md). `git fetch` og `curl` skal have `</dev/null` og en `timeout`.
