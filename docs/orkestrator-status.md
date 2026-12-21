# Orkestratoren: status

*Opdateret 21. december 2026 af orkestratoren session_01VDmQu7Hr6Dd1Sx6ZUdeHb4, afløst samme dag ([prompt-orkestrator-21dec.md](prompt-orkestrator-21dec.md)). Regler: [prompt-orkestrator.md](prompt-orkestrator.md). Det ældre står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md). Hold filen under ca. 5 KB.*

## Hvad kører, og hvad venter
- **Natten til 22. december:** Ny orkestrator og natplanen står i [prompt-orkestrator-21dec-nat.md](prompt-orkestrator-21dec-nat.md). Artefaktet "AtomLab Overblik" er opdateret 21. december efter jeres ønske.
- **Go til de tre ekstra opgaver (jeres svar 21. december: "Go til alle tre"):** nr. 5-7 i natplanen (Reaktorens ustabile test, planen for færre gæt og Asteroidebæltet A4). Højst to sessioner ad gangen, og A4 kun, hvis A3 er merget og ser godt ud, og der er forbrug tilbage.
- **Eftersyn af turenes plads og UX/UI (jeres ønske 21. december):** [prompt-eftersyn-ture-ux.md](prompt-eftersyn-ture-ux.md), kun et dokument (Opus xhigh). Go 21. december: i nat, før Asteroidebæltet A4. Køres efter A3 og før Reaktorens test og planen for færre gæt.
- **Småting (PR #734) er merget og arkiveret 21. december.** "Småting · Advarslen om tokens" (session_01VDmQu7npdZwEJTW6zzMJC3) er startet.
- **Startet 21. december (jeres go samme dag):** "Videnskabsfolkene · Galilei G3" (Opus høj) og "Småting · Tre små rester" (Opus medium: BepiColombo, elektronen i "Gennem bakken" og linket til lysuret). Småting ejer `js/forloeb.js`, G3 ejer `js/opdagelser.js`.
- **Startet 21. december som tredje session (jeres go, gælder kun den):** "Måner · Europas skygger, sidste forsøg" ([prompt-europa-skygger.md](prompt-europa-skygger.md), nyeste Opus, xhigh): ret dem ordentligt, ellers ton dem ned.
- **Derefter (jeres go 21. december):** Asteroidebæltet A3 "Vesta og Ceres" (Opus xhigh, prompten i [drejebogens afsnit 17](drejebog-asteroidebaeltet.md)) starter, når en plads bliver ledig. A4 kræver et nyt go.
- **Pluto (jeres valg 21. december):** kun start på hjertesiden og en forklaring af bagsiden, ligger i Småting-sessionen. Resten er fravalgt.
- **17. december:** L5 (#716-#718) er færdig. **20. december:** Galileis drejebog, G1 og G2 (#720-#722).
- **Mål connectors (jeres ønske 21. december):** En ny session starter på ca. 97.000 tokens med rejse-, vejr-, Gmail- og Microsoft-connectors slået til (`first_request_input_tokens` i det første `result`, eller `usage` i sessionens egen log). Når I har slået dem fra, så sammenlign med den næste nye session, og skriv tallet i [netsider-og-arbejdsgang.md](erfaringer/netsider-og-arbejdsgang.md).
- **Åbent fra #699:** Den takkede kant langs bakkens store skygge på Enceladus (terrænets 2 m pr. højdepixel) er ikke rettet. Kræver jeres go (blødere aflæsning i lag 0 eller fine detaljer tæt på).
- **Modtageren af målinger** (session_01VDmQuBQ1Y83krbuGHhVP8H) er inaktiv. Målinger sendes direkte til orkestratoren.
- Sidst merget: #722.
- **"Småting · Høj som ægte Høj"** (session_01VDmQu8rLV4aRXvb7rmsKQY, [plan-hoej-2.md](plan-hoej-2.md)): PR 1 og 2 merget. PR 3 (skyggekanterne) i bero: kun hvis I bekræfter, at kanten stadig er takket (skærmbillede, Kopiér, måne, sted, klokken, afstand). Ellers droppes den, og luften går til 9 mio. pixel eller stenene.
- **Næste forslag (kræver jeres go):** Enceladus' bakkekant, færre gæt i turene, Jorden tæt på Mars, A3 (én vigtig knap), A4 (kant og 44 px), Newton-bogen (bog nr. 10, faktagrundlag klar).
- **Oprydning i dokumenterne (jeres go 21. december), når de tre sessioner er færdige:** `docs/ikke-afproevet.md` (49 KB) ned på ca. 10 punkter, resten flyttes til arkivet. `tests/README.md` (74 KB) deles efter emne med en kort oversigt. Intet slettes.
- **Advarsel om tokens (jeres go 21. december):** [prompt-token-advarsel.md](prompt-token-advarsel.md), bygget på grenen `claude/token-advarsel`, gøres færdig af en ny lille session fra den gren, når Småting er merget. Grænserne vurderes igen, når connectors er slået fra og målt.
- **Galileis oversættelse (jeres feedback 21. december):** [prompt-galilei-oversaettelse.md](prompt-galilei-oversaettelse.md) startes i en ny session, når G3 er merget.

## Venter på jer
- **Målepakken for månerne (L5, vigtigst):** Tab A11 og Iris Xe ved de tre måner med kontakterne i måleren, især Iris Xe ved Titans sø med og uden "Spejling af kysten" og Europa med og uden "Detaljerne tæt på". Viser den, at noget skal ned: en lille session (Opus høj). Og prøven af turen med sønnen.
- **Jeres målinger** (trinene i Ikke afprøvet): skyggerne (#699), stenene tæt på (#701: runde eller for bløde?) og fyldlyset (#702) på RTX og Iris Xe, og Tab A11.
- **Den bestilte start af L1 10. december kl. 08:15 UTC på den gamle konto** skal slettes af jer.
- **Prøven med sønnen** ([guide-proeven.md](guide-proeven.md)). Blokerer SF3 og Mørkt stof MS1-MS4.
- **Prøver på enhederne:** Gåderne på pc og mobil (navne, swipe, knib og zoom), Enceladus' skyggegrænse, stenene ved Naukluft, Curiosity og Planet 9 på tabletten, 4k-højdekortet på pc'en. Hvilken gåde gav lange stop (180-610 ms) på pc?
- **Rettighedslinjen** for Smithsonians skanning fra 1915 og Sagans sidetal (kræver en browser).
- **Kendte røde tests:** `frigiv` og `overblik` (kun under belastning).

## Jeres beslutninger (gælder stadig)
- Kvalitet i top (fortælling, UI/UX, 3D), aldrig på kompromis for at spare tokens, i tvivl mellem high og xhigh: xhigh (21. december), wow-svar før merge, **højst to arbejdssessioner ad gangen i hver sit spor uden fælles filer (jeres svar 21. december 2026, før kun én)**, commit og push ved hver delopgave, hver opgave kun med jeres go.
- Hellere lukke åbne punkter og rette det eksisterende end nyudvikling (29. november).
- Nye spor (Lys og farver, Strøm og magneter, Kvantefysik) startes ikke uden jer. De tre forslag til optimering (røgtest på GitHub Actions, `/proeveliste`, `/ny-session`) bygges ikke uden go.
- Start altid sessioner med `source_url: https://github.com/EspenOHalloran/atomlab`. `send_later` til tjek (cron virker ikke); orkestratoren må selv oprette og slette sine påmindelser.
- Skift orkestrator ved 250.000 tokens (tiden tæller ikke), tjek i hver tur, forbered ved 200.000 (se [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 6). Sessioner ved forbrugsgrænsen får "Fortsæt, hvor du slap." efter nulstillingen, store sessioner erstattes af en ny (jeres go 21. december).
