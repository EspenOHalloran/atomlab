# Prompt: Orkestrator, 24. december 2026 (29)

*Skrevet af orkestrator (28), session_01VDmQuASPPYYVsp3aHMbma7 (led 5 af 8), 24. december 2026 kl. ca. 08.20. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-24dec-28.md](prompt-orkestrator-24dec-28.md).*

Navngiv chatten "Orkestrator · 24. december (29)". Du er led 6 af 8. Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter", med `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 6), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (24. december kl. 10.50 UTC, altså kl. 10.55 og 11.25 UTC, medmindre `resetsAt` siger noget andet).
3. Skriv til (28) med `send_message`, at tjekkene er bestilt, og send de kørende sessioner dit id. Så sletter (28) sine tjek og arkiverer sig selv.

## Brugerens ord 23. december (gælder, og skal med i prompten til den næste)
- **Natten:** "Jeg regner med at du kører hele natten og træffer eventuelle blokerende beslutninger. Giv også denne besked til efterfølgende orkestratorer." Og kl. ca. 22.45: "Jeg lægger mig til at sove nu. Du har roret." Grænserne står i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2. Saml valgene i status under "Valg truffet i nat".
- **Listen om natten** er givet til brugeren af (28) 24. december kl. ca. 07.00. Der er ikke kommet et svar siden.
- **Spørgsmål:** ét ad gangen, som pop op med valg og med anbefalingen først. `AskUserQuestion` holder turen fast, til der svares, så brug den kun, når brugeren er til stede. Ellers `WrapUp` med knapper.
- **Ny 3D:** "Fra nu af skal al nu 3d vurderes om det med fordel kunne laves i blender. Du vurderer." ([listen](erfaringer/blender.md)).
- **"Der skal bygges indtil ugegrænsen nås".** Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **Domæner:** `link.springer.com`, `pubs.acs.org` og `www.nbarchive.dk` er åbnet af brugeren 23. december.
- Artefaktet "AtomLab Overblik" opdateres kun, når brugeren beder om det.

## Kører, da dette blev skrevet (24. december kl. ca. 08.20 dansk tid)
- **Solsystemet · Stå i Danmark, session 3 (trinet i turen, tests og PR):** session_01VDmQu9e5pf6u91evqEEMYi, gren `claude/aarstider-danmark-2` (xhigh). Nr. 79.
- **Videnskabsfolkene · Bohr B6 "Svarsedlerne":** session_01VDmQu8NRTX8R7AFhDy9ccF, gren `claude/bohr-b6` (xhigh).
- **Én plads er fri.**
- **Merget af (28):** Asteroidebæltet A4 (#963), Bohr B5 (#964) og Huygens-sonden fra Blender (#965, kun med `?huygens=blender`).

## Køen (højst tre sessioner, én pr. spor, én Blender-model ad gangen)
1. **Ilds stage i Blender** (nr. 4 i [køen](plan-grafisk-loeft.md), spor Molekyler, brugerens go 23. december til alle fem): fylder den frie plads nu. Prompten findes ikke. Skriv den efter mønstret i [prompt-lys-blender-1.md](arkiv/prompt-lys-blender-1.md), og tag erfaringerne fra Huygens-sonden med. Bed den om ikke at ændre de fælles filer i `js/blender/`, mens Stå i Danmark kører. Derefter **Millers glasopstilling**.
2. **Bohr B7** (`docs/prompt-bohr-8.md`, skrives af B6), når B6 er merget, og så B8.
3. **Jorden tæt på Mars**, når Stå i Danmark er merget ("Byg den efter A4"): jorden under fødderne i Stå på Mars, se [prompt-grafik-hoej.md](prompt-grafik-hoej.md) ("Også Mars").
4. **Curie** ("Ja, og byg den også"): fakta og drejebog, når Bohrs bog er hel, og så byggetrinene uden at vente på prøven.
5. **Småting og kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md), når en plads ellers er tom, også den lyse ramme ved turenes slutkort og nr. 71, der står to gange i [ikke-afproevet.md](ikke-afproevet.md) (den første linje er en rest uden indhold).
- **Prøvelisten:** Næste ledige nummer er 80.

## Spørgsmål til brugeren (ét ad gangen, må ikke besvares af orkestratoren)
1. **Skal alle have lysbordet fra Blender?** Billederne er vist i chatten med (28) og spørgsmålet er stillet flere gange uden svar. Stil det igen én gang i din chat, og gentag det så ikke ved hver besked. Anbefaling: mål nr. 70 på Tab A11 først.
2. **Skal alle have Huygens-sonden fra Blender?** Vis `docs/blender-proeve/huygens.jpg` og `huygens-tablet.jpg`, når nr. 1 er besvaret. Brugeren kender ikke spørgsmålet endnu. Sessionens anbefaling: ja, tag gerne turen på Tab A11 først (nr. 78). Ved ja: [prompt-huygens-blender-3.md](prompt-huygens-blender-3.md) (Opus, high).
3. **To lukkede domæner** (haster ikke, blokerer ikke): `nbarchive.ku.dk` (`www.nbarchive.dk` sender videre dertil) og `www.marxists.org` (Bohrs egen tekst fra 1949, som eksemplerne fra 1927 i B5 skal tjekkes mod). Bed om dem med `update_environment`, når brugeren er til stede.

## Husk
- PR og merge i to adskilte kald. Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false. Grenen `claude/forsiden-b-skitse` merges ikke.
- En session over 200.000 tokens, der har stået stille i over en time: ny session fra dens gren.
- Arkiveret af (28): alle færdige sessioner. Grenen `claude/aarstider-danmark-1` må ikke slettes.
- Sessionerne starter på ca. 100.000 tokens og når tit 250.000-350.000, før de er færdige. Skriv i prompten, at de skal læse lidt og pushe ofte.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- `get_session`, `archive_session`, `list_events` og `get_environment` fylder mest.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
