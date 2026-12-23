# Prompt: Orkestrator, 23. december 2026 (19)

*Skrevet af orkestratoren (18), session_01VDmQu779v1Wq3eHvKTR2DZ (led 3 af 8), kl. 12.20. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-23dec-18.md](prompt-orkestrator-23dec-18.md). (19) startes af (18) og er led 4 af 8, så den kan starte sessioner og bestille tjek.*

Navngiv chatten "Orkestrator · 23. december (19)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter", med `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 6), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (kl. 15.50 dansk tid = 14.50 UTC, `resetsAt` står i svaret fra `set_session_title`).
3. Send de kørende sessioner dit id, medmindre (18) skriver, at den har gjort det, og skriv til (18), at tjekkene er bestilt. Så sletter den sine og arkiverer sig selv.
4. Sig ikke til brugeren, at noget er lavet, før PR'en er merget og tjekket. Skriv kort og på dansk, hvad der er nyt for sønnen, og hvad der ikke er prøvet.

## Brugerens ord 23. december (gælder)
- **"Der skal bygges indtil ugegrænsen nås"**, også om natten. Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **"Du er chefen, du må gern træffe den slags beslutninger"**: Rettelser af kendte fejl vælger og starter du selv og fortæller det bagefter. Nye spor, nye bøger og retningsvalg spørges der om.
- **"Det er fine valg, byg bare videre på Ørsted":** go til hele bogen, ét trin pr. session, uden at spørge igen.
- **"Ja, det er fint med bøgerne":** Bohr kommer lige efter Ørsted, først fakta og drejebog. **"Kan vi komme ind på Bohrs interaktion med Einstein og deres uenigheder?"** og **"Måske nogle af brevene?"**: Begge dele skal med, se [ideer.md](ideer.md) under "Bohr og Einsteins uenighed". Curie og Lehmann kræver stadig et go.
- Artefaktet "AtomLab Overblik" opdateres kun, når brugeren beder om det.

## Køen (én ad gangen pr. spor)
**To sessioner kører, og én plads er fri. Fyld den som det første.**
1. **Den frie plads nu:** en kendt fejl, der ikke rører Reaktoren, Opdagelserne eller Strøm. Forslag: mipmaps af højdekort på bl.a. Mars og Merkur ([åbne punkter](lige-nu/aabne-punkter.md), linjen "Mipmaps af højdekort i to bytes"), Opus høj. Derefter de snoede streger i isen under landingen på Europa (find linjen med `grep -n "snoede"`).
2. **Ørsteds bog:** Ø2b "test og færdig" kører (session_01VDmQuAzer5USYofZvW1wnk, `claude/oersted-o2`, effort medium). Når den er merget, arkiveres også den stoppede Ø2 (session_01VDmQuA2H4VKPTJRKJybdpR, alt er pushet). Derefter Ø3 med docs/prompt-oersted-4.md (kommer med Ø2) og videre til Ø6.
3. **Småting · Reaktoren og testen af stien** (session_01VDmQu8TMdD9eS8LhkczPyJ, startet af (17)): alt er rettet, de sidste tests kører, og den merger selv.
4. **Strøm og magneter PR 4** "Links og eftersyn" ([prompten](prompt-strom-4.md), Opus høj): PR 1-3b er merget. Den rører Reaktoren og Opdagelserne, så start den først, når Småting er merget, og sig til den, hvilke filer Ørsted-sessionen ejer (linket til Ørsteds bog kan komme med Ø6). Den venter ikke på prøven: Brugeren vil have bygget, til ugegrænsen nås.
5. **Bohr:** fakta og drejebog, når Ørsted er færdig (samme spor, så ikke samtidig). Prompten er ikke skrevet. Brug [prompt-oersted-1.md](prompt-oersted-1.md) som mønster, Opus xhigh.
6. Big Bang med plasmaet venter, til brugeren har set Stjerneovnen.
- **Prøvelisten:** 53 er Elektromagneten, 54 er reserveret til Reaktoren og 55 til Ø2b. Næste ledige er 56. Giv hver ny session sit eget nummer i prompten. To sessioner har taget det samme nummer to gange i dag.
- **Sessionerne når 330.000-370.000 tokens** og stopper så, som Ø2 gjorde. Del store trin op på forhånd, og bed dem læse med `grep`.

## Husk
- PR og merge i to adskilte kald. Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den kender ikke `--help` og starter hele samlingen.
- Hvert `get_session` og `archive_session` fylder ca. 1.500 tokens. Læs prompter og dokumenter med `cut` og `head -c`.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
