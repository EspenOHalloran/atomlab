# Orkestratoren: status

*Opdateret 11. december kl. ca. 20:45 UTC af orkestratoren session_01VDmQu7toHqrdiPq2df9XcW. Det ældre står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md) og [arkiv/orkestrator-status-nov-2026.md](arkiv/orkestrator-status-nov-2026.md). Hold filen under ca. 5 KB.*

## Hvad kører, og hvad venter
- **Orkestrator (11. december kl. ca. 20:45 UTC):** ny orkestrator startet med [prompt-orkestrator-11dec.md](prompt-orkestrator-11dec.md). Den forrige (session_01VDmQu7toHqrdiPq2df9XcW) er arkiveret.
- **Merget 10.-11. december:** #663 status, #664 hullet i Enceladus, #665 Grafiktrinene, #666 Tallene i Einsteins ligninger, #667 målingerne, #669 Grafiktrin 2 (Høj-reglen med rigtigt ur, Tab A11's skarphed huskes, beskeder i kø), #671 Einsteins tempo 2,5 s, forrige/næste trin og rullebjælke i bøgerne, #672-#676 jeres målinger (RTX, Tab A11, Iris Xe), #673 Hvor er jeg? (stien i toplinjen, `js/sti.js`).
- **Kører:** "Måner · Jorden tæt på (Europa, Enceladus, Titan)" (session_01VDmQuBbJCK8BdwspTZ3iRa, Opus xhigh, gren `claude/jorden-taet-maaner`). Med i den (jeres go 11. december): Højs løft 1+2 (skyggekort 4096, fontæner og regn ×1,5), kortene lagt op i bidder (8k/4k gav 110-475 ms ryk), jeres fund: kort synligt skift mellem lag ved landingsstedet på Enceladus ved ind- og udflyvning, og hvis billigt: tablettens shadere, grove skygger og vippende undertrin.
- **Jeres go 11. december til natten (én ad gangen, i rækkefølge):** (1) Jorden tæt på gøres færdig og merges; (2) "Småting · Ryk på tabletten" (Opus høj): det, Jorden tæt på ikke tog af Måling 3 i [maalinger/grafiktrin-2026-12.md](maalinger/grafiktrin-2026-12.md): skyggernes/AO's regneshadere (tF0, tS0, tA0) laves før valget af månen på Mali (130-270 ms nu), grove skygger regnes i mindre bidder (klynger på 50-80 ms, på Iris Xe 157-191 ms), Basis/Høj-undertrinnet må ikke vippe på Stå på månerne; (3) "Småting · Tilbage-knapperne (A2)" (Opus medium): de ekstra tilbage-knapper i Det periodiske system ("‹ Tilbage"), Gåderne ("‹ Alle gåder") og Opdagelserne ("‹ Hylden") ved siden af den nye sti, og Ilds faste tekst ved bordet. **Ikke i nat:** Jorden tæt på Mars, A3, L5, A4 (venter, til I har set Jorden tæt på).
- **Målingerne (jeres, 11. december):** RTX 4060: Automatisk → Høj, 4,5 ms af 10 (ca. 5 ms luft). Iris Xe: Normal rigtigt, 12-13 ms af 16,7 (3-4 ms luft); Høj er for tungt (99 % under 37 ms). Tab A11: Tablet rigtigt, skarpheden falder kun én gang, men 53 ryk på 130 s.
- **Venter på jer (prøver):** Einsteins tempo, knapperne og rullebjælken på tabletten med sønnen; stien (Hvor er jeg?) på tablet og telefon; landingen på Enceladus på telefonen; når Jorden tæt på er merget: mål igen på de tre maskiner.
- **Løftet af Høj, punkt 3 (MSAA):** venter til efter Jorden tæt på og en ny måling.
- **Jeres ønsker, der gælder:** kvalitet i top (fortælling, UI/UX, 3D), wow-svar før merge, kun én session ad gangen, commit og push ved hver delopgave, hver opgave kun med jeres go (natten ovenfor er godkendt).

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
