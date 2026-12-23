# Orkestratoren: status

*Opdateret 23. december 2026 kl. 07.35 (dansk tid) af orkestrator (13), session_01VDmQu9sgNoS3QkgWCKqAmW, led 7 af 8, som følger [prompt-orkestrator-22dec-13.md](prompt-orkestrator-22dec-13.md). (14), session_01VDmQuBeGHRqDtiqCT1occF, er led 8 og kan hverken starte sessioner eller bestille tjek (`send_later` afvises, set kl. 05.05). Derfor er (13) bedt om at beholde sine tjek, og (14) svarer på sessionernes beskeder. Start selv en ny med samme prompt, når I er vågne: [prompt-orkestrator-23dec-14.md](prompt-orkestrator-23dec-14.md). Regler: [prompt-orkestrator.md](prompt-orkestrator.md). Det ældre står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md). Hold filen under ca. 5 KB.*

## Hvad kører, og hvad venter
- **Byg mest muligt til 23. december kl. ca. 19.25 (jeres ord 22. december):** ordret og køen øverst i [koereplan.md](koereplan.md). Hold altid tre sessioner i gang, og hav altid sikkerhedstjek bestilt, også om natten.
- **Kører (23. december kl. 07.35 dansk tid):** intet. (13) starter ikke mere, før brugeren har skrevet: Resten af ugens forbrug (84 % brugt kl. 05.39) gemmes til Lys og farver PR 4b, Newton N5 og rettelser efter brugerens prøver.
- **Newton N5 venter på jeres go til et domæne:** `iiif.wellcomecollection.org` og `wellcomecollection.org` (tegningen fra 1728) er lukket i miljøet. Archive.org er åben. Færre gæt PR 7 er merget, så N5 kan starte ([prompt-newton-5.md](arkiv/prompt-newton-5.md)).
- **Venter på jer: Lys og farver PR 4b, del 2,** session_01VDmQuB9vU323C8K2r2e3rK, `claude/lys-4b`, prøve nr. 37 (evt. 38). (13) afbrød den ved en fejl, og kun I kan sætte den i gang: skriv "fortsæt" i dens chat. Første del er pushet.
- **Forbruget:** ugegrænsen var 84 % brugt kl. 05.39 og nulstilles først 24. december kl. 22.00 dansk tid.
- **Merget af (13) i nat:** Færre gæt PR 4-7 (#822, #826, #829 og #836, nr. 33, 41, 43 og 45, hele rækken er lavet), gåden om mørk energi (#823, nr. 40), Newton N3b, N4 og N4b (#825, #828 og #833, nr. 39 og 42), gåden "Hvad var der før Big Bang?" (#832 og #835, nr. 44) og grafik-testen (#827).
- **Merget af (12) i nat:** Lys PR 3a (#813, nr. 32), Newton N2 (#814, nr. 30), Ankomsten på Mars, Jupiter og Saturn (#815, nr. 31) Lys PR 3b (#816, nr. 34), PR 3c (#818, nr. 36) og PR 4a (#819, nr. 37) og Newton N3 (#820, nr. 35). #819 og #820 blev afvist i sessionerne og merget af orkestratoren efter jeres regel.
- **Merget efter jeres ord "ja, merge både 808 og 806":** Færre gæt PR 3 (#808, prøve nr. 27) og Gåde 6 (#806, prøve nr. 26). Næste ledige nummer på prøvelisten: 46.
- **Næste, når en plads bliver fri:** køen står i [prompt-orkestrator-23dec-14.md](prompt-orkestrator-23dec-14.md).
- **Jeres ord til natten (22. december kl. ca. 22.15):** "Jeg går i seng nu. Du er chefen. Du træffer beslutninger hvis nødvendigt." Rammerne står i [prompt-orkestrator-22dec-12.md](prompt-orkestrator-22dec-12.md).
- **Merget 22. december om aftenen:** Kosmos' forside (#801, prøve nr. 24), Newtons drejebog (#802) Lys og farver PR 1 (#804, prøve nr. 25) Newtons forside (#807, prøve nr. 29) og Lys og farver PR 2 (#810, prøve nr. 28).
- **Spørgsmål til jer:** de nye gæt (bygget i N2) eller dem fra 17. november i Newtons tur ([videnskabsfolkene.md](lige-nu/videnskabsfolkene.md)).
- **Valgt af orkestratoren 22. december (kan ændres af jer):** rækken af gåder lukkes først til en ring ved 12 gåder. Lys og farver får foldede paneler.
- **Dubna og grundstof 119 (tjekket 22. december):** `jinrmag.jinr.ru`, `open-dubna.ru` og `flerovlab.jinr.ru` er åbnet af jer (den sidste svarer ikke). Ugebladet melder ikke om et atom til og med 17. december.
- **Merget senest:** Værkstedet (#797) og kvantebænken (#798). Prøven med GitHub Actions er stoppet af jer.
- **Køen (jeres svar 22. december: følg anbefalingerne i eftersynet og 3D-reviewet):** [koereplan.md](koereplan.md), øverst. Den erstatter køen i prompt-orkestrator-22dec-3.md. Det, der kører, og rækkefølgen lige nu: [prompt-orkestrator-22dec-9.md](prompt-orkestrator-22dec-9.md). Merget senest: Ture-kortet (#785), himlen (#791), Solens korona (#792) og det foldede panel i Solsystemet (#794). A4 venter stadig på jeres øjne på Vesta og Ceres.
- **Merget 22. december:** Vesta (#743), sikkerhedstjekkene (#745), Europas skygger (#746, godkendt af jer samme dag), Galileis oversættelse (#748), Ceres (#749, A3 er færdig), Reaktorens pladstjek (#750) og eftersynet af turene, panelerne og UX/UI (#752), reviewet af 3D (#754) og den korte prøveliste (#755).
- **Merget 21. december:** Småtings fire rester (#734), advarslen om tokens (#737), Galilei G3 (#739) og Asteroidebæltet A3a (#740, kun kort og tal, intet kan ses endnu).
- **Kæden af sessioner:** `get_session` viser `lineage: depth, limit 8`. Det ser ud til at være, hvor mange led en session kan starte en ny session i, og hvert orkestratorskift bruger ét led. Starter I selv en ny orkestrator, begynder tællingen forfra. Orkestratoren fra 21. december kl. 22 var led 2.
- **Kræver jeres go:** Enceladus' og Titans isblokke over ca. 4 m væk kaster ingen skygge (rettet på Europa). Den takkede kant langs bakkens store skygge på Enceladus (#699). PR 3 i [plan-hoej-2.md](plan-hoej-2.md), kun hvis I ser kanten. Næste bog i sporet Videnskabsfolkene.
- **Mål connectors (jeres ønske 21. december):** En ny session starter på ca. 97.000 tokens med rejse-, vejr-, Gmail- og Microsoft-connectors slået til. Når I har slået dem fra, så sammenlign med den næste nye session, og skriv tallet i [netsider-og-arbejdsgang.md](erfaringer/netsider-og-arbejdsgang.md).
- **Næste forslag (kræver jeres go):** Jorden tæt på Mars, Newton-bogen (bog nr. 10, faktagrundlag klar).

## Venter på jer
- **Målepakken for månerne (L5, vigtigst):** Tab A11 og Iris Xe ved de tre måner med kontakterne i måleren, især Iris Xe ved Titans sø med og uden "Spejling af kysten" og Europa med og uden "Detaljerne tæt på". Viser den, at noget skal ned: en lille session (Opus høj). Og prøven af turen med sønnen.
- **Jeres målinger** (trinene i Ikke afprøvet): skyggerne (#699), stenene tæt på (#701: runde eller for bløde?) og fyldlyset (#702) på RTX og Iris Xe, og Tab A11.
- **Den bestilte start af L1 10. december kl. 08:15 UTC på den gamle konto** skal slettes af jer.
- **Prøven med sønnen** ([guide-proeven.md](guide-proeven.md)). Blokerer SF3 og Mørkt stof MS1-MS4.
- **Prøver på enhederne:** Gåderne på pc og mobil (navne, swipe, knib og zoom), Enceladus' skyggegrænse, stenene ved Naukluft, Curiosity og Planet 9 på tabletten, 4k-højdekortet på pc'en. Hvilken gåde gav lange stop (180-610 ms) på pc?
- **Rettighedslinjen** for Smithsonians skanning fra 1915 og Sagans sidetal (kræver en browser).
- **Kendte røde tests:** `frigiv` og `overblik` (kun under belastning).

## Jeres beslutninger (gælder stadig)
- **Merge uden at spørge (jeres ord 22. december 2026 kl. 10.50):** "Du skal ikke spørge mig før merge. Du har lov til at merge." Færdigt og testet arbejde merges med det samme. Afviser tilladelsessystemet det i en arbejdssession, melder den det, og orkestratoren merger med `sha`. Afvises det også dér, så gå ikke uden om det, men sig det kort til jer.
- Kvalitet i top (fortælling, UI/UX, 3D), aldrig på kompromis for at spare tokens, i tvivl mellem high og xhigh: xhigh (21. december), wow-svar før merge, **højst tre arbejdssessioner ad gangen i hver sit spor uden fælles filer (jeres ord 22. december 2026, før to)**, commit og push ved hver delopgave, hver opgave kun med jeres go.
- Hellere lukke åbne punkter og rette det eksisterende end nyudvikling (29. november).
- Nye spor startes ikke uden jer (Lys og farver og Strøm og magneter har fået go 22. december 2026). De tre forslag til optimering (røgtest på GitHub Actions, `/proeveliste`, `/ny-session`) bygges ikke uden go.
- Start altid sessioner med `source_url: https://github.com/EspenOHalloran/atomlab`. `send_later` til tjek (cron virker ikke); orkestratoren må selv oprette og slette sine påmindelser.
- Skift orkestrator ved 250.000 tokens (tiden tæller ikke), tjek i hver tur, forbered ved 200.000 (se [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 6). Sessioner ved forbrugsgrænsen får "Fortsæt, hvor du slap." efter nulstillingen, store sessioner erstattes af en ny (jeres go 21. december).
