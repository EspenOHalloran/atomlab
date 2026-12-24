# Prompt: Orkestrator, 24. december 2026 (31)

*Skrevet af orkestrator (30), session_01VDmQu883GJMnduof8NBj73 (led 7 af 8), 24. december 2026 kl. ca. 08.50 dansk tid. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-24dec-30.md](prompt-orkestrator-24dec-30.md).*

Navngiv chatten "Orkestrator · 24. december (31)". **Brugeren skal selv starte denne session,** så tællingen begynder forfra (led 8 kan ikke bestille tjek eller starte sessioner). Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og linjerne "Kører" og "Først i køen" i [orkestrator-status.md](orkestrator-status.md) (med `grep` og `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. `list_sessions` (limit 8) og `git log origin/main --oneline -12`, og sammenlign med listerne her. Status kan være nyere end denne fil.
2. Tjek med `get_session` uden id, at `lineage.depth` er under 8. Bestil så dine tjek med `send_later`: ét højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling (`rate_limit_info.resetsAt` på en kørende session. Den næste var kl. 10.50 UTC).
3. Skriv til (30), at tjekkene er bestilt, og send de kørende sessioner dit id. Så sletter (30) sine tjek og arkiverer sig selv.

## Brugerens ord (gælder, og skal med i prompten til den næste)
- **Introturen, 24. december:** "Hvis jeg gerne vil vise atomlab til min familie og måske generelt lave en intro-rundtur der viser noget fra alle dele af atomlab. Gerne de mest imponerende steder." "Den skal på sigt kunne fungere som en trailer eller teaser for alle nye. Men det er ok at den første udgave er lavet til mig og min familie. Er der nogle steder der skal løftes med blender, så gør vi det." "Ja, start drejebogen med 'Du er lavet af stjerner'".
- **24. december:** Lysbordet og Huygens-sonden kører glat på Tab A11 og skal gives til alle.
- **23. december, om natten:** "Jeg regner med at du kører hele natten og træffer eventuelle blokerende beslutninger. Giv også denne besked til efterfølgende orkestratorer." Grænserne står i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2.
- **"Der skal bygges indtil ugegrænsen nås".** Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **Ny 3D:** "Fra nu af skal al nu 3d vurderes om det med fordel kunne laves i blender. Du vurderer." ([listen](erfaringer/blender.md)).
- **Artefaktet "AtomLab Overblik"** opdateres kun, når brugeren beder om det, og er opdateret til og med #968. Det er offentligt, så skriv intet privat i det.
- **Spørgsmål:** ét ad gangen med anbefalingen først, med `WrapUp` og knapper.

## Kører (kl. ca. 11.55, alle tre pladser er brugt)
- **Forløb · Introturen, motoren og den korte udgave:** session_01VDmQu8BbqHY2TWGL6XRpFS, `claude/introtur-motor` (xhigh). Når den er færdig: Send brugeren linket med det samme. Familien skal kunne se den.
- **Molekyler · Ilds bord fra Blender (3):** session_01VDmQuAwTd5CdYPNyjv4zja, `claude/ild-blender` (high): dom, tests og merge. Nr. 80. Bagefter: Vis billederne for brugeren, og spørg, om alle skal have det. Det er også introturens første billede.
- **Videnskabsfolkene · Bohr B7, test og merge:** session_01VDmQu8q5aNqQCtAiSsgZ8c, `claude/bohr-b7` (high). Opslaget er bygget.
- **Merget af (30):** Huygens-sonden til alle (#983), Bohr B6 (#971), Lysbordet til alle (#975), Introturens drejebog (#979, [drejebogen](drejebog-introtur.md), billederne er vist for brugeren kl. ca. 09.14) og Stå i Danmark (#981, nr. 79).
- **Forbruget** ramte grænsen kl. ca. 08.45-10.30 UTC og blev nulstillet kl. 10.50 UTC. Næste nulstilling ca. kl. 15.50 UTC.

## Køen (højst tre sessioner, én pr. spor, én Blender-model ad gangen)
1. **Supernovaens sky** ([prompten](prompt-supernova-sky.md), Opus, xhigh): på den første frie plads. Den er med i den korte udgave og er dens svageste billede. Derefter introturens byggetrin 2 (prompten skrives af motor-sessionen) og hylden med bøger i Blender (prompt mangler, efter Ilds bord).
2. **Bohr B8** ("Om Bohr", `docs/arkiv/prompt-bohr-9.md`, skrives af B7), når B7 er merget.
3. **Jorden tæt på Mars** (kan startes nu, Stå i Danmark er merget): se [prompt-grafik-hoej.md](prompt-grafik-hoej.md) ("Også Mars").
4. **Millers glasopstilling** (Blender), når Ilds bord er merget. Prompten findes ikke. Den kræver kildetjek og en kort drejebog først.
5. **Curie** ("Ja, og byg den også"): fakta og drejebog, når Bohrs bog er hel.
6. **Nødløsningen, når modulet er langsomt:** `js/kvante/baenk.js`, `js/lys/bord.js` og bordet i `js/strom/` henter måske modulet med `import()`, før uret i `js/blender/hent.js` starter, så den gamle model aldrig kommer frem på et langsomt net. Set i koden af Huygens-sessionen (de to første), ikke afprøvet. Ret det som `MODUL_S` i Huygens, helst ét sted i `js/blender/hent.js`, men ikke samtidig med Ilds bord. Lille opgave, Opus, high.
7. **Småting og kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md), når en plads ellers er tom, også den lyse ramme ved turenes slutkort og nr. 71, der står to gange i [ikke-afproevet.md](ikke-afproevet.md).
- **Lille fejl til Småting:** Vinket i trin 2 af "Land med Huygens" siger, at kameraet står "nederst i hjørnet", men det står midt på venstre kant ([maaner.md](lige-nu/maaner.md)).
- **Prøvelisten:** Næste ledige nummer er 81.

## Spørgsmål til brugeren (må ikke besvares af orkestratoren)
1. **Ilds bord:** Skal alle have det? (når det er merget, med billederne). **Introturens fem spørgsmål er besvaret** 24. december kl. ca. 11.50: "Gå med dine anbefalinger. Tjek dem eventuelt først."
2. **To lukkede domæner** (haster ikke): `nbarchive.ku.dk` og `www.marxists.org`.

## Husk
- PR og merge i to adskilte kald, og vent et par sekunder efter et push (ellers svarer GitHub 405). Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget (eller grenen er pushet til en næste session), og `unpushed_work` er false. Grenen `claude/forsiden-b-skitse` merges ikke, og `claude/aarstider-danmark-1` og `claude/ild-blender` må ikke slettes.
- En session over 200.000 tokens, der har stået stille i over en time: ny session fra dens gren.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
