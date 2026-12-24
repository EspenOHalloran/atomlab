# Prompt: Curies bog, C2 Turen, trin 1-2

**Brugt 24. december 2026.** Turens trin 1-2 er lavet ([koden](kode/opdagelser-curie.md)), og næste er [C3](prompt-curie-4.md).

*Skrevet 24. december 2026 efter C1 (spor Videnskabsfolkene). Andet af otte byggetrin (C1-C8, [drejebogens](drejebog-curie.md) afsnit 15). Mellemstor opgave, én PR. **Model: Opus. Effort: xhigh** (målingen skal føles rigtig første gang).*

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. Byggeriet venter ikke på valgene i drejebogens afsnit 16: Uden et svar gælder anbefalingen.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Curie C2: Turen, trin 1-2". Tjek først i `origin/main`, at C2 ikke er lavet (`git ls-tree origin/main js/bog/curie.js`). Ny gren `claude/curie-c2` fra `main`.
>
> Byg C2 fra `docs/drejebog-curie.md`: skuffen (wow 1) og måleren med loddet. Ikke trin 3 og laboratoriet (C3), gåden (C4) eller resten.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1-3, 5, 12, 14, 15 og 16, `docs/kode/opdagelser-curie.md`, B2 i `docs/kode/opdagelser-bohr.md` (forbilledet for en halv tur), faktafilens afsnit 1 og 10 (`docs/fakta-videnskabsfolk/curie.md`), `docs/stilguide.md` A og B og tjekliste D, E og F. Se på `js/bog/bohr.js` med `grep` efter `lavFortælling`, `geo` og `fri`, ikke hele filen.
>
> Det, der skal laves:
> 1. **`js/bog/curie.js`:** `lavFortælling` med tynde, sorte streger. Kun det, der stråler, får farve, og først når pladen eller måleren viser det. Strålerne tegnes aldrig som pile uden mærket fra afsnit 3. Det, man kan trykke på, er lyseblåt (A7).
> 2. **Tallene uden DOM** i `js/data/opdagelser/curie.js`: uransalt 7, grønt uranoxid 18 og uran 24 (faktafilens tabel, aldrig OCR-teksten), og hvor hurtigt pletten løber ved hvert tal. Så kan Node regne efter, og C3 kan lægge de andre prøver til.
> 3. **Trin 1, skuffen:** gættet, skyerne og nætterne (ca. 3 s), mørkekammeret, og billedet, der vokser frem på ca. 4 s. "Vis mig". Med `ROLIG` tre stille billeder.
> 4. **Trin 2, måleren:** de tre pulvere, lyspletten, loddet (træk eller knappen "Sænk"), søjlerne og stregen "rent uran" ved 24. Målet er rundt (B5): Efter to sekunder tæt på nul hjælper det selv. Bliver det drilsk, så lad pletten finde nul af sig selv, når loddet er sluppet.
> 5. **`js/data/forloeb/curie.js`** (i `liste.js`) med teksterne fra afsnit 5. "Det så du" siger kun det, trin 1-2 har vist, og siger ærligt, at resten er på vej, til C3 er lavet. Tallene 52 og 9 og svaret må ikke røbes.
> 6. **`js/data/opdagelser.js`:** `forløb` og `scene`, og `OPSLAG` får fortællingen. Slet `påVej`. Så kommer "Begynd" af sig selv. Turen hedder det samme som bogen: Hent navnet fra `bogMed('curie').titel`, hvis det kan lade sig gøre uden ring i importen, ellers skriv ved begge, at de hører sammen.
> 7. **Tests** (`tests/opdagelser.mjs`): Node: tallene er tabellens, og trin 1-2 røber ikke svaret. Browser: loddet med mus, finger og tastatur, "Vis mig", `ROLIG` og telefon på langs. Brug `ståStille(page)` i stedet for faste pauser. Ret antallet af ture og bøger med en tur (`grep -rn "ture'" tests`).
>
> **Rør ikke** `js/vaerksted.js`, `js/reaktor.js`, `js/lys.js`, `js/data/fakta.js`, `js/data/hvorfor.js`, `js/data/citater.js` og `js/scene3d.js`.
>
> Afslut med `/faerdig` og `/faktatjek`, C2 i `docs/kode/opdagelser-curie.md`, kryds i drejebogens afsnit 15, status i sporets fil, prøven i "Ikke afprøvet" og `docs/prompt-curie-4.md` (C3, effort høj). Commit, PR og merge.

## Husk
- **Det mest usikre:** loddet. Det må ikke blive en prøve i fingerfærdighed. Prøv det selv med styret mus i en lille skærm, før resten bygges færdig.
- Becquerel opdagede strålingen, ikke Marie. Skuffen i trin 1 er hans, i Paris i 1896.
- Forsidens måler har en viser og siger selv, at Maries så anderledes ud. I trin 2 er det en lysplet.
- "Elektrometer" og "piezoelektrisk" bruges ikke (afsnit 12). "Radioaktiv" kommer først i "Det så du".
