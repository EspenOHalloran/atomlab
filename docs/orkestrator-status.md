# Orkestratoren: status

*Opdateret 3. december 2026 kl. ca. 19:50 UTC af orkestratoren session_01YQoBWKSahDdkypJPVUsR8S ved skift til en ny orkestrator (konteksten var for lang). Det ældre står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md) og [arkiv/orkestrator-status-nov-2026.md](arkiv/orkestrator-status-nov-2026.md). Hold filen under ca. 5 KB.*

## Hvad kører, og hvad venter
- **Kører (3. december kl. ca. 19:45 UTC):** Ild 3 PR 1 "turen og trekanten" (session_01YQoBWK9KMvb4PgFbt9zLz7, tests kører). Merget 3. december: Batteriet PR 2 (#559) og PR 3 (#562), Ild 3-planen (#560, #561), Kvantefysik T1 (#563) og T2 (#564). Tjek den med `gh api .../pulls?state=all` og `get_session`, og arkivér den, når den er merget. Det sidste spørgsmål til jer: skal wow-eftersynet startes nu (orkestratorens anbefaling: vent, til Ild 3 PR 1 er færdig, pga. ugegrænsen)?
- **Jeres ønske 2. december: ingen byggesessioner uden jeres go.** Spørg kort med anbefaling, én ting ad gangen. Venter på go: (1) Ild 3 PR 2 "gryden" (efter PR 1, [plan-ild-3.md](plan-ild-3.md) afsnit 6), (2) Kvantefysik T3 turen "Atomets toner" ([plan-kvante-forloeb-2-3.md](plan-kvante-forloeb-2-3.md) afsnit 8, med wow-runden), (3) Wow-eftersynet ([prompt-wow-eftersyn.md](prompt-wow-eftersyn.md), Opus xhigh, kun en liste).
- **Jeres ønske 3. december: mere wow i 3D.** Wow-runden i hver PR, der rører 3D (stilguiden C1, tjekliste E). Effort høj, xhigh kun til nye shadere og svær fysik. Skriv det i prompterne til nye byggesessioner. Ugegrænsen gav en advarsel 3. december.
- **Røde tests på main (fra PR 1):** `ild` og `molekyler-forloeb` fejler også alene (under Åbne punkter). Kan blive en Småting-opgave.
- **Effort:** høj, hvor xhigh ikke er nødvendig (xhigh koster ca. 15-27 $ pr. PR).
- **Prøven med sønnen:** en Sonnet-session på den anden konto guider jer; svarene skrives i `proeven-svar-2026-12.md`. Status "prøve": Ild 2, Kvantefysik forløb 3, Begyndelsens lyn.
- **Småting, der kan tages:** `docs/kode/tid.md` og `docs/kode/forloeb.md` er over 20 KB. "Massen bliver til energi" i Ordbogen og Einsteins opslag (Åbne punkter). BepiColombo efter 10. december.
- Tjek altid PR'en med `gh api .../pulls/<n> --jq .merged`; beskeder fra sessioner kan blive afvist af tilladelserne. `send_later` virker, cron gør ikke.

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

## Venter på jer
- **Prøven med sønnen** ([guide-proeven.md](guide-proeven.md)). Blokerer SF3 og Mørkt stof MS1-MS4.
- **Prøver på enhederne:** pc og mobil i Gåderne (navne, swipe, knib og zoom), Enceladus' skyggegrænse, stenene ved Naukluft, Curiosity og Planet 9 på tabletten, 4k-højdekortet på pc'en. Hvilken gåde gav lange stop (180-610 ms) på pc?
- **Rettighedslinjen** for Smithsonians skanning fra 1915 (biodiversitylibrary.org har robottjek, læses i en browser). Sagans sidetal kræver et lån på archive.org i en browser.
- **Kendte røde tests:** `batteri` (også alene på main), `frigiv` og `overblik` (kun under belastning).

## Skift af orkestrator (regler, 20. november 2026)
Kontekst holdes kort. Hver time: læs kun denne fil og `list_sessions`; er der intet nyt, svar med én linje og stop. **Skift ved ca. 250.000 tokens:** opret en ny orkestrator med `create_session` (`source_url: https://github.com/EspenOHalloran/atomlab`, Opus, medium) med prompten "Du er orkestratoren for AtomLab. Læs docs/orkestrator-status.md og følg den.", opret et nyt skema (cron `0 * * * *`, `persistent_session_id` = den nye session), slå dit eget fra, og skriv til brugeren. Opdatér denne fil, før du skifter. Hver gang en session er færdig og merget: arkivér den, og flyt det færdige ud af denne fil.
