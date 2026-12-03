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
3. **T1-T3 "Atomets toner"**: ✅ T1 strengen og trappen (3. december 2026), så T2 dalen og T3 turen.

## Senest lavet
B1 "Bakken", rettelse 1 efter prøven og "To steder" er flyttet til [arkiv/historik/kvantefysik.md](../arkiv/historik/kvantefysik.md).
**T1 "Strengen og trappen" (3. december 2026, Opus høj, koden i [kode/kvante-2.md](../kode/kvante-2.md)):** Den tredje scene, "Atomets toner" i listen (uden tur før T3). Bagerst en lysende streng, som en motor ryster: Den regnes som en rigtig streng og svinger sig op ved 1, 2 og 3 buer (tonen falder på plads tæt på), ellers rokker den kun lidt. Forrest hydrogenatomet som en sky af prikker og trappen med trinene i de rigtige forhold (`js/kvante/trappe.js`, som Lys kan genbruge). Lampen med farveskyderen fra rødt ud i ultraviolet (lilla med streger, "kan ikke ses"): Kun 121,6 og 102,6 nm løfter fra trin 1, ellers går lyset igennem og rammer skærmen. Elektronen falder af sig selv via trin 2 og sender lys ud i springets farve (4 → 2 blågrønt, 5 → 2 blåt). Knapperne løfter uden lys, og et tryk på atomet får den til at falde. Én fælles farvefunktion `js/data/lysfarve.js` (bænken bruger den også). Faktatjek i [faktatjek-toner.md](../fakta-kvantefysik/faktatjek-toner.md) (to nye fælder, bl.a. at cæsium bestemmer sekundet, men ikke er det mest præcise ur: vigtigt for T3's opsamling). Test `kvante-trappe` (11 tjek). Valgene står i planens "Status".

## Næste
**Prøven af forløb 3** med jeres søn (planen afsnit 7), og samtidig: **T2 "Dalen"** (forløb 2, ny session, Opus, effort høj). Prompten står i [planen](../plan-kvante-forloeb-2-3.md) afsnit 8. Byg den i `js/kvante-toner.js` (venstre panels femte valg "skyens størrelse", plads under knapperne) og `js/data/kvante-toner.js`, og brug `trappe.skyRadius()`/skyen i `js/kvante/trappe.js` (skyen kan få en `skala` udefra). Bagefter T3 (turen, ordet `energitrin` og linket fra Værkstedet).
**Til sporet Forløb (orkestratoren 28. november 2026):** De gule gæt (under `#kvante` i style.css) kan blive fælles for alle ture, når sporet Forløb finder den fælles markering for spørgsmål. Feltet `mere` under Så findes nu i klodsen for alle.
**Kan tjekkes senere:** Feynmans egen tekst om det svage lys (forelæsningerne bind III, afsnit 1-6) kunne ikke åbnes fra miljøet. Åbner I den i en browser, kan "Ærligt talt" få et kort citat.

## Spørgsmål til jer
Ingen lige nu. Valgene i B1 og B2 (fx at modellen beholder den enkle formel, og at turen starter selv) står i planens "Status" og kan ændres af jer.
