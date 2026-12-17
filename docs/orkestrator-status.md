# Orkestratoren: status

*Opdateret 15. december kl. ca. 19:30 UTC af orkestratoren session_01VDmQu78gSgyrJB4bq5357n ved skift til en ny orkestrator ([prompt-orkestrator-15dec.md](prompt-orkestrator-15dec.md)). Regler: [prompt-orkestrator.md](prompt-orkestrator.md). Det ældre står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md). Hold filen under ca. 5 KB.*

## Hvad kører, og hvad venter
- **17. december kl. ca. 16:50 UTC (skift til ny orkestrator, [prompt-orkestrator-17dec.md](prompt-orkestrator-17dec.md)):** Merget: #711 Titans dis, #712 landeknap og stien, #714 Europas skygger. **Kører:** "Måner · L5: Eftersyn og ydelse" (session_01VDmQuBUjZPre3MboEKvcvC, Opus xhigh, jeres go 17. december; må ramme ugegrænsen kl. 21:00 UTC og fortsætter bagefter). Plan godkendt: målepakken først, så eftersyn og wow-runde 2, så faktatjek.
- **Ingen arbejdssession kører** (15. december kl. ca. 19:15 UTC). Køen fra jeres go 14. december er færdig: #699 Skyggerne glider jævnt (blokkenes skyggekort ligger nu på jorden), #700 Tal, der står stille (stilguiden A10, `js/data/levende-tal.js`), #701 Rundere sten (bløde snit, LOD), #702 Fyldlyset i skyggerne (efter fakta, `fakta-maaner-lys.md`). Alle fire sessioner er arkiveret.
- **Åbent fra #699:** Den takkede kant langs bakkens store skygge på Enceladus (terrænets 2 m pr. højdepixel) er ikke rettet. Kræver jeres go (blødere aflæsning i lag 0 eller fine detaljer tæt på).
- **Modtageren af målinger** (session_01VDmQuBQ1Y83krbuGHhVP8H) er inaktiv. Målinger sendes direkte til orkestratoren.
- Sidst merget: #702.
- **"Småting · Høj som ægte Høj"** (session_01VDmQu8rLV4aRXvb7rmsKQY, [plan-hoej-2.md](plan-hoej-2.md)): PR 1 og 2 merget. PR 3 (skyggekanterne) i bero: kun hvis I bekræfter, at kanten stadig er takket (skærmbillede, Kopiér, måne, sted, klokken, afstand). Ellers droppes den, og luften går til 9 mio. pixel eller stenene.
- **Næste forslag (kræver jeres go):** L5 (eftersyn og ydelse for månerne, Opus xhigh), Enceladus' bakkekant, færre gæt i turene, Jorden tæt på Mars, A3 (én vigtig knap), A4 (kant og 44 px), Newton-bogen (bog nr. 10, faktagrundlag klar).
- **Små ting til senere:** `docs/erfaringer/rodaarsager.md` er 20,7 KB og skal deles op.

## Venter på jer
- **Jeres målinger** (trinene i Ikke afprøvet): skyggerne (#699), stenene tæt på (#701: runde eller for bløde?) og fyldlyset (#702) på RTX og Iris Xe, og Tab A11.
- **Den bestilte start af L1 10. december kl. 08:15 UTC på den gamle konto** skal slettes af jer.
- **Prøven med sønnen** ([guide-proeven.md](guide-proeven.md)). Blokerer SF3 og Mørkt stof MS1-MS4.
- **Prøver på enhederne:** Gåderne på pc og mobil (navne, swipe, knib og zoom), Enceladus' skyggegrænse, stenene ved Naukluft, Curiosity og Planet 9 på tabletten, 4k-højdekortet på pc'en. Hvilken gåde gav lange stop (180-610 ms) på pc?
- **Rettighedslinjen** for Smithsonians skanning fra 1915 og Sagans sidetal (kræver en browser).
- **Kendte røde tests:** `frigiv` og `overblik` (kun under belastning).

## Jeres beslutninger (gælder stadig)
- Kvalitet i top (fortælling, UI/UX, 3D), wow-svar før merge, **kun én arbejdssession ad gangen**, commit og push ved hver delopgave, hver opgave kun med jeres go.
- Hellere lukke åbne punkter og rette det eksisterende end nyudvikling (29. november).
- Nye spor (Lys og farver, Strøm og magneter, Kvantefysik) startes ikke uden jer. De tre forslag til optimering (røgtest på GitHub Actions, `/proeveliste`, `/ny-session`) bygges ikke uden go.
- Start altid sessioner med `source_url: https://github.com/EspenOHalloran/atomlab`. `send_later` til tjek (cron virker ikke); orkestratoren må selv oprette og slette sine påmindelser.
- Skift orkestrator ved ca. 250.000 tokens eller ca. 6 timer (se [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 6). Sessioner ved forbrugsgrænsen får "Fortsæt, hvor du slap." efter nulstillingen.
