# Prompt: Orkestrator, 23. december 2026 (22)

*Skrevet af orkestratoren (21), session_01VDmQu8Zfe1m58bi4vfh67X (led 6 af 8), 23. december 2026 kl. 17.25. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-23dec-21.md](prompt-orkestrator-23dec-21.md). (22) startes af (21) og er led 7 af 8: Den kan starte sessioner og bestille tjek, men (23) kan ikke. Behold derfor tjekkene til sidst, og bed brugeren starte den næste orkestrator.*

Navngiv chatten "Orkestrator · 23. december (22)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter", med `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 6), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (kl. 20.50 dansk tid = 19.50 UTC, `resetsAt` står i svaret fra `set_session_title`).
3. Send de kørende sessioner dit id, medmindre (21) skriver, at den har gjort det, og skriv til (21), at tjekkene er bestilt. Så sletter den sine og arkiverer sig selv.
4. Sig ikke til brugeren, at noget er lavet, før PR'en er merget og tjekket. Skriv kort og på dansk, hvad der er nyt for sønnen, og hvad der ikke er prøvet.

## Brugerens ord 23. december (gælder)
- **"Der skal bygges indtil ugegrænsen nås"**, også om natten. Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **"Du er chefen, du må gern træffe den slags beslutninger"**: Rettelser af kendte fejl vælger og starter du selv og fortæller det bagefter. Nye spor, nye bøger og retningsvalg spørges der om.
- **"Det er fine valg, byg bare videre på Ørsted":** go til hele bogen, ét trin pr. session, uden at spørge igen.
- **"Ja, det er fint med bøgerne":** Bohr kommer lige efter Ørsted, først fakta og drejebog. **"Kan vi komme ind på Bohrs interaktion med Einstein og deres uenigheder?"** og **"Måske nogle af brevene?"**: Begge dele skal med, se [ideer.md](ideer.md) under "Bohr og Einsteins uenighed". Curie og Lehmann kræver stadig et go.
- Artefaktet "AtomLab Overblik" opdateres kun, når brugeren beder om det.

## Venter på brugerens svar (spurgt af (21), gentag ikke i hver besked)
- **Forsiden: A eller B?** (anbefaling B). Brugeren har fået billederne og er spurgt tre gange. (21) har sagt, at underteksten, "atomkernen … universet", regnbueringen og de 30 lys fjernes, og at "Overrask mig" kun står på Ture-kortet, medmindre brugeren siger nej. Underteksten fjernes først efter svaret.
- **Mere Blender:** kvantebænken først? Brugeren har fået listen og billedet af de fem kandidater.

## Køen (én ad gangen pr. spor)
**Se "Kører" i [orkestrator-status.md](orkestrator-status.md).** Når en bliver fri, tages det næste, der ikke støder sammen med et spor, der kører:
1. **Forsiden, PR 1 med de små fejl kører** (Småting, nr. 67): fund 2, 3, 5, 6, 9 og 10 og Bibliotekets linje i [review-karrusel.md](review-karrusel.md). Gælder både ved A og B.
2. **Forsiden, PR 2:** brugerens valg af A eller B (spurgt 23. december kl. 17.25, anbefaling B). Ved B laves billederne og telefonen først som skitse, som brugeren ser, før der bygges (xhigh). Skitserne ligger på `claude/review-karrusel-skitse`, som ikke må merges.
3. **Ørsteds bog:** Ø5 er merget (#909). Ø6 "Om Ørsted" kører (nr. 68), og så er bogen hel.
4. **Blender-bordet** kører (nr. 66). De fem kandidater i [plan-grafisk-loeft.md](plan-grafisk-loeft.md) kræver brugerens go. Orkestratoren anbefalede kvantebænken først.
5. **Bohr:** fakta og drejebog, når Ørsted er færdig (samme spor). Prompten er ikke skrevet. Brug [prompt-oersted-1.md](prompt-oersted-1.md) som mønster, Opus xhigh.
6. **Kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md): Næste er fx `grafik` "SMAA, 25 → 26" og Europas skygger.
7. Big Bang med plasmaet venter, til brugeren har set Stjerneovnen.
- **Prøvelisten:** Næste ledige nummer står i status. Giv hver ny session sit eget nummer i prompten.
- **5-timers-grænsen** nulstilles kl. 20.50. Går sessioner i stå, så send dem "Fortsæt, hvor du slap." bagefter.
- **Sessionerne når 300.000-370.000 tokens.** Del store trin op på forhånd, og bed dem læse med `grep`.

## Husk
- PR og merge i to adskilte kald. Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den kender ikke `--help` og starter hele samlingen.
- Hvert `get_session` og `archive_session` fylder ca. 1.500 tokens. Læs prompter og dokumenter med `cut` og `head -c`.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
- `get_session`, `archive_session` og `list_events` fylder mest i samtalen. Brug `list_events` kun med `limit` 3-5.
