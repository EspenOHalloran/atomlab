# Prompt: Ørsted Ø2, turens trin 1-2

*Skrevet 23. december 2026 efter Ø1 (spor Videnskabsfolkene). Andet af seks byggetrin (Ø1-Ø6, [drejebogens](drejebog-oersted.md) afsnit 15). Mellemstor opgave, én PR.*

**Model og effort:** Opus, effort høj. **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. Jeres go 23. december 2026: "Det er fine valg, byg bare videre på Ørsted".

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Ørsted Ø2: Turen, trin 1-2". Tjek først i `origin/main`, at Ø2 ikke er lavet (`git ls-tree origin/main js/bog/oersted.js`). Gren: `claude/oersted-o2`.
>
> Byg Ø2 fra `docs/drejebog-oersted.md`: bordet set oppefra, kredsen, der lukkes, de tyve kasser og wow 1 (tråden gløder, og nålen svinger ud til 45°). Ikke trin 3-4 (Ø3), gåden eller siderne.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1-3, 5, 14 og 15, `docs/kode/opdagelser-oersted.md`, N2 i `docs/kode/opdagelser-newton.md` (forbilledet), faktafilens afsnit 2, 3 og 7 (`docs/fakta-videnskabsfolk/oersted.md`), `docs/stilguide.md` A og B (B9, B13, B14, B16, B17, B20, B21) og tjekliste D, E og F. Se på `js/bog/newton.js` med `grep` efter `lavFortælling`, `forløbDel` og `fri`, ikke hele filen.
>
> Det, der skal laves:
> 1. **`js/bog/oersted.js`:** `lavFortælling` med bordet oppefra (nord er op, vest til venstre, tråden langs nålen med minus i den nordlige ende), kobberstik i sort streg. Kun nålens røde ende, den glødende tråd og det, man kan trække i (lyseblå), har farve.
> 2. **Nålen** bruger fysikken fra `js/data/strom.js` (kun importér: `udslag`, `feltVedNål`, `svingNål`, `STRØM`, `AFSTAND`). Filen hører til sporet Strøm og magneter og rettes ikke. Trin 1: nålen ryster ca. 5°, når kredsen lukkes. Trin 2: Hver kasse giver 1/20 af strømmen, og tyve giver 45° mod vest.
> 3. **`js/data/forloeb/oersted.js`** (i `liste.js`): trin 1 og 2 med teksterne fra afsnit 5 (ingen gæt i dem), og "Det så du", der kun siger det, trin 1-2 har vist (ikke de fem ting og ikke "over og under", som kommer i Ø3), og kun de veje, der findes.
> 4. **`js/data/opdagelser.js`:** `forløb` og `scene`, og `OPSLAG` får fortællingen. Så kommer "Begynd", og linjen "Resten af bogen er på vej" forsvinder af sig selv. Slet `påVej`. **Turen er kun halv:** Sig i "Det så du" ærligt, at resten er på vej, til Ø3 er lavet.
> 5. **Laboratoriet:** kapitlet "Tråden" (kun det, trin 1-2 bruger: kredsen og kasserne).
> 6. **Tests:** Node: 45° med tyve kasser, mod vest og mindre med færre. Browser: træk kredsen sammen, strøg over kasserne, "Vis mig", `ROLIG` og telefon på langs. Ret antallet af ture og bøger med en tur (`grep -rn "ture'" tests`, fx `tests/karrusel.mjs`).
>
> Afslut med `/faerdig`, Ø2 i `docs/kode/opdagelser-oersted.md`, kryds i drejebogens afsnit 15, status i sporets fil og `docs/prompt-oersted-4.md` (Ø3). Commit, PR og merge.

## Husk
- Skriv altid, hvor **minus** sidder, når nålen drejer mod vest eller øst.
- Skriv "tidligt i 1820" eller "1820", ikke en dag. Skriv "kraften" eller "ringen", ikke "magnetfeltet".
- Trin 2 må ikke bare være en skyder i forklædning: Hver kasse skal kunne ses på tråden (drejebogens "Det mest usikre").
- Skriften Bodoni er låst til den kraftige tegning, så H ikke ligner II. Brødteksten er programmets skrift, mindst 15 px.
