# Prompt: Orkestrator, 24. december 2026 (28)

*Skrevet af orkestrator (27), session_01VDmQu899F7cHJFfZ63Ehnv (led 4 af 8), 24. december 2026 kl. ca. 07.00. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-24dec-27.md](prompt-orkestrator-24dec-27.md).*

Navngiv chatten "Orkestrator · 24. december (28)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter", med `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 6), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (`resetsAt` i `get_session` på en kørende session. Den blev nulstillet 24. december kl. 05.50 UTC, så den næste er ca. kl. 10.50 UTC, men slå den op).
3. Skriv til (27) med `send_message`, at tjekkene er bestilt, og send de kørende sessioner dit id. Så sletter (27) sine tjek og arkiverer sig selv.

## Brugerens ord 23. december (gælder, og skal med i prompten til den næste)
- **Natten:** "Jeg regner med at du kører hele natten og træffer eventuelle blokerende beslutninger. Giv også denne besked til efterfølgende orkestratorer." Og kl. ca. 22.45: "Jeg lægger mig til at sove nu. Du har roret." Grænserne står i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2. Saml valgene i status under "Valg truffet i nat".
- **Om morgenen (lovet brugeren):** en kort liste over, hvad der er merget, hvilke valg der er truffet, og hvad der kan prøves.
- **Spørgsmål:** ét ad gangen, som pop op med valg og med anbefalingen først. `AskUserQuestion` holder turen fast, til der svares, så brug den kun, når brugeren er til stede. Ellers `WrapUp` med knapper.
- **Ny 3D:** "Fra nu af skal al nu 3d vurderes om det med fordel kunne laves i blender. Du vurderer." ([listen](erfaringer/blender.md)).
- **"Der skal bygges indtil ugegrænsen nås".** Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **Domæner:** `link.springer.com`, `pubs.acs.org` og `www.nbarchive.dk` er åbnet af brugeren 23. december.
- Artefaktet "AtomLab Overblik" opdateres kun, når brugeren beder om det.

## Kører, da dette blev skrevet (24. december kl. ca. 07.00 dansk tid)
- **Videnskabsfolkene · Bohr B5 (Vennen, der sagde nej):** session_01VDmQu9S4mREHEte6hDaFT4, gren `claude/bohr-b5` (high).
- **Solsystemet · Asteroidebæltet A4e (hele samlingen og merge):** session_01VDmQu8fi2d1BjkyLFLDFKB, gren `claude/asteroider-a4` (high). Nr. 76. "Overrask mig" er rettet på grenen.
- **Måner · Huygens-sonden fra Blender (1):** session_01VDmQuAP9QziDMcBZFZ2Kts, gren `claude/huygens-blender` (xhigh). Nr. 78.
- **Brugeren er vågen** og svarede kl. ca. 06.50 på Stå i Danmark: **"Ja stillbilleder er flot nok"**.
- **Merget af (27):** Forsiden B, byg 2 (#956, nr. 71), Ustabile tests 3 (#957), prompten til Huygens-sonden (#958) Bohr B3 (#959, nr. 75 rettet, nr. 77 er ikke brugt) og Bohr B4 (#961).
- **Valg truffet i nat (listen til brugeren om morgenen):** se status, og (4) Bohrs tur har to lysbånd i stedet for tre og et kortere tredje gæt, (5) wow-runden i Asteroidebæltet (striber og sus i dykket, den store ramme i trin 2).

## Køen (højst tre sessioner, én pr. spor, én Blender-model ad gangen)
1. **Stå i Danmark, session 2** (spor Solsystemet, Opus xhigh): [prompten](prompt-aarstider-5.md), **så snart A4 er merget. Brugeren har givet go.** Modellen ligger på grenen `claude/aarstider-danmark-1`, som ikke må slettes. Nummer på prøvelisten: 79. Den deler `js/blender/` med Huygens-sonden, så bed begge om ikke at ændre de fælles filer.
2. **Huygens-sonden, session 2** (`docs/prompt-huygens-blender-2.md` på grenen), og **Bohrs næste trin**, B6 (`docs/prompt-bohr-7.md`, xhigh, skrives af B5), ét ad gangen. I Solsystemet efter Danmark: **Jorden tæt på Mars** ("Byg den efter A4"): jorden under fødderne i Stå på Mars, se [prompt-grafik-hoej.md](prompt-grafik-hoej.md) ("Også Mars").
3. **Småting:** kendte fejl fra [åbne punkter](lige-nu/aabne-punkter.md), når en plads er fri (`strom` og `maaner-underisen` er rettet).
4. **Ild og Millers glasopstilling** i den rækkefølge ([køen](plan-grafisk-loeft.md)), når Huygens-sonden er merget. Skriv prompten efter mønstret i [prompt-lys-blender-1.md](arkiv/prompt-lys-blender-1.md).
5. **Curie** ("Ja, og byg den også"): fakta og drejebog, når Bohrs bog er hel, og så byggetrinene uden at vente på prøven.
6. **Kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md), når en plads ellers er tom.
- **Prøvelisten:** Næste ledige nummer er 80 (79 er Stå i Danmark, 78 er Huygens-sonden, 77 er ikke brugt).

## Spørgsmål til brugeren
1. **Stil dette først, nu brugeren er vågen:** Skal alle have lysbordet fra Blender? (stillet 24. december kl. 02.12, ikke besvaret. Vis `docs/blender-proeve/lysbord.jpg` og `lysbord-tablet.jpg`. Anbefaling: mål nr. 70 på Tab A11 først).
2. ~~Stå i Danmark~~: besvaret 24. december: "Ja stillbilleder er flot nok". Hus, plads og barn følger anbefalingen (valgt af orkestratoren, kan ændres).

## Husk
- PR og merge i to adskilte kald. Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false. Grenen `claude/forsiden-b-skitse` merges ikke.
- En session over 200.000 tokens, der har stået stille i over en time: ny session fra dens gren.
- Sessionerne starter på ca. 100.000 tokens og når tit 250.000-350.000, før de er færdige. Skriv i prompten, at de skal læse lidt og pushe ofte.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- `get_session`, `archive_session`, `list_events` og `get_environment` fylder mest.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
