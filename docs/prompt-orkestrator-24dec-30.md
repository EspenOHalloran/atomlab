# Prompt: Orkestrator, 24. december 2026 (30)

*Skrevet af orkestrator (29), session_01VDmQuAuuMEH8gTjEqDmS3z (led 6 af 8), 24. december 2026 kl. ca. 08.30. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-24dec-29.md](prompt-orkestrator-24dec-29.md).*

Navngiv chatten "Orkestrator · 24. december (30)". **Du er led 7 af 8.** Led 8 kan ikke bestille tjek eller starte sessioner, så start ikke selv en afløser, som skal styre arbejdet: Når du når 250.000 tokens, så behold dine tjek, skriv prompten til den næste, og bed brugeren starte den selv (så begynder tællingen forfra). Hold derfor samtalen kort.

Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og i [orkestrator-status.md](orkestrator-status.md) kun linjerne "Kører" og "Først i køen" (med `grep` og `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. `list_sessions` (limit 6), og sammenlign med listen her.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek kl. 10.55 og 11.25 UTC (5-timers-grænsen nulstilles kl. 10.50 UTC).
3. Skriv til (29) med `send_message`, at tjekkene er bestilt, og send de tre kørende sessioner dit id. Så sletter (29) sine tjek og arkiverer sig selv.
4. Stil Huygens-spørgsmålet i din chat (se nedenfor), medmindre brugeren har svaret i chatten med (29). (29) sender svaret videre, hvis det kommer dér.

## Brugerens ord (gælder, og skal med i prompten til den næste)
- **24. december kl. ca. 08.25:** "Det kører glat på Tab A11, giv det til alle" (lysbordet). Og: "Hvad er status? Opdater artefaktet". Artefaktet "AtomLab Overblik" er opdateret af (29) til og med #968 (runde 24). Det opdateres kun, når brugeren beder om det. Det er offentligt, så skriv intet privat i det.
- **23. december, om natten:** "Jeg regner med at du kører hele natten og træffer eventuelle blokerende beslutninger. Giv også denne besked til efterfølgende orkestratorer." Grænserne står i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2.
- **"Der skal bygges indtil ugegrænsen nås".** Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **Ny 3D:** "Fra nu af skal al nu 3d vurderes om det med fordel kunne laves i blender. Du vurderer." ([listen](erfaringer/blender.md)).
- **Spørgsmål:** ét ad gangen med anbefalingen først. `AskUserQuestion` holder turen fast, så brug `WrapUp` med knapper, medmindre brugeren er til stede.

## Kører (24. december kl. ca. 08.30 dansk tid, alle tre pladser er brugt)
- **Solsystemet · Stå i Danmark, session 3:** session_01VDmQu9e5pf6u91evqEEMYi, gren `claude/aarstider-danmark-2` (xhigh). Nr. 79. Dokumenterne er pushet, så den er tæt på PR.
- **Videnskabsfolkene · Bohr B6 "Svarsedlerne":** session_01VDmQu8NRTX8R7AFhDy9ccF, gren `claude/bohr-b6` (xhigh). Dokumenterne og prompten til B7 er pushet, så den er tæt på PR.
- **Molekyler · Ilds bord fra Blender (1):** session_01VDmQuBLkLpJt7qVLmeWxDv, gren `claude/ild-blender` (xhigh). Startet kl. 08.19. Session 2 startes med [prompten](prompt-ild-blender-1.md), når den melder færdig. Nr. 80.

## Køen (højst tre sessioner, én pr. spor, én Blender-model ad gangen)
1. **Lysbordet fra Blender til alle** ([prompten](arkiv/prompt-lys-blender-4.md)): færdig og merget (#975). Det er et skift og ikke en ny model, så den må køre samtidig med Ilds bord.
2. **Huygens-sonden til alle** ([prompten](prompt-huygens-blender-3.md), Opus, high): startet kl. 08.37, session_01VDmQuASkiNCzZb3g6TAHQB. **Jeres svar 24. december kl. ca. 08.30: "Det kører glat på Tab A11, giv Huygens til alle"**.
3. **Introturens drejebog** ([prompten](arkiv/prompt-introtur-1.md), Opus, xhigh, kun dokumenter), startet kl. 08.46, session_01VDmQuAcrRr45nNokb5yYvi. Brugeren venter på den: Vis drejebogen og billederne i chatten, og stil dens spørgsmål ét ad gangen. Byg ikke før brugerens go. **Jeres go 24. december kl. ca. 08.38: "Ja, start drejebogen med 'Du er lavet af stjerner'"**.
   Derefter **Ilds bord fra Blender, session 2**: `docs/prompt-ild-blender-2.md` på grenen `claude/ild-blender` (ikke i main), Opus, xhigh. Session 1 er færdig, pushet og arkiveret.
   Derefter **Bohr B7** (`docs/prompt-bohr-8.md`), B6 er merget (#971), og så B8.
4. **Jorden tæt på Mars**, når Stå i Danmark er merget: se [prompt-grafik-hoej.md](prompt-grafik-hoej.md) ("Også Mars").
5. **Millers glasopstilling** (Blender nr. 5), når Ilds bord er merget. Prompten findes ikke. Den kræver kildetjek og en kort drejebog først.
6. **Curie** ("Ja, og byg den også"): fakta og drejebog, når Bohrs bog er hel.
7. **Småting og kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md), når en plads ellers er tom, også den lyse ramme ved turenes slutkort og nr. 71, der står to gange i [ikke-afproevet.md](ikke-afproevet.md).
- **Prøvelisten:** Næste ledige nummer er 81.

## Spørgsmål til brugeren (må ikke besvares af orkestratoren)
1. **Besvaret:** Skal alle have Huygens-sonden fra Blender? **Jeres svar 24. december kl. ca. 08.30: "Det kører glat på Tab A11, giv Huygens til alle"**. Stil det ikke igen.
2. **To lukkede domæner** (haster ikke): `nbarchive.ku.dk` og `www.marxists.org`. Bed om dem med `update_environment`, når brugeren er til stede.

## Husk
- PR og merge i to adskilte kald. Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false. Grenen `claude/forsiden-b-skitse` merges ikke, og `claude/aarstider-danmark-1` må ikke slettes.
- En session over 200.000 tokens, der har stået stille i over en time: ny session fra dens gren.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- Artefaktet og `guide` fylder ca. 60.000 tokens at læse. Beder brugeren om en opdatering mere, så lad en lille arbejdssession gøre det.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
