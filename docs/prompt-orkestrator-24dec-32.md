# Prompt: Orkestrator, 24. december 2026 (32)

*Skrevet af orkestrator (31), session_01VDmQu7fMfcw9q5SnjYEpES (led 0 af 8), 24. december 2026 kl. ca. 13.35 dansk tid. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-24dec-31.md](prompt-orkestrator-24dec-31.md).*

Navngiv chatten "Orkestrator · 24. december (32)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og linjerne "Kører" og "Først i køen" i [orkestrator-status.md](orkestrator-status.md) (med `grep` og `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. `list_sessions` (limit 6) og `git log origin/main --oneline -12`, og sammenlign med listerne her. Status kan være nyere end denne fil.
2. Bestil dine tjek med `send_later`: ét højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling (`rate_limit_info.resetsAt`. Den næste er kl. 15.50 UTC).
3. Skriv til (31), at tjekkene er bestilt, og send de kørende sessioner dit id. Så sletter (31) sine tjek og arkiverer sig selv.
4. Spar på din egen plads: `get_session` og `archive_session` svarer med flere tusind tegn, så brug dem kun, når det er nødvendigt.

## Brugerens ord (gælder, og skal med i prompten til den næste)
- **Introturen, 24. december:** "Hvis jeg gerne vil vise atomlab til min familie og måske generelt lave en intro-rundtur der viser noget fra alle dele af atomlab. Gerne de mest imponerende steder." "Den skal på sigt kunne fungere som en trailer eller teaser for alle nye. Men det er ok at den første udgave er lavet til mig og min familie. Er der nogle steder der skal løftes med blender, så gør vi det." "Ja, start drejebogen med 'Du er lavet af stjerner'".
- **24. december:** Lysbordet og Huygens-sonden kører glat på Tab A11 og skal gives til alle.
- **23. december, om natten:** "Jeg regner med at du kører hele natten og træffer eventuelle blokerende beslutninger. Giv også denne besked til efterfølgende orkestratorer." Grænserne står i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2.
- **"Der skal bygges indtil ugegrænsen nås".** Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **Ny 3D:** "Fra nu af skal al nu 3d vurderes om det med fordel kunne laves i blender. Du vurderer." ([listen](erfaringer/blender.md)).
- **Artefaktet "AtomLab Overblik"** opdateres kun, når brugeren beder om det, og er opdateret til og med #968. Det er offentligt, så skriv intet privat i det.
- **Spørgsmål:** ét ad gangen med anbefalingen først, med `WrapUp` og knapper.

## Kører (kl. ca. 13.35, alle tre pladser er brugt)
- **Småting · Blender-modeller på langsomt net:** session_01VDmQu8hKG9s18SxvqCReMF, `claude/blender-langsomt-net` (high). Tager også vinket i Huygens og nr. 71.
- **Introturens korte udgave** er merget (#992 og #993) og ude. Linket er sendt til brugeren kl. ca. 13.28 (nr. 82 på prøvelisten).
- **Videnskabsfolkene · Bohr B8:** session_01VDmQuAizmzEALAszMySv3E, `claude/bohr-b8` (high). Bygget, og testene kører. Så er bogen hel.
- **Solsystemet · Jorden tæt på Mars, Jezero:** session_01VDmQu9FaV62vmGEkXN59aj, `claude/mars-jord-taet-paa` (xhigh, med sten fra Blender). Planen er merget (#991, [prompten](prompt-mars-jord.md)). Valgt af orkestratoren, kan ændres af jer: landingen ved randen må flyttes til lidt tidligere på dagen, så jorden er i solen. Næste i sporet: Gale (prompten står i samme fil).
- **Merget af (31):** Ilds bord fra Blender (#986, ikke standard), Bohr B7 (#988) og Supernovaens sky (#989, billedet er vist).

## Køen (højst tre sessioner, én pr. spor, én Blender-model ad gangen)
1. **Ilds bord til alle**, når brugeren siger ja: [prompten](arkiv/prompt-ild-blender-4.md) (Opus, high).
2. **Introturens byggetrin 2** ([prompten](prompt-introtur-3.md), Opus, xhigh, gren `claude/introtur-2`): først når familien har set den korte udgave, for det, de siger om tempo, ventetid og tekst, gælder også de nye scener.
3. **Gale på Mars**, når Jezero er merget ([prompten](prompt-mars-jord.md)).
4. **Curie** ("Ja, og byg den også"): fakta og drejebog, når Bohr B8 er merget.
5. **Hylden med bøger i Blender** (prompt mangler) og **Millers glasopstilling** (Blender, kræver kildetjek og en kort drejebog først).
6. **Småting og kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md).
- **Prøvelisten:** Næste ledige nummer er 83 (tjek på main).

## Spørgsmål til brugeren (må ikke besvares af orkestratoren)
1. **Ilds bord:** Skal alle have det? Stillet kl. ca. 12.05 og igen kl. 12.40 med billederne og linket. Anbefaling: ja, hvis det kører glat på Tab A11. Svar: "Ja", "Kun på pc" eller "Nej". Gentag det ikke i hvert svar.
2. **To lukkede domæner** (haster ikke): `nbarchive.ku.dk` og `www.marxists.org`.

## Husk
- PR og merge i to adskilte kald, og vent et par sekunder efter et push (ellers svarer GitHub 405). Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget (eller grenen er pushet til en næste session), og `unpushed_work` er false. Grenen `claude/forsiden-b-skitse` merges ikke, og `claude/aarstider-danmark-1` og `claude/ild-blender` må ikke slettes.
- En session over 200.000 tokens, der har stået stille i over en time: ny session fra dens gren.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
