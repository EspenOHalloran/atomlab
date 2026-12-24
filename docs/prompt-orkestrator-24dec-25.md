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

## Kører, da dette blev skrevet (23. december kl. 22.30, alle tre pladser er fyldt)
- **Kvantefysik · Bænken fra Blender til alle (4):** session_01VDmQuAWs29E4a9jQJkc8wz, gren `claude/kvante-blender-4` (Opus high).
- **Solsystemet · Årstiderne: review:** session_01VDmQuBNJbpUuJxCzAjXUAR, gren `claude/aarstider-review` (Opus xhigh).
- **Småting · Ustabile tests:** session_01VDmQuBaseF4FfR8zLtNASi, gren `claude/ustabile-tests-2`.
- **Færdige:** Lys og farver i Blender (1) (grenen `claude/lys-blender` er pushet, men ikke merget, og skal ikke merges før session 2) og Forsidens hvide baggrund (#933).

## Køen (højst tre sessioner, én pr. spor, én Blender-model ad gangen)
1. **Lys og farver i Blender (2):** på den første frie plads. "Prompt til session 2" i [prompt-lys-blender-1.md](arkiv/prompt-lys-blender-1.md) (Opus xhigh), `source_revision: claude/lys-blender`, hvor `docs/prompt-lys-blender-2.md` ligger. Vigtigst: færre trekanter på pc (99.000 mod 14.000 i dag) og et lysere bord.
2. **Forsiden B:** [prompten](prompt-forsiden-b-byg.md) (Opus xhigh, to PR'er, to sessioner). Rettelsen i `js/scene3d.js` er merget, så den kan starte, når Småting · Ustabile tests er færdig (samme spor).
3. **Bohr B1:** [prompten](prompt-bohr-2.md) (Opus, high), når `claude/ustabile-tests-2` er merget.
4. **Årstiderne, løftet (del A):** når reviewet er merget, med `docs/prompt-aarstider-2.md` (Opus, high), uden nyt go. **Del B (jeres valg 23. december: "Tur først, så Stå i Danmark"):** efter del A turen (B2) og så B1, uden nyt go. **B1 skal være flot (jeres ord 23. december):** Opus xhigh, og vis brugeren et flot stillbillede fra Blender, før resten bygges. Skriv prompterne ud fra [review-aarstider.md](review-aarstider.md).
5. **Asteroidebæltet A4, "Turen og eftersynet":** **jeres go 23. december: "Ok til den sidste del af asteroidebæltet"**. Samme spor som Årstiderne, så den kommer efter Årstiderne del A og B. Prompten er A4 i [drejebogen](drejebog-asteroidebaeltet.md) afsnit 17 (Opus xhigh). Sig i prompten, at der er givet go.
6. **Huygens-sonden, Ild og Millers glasopstilling** i den rækkefølge ([køen](plan-grafisk-loeft.md)). Skriv prompten efter mønstret i [prompt-lys-blender-1.md](arkiv/prompt-lys-blender-1.md).
7. **Jorden tæt på Mars** (jeres go 23. december: "Byg den efter A4"): spor Solsystemet, efter A4. Skriv prompten ud fra [prompt-grafik-hoej.md](prompt-grafik-hoej.md) ("Også Mars").
8. **Curie** (jeres go 23. december: "Ja, og byg den også"): fakta og drejebog, når Bohrs bog er hel, og så byggetrinene uden at vente på prøven.
9. **Kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md), når en plads ellers er tom.
- **Prøvelisten:** Næste ledige nummer er 71.

## Spørgsmål til brugeren
Spørgsmål 1-3 er besvaret (A4, Curie og Jorden tæt på Mars). Årstiderne del B er også besvaret. Der er ingen åbne spørgsmål lige nu. Brugeren vil have spørgsmålene som pop op (`AskUserQuestion`), ét ad gangen, med anbefalingen først (jeres ønske 23. december).

## Husk
- PR og merge i to adskilte kald. Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false. Skitse-sessionerne til forsiden (session_01VDmQu8CWQQZ5kPV3gzvFNB og session_01VDmQuBUvxcjXPVbDYoWfDt) kan arkiveres, når forsiden er bygget. Grenen `claude/forsiden-b-skitse` merges ikke.
- En session over 200.000 tokens, der har stået stille i over en time: ny session fra dens gren.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- `get_session`, `archive_session`, `list_events` og `get_environment` fylder mest.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
