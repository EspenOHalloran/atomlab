# Spor: Kvantefysik (ny del i verdenen Atomer)

*Startet 20. november 2026 (jeres go 19. november 2026: Kvantefysik forløb 1 rykkes frem før Lys og farver, [koereplan.md](../koereplan.md) punkt 7). Drejebogen er [drejebog-kvantefysik.md](../drejebog-kvantefysik.md) med [Opus' noter (E7)](../fable/E7-kvantefysik-noter.md). Koden står i [kode/kvante.md](../kode/kvante.md) og [kode/kvante-2.md](../kode/kvante-2.md). Højst ca. 5 KB.*

**Kernesætningen (delen):** "En elektron breder sig som en bølge, men bliver altid fundet ét sted som en hel partikel. Bølgen bestemmer chancen for hvor." **Det første wow:** striberne, der kommer frem af prikker, der lander tilfældigt. **Noget, man selv finder:** fodbolden i "Større …" giver kun to striber (PR 3).

## Valgene (valgt af orkestratoren 2026-11-20, kan ændres af jer)
- Valgene til forløb 1 (id, "Skyd", modellen og gåde-kortet, 20. november 2026) står i [arkivet](../arkiv/historik/kvantefysik.md).
- **Sammenfiltring får mere plads (jeres ønske 30. november 2026, ordret: "Kan vi gøre begge dele? Jeg tænker det er noget der kunne være rigtig interessant og flot med noget lækker 3d arbejde."):** (1) Sammenfiltring får sit eget trin i forløb 4 igen (to sammenfiltrede partikler: svarene passer altid sammen, men man kan ikke bestemme sit eget svar og derfor ikke sende en besked), ikke kun et "Hvorfor?"-kort. (2) Sammenfiltring får desuden **sit eget forløb med flot 3D** (Einsteins "spøgelsesagtige fjernvirkning", gerne med link til Einsteins bog), og om det også bliver et Gåde-kort, afgøres i drejebogen. Ærligheden er det svære: intet signal går hurtigere end lyset, og "partiklerne taler sammen" er forkert. Første skridt er et faktagrundlag og en drejebog (Opus xhigh i stedet for Fable, kun dokumenter, kan laves på forhånd), så jeres svar, så bygningen efter forløb 2-3 med sit eget go.
- Et go før hver PR (DESIGN.md), og orkestratoren får en kort besked efter hver.

## Forløb 2 og 3 (jeres go 2. december 2026)
Planen er [plan-kvante-forloeb-2-3.md](../plan-kvante-forloeb-2-3.md) med alle anbefalingerne (svarene står under "Jeres svar" dér): forløb 2 bygges nu, og Kvantefysik bygger trappen (hydrogen), som Lys' kort genbruger, forløb 3 først, den korte kernesætning for forløb 2, ingen energistige i Værkstedet nu ([ideer.md](../ideer.md)), og farveskyderen går ud i ultraviolet (lilla, "kan ikke ses"). Effort xhigh er tilladt. Fem PR'er:
1. ✅ **B1 "Bakken"** (2. december 2026, [arkivet](../arkiv/historik/kvantefysik.md)).
2. ✅ **B2 turen "Gennem bakken"** og linkene (2. december 2026): se "Senest lavet".
3. ✅ **T1-T3 "Atomets toner"**: T1 strengen og trappen og T2 dalen (3. december 2026), T3 turen (4. december 2026). Turen lavet om fra bunden 6. december 2026 efter prøven.

## Senest lavet
B1, B2, T1, T2, T3 (den første tur), W2 (detektorskærmen), rettelse 1 efter prøven og "To steder" er flyttet til [arkiv/historik/kvantefysik.md](../arkiv/historik/kvantefysik.md).
**"Atomets toner" lavet om fra bunden (6. december 2026, Opus xhigh, efter prøven på tabletten):** Fem trin, der starter med en guitarstreng og først derefter atomet: knips på strengen (én bue, en tone), find strengens toner (knoppen langs skinnen "Langsomt → Hurtigt"), elektronens trin (træk elektronen op ad trappen, og skyen får et lag mere, når strengen får en bue mere), lyset fra faldet (farvelinjen "Lyset fra hydrogen" og ultraviolet gråt og stiplet uden for linjen) og bunden (klem skyen, og den breder sig ud igen). Hvert trin viser kun sin ting, og hvert træk har en gul ring, et mål og en prikket pil. Ny kernesætning med guitarstrengen. Laboratoriet har fået knipset, trækket i elektronen og prikkerne, der ryster, når skyen klemmes. Skitsen, valgene og de nye prøvespørgsmål står i [planen](../plan-kvante-forloeb-2-3.md) ("Omarbejdningen" og afsnit 7), koden i [kode/kvante-3.md](../kode/kvante-3.md), faktatjekket nederst i [faktatjek-toner.md](../fakta-kvantefysik/faktatjek-toner.md) og erfaringen i [forloeb-proever.md](../erfaringer/forloeb-proever.md). Testen `kvante-toner` (11 tjek).
- **Valgt af orkestratoren 2026-12-06, kan ændres af jer:** (a) 5 trin, (b) den nye kernesætning, (c) dalen med måleren kun i laboratoriet. Ultraviolet i faldet er gråt og stiplet (ikke lilla), og forstørrelsen står som "50-100 mio. gange" (målt).
- **Valgt af sessionen, kan ændres af jer:** Atomet er tegnet 1,5 gange større ved trappen og 2,4 gange, når skyen står alene. I trinet med trappen er skyen et snit med farvede lag (ellers kan lagene ikke ses). Lampens ultraviolette lys i laboratoriet er stadig lilla (jeres svar 5): skal det også være gråt?

## I gang
**Lampe og skygger på bænken (3D-reviewets nr. 5, 22. december 2026, grenen `claude/kvante-lampe`):** `js/kvante/lampe.js`, `bænk.vis()` og værktøjet `tests/vaerktoejer/kvante-lampe.mjs` virker (striberne er målt tydeligere end før på pc og tablet). Mangler: billeder af turen i tre størrelser, tjek i `tests/kvante.mjs`, prisen, de andre skærme før og efter, dokumenterne og PR'en.

## Næste
**Prøven af den nye "Atomets toner" og "Gennem bakken"** med jeres søn (de nye spørgsmål i planen afsnit 7). Bagefter kan sammenfiltringens faktagrundlag og drejebog laves (Opus xhigh, kun dokumenter, se valgene ovenfor).

**Til sporet Forløb (orkestratoren 28. november 2026):** De gule gæt (under `#kvante` i style.css) kan blive fælles for alle ture, når sporet Forløb finder den fælles markering for spørgsmål. Feltet `mere` under Så findes nu i klodsen for alle.
**Kan tjekkes senere:** Feynmans egen tekst om det svage lys (forelæsningerne bind III, afsnit 1-6) kunne ikke åbnes fra miljøet. Åbner I den i en browser, kan "Ærligt talt" få et kort citat.

✅ *Lavet 21. december 2026 i Småting (panelet ved elektronen i laboratoriet).* **Elektronen i "Gennem bakken" (jeres go 7. december 2026):** I spurgte, hvorfor elektronen altid kommer igennem, også når bakken er dobbelt så tyk, men protonen ikke gør. Tilføj én kort linje (i "Mere" ved trinet med den tykke bakke eller ved elektronen i laboratoriet), fx: "Elektronen er 1.836 gange lettere, så dens bølge dør meget langsommere ud inde i bakken. Derfor slipper næsten alle elektroner igennem, også når bakken er dobbelt så tyk." `/faktatjek` (tallene i `js/data/kvante-bakke.js`: protonen ca. 1 ud af 20 og 1 ud af 400, elektronen ca. 93 % og 87 %). Lille opgave, kan tages i Småting.

## Spørgsmål til jer
Ingen lige nu. Valgene i B1 og B2 (fx at modellen beholder den enkle formel, og at turen starter selv) står i planens "Status" og kan ændres af jer.
