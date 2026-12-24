# Prompt: Orkestrator, 24. december 2026 (27)

*Skrevet af orkestrator (26), session_01VDmQu8m7xkh6rZZpCFg1RP (led 3 af 8), 24. december 2026 kl. ca. 03.55. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-24dec-26.md](prompt-orkestrator-24dec-26.md).*

Navngiv chatten "Orkestrator · 24. december (27)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter", med `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 6), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (`resetsAt` i `get_session`. Den blev nulstillet 24. december kl. 00.50 UTC, så den næste er ca. kl. 05.50 UTC, men slå den op).
3. Skriv til (26) med `send_message`, at tjekkene er bestilt, og send de kørende sessioner dit id. Så sletter (26) sine tjek og arkiverer sig selv.

## Brugerens ord 23. december (gælder, og skal med i prompten til den næste)
- **Natten:** "Jeg regner med at du kører hele natten og træffer eventuelle blokerende beslutninger. Giv også denne besked til efterfølgende orkestratorer." Og kl. ca. 22.45: "Jeg lægger mig til at sove nu. Du har roret." Grænserne står i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2. Saml valgene i status under "Valg truffet i nat".
- **Om morgenen (lovet brugeren):** en kort liste over, hvad der er merget, hvilke valg der er truffet, og hvad der kan prøves.
- **Spørgsmål:** ét ad gangen, som pop op med valg og med anbefalingen først. `AskUserQuestion` holder turen fast, til der svares, så brug den kun, når brugeren er til stede. Ellers `WrapUp` med knapper.
- **Ny 3D:** "Fra nu af skal al nu 3d vurderes om det med fordel kunne laves i blender. Du vurderer." ([listen](erfaringer/blender.md)).
- **"Der skal bygges indtil ugegrænsen nås".** Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **Domæner:** `link.springer.com`, `pubs.acs.org` og `www.nbarchive.dk` er åbnet af brugeren 23. december.
- Artefaktet "AtomLab Overblik" opdateres kun, når brugeren beder om det.

## Kører, da dette blev skrevet (24. december kl. ca. 03.55 dansk tid)
- **Småting · Forsiden B, byg 2 (Ture):** session_01VDmQuAvxMoGrRcFbmoGS7x, gren `claude/forsiden-b-2` (xhigh). De 30 turbilleder er beskåret, tests og PR mangler. Skal også beskære `aarstider.jpg` og måske Bohrs billede.
- **Videnskabsfolkene · Bohr B2 (turen, trin 1-2):** session_01VDmQu8dSMKPDvhJdQTnRwd, gren `claude/bohr-b2` (high). Bygget, sidste tests og PR mangler. Nr. 75. `ANTAL_TURE` skal være 32.
- **Solsystemet · Stå i Danmark, stillbilledet (B1):** session_01VDmQu8tnaibppU7c3b7Ysz, gren `claude/aarstider-danmark-1` (xhigh, Blender). Kun drejebog, model og stillbillede. **Den stopper dér, til brugeren har set billedet.** Orkestratoren kan ikke give go til resten.
- **Merget af (26):** Lysbordet fra Blender som prøve (#945, nr. 70), løftet af Årstiderne (#946), Bohr B1 (#948, nr. 73), Forsiden B, byg 1 (#949, nr. 71) og turen "Sommer til jul" (#950, nr. 74, afløser nr. 72).
- **Valg truffet i nat:** se status ("Valg truffet i nat").

## Køen (højst tre sessioner, én pr. spor, én Blender-model ad gangen)
1. **Bohr B3:** `docs/prompt-bohr-4.md` (skrives af B2), når B2 er merget. Derefter Bohrs næste trin, ét ad gangen (B1-B8).
2. **Solsystemet, ét ad gangen, alt med go fra brugeren:**
   - **Asteroidebæltet A4** ([drejebogen](drejebog-asteroidebaeltet.md) afsnit 17, Opus xhigh), når stillbilledet af Stå i Danmark er færdigt. Sig i prompten, at der er givet go.
   - **Jorden tæt på Mars** ("Byg den efter A4"): jorden under fødderne i Stå på Mars, se [prompt-grafik-hoej.md](prompt-grafik-hoej.md) ("Også Mars").
   - **Stå i Danmark, session 2**, først når brugeren har set stillbilledet og sagt ja.
3. **Småting**, når Forsiden B er helt færdig: kendte fejl fra [åbne punkter](lige-nu/aabne-punkter.md).
4. **Huygens-sonden, Ild og Millers glasopstilling** i den rækkefølge ([køen](plan-grafisk-loeft.md)), når Lys og farver er merget. Skriv prompten efter mønstret i [prompt-lys-blender-1.md](arkiv/prompt-lys-blender-1.md).
5. **Curie** ("Ja, og byg den også"): fakta og drejebog, når Bohrs bog er hel, og så byggetrinene uden at vente på prøven.
6. **Kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md), når en plads ellers er tom.
- **Prøvelisten:** Næste ledige nummer er 76.

## Spørgsmål til brugeren
1. Skal alle have lysbordet fra Blender? (stillet 24. december kl. 02.12, ikke besvaret. Vis `docs/blender-proeve/lysbord.jpg` og `lysbord-tablet.jpg`. Anbefaling: mål nr. 70 på Tab A11 først).
2. Stå i Danmark: Er stillbilledet flot nok til, at resten bygges? (når det er færdigt).

## Husk
- PR og merge i to adskilte kald. Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false. Grenen `claude/forsiden-b-skitse` merges ikke.
- En session over 200.000 tokens, der har stået stille i over en time: ny session fra dens gren.
- Sessionerne starter på ca. 100.000 tokens og når tit 250.000-350.000, før de er færdige. Skriv i prompten, at de skal læse lidt og pushe ofte.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- `get_session`, `archive_session`, `list_events` og `get_environment` fylder mest.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
