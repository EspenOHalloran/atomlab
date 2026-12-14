# Orkestratoren: status

*Opdateret 14. december kl. ca. 19:50 UTC af orkestratoren session_01VDmQu78gSgyrJB4bq5357n. Regler: [prompt-orkestrator.md](prompt-orkestrator.md). Det ældre står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md). Hold filen under ca. 5 KB.*

## Hvad kører, og hvad venter
- **Ingen arbejdssession kører.** Sidst merget: #695 Måner · Sten og blokke (arkiveret).
- **Modtager af målinger:** "Målinger · Modtager" (session_01VDmQuBQ1Y83krbuGHhVP8H, Sonnet lav) sender jeres målinger ordret til orkestratoren.
- **"Småting · Høj som ægte Høj"** (session_01VDmQu8rLV4aRXvb7rmsKQY, [plan-hoej-2.md](plan-hoej-2.md)): PR 1 og 2 merget. PR 3 (skyggekanterne) i bero: kun hvis I bekræfter, at kanten stadig er takket (skærmbillede, Kopiér, måne, sted, klokken, afstand). Ellers droppes den, og luften går til 9 mio. pixel eller stenene.
- **Næste forslag (kræver jeres go):** Fyldlyset i bakkernes skygge på Europa (i dag ca. 10 % af den solbeskinnede jord, skøn 5-20 %): en lille session med `/faktatjek` og kilder før ændringen (står i [lige-nu/maaner.md](lige-nu/maaner.md)). Desuden: Jorden tæt på Mars, A3 (én vigtig knap), L5 (eftersyn og ydelse for månerne, Opus xhigh), A4 (kant og 44 px), Newton-bogen (bog nr. 10, faktagrundlag klar).
- **Små ting til senere:** `docs/erfaringer/rodaarsager.md` er 20,7 KB og skal deles op.

## Venter på jer
- **RTX-måling efter #693/#695:** Europa i Høj, klokken ca. 8, ▶ i 20 s: glider skyggerne jævnt og kun én vej? Nulstil, ▶ 15 s, Kopiér. Det samme på Enceladus (▶ og ⏩). Gerne Iris Xe (Normal). Står i [Ikke afprøvet](ikke-afproevet.md).
- **Tab A11-målingen** (skyggerne og rykkene, trinene i Ikke afprøvet). Derefter en lille session "Måner · Rykkene på Tab A11" (Opus høj).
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
