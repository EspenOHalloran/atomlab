# Orkestratoren: status

*Opdateret 6. december kl. ca. 08:55 UTC af orkestratoren session_01YQoBWHpcTCw1SuU8NhMU8a ved skift til en ny orkestrator. Det ældre står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md) og [arkiv/orkestrator-status-nov-2026.md](arkiv/orkestrator-status-nov-2026.md). Hold filen under ca. 5 KB.*

## Hvad kører, og hvad venter
- **Orkestrator nu:** session_01YQoBWHpcTCw1SuU8NhMU8a (startet af jer 4. december kl. 21:04 UTC). Den gamle (…Lo6zWTtpuowgAuhau) er arkiveret.
- **Jeres go 6. december: "du kører bare nu", gå med anbefalingerne.** Tablet-prøverne 6. december er merget (#606-#610).
- **Færdigt 6. december:** "Når atomer mødes" (#612), "Dit første atom" trin 5 ("Kun grafik" skjulte systemet, #613), rodaarsager.md delt op (#614) og de ustabile tests (#615).
- **Kører:** "Kvantefysik · Omarbejd \"Atomets toner\"" (session_01YQoBWMih7xHNPMyvK9tDra, Opus xhigh). Skitsen er godkendt af orkestratoren (5 trin, ny kernesætning, UV grå og ikke lilla, forstørrelsen præcis). Den bygger og melder "færdig".
- **Køen:** intet andet. Resten af Åbne punkter kræver jeres målinger. Køreplanens "M6" er allerede bygget (29. november). Start ikke nyt uden jer. Ugegrænsen har advaret.
- **Næste prøve (jeres):** trin 5 i Dit første atom, "Når atomer mødes", de nye "Atomets toner", forløb 3, gættene, underteksterne og W1-W6.
- **Venter på jer:** forslaget om gættene (`lige-nu/smaating.md`), som afgøres efter den næste prøve. Mørkt stof, SF3 og nye spor.
- Færdigt 4. december: Kvantefysik T3 (#584), de røde tests (#582), wow-serien W1-W6 (#572-#578), grafen i Tyngdebølger (#580), notaterne fra pc-prøven (#599) og prompten til tablet-prøverne (#600).
- **Jeres ønske 2. december: ingen byggesessioner uden jeres go.** Spørg kort med anbefaling, én ting ad gangen. Næste forslag: tages fra køreplanen og Åbne punkter (spørg først).
- **Jeres ønske 3. december: mere wow i 3D.** Wow-runden i hver PR, der rører 3D (stilguiden C1, tjekliste E). Effort høj, xhigh kun til nye shadere og svær fysik. Skriv det i prompterne til nye byggesessioner. Ugegrænsen gav en advarsel 3. december.
- **Effort:** høj, hvor xhigh ikke er nødvendig (xhigh koster ca. 15-27 $ pr. PR).
- **Prøven med sønnen:** en Sonnet-session på den anden konto guider jer; svarene skrives i `proeven-svar-2026-12.md`. Status "prøve": Ild 2, Kvantefysik forløb 3, Begyndelsens lyn.
- **Småting, der kan tages:** BepiColombo efter 10. december.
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
- **Kendte røde tests:** `frigiv` og `overblik` (kun under belastning).

## Skift af orkestrator (regler, 20. november 2026)
Kontekst holdes kort. Hver time: læs kun denne fil og `list_sessions`; er der intet nyt, svar med én linje og stop. **Skift ved ca. 250.000 tokens:** opret en ny orkestrator med `create_session` (`source_url: https://github.com/EspenOHalloran/atomlab`, Opus, medium) med prompten "Du er orkestratoren for AtomLab. Læs docs/orkestrator-status.md og følg den.", opret et nyt skema (cron `0 * * * *`, `persistent_session_id` = den nye session), slå dit eget fra, og skriv til brugeren. Opdatér denne fil, før du skifter. Hver gang en session er færdig og merget: arkivér den, og flyt det færdige ud af denne fil.
