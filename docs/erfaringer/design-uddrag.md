# Uddrag fra DESIGN.md: begrundelser, citater og datoer

*Flyttet ud af [DESIGN.md](../../DESIGN.md) 30. november 2026 for at holde den under ca. 10 KB. Reglerne står stadig i DESIGN.md. Her står den længere tekst, de hviler på. Intet er slettet.*

## Orkestratoren og valg (fra 17. november 2026, jeres ønske)
Kører en orkestrator-session ([prompt-orkestrator.md](../prompt-orkestrator.md)), må den give go og vælge på jeres vegne efter anbefalingen. Valget skrives ind som "valgt af orkestratoren, kan ændres af jer". Prøven, tabletten, smag og retningsvalg er stadig jeres.

## Når I skal beslutte noget (7. november 2026, skærpet 12. november 2026)
Præsentér sagen kort, giv min anbefaling, og lad jer vælge mellem et par muligheder, anbefalingen først. **Skærpet 12. november 2026:** Hver gang I skal tage stilling til noget, bruges dialogen med valgmuligheder (`AskUserQuestion`): kort opridset, hvad I skal beslutte, min anbefaling først. Kun hvis spørgsmålet ikke passer ind i formatet (fx et tal, en dag eller en lang forklaring fra jer), stilles det i teksten.

## Efter eftersynet med Fable (jeres go 11. november 2026)
Se [retning.md](../retning.md) og [E1-noter.md](../fable/E1-noter.md).
- **Prøv før næste:** En ny stor del eller et nyt forløb har status "prøve", til et barn på 12-14 år har prøvet det i ti minutter uden hjælp, og en voksen bagefter kan sige kernesætningen med egne ord. Prøven er en fast aften om ugen ([guide-proeven.md](../guide-proeven.md)). Der må bygges videre imens, men højst én ny stor del ad gangen ud over Solsystemet.
- **Fra rettelse til regel (jeres ønske 28. november 2026):** "når vi retter noget i forløb, så overvej om noget skal nedfældes som generelle retningslinjer i projektet".
- **Saml op, og sig hvorfor det er interessant (jeres ønske 28. november 2026, efter Kvantefysik forløb 1):** "Der skal samles op og det skal forklares hvorfor netop den øvelse eller det fund er interessant og hvad det har af betydning for hvordan vi forstår verden, både i det små og det store. Selvfølgelig kun der hvor det er relevant. Men som minimum skal fremgå hvorfor noget er interessant og hvad betydningen af opdagelsen har været." Gælder nye forløb og rettes ind i de eksisterende (køreplanen nr. 16).
- **Mindre på skærmen ad gangen (jeres fund 28. november 2026, mobil på langs):** "Det bliver hurtigt forvirrende at se så meget information på samme tid." Eksempel: dampen på skeen i Ild, og panelet i højre side, der tones ned. Planen er køreplanen nr. 15.
- **Én sætning før planen:** Jeres go gælder den sætning før og resultatet på tabletten efter, ikke planens detaljer.

## Tests (jeres svar 24. oktober, 29. oktober og 8. november 2026)
- **Mindre test for pengene (8. november 2026):** Testene er en billig sikring mod, at noget går i stykker igen, ikke et mål i sig selv. Præcise kameravinkler, pixel og tekstlængder tjekkes kun, når de er fakta. Det, man kan se, tjekkes med skærmbilleder og af jer selv. Jeres ønske 29. oktober 2026: ikke vente på tests af ting, der næsten sikkert ikke er rørt. `main` er det, jeres søn bruger. Den koster få tokens, når den er grøn (én linje pr. test).
- Skærmbilleder koster flest tokens. Se kun de størrelser, hvor layoutet kan gå galt (fx pc og tablet på højkant).

## Tokens, adgang og værktøjer (jeres svar 24. og 29. oktober, 7. og 12. november 2026)
- Sig det med det samme, når noget koster unødigt mange tokens (fx sider, miljøet ikke kan åbne, eller en hjælpeagent, der må søge mange gange). Ofte kan I let løse det, fx ved at tilføje et domæne under miljøets Network access.
- I åbnede library.si.edu og archive.org til citatet til Saturn (29. oktober 2026). Anmodninger om domæner sker altid med `update_environment` (12. november 2026).
- **Mars på tabletten (24. oktober 2026):** kører fint med 8k-kortet. KTX2 er derfor ikke nødvendigt lige nu.

## Solsystemet og himlen
- **Jeres mål** (jeres ord): Man skal få oplevelsen af at besøge planeterne, også deres måner. Kvaliteten og oplevelsen skal være så flot og imponerende som muligt ("Det hele skal med", om Mars 24. oktober 2026). **Ændret 11. november 2026 (E2):** "Det hele skal med" gælder det, der er bygget. Det kommende får en lille udgave (kloden, tre-fire steder og flyby), medmindre I vælger andet, og overblikket og månerne med mulige betingelser for liv kommer først.
- **Himlen (5. november 2026):** "Helt generelt skal baggrundene (det ydre rum) se realistiske ud, dog uden at det behøver decideret modelleres op." Prikkerne, der bevægede sig hurtigt, var efter alt at dømme rumstøvet, som nu er skjult i hele Solsystemet.
- **Svar fra 23. oktober 2026:** Fotos af grundstofferne kommer efter teksterne i lag, fra Wikimedia Commons med navn og licens. Solsystemets spørgsmål 1-5 følger planens forslag, indtil I siger andet. Noterne fra afprøvningen med jeres søn: `docs/fable/soen-og-espens-noter.md`.

## Dybde i lag (jeres princip, 23. oktober 2026)
Brugeroplevelsen skal være i top, med flot UI og gode informationer de rigtige steder. Man skal ikke bombarderes med informationer, men de skal være lette at nå for den nysgerrige, fx med et klik. AtomLab skal have stor dybde og tyngde, men føles let, og man bestemmer selv, hvor dybt man vil bore. F1 foreslår: hver oplysning står ét sted ad gangen, og der er tre lag (altid fremme, "Hvorfor?" og "Vil du vide mere?").

## Udgaver og frigivelse (24. oktober og 11. november 2026)
Det er kun jer, der bruger AtomLab indtil videre, så prototyper må ligge i den almindelige udgave. Før andre får linket, kommer der to udgaver: en stabil og en prøveudgave med `?lab` (køreplanen, Serie 3). Frigivet er AtomLab, når 3-5 børn og en lærer har brugt det uden hjælp.
