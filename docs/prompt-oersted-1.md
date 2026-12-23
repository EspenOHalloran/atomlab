# Prompt: Ørsteds bog, fakta og drejebog

**Brugt og færdig 23. december 2026.** Næste er [Ø1](arkiv/prompt-oersted-2.md).

*Skrevet 23. december 2026 af orkestrator (17). Jeres go samme dag: "Ja, byg videre natten over, også på Ørsted". Spor Videnskabsfolkene. **Model: Opus. Effort: xhigh** (drejebog og fakta, i stedet for Fable). Kun dokumenter i denne session. Koden kommer i de næste.*

Navngiv chatten "Videnskabsfolkene · Ørsted: fakta og drejebog". Ny gren `claude/oersted-drejebog` fra `main`.

## Læs
- [lige-nu/videnskabsfolkene.md](lige-nu/videnskabsfolkene.md), [plan-videnskabsfolk.md](plan-videnskabsfolk.md) (afsnittene om Ørsted og formen, og "Jeres svar"), [stilguide.md](stilguide.md) og [erfaringer/fakta-faelder-videnskabsfolk.md](erfaringer/fakta-faelder-videnskabsfolk.md).
- Det, vi har om Ørsted: [fakta-videnskabsfolk.md](fakta-videnskabsfolk.md) afsnit 4 og fælderne, [fakta-strom-og-lys.md](fakta-strom-og-lys.md) afsnit 4 og [fakta-bogsider-rettigheder.md](fakta-bogsider-rettigheder.md).
- [drejebog-newton.md](drejebog-newton.md) som mønster for formen (den nyeste bog).
- Strøm og magneter, som den er bygget: [kode/strom.md](kode/strom.md) og [plan-strom.md](plan-strom.md), også grenen `claude/strom-2`, hvis den ikke er merget. "Ørsteds bord" findes allerede dér.

## Lav
1. **`docs/fakta-videnskabsfolk/oersted.md`:** det, der mangler til bogen. Læs de fire sider fra 1820 (*Experimenta circa effectum conflictus electrici in acum magneticam*) i en skanning, vi må bruge, og oversæt de steder, der skal vises. Efterprøv det, der kun er "ret sikkert" (myten om tilfældet, Romagnosi, datoerne). Skriv kilden ved hver påstand, og hvad der er usikkert.
2. **`docs/drejebog-oersted.md`:** forsiden, turen, gåden, bogen selv, "Om Ørsted" og byggetrin med én PR pr. trin. Gentag ikke turen "Nålen og ledningen": Bogen skal give noget, som bordet i Strøm og magneter ikke giver, og de to skal linke til hinanden. Få gæt, ét wow og en kernesætning, en 13-årig kan huske.
3. **Prompten til første byggetrin** (`docs/prompt-oersted-2.md`), med hvilke filer den ejer.

## Regler
- Spørgsmål med valg skrives i drejebogen med din anbefaling, og meldes til orkestratoren, som svarer.
- Rør ikke kode. Strøm og magneter bygges i en anden session på samme tid.
- Er et domæne lukket, så anmod med `update_environment`, og arbejd videre med resten imens. Send aldrig projektets eller brugerens navn til andre netsider.
- Rettes til sidst efter merge af `main`: sporets fil, planen og en linje i [plan-fable.md](plan-fable.md) under "Kan tjekkes af Fable senere".
