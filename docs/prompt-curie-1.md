# Prompt: Curies bog, fakta og drejebog

**Brugt 24. december 2026.** Næste er [C1, forsiden](prompt-curie-2.md).

*Skrevet 24. december 2026 af orkestrator (32). Jeres go 23. december 2026: "Ja, og byg den også" (fakta og drejebog, og derefter hele bogen uden at vente på prøven med sønnen). Spor Videnskabsfolkene. **Model: Opus. Effort: xhigh** (i stedet for Fable). Kun dokumenter i denne session, én PR.*

Navngiv chatten "Videnskabsfolkene · Curie: fakta og drejebog". Ny gren `claude/curie-drejebog` fra `main`.

## Læs
- [lige-nu/videnskabsfolkene.md](lige-nu/videnskabsfolkene.md), [plan-videnskabsfolk.md](plan-videnskabsfolk.md) (Curie er nr. 5, formen, skriften og reglerne for portrætter), [stilguide.md](stilguide.md) og [erfaringer/fakta-faelder-videnskabsfolk.md](erfaringer/fakta-faelder-videnskabsfolk.md), **før** noget skrives.
- Det, vi har om Curie: afsnit 7 og myterne i [fakta-videnskabsfolk.md](fakta-videnskabsfolk.md) og `grep -n -i curie` i [fakta-bogsider-rettigheder.md](fakta-bogsider-rettigheder.md) og `js/data/`.
- [drejebog-bohr.md](drejebog-bohr.md) som mønster (den nyeste bog), især opbygningen og afsnit 15 om, hvad der blev ændret under byggeriet.
- Det, der allerede er bygget om henfald: Værkstedet (tasten H), Reaktoren og kortene for polonium, radium og curium (`grep` i `docs/kode/`).

## Lav
1. **`docs/fakta-videnskabsfolk/curie.md`:** det, der mangler, med kilde ved hver påstand, og hvad der er usikkert: målingerne med elektrometeret, hvorfor malmen strålede mere end uranet i den, polonium og radium i 1898, arbejdet med at rense radium, nobelpriserne i 1903 og 1911, røntgenvognene i Første Verdenskrig og faren ved strålingen. Slå originalerne i *Comptes rendus* op, og oversæt selv.
2. **Rettigheder:** Marie Curies egne tekster er fri siden 2005. Tjek også medforfatterne til de artikler, bogen bruger, og hvert foto for sig (fotografens navn og dødsår). Er det uklart, så vælg det forsigtige.
3. **`docs/drejebog-curie.md`:** forsiden, turen, gåden, bogen selv, "Om Curie" og byggetrin med én PR pr. trin. Få gæt, ét wow og en kernesætning, en 13-årig kan huske. Bogen skal give noget, som Værkstedet og Reaktoren ikke giver, og de skal linke til hinanden.
   - **Vær ærlig om faren:** Det, de ikke vidste dengang, og det, vi ved nu, holdes adskilt. Skriv ikke, at strålingen sikkert slog hende ihjel, medmindre kilden bærer det. Notesbøgerne "er for farlige at røre" er usikkert og bruges ikke uden en god kilde.
   - **Ære, hvem ære bør:** Becquerel opdagede strålingen, og Pierre arbejdede med. Skriv præcist, hvad Marie selv gjorde.
   - **Ny 3D:** Vurdér hver ting efter [listen i blender.md](erfaringer/blender.md), og skriv valget og grunden.
4. **Prompten til første byggetrin** (`docs/prompt-curie-2.md`), med model, effort, og hvilke filer den ejer.

## Regler
- Valg skrives i drejebogen som spørgsmål med din anbefaling og meldes til orkestratoren. Byggeriet venter ikke på dem.
- Rør ikke kode. Lehmann er ikke med: Hun venter på jeres go.
- Er et domæne lukket, så anmod med `update_environment`, og arbejd videre med resten imens. Send aldrig projektets eller brugerens navn til andre netsider.
- Rettes til sidst efter merge af `main`: sporets fil, planen og en linje i [plan-fable.md](plan-fable.md) under "Kan tjekkes af Fable senere".
