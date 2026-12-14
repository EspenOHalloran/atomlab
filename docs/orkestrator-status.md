# Orkestratoren: status

*Opdateret 14. december kl. ca. 19:05 UTC af orkestratoren session_01VDmQuBpFZfm5rZpmEnUrpQ ved skift til en ny orkestrator ([prompt-orkestrator-14dec-2.md](prompt-orkestrator-14dec-2.md)). Det ældre står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md) og [arkiv/orkestrator-status-nov-2026.md](arkiv/orkestrator-status-nov-2026.md). Hold filen under ca. 5 KB.*

## Hvad kører, og hvad venter
- **Venter på jeres måling (ingen session arbejder):** "Småting · Høj som ægte Høj" (session_01VDmQu8rLV4aRXvb7rmsKQY, Opus høj, plan [plan-hoej-2.md](plan-hoej-2.md)). PR 1 (#687, højst ca. 5 mio. pixel i Høj + MSAA 4×, REGLER 3) er merget. **Jeres go 14. december: "Go med dine anbefalinger"** (PR 1 ja, glatte skyggekanter i stedet for blødere). Den venter på jeres **RTX-måling** (står i [Ikke afprøvet](ikke-afproevet.md): Europa i Høj, fem tal (a)-(e) med kontakterne, øjnene, Automatisk på tre måner, Kopiér). Så PR 2 (detaljerne længere ud, anisotropi 16) og evt. PR 3 (skyggekanterne). Send målingen til den session.
- **Arbejder nu:** "Måner · Sten og blokke" (session_01VDmQu8MiHups2x8DD19fP9, Opus medium, [prompt-maalinger-rettelser.md](prompt-maalinger-rettelser.md) afsnit 4). Fik at vide: flere trekanter koster nu også i blokkenes skyggekort under ▶ (#693), Høj har ca. 2-3 ms luft på RTX, og wow-beskrivelserne skal sendes til orkestratoren før merge.
- **Modtager af målinger:** "Målinger · Modtager" (session_01VDmQuBQ1Y83krbuGHhVP8H, Sonnet lav). Brugeren indsætter målinger dér, og den sender dem ordret til orkestratoren. Giv den den nye orkestrators id.
- **Venter på jeres måling (RTX efter #693):** Europa i Høj, klokken ca. 8, ▶ i 20 s: glider skyggerne jævnt og kun én vej? Nulstil, ▶ 15 s, Kopiér. Det samme på Enceladus (▶ og ⏩). Gerne Iris Xe (Normal). Prisen sendes til Sten og blokke, hvis den kører; ellers skrives den i sporets fil.
- **Høj, PR 3 (skyggekanterne) i bero** ([plan-hoej-2.md](plan-hoej-2.md)): Kun hvis I bekræfter, at kanten stadig er takket efter #687/#690 (skærmbillede, Kopiér, måne, sted, klokken, afstand). Ellers droppes den, og luften går til 9 mio. pixel (×1,35) eller stenene. RTX-runden 14. december: (a) 4,0 · (b) 3,3 · (c) 6,3 · (d) 9,4 · (e) 4,7 ms; I foretrak (d), orkestratoren valgte (c) (PIXEL_LOFT 8 mio., kan ændres af jer). Automatisk: Normal → Høj, Høj holder på alle tre måner.
- **Venter også på jer:** Tab A11-målingen (skyggerne og rykkene, trinene i Ikke afprøvet). Når den kommer: en lille session "Måner · Rykkene på Tab A11" (Opus høj), efter Sten og blokke (én ad gangen).
- **Merget 14. december:** #687 Høj PR 1, #689 status, #690 Høj PR 2 (pixelloft 8 mio., bakker med rygge langt ude, anisotropi 16), #692 PR 3 i bero, #693 Skyggerne hopper (rodårsagen: blokkenes skyggekort sprang ca. 5 gange i sekundet; nu små skridt ca. 50 gange i sekundet).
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
