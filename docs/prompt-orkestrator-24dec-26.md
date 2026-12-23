# Prompt: Orkestrator, 24. december 2026 (26)

*Skrevet af orkestrator (25), session_01VDmQu7Xg3ZsGhH6V9wyJYR (led 2 af 8), 23. december 2026 kl. ca. 22.50. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-24dec-25.md](prompt-orkestrator-24dec-25.md).*

Navngiv chatten "Orkestrator · 24. december (26)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter", med `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 6), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (`resetsAt` i `get_session`. Den kendte er 24. december kl. 01.50 dansk tid = 00.50 UTC).
3. Skriv til (25) med `send_message`, at tjekkene er bestilt, og send de kørende sessioner dit id. Så sletter (25) sine tjek og arkiverer sig selv.

## Brugerens ord 23. december (gælder, og skal med i prompten til den næste)
- **Natten:** "Jeg regner med at du kører hele natten og træffer eventuelle blokerende beslutninger. Giv også denne besked til efterfølgende orkestratorer." Og kl. ca. 22.45: "Jeg lægger mig til at sove nu. Du har roret." Grænserne står i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2. Saml valgene i status under "Valg truffet i nat".
- **Om morgenen (lovet brugeren):** en kort liste over, hvad der er merget, hvilke valg der er truffet, og hvad der kan prøves.
- **Spørgsmål:** ét ad gangen, som pop op med valg og med anbefalingen først. `AskUserQuestion` holder turen fast, til der svares, så brug den kun, når brugeren er til stede. Ellers `WrapUp` med knapper.
- **Ny 3D:** "Fra nu af skal al nu 3d vurderes om det med fordel kunne laves i blender. Du vurderer." ([listen](erfaringer/blender.md)).
- **"Der skal bygges indtil ugegrænsen nås".** Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **Domæner:** `link.springer.com`, `pubs.acs.org` og `www.nbarchive.dk` er åbnet af brugeren 23. december.
- Artefaktet "AtomLab Overblik" opdateres kun, når brugeren beder om det.

## Kører, da dette blev skrevet
- **Småting · Forsiden B: byg 1:** session_01VDmQu8r5NFX2P27q7nhNag, gren `claude/forsiden-b-1` (xhigh). Prøvelisten nr. 71.
- **Lys og farver · Bordet fra Blender (2):** session_01VDmQu8dyqomnnegQJauR4v, gren `claude/lys-blender` (xhigh). Nr. 70. Bliver ikke standard, før brugeren har set sammenligningen.
- **Solsystemet · Årstiderne: løftet (A):** session_01VDmQu7DAKSfQehZNdxCCKx, gren `claude/aarstider-loeft` (high). Nr. 72.
- **Merget af (25):** Ustabile tests (#936), reviewet af Årstiderne (#937) og kvantebænken til alle (#941).

## Køen (højst tre sessioner, én pr. spor, én Blender-model ad gangen)
1. **Bohr B1:** [prompten](prompt-bohr-2.md) (Opus, high), på den første frie plads. Brug `ståStille(page)` i `tests/opdagelser.mjs` i stedet for faste pauser (#936). Derefter Bohrs næste trin.
2. **Forsiden B, PR 2 (Ture):** [prompten](prompt-forsiden-b-byg.md) (Opus xhigh, ny session), når byg 1 er merget.
3. **Solsystemet, ét ad gangen, alt med go fra brugeren:**
   - **Årstiderne B2**, turen med ét gæt ([review-aarstider.md](review-aarstider.md), prompten skrives af A i `docs/prompt-aarstider-3.md`).
   - **Årstiderne B1 "Stå i Danmark"** (Opus xhigh, 2 PR'er). Brugeren: "stå i Danmark skal være flot" og "Bare et almindeligt dansk hus med have". Først et flot stillbillede fra Blender af juni og december, som tabletten også kan vise. **Det er lovet brugeren, at der ikke bygges videre, før brugeren har set det**, heller ikke om natten. Tag så næste punkt imens.
   - **Asteroidebæltet A4** ([drejebogen](drejebog-asteroidebaeltet.md) afsnit 17, Opus xhigh). Sig i prompten, at der er givet go.
   - **Jorden tæt på Mars** ("Byg den efter A4"): jorden under fødderne i Stå på Mars, se [prompt-grafik-hoej.md](prompt-grafik-hoej.md) ("Også Mars").
4. **Huygens-sonden, Ild og Millers glasopstilling** i den rækkefølge ([køen](plan-grafisk-loeft.md)), når Lys og farver er merget. Skriv prompten efter mønstret i [prompt-lys-blender-1.md](prompt-lys-blender-1.md).
5. **Curie** ("Ja, og byg den også"): fakta og drejebog, når Bohrs bog er hel, og så byggetrinene uden at vente på prøven.
6. **Kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md), når en plads ellers er tom.
- **Prøvelisten:** Næste ledige nummer er 73.

## Spørgsmål til brugeren
Ingen åbne lige nu. Når Lys og farver er færdig: Skal alle have bordet fra Blender? (vis sammenligningen).

## Husk
- PR og merge i to adskilte kald. Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false. Skitse-sessionerne til forsiden (session_01VDmQu8CWQQZ5kPV3gzvFNB og session_01VDmQuBUvxcjXPVbDYoWfDt) kan arkiveres, når forsiden er bygget. Grenen `claude/forsiden-b-skitse` merges ikke.
- En session over 200.000 tokens, der har stået stille i over en time: ny session fra dens gren.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- `get_session`, `archive_session`, `list_events` og `get_environment` fylder mest.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
