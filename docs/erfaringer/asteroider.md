# Erfaringer: Asteroidebæltet

*Fra byggetrin A1 (7. december 2026, [kode/asteroider.md](../kode/asteroider.md)).*

- **Testbrowserens grafik (SwiftShader) regner `sin` og `cos` unøjagtigt** (ca. 2 · 10⁻⁴ i fejl), når tallet først kendes, mens shaderen kører (et uniform eller en attribut). Konstanter regner compileren selv, så en prøve med `sin(1.0)` ser præcis ud. Det gav 0,001-0,002 AU mellem shaderens og Nodes pladser, selv om formlen var den samme. Fundet ved at skrive mellemregningerne ud i et billede med flydende tal (`FloatType`). Grænsen i en test af en shader mod Node sættes efter det (0,005 AU), og en forkert formel giver stadig langt mere.
- **Keplers ligning alene holder ikke trojanerne samlet:** Deres a svinger lige nu om takten med Jupiter, så med n fra a flyder sværmene ud over hele banen på ca. 100 år. Asteroider i resonans (trojanerne 1:1 og Hilda-asteroiderne 3:2) får Jupiters middelbevægelse i stedet (`bevægelse` i `js/data/asteroider/baner.js`), og det står ærligt i teksten.
- **Mange prikker oven i hinanden bliver en hvid skive:** 75.000 prikker med `AdditiveBlending` var en overbelyst plet på små skærme. Lysstyrken følger nu, hvor stort bæltet er på skærmen (`uLys` efter 2,8 AU i pixel), og en tablet med færre prikker får mere lys pr. prik.
- **En streg på 1 pixel kan ikke ses på en tablet** (sporet bag klippen i "Jupiters takt"). Brug bløde prikker (`PointsMaterial` med `blødTekstur`, uden `sizeAttenuation`), der bliver svagere bagud.
- **Et blik, der følger en planet, holder kun et øjeblik, når tiden går hurtigt:** Jupiter flytter 30° i sekundet med et år i sekundet. Stedet "Jupiters følge" viser derfor hele Jupiters bane med Solen i midten (at følge Jupiter er kontakten "Drej med Jupiter").
- **16 bit i banefilen:** H gemmes med 1/8 i nøjagtighed, så 13,99 kan stå som 14. En test af grænsen mellem to dele (H < 14) skal tåle det.
- **Tal fra en drejebog skal tjekkes mod fysikken:** "Hver gang Jupiter overhaler klippen" var omvendt (klippen er inderst og hurtigst). Regn retningen ud, før en animation bygges efter en sætning.
