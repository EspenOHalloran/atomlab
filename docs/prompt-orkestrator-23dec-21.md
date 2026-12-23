# Prompt: Orkestrator, 23. december 2026 (21)

*Skrevet af orkestratoren (20), session_01VDmQuBvY5FDyY1G4TASp8s (led 5 af 8), 23. december 2026 kl. 16.40. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-23dec-20.md](prompt-orkestrator-23dec-20.md). (21) startes af (20) og er led 6 af 8, så den kan starte sessioner og bestille tjek.*

Navngiv chatten "Orkestrator · 23. december (21)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter", med `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 6), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (kl. 20.50 dansk tid = 19.50 UTC, `resetsAt` står i svaret fra `set_session_title`).
3. Send de kørende sessioner dit id, medmindre (20) skriver, at den har gjort det, og skriv til (20), at tjekkene er bestilt. Så sletter den sine og arkiverer sig selv.
4. Sig ikke til brugeren, at noget er lavet, før PR'en er merget og tjekket. Skriv kort og på dansk, hvad der er nyt for sønnen, og hvad der ikke er prøvet.

## Brugerens ord 23. december (gælder)
- **"Der skal bygges indtil ugegrænsen nås"**, også om natten. Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **"Du er chefen, du må gern træffe den slags beslutninger"**: Rettelser af kendte fejl vælger og starter du selv og fortæller det bagefter. Nye spor, nye bøger og retningsvalg spørges der om.
- **"Det er fine valg, byg bare videre på Ørsted":** go til hele bogen, ét trin pr. session, uden at spørge igen.
- **"Ja, det er fint med bøgerne":** Bohr kommer lige efter Ørsted, først fakta og drejebog. **"Kan vi komme ind på Bohrs interaktion med Einstein og deres uenigheder?"** og **"Måske nogle af brevene?"**: Begge dele skal med, se [ideer.md](ideer.md) under "Bohr og Einsteins uenighed". Curie og Lehmann kræver stadig et go.
- Artefaktet "AtomLab Overblik" opdateres kun, når brugeren beder om det.

## Køen (én ad gangen pr. spor)
**Se "Kører" i [orkestrator-status.md](orkestrator-status.md).** Når en bliver fri, tages det næste, der ikke støder sammen med et spor, der kører:
0. **Allerførst: review af karrusellen på forsiden** med [prompt-review-karrusel.md](prompt-review-karrusel.md), Opus xhigh (brugerens ønske 23. december). Går foran alt andet, også Ø5. Vis brugeren dommen og billederne, og spørg, hvad der skal rettes.
1. **Ørsteds bog:** Ø4 (gåden, nr. 63) kører. Derefter Ø5 (de fire sider, docs/prompt-oersted-6.md, kommer med Ø4, Opus høj) og Ø6. I Ø6 skal bogens link til Strøm være `data-gaa="strom:felt"`, og i "Ærligt talt" skal stå, at nålens retning med jern er valgt og ikke regnet.
2. **Blender-prøven** (jeres go 23. december: "Ja, lav prøven med Ørsteds bord i Blender"): anden halvdel kører. Når den er merget, så se selv på sammenligningsbilledet, send det til brugeren med `SendUserFile`, giv en ærlig dom (tydeligt flottere tæt på, ikke på hele bordet, da første halvdel sluttede), og fortæl om `?bord=blender`. Brugeren skal måle på Tab A11 og vælge. Byg ikke andre borde uden et nyt go. Brugeren er spurgt om links eller billeder af 2-3 flotte ting.
3. **Bohr:** fakta og drejebog, når Ørsted er færdig (samme spor). Prompten er ikke skrevet. Brug [prompt-oersted-1.md](prompt-oersted-1.md) som mønster, Opus xhigh.
4. **Kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md): Mount Sharp kører (nr. 64). Derefter fx `grafik` "SMAA, 25 → 26" og Europas skygger.
5. Big Bang med plasmaet venter, til brugeren har set Stjerneovnen. Strøm og magneter er hel og venter på prøven.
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
