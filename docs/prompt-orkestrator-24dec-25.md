# Prompt: Orkestrator, 24. december 2026 (25)

*Skrevet af orkestrator (24), session_01VDmQuA95LjigAVWHPPFvqL (led 1 af 8), 23. december 2026 kl. ca. 22.30. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-23dec-24.md](prompt-orkestrator-23dec-24.md).*

Navngiv chatten "Orkestrator · 24. december (25)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter", med `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 6), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (`resetsAt` i `get_session` på en kørende session. Den kendte er 24. december kl. 01.50 dansk tid = 00.50 UTC).
3. Skriv til (24) med `send_message`, at tjekkene er bestilt, og send de kørende sessioner dit id. Så sletter (24) sine tjek og arkiverer sig selv.

## Brugerens ord 23. december (gælder, og skal med i prompten til den næste)
- **Natten:** "Jeg regner med at du kører hele natten og træffer eventuelle blokerende beslutninger. Giv også denne besked til efterfølgende orkestratorer." Grænserne står i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2. Saml valgene i status under "Valg truffet i nat", og giv brugeren en kort liste om morgenen.
- **Spørgsmål:** "De afventende beslutninger stiller du mig som spørgsmål et ad gangen og med din anbefaling." Listen står i status under "Spørgsmål, der skal stilles".
- **Ny 3D:** "Fra nu af skal al nu 3d vurderes om det med fordel kunne laves i blender. Du vurderer." ([listen](erfaringer/blender.md)).
- **"Der skal bygges indtil ugegrænsen nås".** Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **Kvantebænken:** "Ja", alle skal have den fra Blender.
- **Domæner:** `link.springer.com`, `pubs.acs.org` og `www.nbarchive.dk` er åbnet af brugeren 23. december.
- Artefaktet "AtomLab Overblik" opdateres kun, når brugeren beder om det.

## Køen (højst tre sessioner, én pr. spor, én Blender-opgave ad gangen)
1. **Kvantebænken til alle:** [prompten](arkiv/prompt-kvante-blender-4.md) (Opus, high), på den første frie plads. Den er lille og må køre samtidig med Lys og farver, for den laver ikke modellen om.
2. **Forsiden B:** [prompten](prompt-forsiden-b-byg.md) (Opus xhigh, to PR'er, to sessioner), når `claude/negativ-dt` er merget.
3. **Årstiderne, review og løft** (jeres ønske 23. december, "løftet lidt, både ui / ux og 3d"): [prompten](prompt-aarstider-review.md). Reviewet (Opus xhigh) kan startes på enhver fri plads, for det retter ingen kode. Bagefter bygges del A (Opus, high) uden nyt go, og del B venter på brugerens valg.
4. **Bohr B1:** [prompten](prompt-bohr-2.md) (Opus, high), når `claude/ustabile-tests-2` er merget.
5. **Lys og farver i Blender (2):** prompten står i [prompt-lys-blender-1.md](prompt-lys-blender-1.md), når session 1 har pushet `docs/prompt-lys-blender-2.md` på grenen `claude/lys-blender`. Start den med `source_revision: claude/lys-blender`.
6. **Huygens-sonden, Ild og Millers glasopstilling** i den rækkefølge ([køen](plan-grafisk-loeft.md)). Skriv prompten efter mønstret i [prompt-lys-blender-1.md](prompt-lys-blender-1.md).
7. **Kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md), når en plads ellers er tom.
- **Prøvelisten:** Næste ledige nummer er 71.

## Kører, da dette blev skrevet
- Lys og farver · Bordet fra Blender (1): session_01VDmQuAetiL1TeT7T7mSv8P, gren `claude/lys-blender`.
- Småting · Forsidens hvide baggrund: session_01VDmQu9PSWCZ6tgbHLW56RX, gren `claude/negativ-dt`. Mangler 24 tests, dokumenter, PR og merge.
- Småting · Ustabile tests: session_01VDmQuBaseF4FfR8zLtNASi, gren `claude/ustabile-tests-2`.

## Husk
- PR og merge i to adskilte kald. Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false. Skitse-sessionerne til forsiden (session_01VDmQu8CWQQZ5kPV3gzvFNB og session_01VDmQuBUvxcjXPVbDYoWfDt) kan arkiveres, når forsiden er bygget. Grenen `claude/forsiden-b-skitse` merges ikke.
- En session over 200.000 tokens, der har stået stille i over en time: ny session fra dens gren.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- `get_session`, `archive_session`, `list_events` og `get_environment` fylder mest.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
