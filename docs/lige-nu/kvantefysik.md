# Spor: Kvantefysik (ny del i verdenen Atomer)

*Startet 20. november 2026 (jeres go 19. november 2026: Kvantefysik forløb 1 rykkes frem før Lys og farver, [koereplan.md](../koereplan.md) punkt 7). Drejebogen er [drejebog-kvantefysik.md](../drejebog-kvantefysik.md) med [Opus' noter (E7)](../fable/E7-kvantefysik-noter.md). Koden står i [kode/kvante.md](../kode/kvante.md) og [kode/kvante-2.md](../kode/kvante-2.md). Højst ca. 5 KB.*

**Kernesætningen (delen):** "En elektron breder sig som en bølge, men bliver altid fundet ét sted som en hel partikel. Bølgen bestemmer chancen for hvor." **Det første wow:** striberne, der kommer frem af prikker, der lander tilfældigt. **Noget, man selv finder:** fodbolden i "Større …" giver kun to striber (PR 3).

## Valgene (valgt af orkestratoren 2026-11-20, kan ændres af jer)
- Id `kvante`, titlen "Kvantefysik", tredje del i Atomer efter Det periodiske system, status "prøve", et tegnet ikon (prikker i striber).
- "Skyd" virker, mens knappen holdes nede, og det går hurtigere og hurtigere. Et kort tryk skyder ét skud (tastaturet fem).
- Modellen er cos²·sinc² med d = 4a (7 striber i den brede bunke), og prikkerne trækkes med et fast frø, så testen kan regne på mønstret.
- Gåde-kortet får ingen egen 3D-scene: lyset på skinnen og en knap til bænken, som Livets begyndelse (G4e).
- Sammenfiltring venter på forløb 4 (jeres svar 5 i drejebogen og E7 punkt 6), ikke et kort i forløb 1.
- **Sammenfiltring får mere plads (jeres ønske 30. november 2026, ordret: "Kan vi gøre begge dele? Jeg tænker det er noget der kunne være rigtig interessant og flot med noget lækker 3d arbejde."):** (1) Sammenfiltring får sit eget trin i forløb 4 igen (to sammenfiltrede partikler: svarene passer altid sammen, men man kan ikke bestemme sit eget svar og derfor ikke sende en besked), ikke kun et "Hvorfor?"-kort. (2) Sammenfiltring får desuden **sit eget forløb med flot 3D** (Einsteins "spøgelsesagtige fjernvirkning", gerne med link til Einsteins bog), og om det også bliver et Gåde-kort, afgøres i drejebogen. Ærligheden er det svære: intet signal går hurtigere end lyset, og "partiklerne taler sammen" er forkert. Første skridt er et faktagrundlag og en drejebog (Opus xhigh i stedet for Fable, kun dokumenter, kan laves på forhånd), så jeres svar, så bygningen efter forløb 2-3 med sit eget go.
- Et go før hver PR (DESIGN.md), og orkestratoren får en kort besked efter hver.

## Forløb 2 og 3 (jeres go 2. december 2026)
Planen er [plan-kvante-forloeb-2-3.md](../plan-kvante-forloeb-2-3.md) med alle anbefalingerne (svarene står under "Jeres svar" dér): forløb 2 bygges nu, og Kvantefysik bygger trappen (hydrogen), som Lys' kort genbruger, forløb 3 først, den korte kernesætning for forløb 2, ingen energistige i Værkstedet nu ([ideer.md](../ideer.md)), og farveskyderen går ud i ultraviolet (lilla, "kan ikke ses"). Effort xhigh er tilladt. Fem PR'er:
1. ✅ **B1 "Bakken"** (2. december 2026, [arkivet](../arkiv/historik/kvantefysik.md)).
2. ✅ **B2 turen "Gennem bakken"** og linkene (2. december 2026): se "Senest lavet".
3. **T1-T3 "Atomets toner"**: ✅ T1 strengen og trappen og ✅ T2 dalen (3. december 2026), så T3 turen.

## Senest lavet
B1, B2, T1, rettelse 1 efter prøven og "To steder" er flyttet til [arkiv/historik/kvantefysik.md](../arkiv/historik/kvantefysik.md).
**T2 "Dalen" (3. december 2026, Opus høj, koden i [kode/kvante-2.md](../kode/kvante-2.md)):** Skyderen "Skyens størrelse" nederst i venstre panel klemmer skyen på det nederste trin eller breder den ud. Imens toner strengen og lyset ud, kameraet går tæt på atomet og trappen, og måleren "Elektronens energi" står ved siden af (til venstre på et bredt billede, øverst på et smalt): kurven E(a) = 13,6 eV · ((a₀/a)² − 2a₀/a) med bunden ved "Trin 1", en prik for skyen lige nu og to søjler (bevægelse op, kernens træk ned). Tæt på bunden falder skyderen på plads (0,053 nm). Alt andet får skyen tilbage til bunden og strengen og lyset frem igen. "Ærligt talt": En klemt sky er ikke et trin, måleren viser energien i gennemsnit. Faktatjek nederst i [faktatjek-toner.md](../fakta-kvantefysik/faktatjek-toner.md). Test `kvante-dal` (9 tjek). Valgene står i planens "Status".

## Næste
**Prøven af forløb 3** med jeres søn (planen afsnit 7), og samtidig: **T3 turen "Atomets toner"** (forløb 2, ny session, Opus, effort høj). Prompten står i [planen](../plan-kvante-forloeb-2-3.md) afsnit 8. Turens trin 4 bruger dalen (`sætSky`, `dal()` i `js/kvante-toner.js`, se planens "Status" under T2: den gule ring og et træk i selve skyen er ikke lavet). Husk også ordet `energitrin`, linket fra Værkstedet og den nye fælde om cæsium i opsamlingen.
**Til sporet Forløb (orkestratoren 28. november 2026):** De gule gæt (under `#kvante` i style.css) kan blive fælles for alle ture, når sporet Forløb finder den fælles markering for spørgsmål. Feltet `mere` under Så findes nu i klodsen for alle.
**Kan tjekkes senere:** Feynmans egen tekst om det svage lys (forelæsningerne bind III, afsnit 1-6) kunne ikke åbnes fra miljøet. Åbner I den i en browser, kan "Ærligt talt" få et kort citat.

## Spørgsmål til jer
Ingen lige nu. Valgene i B1 og B2 (fx at modellen beholder den enkle formel, og at turen starter selv) står i planens "Status" og kan ændres af jer.
