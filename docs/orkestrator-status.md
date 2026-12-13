# Orkestratoren: status

*Opdateret 13. december kl. ca. 21:05 UTC af orkestratoren session_01VDmQuAKrirC7mL7BrrCXiz. Det ældre står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md) og [arkiv/orkestrator-status-nov-2026.md](arkiv/orkestrator-status-nov-2026.md). Hold filen under ca. 5 KB.*

## Hvad kører, og hvad venter
- **Kører (jeres go 13. december kl. ca. 21 UTC: "go, start skyggerne glider og tag resten i rækkefølge"):** "Måner · Skyggerne glider" (session_01VDmQu8j4gQRRgJwqFThFhH, Opus høj). **Køen bagefter, én ad gangen** ([prompt-maalinger-rettelser.md](prompt-maalinger-rettelser.md)): 2 "Småting · Høj-reglen og Titans atmosfære" (Opus medium), 3 "Småting · Høj som ægte Høj" (Opus høj, laver en plan og spørger om go først), 4 "Måner · Sten og blokke" (Opus medium). Merget 13. december: #682 jeres målinger (måling 7-10).
- **Merget 10.-11. december:** #663-#667, #669, #671-#676 (bl.a. Grafiktrinene, Einsteins tempo, jeres målinger, #673 Hvor er jeg?).
- **Merget i nat (11.-12. december):** #678 Måner · Jorden tæt på (detaljerne tæt på, blokke og sten i 3D, Europas sted flyttet ind i solen, Højs løft 1+2, kortene i strimler, lagskiftet ved Enceladus rettet); #679 Småting · Ryk på tabletten (alle månens shadere laves bag tæppet, skyggestrimler 128×64 på Tablet, undertrinnet holdes i Basis); #680 Småting · Tilbage-knapperne (A2) (stien er den ene vej op i Det periodiske system, Gåderne, Opdagelserne og Ild; "Ild > Bordet", valgt af orkestratoren 2026-12-12, kan ændres af jer).
- **Uheld i nat:** Jorden tæt på ramte grænsen for forbruget kl. 23:04 UTC og stod stille til ca. 06:00 (orkestratorens tjek kom først i gang igen, da I skrev "Genoptag"). Intet gik tabt.
- **Venter på jer (mål og prøver):** mål Jorden tæt på og Ryk på tabletten på RTX 4060, Iris Xe og Tab A11 (guiden i [Ikke afprøvet](ikke-afproevet.md)); størst risiko: Normal på Iris Xe (skønnet +0,5-1 ms for Jorden tæt på, og ca. 80-95 ms hak, mens Solen flytter sig, udledt, ikke målt). Stien uden de ekstra tilbage-knapper på tablet og telefon (især Det periodiske system, hvor "‹ Menu" står tæt ved). Einsteins tempo, knapperne og rullebjælken med sønnen; landingen på Enceladus på telefonen.
- **Wow-svarene i nat:** Europa ved ankomsten og Titans strand ja; Enceladus tæt på nej (stadig mest hvid sne, står til L5); Ryk på tabletten og A2 er usynlige rettelser.
- **Næste forslag (kræver jeres go):** Jorden tæt på Mars, A3 (én vigtig knap), L5 (eftersyn og ydelse for månerne, Opus xhigh), A4 (kant og 44 px). Evt. en lille opgave til Iris Xe i Normal, hvis jeres måling bekræfter hakket.
- **Løftet af Høj, punkt 3 (MSAA):** venter på jeres nye måling.
- **Jeres ønsker, der gælder:** kvalitet i top (fortælling, UI/UX, 3D), wow-svar før merge, kun én session ad gangen, commit og push ved hver delopgave, hver opgave kun med jeres go.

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
- **Den bestilte start af L1 10. december kl. 08:15 UTC på den gamle konto** skal slettes af jer (L1 er merget, og L2 kører allerede). Den ses ikke fra denne konto.
- **Prøven med sønnen** ([guide-proeven.md](guide-proeven.md)). Blokerer SF3 og Mørkt stof MS1-MS4.
- **Prøver på enhederne:** pc og mobil i Gåderne (navne, swipe, knib og zoom), Enceladus' skyggegrænse, stenene ved Naukluft, Curiosity og Planet 9 på tabletten, 4k-højdekortet på pc'en. Hvilken gåde gav lange stop (180-610 ms) på pc?
- **Rettighedslinjen** for Smithsonians skanning fra 1915 (biodiversitylibrary.org har robottjek, læses i en browser). Sagans sidetal kræver et lån på archive.org i en browser.
- **Kendte røde tests:** `frigiv` og `overblik` (kun under belastning).

## Skift af orkestrator (regler, 20. november 2026)
Kontekst holdes kort. Hver time: læs kun denne fil og `list_sessions`; er der intet nyt, svar med én linje og stop. **Skift ved ca. 250.000 tokens:** opret en ny orkestrator med `create_session` (`source_url: https://github.com/EspenOHalloran/atomlab`, Opus, medium) med prompten "Du er orkestratoren for AtomLab. Læs docs/orkestrator-status.md og følg den.", opret et nyt skema (cron `0 * * * *`, `persistent_session_id` = den nye session), slå dit eget fra, og skriv til brugeren. Opdatér denne fil, før du skifter. Hver gang en session er færdig og merget: arkivér den, og flyt det færdige ud af denne fil.
