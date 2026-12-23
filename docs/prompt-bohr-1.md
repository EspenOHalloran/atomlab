# Prompt: Bohrs bog, fakta og drejebog

**Punkt 1 og 2 er lavet 23. december 2026** ([bohr.md](fakta-videnskabsfolk/bohr.md)). Resten (brevene, drejebogen og prompten til første byggetrin) står i [prompt-bohr-1b.md](prompt-bohr-1b.md).

*Skrevet 23. december 2026 af orkestrator (22). Jeres go samme dag: "Ja, det er fint med bøgerne", og "Kan vi komme ind på Bohrs interaktion med Einstein og deres uenigheder?" og "Måske nogle af brevene?". Spor Videnskabsfolkene. **Model: Opus. Effort: xhigh** (i stedet for Fable). Kun dokumenter i denne session. Startes, når Ørsted Ø6 er merget.*

Navngiv chatten "Videnskabsfolkene · Bohr: fakta og drejebog". Ny gren `claude/bohr-drejebog` fra `main`.

## Læs
- [lige-nu/videnskabsfolkene.md](lige-nu/videnskabsfolkene.md), [plan-videnskabsfolk.md](plan-videnskabsfolk.md) (Bohr, formen og "Jeres svar"), [stilguide.md](stilguide.md) og [erfaringer/fakta-faelder-videnskabsfolk.md](erfaringer/fakta-faelder-videnskabsfolk.md).
- **"Bohr og Einsteins uenighed" i [ideer.md](ideer.md)**: forslaget til bogens to halvdele, fælderne og brevene. Det, der står "efter hukommelsen", skal slås op.
- Det, vi har om Bohr: `grep -n -i bohr` i [fakta-videnskabsfolk.md](fakta-videnskabsfolk.md), [fakta-kvantefysik.md](fakta-kvantefysik.md) (også Bell og sammenfiltringen) og [fakta-bogsider-rettigheder.md](fakta-bogsider-rettigheder.md).
- [drejebog-oersted.md](drejebog-oersted.md) som mønster (den nyeste bog).
- Det, der allerede er bygget om trinene: "Elektronens trin" i Lys og farver ([kode/lys.md](kode/lys.md) eller det, `grep` finder) og "Atomets toner" i Kvantefysik ([kode/kvante-2.md](kode/kvante-2.md)).

## Lav
1. **`docs/fakta-videnskabsfolk/bohr.md`:** det, der mangler, med kilde ved hver påstand, og hvad der er usikkert: 1913 (hvad modellen forklarede, og hvad der viste sig at være forkert), Solvay 1927 og 1930, 1935, Bell 1964, forsøgene og Nobelprisen 2022, og venskabet med Einstein.
2. **Rettigheder:** Bohr er beskyttet til og med 2032. Afklar for hver tekst, hvert brev og hvert foto, hvad vi må vise (hele teksten, et kort citat eller kun omtale), også for Einsteins tekster, de fælles artikler og fotos af brevene. Er det uklart, så vælg det forsigtige. Slå brevene op i originalen, og oversæt selv.
3. **`docs/drejebog-bohr.md`:** forsiden, turen, gåden, bogen selv, "Om Bohr" og byggetrin med én PR pr. trin. Gentag ikke "Elektronens trin" og "Atomets toner": Bogen skal give noget, de ikke giver, og de skal linke til hinanden. Få gæt, ét wow og en kernesætning, en 13-årig kan huske.
   - **Uenigheden med Einstein skal med** og være ærlig: Einstein troede godt på, at kvantefysikken virkede. Forsøgene udelukkede den slags forklaring, han håbede på, men gav ikke Bohr ret i alt.
   - Afgør, om Bells forsøg bliver et spil her eller i Kvantefysik, og skriv hvorfor.
4. **Prompten til første byggetrin** (`docs/prompt-bohr-2.md`), med hvilke filer den ejer.

## Regler
- Valg skrives i drejebogen som spørgsmål med din anbefaling og meldes til orkestratoren.
- Rør ikke kode.
- Er et domæne lukket, så anmod med `update_environment`, og arbejd videre med resten imens. Send aldrig projektets eller brugerens navn til andre netsider.
- Rettes til sidst efter merge af `main`: sporets fil, planen og en linje i [plan-fable.md](plan-fable.md) under "Kan tjekkes af Fable senere".
