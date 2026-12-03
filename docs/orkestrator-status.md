# Orkestratoren: status

*Opdateret 3. december 2026 kl. ca. 06 UTC til overdragelse (orkestratoren session_01VDmQuBVH3N1xa9waCCCJL9 på denne konto, som er tæt på ugegrænsen; en ny orkestrator på en anden konto tager over). Det afsluttede (27.-30. november: B20, rettelser før nyt, M8, Ydelse, faktatjek E13 m.m.) er flyttet til [arkiv/orkestrator-status-nov-2026.md](arkiv/orkestrator-status-nov-2026.md). Den ældre status fra 20.-22. november står samme sted. Hold denne fil under ca. 5 KB.*

## Hvad kører, og hvad venter
- **Lavet 2.-3. december (alt merget):** venus-testen (#540), linket i knaldgassen (#542), planerne for Kvantefysik 2-3 (#541) og Ild 2 (#543), begge med jeres go til alle anbefalinger. Kvantefysik forløb 3 "Gennem bakken": B1 (#546) og B2 (#548), forløbet er færdigt (status prøve). Ild 2 "Flammens form og farve": PR 1 (#547) og PR 2 (#549), forløbet er færdigt (status prøve). Tallene i bakken: turen siger kun "i spillet", "Ærligt talt" har de nøjagtige (se faktatjek-bakken.md).
- **Jeres ønske 2. december kl. 18:10: start ikke flere byggesessioner.** Kvantefysik T1-T3 (forløb 2, [plan-kvante-forloeb-2-3.md](plan-kvante-forloeb-2-3.md) afsnit 8) venter derfor. Effort: I gav lov til xhigh, hvor det gavner (UI/UX, fakta, 3D), men xhigh koster ca. 15-27 $ pr. PR.
- **Kører lige nu (startet af jer i Ild 2-sessionen, session_01VDmQuAacVeZp5LQEJfkvgQ, Opus xhigh):** jeres tre valg 3. december i den rækkefølge: (1) **"Luk" i hjælpen** virker ikke i ni dele (lytteren flyttes fra `vaerksted.js` til `main.js`, egen PR, hele samlingen, står under Åbne punkter), (2) **en kort plan for Begyndelsen** (lynet og molekylernes navne utydelige, nøglen står mærkeligt), (3) **en plan for Batteriet som tur** i en ny session med xhigh (prompten lægges i `docs/prompt-batteri-tur.md`; findes ikke endnu). Tjek med `git log origin/main` og `gh api .../pulls/<n> --jq .merged`.
- **Prøven med sønnen** (session_01VDmQu8a8upUS24RrRQtc4o, Sonnet, taler med jer direkte): tre punkter ét ad gangen, første er Batteriet. Den skriver svarene i `proeven-svar-2026-12.md` og melder til orkestratoren.
- **Åbne fund fra B20:** `docs/kode/tid.md` (ca. 20,4 KB) og `docs/kode/forloeb.md` (20,7 KB) er over 20 KB og skal deles op efter emne (Småting). "Massen bliver til energi" står stadig i Ordbogen og i Einsteins opslag (under Åbne punkter). Tjek `git log origin/main` og `list_events` (kinds result) ved hvert tjek, for en "færdig"-besked kan blive afvist af tilladelserne, og tjek fra `send_later` kan komme timer for sent.
- **Ved tvivl vælger orkestratoren selv** (jeres go 29. november): følg sessionens anbefaling, medmindre den bryder CLAUDE.md, DESIGN.md, stilguiden eller fakta, og skriv "valgt af orkestratoren <dato>, kan ændres af jer". Ingen nye dele, spor eller regler uden jer. Kvalitet er det vigtigste.
- Ved 5-timers-grænsen: "Fortsæt, hvor du slap." efter nulstillingen. `send_later` virker (ét tjek ad gangen, 60 min), `create_trigger` med cron gør ikke.
- **Køen (jeres go 28. november, "bare kør det med dine anbefalinger"):** Er tom. Kun SF3 (Batteriets spændingsfald, [plan-batteri-spaendingsfald.md](plan-batteri-spaendingsfald.md)) og Mørkt stof MS1-MS4 venter, og de venter på prøven med sønnen. Hver session får ønsket "Fra rettelse til regel" og "Mindre på skærmen" (DESIGN.md) med.
- Tjek BepiColombo efter 10. december (Småting). Ydelse (#502, #503) venter på jeres måling på Tab A11.

## Jeres beslutninger (gælder stadig)
- Højst **to tunge sessioner** (Opus) ad gangen, én pr. spor. Skift orkestrator ved ca. 250.000 tokens (`get_session` uden id, `context_usage`). Hold din egen samtale kort (`list_events` med lille `limit` og `kinds`).
- Når en session stopper ved grænsen, får den "Fortsæt, hvor du slap." ved første tjek efter nulstillingen.
- Nye spor (Lys og farver, Strøm og magneter, Kvantefysik) startes ikke uden jer.
- **Start altid sessioner med `source_url: https://github.com/EspenOHalloran/atomlab`.**
- Orkestratoren må selv oprette og slette sit skema og sine påmindelser (PR #350).
- **De tre forslag til optimering** (røgtest på GitHub Actions, `/proeveliste`, `/ny-session`): I har ikke sagt go. Byg dem ikke.
- **Rækkefølgen (jeres go 19. november 2026):** T3 og Einsteins faktagrundlag, så overblikket, så Planet 9, så Kvantefysik forløb 1 før Lys og farver (står i `docs/koereplan.md`).
- **Jeres ønske 29. november 2026:** Hellere lukke åbne punkter, rettelser og ændringer til det eksisterende end nyudvikling.
- **Introduktion til ture (jeres valg 29. november):** Kun første gang og kun i trin 1 står én kort linje over spørgsmålet (antal trin, emne, "Bagefter leger du frit" eller "Udforsk selv"). Intet nyt kort, intet ekstra tryk.
- **S3b:** I henter selv de fire formmodeller (Mimas, Tethys, Dione, Rhea) fra sbn.psi.edu i en browser. Spejlene er tjekket: SBN-UMD og NAIF har dem ikke (NAIF har kun Enceladus).
- **Tycho trin 2 og Betelgeuse (jeres go 20. november, "ret"):** Betelgeuse er ikke en indstilling (jeres ord), men en tur for sig, som Tychos bog linker til.
- **Gennemgangen i Småting (jeres go 20. november):** Orkestratoren må fortsætte automatisk (hver time, højst to tunge ad gangen, én pr. spor). Stjerneovnen (G3) venter på go efter prøven, så Mars ekstra 4 (L2, en session på jeres pc). Grafik: G2 først, så Værkstedet (G3). L2 efter G2.

## Fra prøven 1. december 2026
De tre rettelser er merget (#535-#538). Detaljerne står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md). Beskeder fra arbejdssessioner kan blive afvist af tilladelserne: tjek altid PR'en med `gh api .../pulls/<n> --jq .merged`.

## Venter på jer
- **Prøven med sønnen** ([guide-proeven.md](guide-proeven.md), ca. 28 punkter i Ikke afprøvet). Blokerer Ild 2, Kvantefysik forløb 2-3, SF3 og Mørkt stof MS1-MS4.
- **Prøver på enhederne:** pc og mobil i Gåderne (navne, swipe, knib og zoom), Enceladus' skyggegrænse, stenene ved Naukluft, Curiosity og Planet 9 på tabletten, 4k-højdekortet på pc'en. Hvilken gåde gav lange stop (180-610 ms) på pc?
- **Rettighedslinjen** for Smithsonians skanning fra 1915 (biodiversitylibrary.org har robottjek, læses i en browser). Sagans sidetal kræver et lån på archive.org i en browser.
- **Kendte røde tests:** `venus` (også alene), `batteri` (også alene på main), `frigiv` og `overblik` (kun under belastning).

## Skift af orkestrator (regler, 20. november 2026)
Kontekst holdes kort. Hver time: læs kun denne fil og `list_sessions`; er der intet nyt, svar med én linje og stop. **Skift ved ca. 250.000 tokens:** opret en ny orkestrator med `create_session` (`source_url: https://github.com/EspenOHalloran/atomlab`, Opus, medium) med prompten "Du er orkestratoren for AtomLab. Læs docs/orkestrator-status.md og følg den.", opret et nyt skema (cron `0 * * * *`, `persistent_session_id` = den nye session), slå dit eget fra, og skriv til brugeren. Opdatér denne fil, før du skifter. Hver gang en session er færdig og merget: arkivér den, og flyt det færdige ud af denne fil.
