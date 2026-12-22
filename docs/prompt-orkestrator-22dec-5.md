# Prompt: Orkestrator, 22. december 2026 (5)

*Skrevet af orkestratoren session_01VDmQu8HdyMkh4gxx8yrFv6 ved 251.000 tokens, kl. ca. 11.30 dansk tid. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-4.md](prompt-orkestrator-22dec-4.md). Orkestratoren bygger ikke selv.*

Navngiv chatten "Orkestrator · 22. december (5)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, [orkestrator-status.md](orkestrator-status.md) og køen øverst i [koereplan.md](koereplan.md).

## Gør dette først
1. Bestil et almindeligt tjek (højst 50 minutter frem) og de to sikkerhedstjek 5 og 35 minutter efter forbrugsgrænsens nulstilling (`resetsAt` i `get_session`).
2. Send de kørende sessioner dit id, og skriv til den gamle orkestrator, at det er gjort.
3. Se efter, hvad der er merget (`git log origin/main`), og start det næste i køen.

## Kører
- **Forløb · Næste tur til sidst i alle ture:** session_01VDmQuBDua5sVv5zqoHJ4Fa. Tests kørte sidst.
- **Småting · Plasma og glimt:** session_01VDmQuAahSfozZzLhoggRbg (over 350.000 tokens). Har fået ja til at merge, når `--ændret` er grøn. Billederne er set og godkendt. Arkivér den bagefter.
- **Måner · Detaljerne længere ud på Normal:** session_01VDmQu9KQutrF8DTS6wJ7Wy. Sender før- og efterbilleder og prisen, før den merger.

## Køen (højst tre ad gangen, brugerens ord 22. december, alle med brugerens go)
1. **Ture som eget kort i karrusellen, turlinjen og nulstil** (Forløb, **xhigh**): [prompt-turlinje-2.md](arkiv/prompt-turlinje-2.md). Brugerens go kl. 11.30: "Brug alle dine mad skills og lav noget fedt." Turlinjen: brugeren valgte skitse B. **Start den på den første ledige plads, helst når "Næste tur" er merget.** Se udkastene grundigt, vis brugeren billederne, og svar sessionen.
2. **Færre gæt PR 1** (Forløb, høj) lige efter "Næste tur": prompten står nederst i [plan-faerre-gaet.md](plan-faerre-gaet.md). PR 2 (Gåderne) er merget (#772). Når PR 1 er merget, **prøver brugeren**, før PR 3-7 bygges. Må gerne køre samtidig med nr. 1, når "Næste tur" er merget (den ejer `js/forloeb.js`, nr. 1 ejer `js/karrusel.js` og `js/turlinje.js`).
3. **Testenes tid** (Småting, høj): [prompt-test-tid.md](arkiv/prompt-test-tid.md), når plasmaet er merget. Kun trin 1.
4. Resten af køen i [koereplan.md](koereplan.md) fra linje 3. Fund 2 (Værkstedet) først efter glimtene.

## Venter på brugeren
Gåderne med færre gæt (nr. 13) og plasmaet: Ser 120 mio. °C varmere ud end 15? (baggrunden er mere brun end hvid). Himlen og ankomsten til Jorden (nr. 11) og turlinjen (nr. 12) i [ikke-afproevet.md](ikke-afproevet.md). Er ankomsten god, får Mars, Jupiter og Saturn den også. Vesta og Ceres (afgør A4). Smallere testvalg og GitHub Actions har intet go.

## Husk
- **Kæden af sessioner:** Denne orkestrator er led 6 af 8. Du er led 7, og dine arbejdssessioner er led 8. **Den næste orkestrator skal brugeren selv starte.** Sig det i god tid.
- Brugeren har sagt, at der ikke skal spørges før merge. Afviser tilladelsessystemet det, så gå ikke uden om det, men sig det kort.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
