# Orkestratoren: status

*Opdateret 14. december kl. ca. 06:15 UTC af orkestratoren session_01VDmQuAKrirC7mL7BrrCXiz ved skift til en ny orkestrator ([prompt-orkestrator-14dec.md](prompt-orkestrator-14dec.md)). Det ældre står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md) og [arkiv/orkestrator-status-nov-2026.md](arkiv/orkestrator-status-nov-2026.md). Hold filen under ca. 5 KB.*

## Hvad kører, og hvad venter
- **Venter på jeres måling (ingen session arbejder):** "Småting · Høj som ægte Høj" (session_01VDmQu8rLV4aRXvb7rmsKQY, Opus høj, plan [plan-hoej-2.md](plan-hoej-2.md)). PR 1 (#687, højst ca. 5 mio. pixel i Høj + MSAA 4×, REGLER 3) er merget. **Jeres go 14. december: "Go med dine anbefalinger"** (PR 1 ja, glatte skyggekanter i stedet for blødere). Den venter på jeres **RTX-måling** (står i [Ikke afprøvet](ikke-afproevet.md): Europa i Høj, fem tal (a)-(e) med kontakterne, øjnene, Automatisk på tre måner, Kopiér). Så PR 2 (detaljerne længere ud, anisotropi 16) og evt. PR 3 (skyggekanterne). Send målingen til den session.
- **Køen bagefter (jeres ønske 14. december: skyggerne først):** 1) "Måner · Skyggerne hopper" (Opus høj): på RTX (Europa, ▶) hopper skyggerne tilfældigt 3-4 gange i sekundet frem og tilbage, mens dagen går, men er fine i pause; billedet selv 100 billeder/s. Strimmelmålingen: alle fire lag regnes hele tiden (ca. 1.300 strimler på 17 s, 8,6 ms hver med "vent på grafikkortet", ligner ventetid på billedskift). Tager også Tab A11-rykkene, hvis målingen er kommet. 2) "Måner · Sten og blokke" ([prompt-maalinger-rettelser.md](prompt-maalinger-rettelser.md) afsnit 4, Opus medium). Begge efter Højs PR 2.
- **RTX-runden 14. december (Høj PR 1):** (a) 4,0 · (b) 3,3 · (c) 6,3 · (d) 9,4 · (e) 4,7 ms. I foretrak (d); orkestratoren valgte (c) via PIXEL_LOFT 8 mio. for luftens skyld (kan ændres af jer). Automatisk: Normal → Høj, Høj holder på Europa, Enceladus og Titan. Modtager af målinger: session "Målinger · Modtager" (Sonnet).
- **Venter også på jer:** Tab A11-målingen efter #684 (skyggerne glider; trinene står i Ikke afprøvet). Når den kommer: en lille session "Måner · Rykkene på Tab A11" (Opus høj) med prompten "Spor Måner. Læs docs/lige-nu/maaner.md, docs/kode/landskab-kerne.md (Målingen af skyggerne) og måling 11 i docs/maalinger/grafiktrin-2026-12.md. Her er brugerens måling fra Tab A11: <teksten>. Find rodårsagen til rykkene, mens dagen går, ret den, og mål igen." Også: kort tur på RTX/Iris Xe efter #685 (Høj-reglen, Titans dis).
- **Merget 13.-14. december:** #682 jeres målinger 7-10, #683 status, #684 Skyggerne glider (rodårsagen til tablettens hak ikke fundet), #685 Høj-reglen + Titans dis (rykket ved "Ned til søen" ikke fundet, står under Åbne punkter), #686 planen for Høj, #687 Høj PR 1.
- **Merget 11.-12. december:** #678 Jorden tæt på, #679 Ryk på tabletten, #680 Tilbage-knapperne (A2), #681 status.
- **Små ting til senere:** `docs/erfaringer/rodaarsager.md` er 20,7 KB og skal deles op.
- **Næste forslag (kræver jeres go):** Jorden tæt på Mars, A3 (én vigtig knap), L5 (eftersyn og ydelse for månerne, Opus xhigh), A4 (kant og 44 px). Newton-bogen er bog nr. 10 (faktagrundlag klar, drejebog ikke skrevet; rækkefølgen kan ændres med jeres go).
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
