# Historik: Menuen

*Det forrige "Senest lavet" fra [lige-nu/menuen.md](../../lige-nu/menuen.md) flyttes hertil ordret, nyeste øverst (fra 7. november 2026). Det, der er ældre, står i den lukkede [historik.md](../historik.md).*

## "Senest lavet" 24. december 2026 (Tryk på portalen)

**Senest lavet (24. december 2026): Tryk på portalen.** Jeres spørgsmål: "bør man ikke kunne trykke inde i portalen for at starte turen også?", og ja til forslaget.
- Når Ture er forrest i ringen, starter et tryk i det runde vindue den tur, der står på turlinjens knap. Det er den samme funktion (`startTuren` i `js/turlinje.js`).
- Mens "Overrask mig" kører, gør trykket ingenting, og et træk, der slutter på vinduet, starter ikke en tur. Står Ture til siden, drejer et tryk den kun frem, som før.
- På pc giver musen en hånd og en lysere kant, når man kan trykke.
- **Aftalt med jer:** De andre verdeners vinduer kan ikke trykkes på, for de har flere dele at vælge imellem.

## Idéen, der stod i ideer.md, til den er lavet 25. december 2026

- **Tekst ved musen i menuen** (jeres idé, 24. december 2026; **går i gang** efter jeres ord "også mouse over skal med", sammen med en stillere dock, [prompten](../prompt-dock-stille.md)): Ikonerne i docken har kun browserens `title` (kommer sent), og delenes knapper har ingen. Forslaget: en boble i programmets stil, der kommer med det samme, med navnet over ikonerne og den linje, der allerede står skjult i `.verden-knap .kort-tekst small`, ved delenes knapper. Også ved Tab på tastaturet. Ikke på touch. Ingen nye tekster.

## "Senest lavet" 14. november 2026 (Ringen efter størrelse)

**Senest lavet (14. november 2026): Ringen efter størrelse, og sporet lukkes.** Jeres runde på tabletten: Menuen ser fin ud, intet skal rettes. Jeres svar: anbefalingen ([plan-verdener.md](../../plan-verdener.md), linjen "Ringen", Serie 2 nr. 6 i [koereplan.md](../../koereplan.md)).
- `VERDENER` i `js/skaerme.js` står nu fra det mindste til det største: **Kernerne, Atomer, Liv**, Elektricitet, Rummet og Biblioteket (uden for skalaen, sidst). "Atomer og molekyler" hedder "Atomer", og "Ild og liv" hedder "Liv". Verdenens id er `liv` (før `ildogliv`), så ikonet hedder `.ikon-v-liv` i style.css. Ikonet og baggrundsmotivet var allerede DNA-stigen uden ild, så `js/menubaggrund.js` er ikke ændret (motiverne følger rækkefølgen i `VERDENER`). Liv har én del, så kortets linje er stadig delens egen tekst.
- En ny bruger starter stadig på Atomer med "Start her" på Atomværkstedet (ikke på Kernerne, der står først).
- Testen `karrusel` følger den nye rækkefølge (piletasten fra Kernerne giver Atomer, musehjulet Liv, ← fra Kernerne giver Biblioteket, og "Din fremgang" starter med Kernerne). De gamle navne er rettet i `docs/` (ikke i Fables eftersyn og arkivet, der beskriver, hvordan det var).

## "Senest lavet" 8. november 2026 (K3)

**Senest lavet (8. november 2026): K3, ringen er den almindelige menu.** Jeres go blev givet 7. november 2026. Ringen med verdenerne vises nu altid, og `?karrusel` er væk (der er ingen `?gammelmenu`). Fjernet: gitteret med 8 kort (og reglerne for det ved 1150, 820 og 560 px og under 500 px højde), de gule piller, linjen med tallene, citatet (og listen `MENU_CITATER`) og "Næste eventyr". "Start her" for en ny bruger står stadig på Atomværkstedets knap. ✓ på delene og "Start her" er flyttet fra main.js til karrusel.js, så alt om menuen står ét sted. `fremgangPrDel()` i main.js giver stadig tallene. Testene `system`, `solsystem`, `ordbog`, `kosmos`, `byttebors`, `henter` og `karrusel` er rettet: de tjekker nu ✓ og tallene i "Din fremgang" i stedet for de gule piller, og at det gamle er væk.

## "Senest lavet" 8. november 2026 (K4, før K3)
**Senest lavet (8. november 2026): K4, verdenerne i ringen (stadig kun med `?karrusel` sidst i adressen).** Jeres go: "go på næste punkt. Måske k4". Ringen har nu 5 kort, ét pr. verden: Atomer og molekyler (Atomværkstedet og Det periodiske system), Kernerne (Stjerneovnen og Reaktoren), Elektricitet (Batteriet), Rummet (Solsystemet og Kosmos) og Biblioteket (Ordbogen). Delene er knapper af glas inde i verdenens kort (ikon, navn og ›), og en verden med én del åbner delen, når man trykker et sted på kortet (delens navn står nederst). Alle verdenerne er lige høje. De to verdener bagerst er skjult, fordi de ellers ville stå oven på atomet. Ét baggrundsmotiv pr. verden (elektronskyerne, stjernen, ionerne, planetbanerne og ordene). Docken viser de 5 verdener med nye ikoner tegnet med CSS (et molekyle, en kerne, et lyn, en planet med ring og en reol med bøger). ✓ på en del og på en verden, når alle dens dele er klaret (også i docken). Ringen starter på verdenen for den del, man sidst var i, og den dels knap har en svag glød og en lille prik. "Din fremgang" er samlet under verdenerne. Testen `karrusel` har 133 tjek. Detaljerne står i [plan-verdener.md](../plan-verdener.md).

## "Senest lavet" 7. november 2026 (K4 Trin 0, før K4)
**Senest lavet (7. november 2026): K4 Trin 0, verdenerne i ringen.** Et billede af idéen i to udgaver (A: delene som små kort under verdenen, B: delene som knapper inde i verdenens kort) på pc og tablet på højkant. Jeres valg: **B**, ét baggrundsmotiv pr. verden, docken viser de 5 verdener (✓ på delen og på verdenen, når alle dens dele er klaret), start på verdenen med den sidste del fremhævet, forslagene til navnene nu (sønnen vælger senere), grupperne i Kosmos som en egen opgave efter K4 og Antistof under Kernerne. Alt står i [plan-verdener.md](../../plan-verdener.md) under "Jeres svar".

## "Senest lavet" 7. november 2026 (K2, før K4 Trin 0)
**Senest lavet (7. november 2026): Baggrunden skifter med kortet forrest (K2, stadig kun med `?karrusel` sidst i adressen).** Jeres go: "go" (efter forslaget med de otte motiver) og "go" (efter billedet af idéen). Bag atomet toner et motiv frem for kortet forrest (en stjerne, reaktorbassinet, elektronskyer, det periodiske system, ioner og elektroner, planetbaner, en galakse og ord fra Ordbogen), og motiverne glider over i hinanden, når ringen drejes. Banen går højere op på højkant (jeres ønske, før ca. 210 px tom plads under titlen, nu ca. 76 px på 820 × 1180). Citatet må gerne forsvinde fra menuen (jeres svar). Detaljerne står i [plan-menu.md](../plan-menu.md) under K2.

## "Senest lavet" 7. november 2026 (K1, før K2)
**Senest lavet (7. november 2026): Menuen som en ring af kort (K1, kun med `?karrusel` sidst i adressen).** Kortene kredser om menuens atom på en elektronbane. Den almindelige menu er uændret. Detaljerne står i den lukkede [historik](../arkiv/historik.md) under "menuen som en ring", og planen og jeres svar i [plan-menu.md](../plan-menu.md).
