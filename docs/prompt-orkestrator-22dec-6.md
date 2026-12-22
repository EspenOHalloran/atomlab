# Prompt: Orkestrator, 22. december 2026 (6)

*Skrevet af orkestratoren session_01VDmQuAM4u6qZXf7VtU6Ngu ved ca. 210.000 tokens, kl. ca. 12.35 dansk tid. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-5.md](prompt-orkestrator-22dec-5.md). Orkestratoren bygger ikke selv. **Startes af brugeren selv** (ikke af en session), så kæden af sessioner begynder forfra: Den gamle var led 7 af 8.*

Navngiv chatten "Orkestrator · 22. december (6)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, [orkestrator-status.md](orkestrator-status.md) og køen øverst i [koereplan.md](koereplan.md).

## Gør dette først
1. Bestil et almindeligt tjek (højst 50 minutter frem) og de to sikkerhedstjek 5 og 35 minutter efter forbrugsgrænsens nulstilling (`resetsAt` i `get_session`, den 22. december kl. 15:00 UTC).
2. Send de kørende sessioner dit id, og skriv til den gamle orkestrator, at det er gjort, så den sletter sine tjek og arkiverer sig selv.
3. Se efter, hvad der er merget (`git log origin/main`), og start det næste i køen.

## Kører (højst tre ad gangen)
- **Måner · Detaljerne længere ud på Normal:** session_01VDmQu9KQutrF8DTS6wJ7Wy. Billedet er set og valget godkendt af orkestratoren. Merger selv, når tredje kørsel af `--ændret` er grøn.
- **Småting · Testenes tid (trin 1):** session_01VDmQu9FW1pJnBZAi2rEZKq. Bagefter vil brugeren have tallene og en anbefaling om smallere valg og GitHub Actions (repoet er offentligt). Set i dag: Hver merge af kode koster de andre sessioner en ny kørsel på 20-30 minutter.
- **Forløb · Ture-kortet:** session_01VDmQu7oypaMqQpAYoBBsbK er stoppet over 250.000 tokens. Tre udkast er pushet på grenen `claude/ture-kortet`.

## Køen (alle med brugerens go)
1. **Ture-kortet færdigt** (Forløb, **xhigh**, ny session på grenen `claude/ture-kortet`): `docs/prompt-turlinje-3.md` på grenen. **Venter på brugerens valg af udkast** (Ruten, Plakaten eller Portalen, spurgt kl. 12.35, anbefalet: Portalen). Skriv valget øverst i prompten. Orkestratorens rettelser: Ordet "Ture" står ingen steder på Ture-kortet og skal med. På tablet dækker portalen lidt af kortene ved siden af. Vis brugeren det færdige billede på telefon, før der merges.
2. **Færre gæt PR 1** (Forløb, høj), når månerne er merget: prompten nederst i [plan-faerre-gaet.md](plan-faerre-gaet.md). Ejer `js/forloeb.js`. Ture-kortet ejer `js/karrusel.js`, `js/turlinje.js`, `js/turekort.js` og `js/skaerme.js`. **Brugeren prøver**, før PR 3-7 bygges.
3. Resten af køen i [koereplan.md](koereplan.md) fra linje 3 (linje 2 er lavet: #760, #776 og #777).

## Venter på brugeren
Valget af udkast. Prøverne nr. 11-16 i [ikke-afproevet.md](ikke-afproevet.md): himlen og Jorden, turlinjen, Gåderne, plasmaet (afgør Big Bang), "Næste tur" og Europa på Normal (Iris Xe højst +1 ms, ellers rulles det tilbage). Vesta og Ceres (afgør A4).

## Husk
- Afviser tilladelsessystemet en merge, så gå ikke uden om det. Den 22. december godkendte brugeren selv kaldet i sessionens chat, og så gik det igennem.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
