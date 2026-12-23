# Orkestratoren: status, december 2026 (arkiv)

*Flyttet fra [../orkestrator-status.md](../orkestrator-status.md) 2. december 2026.*

## Fra prøven 1. december 2026 (lavet samme aften)
Svarene står i [proeven-svar-2026-12.md](proeven-svar-2026-12.md). Alle tre rettelser er lavet og merget 1. december 2026:
1. **Kvantefysik trin 5 ("Måleren"):** PR #535. Så-teksten siger nu hvorfor (én bred bunke, ikke to, som E7 siger).
2. **Ild trin 3:** PR #536. Fire bytter, ét ad gangen, med gul ring og "Se det igen". Knaldgassen efterset uden ændringer.
3. **Rømer:** PR #537. Status fra "prøve" til færdig.
- **Venter på jeres go:** Et link i knaldgassen "Tag 'Hvad brænder egentlig?' først" (kræver en lille ændring i `js/gaa.js` eller `js/forloeb.js`, se `docs/lige-nu/molekyler.md`). Kvantefysik forløb 2-3 og Ild 2 må planlægges, når I siger go.
- **Nyt rødt:** `venus` fejler ét tjek (3,08° pr. døgn), også alene (under Åbne punkter, sporet Solsystemet).
- Beskeder fra arbejdssessioner kan blive afvist af tilladelserne: tjek altid PR'en med `gh api .../pulls/<n> --jq .merged`.



## Flyttet fra status 3. december 2026 (overdragelse fra den anden konto)
### Hvad kører, og hvad venter
- **Lavet 2.-3. december (alt merget):** venus-testen (#540), linket i knaldgassen (#542), planerne for Kvantefysik 2-3 (#541) og Ild 2 (#543), begge med jeres go til alle anbefalinger. Kvantefysik forløb 3 "Gennem bakken": B1 (#546) og B2 (#548), forløbet er færdigt (status prøve). Ild 2 "Flammens form og farve": PR 1 (#547) og PR 2 (#549), forløbet er færdigt (status prøve). Tallene i bakken: turen siger kun "i spillet", "Ærligt talt" har de nøjagtige (se faktatjek-bakken.md).
- **Jeres ønske 2. december kl. 18:10: start ikke flere byggesessioner.** Kvantefysik T1-T3 (forløb 2, [plan-kvante-forloeb-2-3.md](plan-kvante-forloeb-2-3.md) afsnit 8) venter derfor. Effort: I gav lov til xhigh, hvor det gavner (UI/UX, fakta, 3D), men xhigh koster ca. 15-27 $ pr. PR.
- **Jeres tre valg 3. december er lavet og merget:** (1) "Luk" i hjælpen virker nu i alle dele (#551, lytteren i `main.js`), (2) planen for Begyndelsen med jeres go til alle anbefalinger og byggeprompten ([plan-begyndelsen-lyn.md](plan-begyndelsen-lyn.md), #552), (3) prompten til Batteriet som tur ([prompt-batteri-tur.md](prompt-batteri-tur.md), nyt spor Batteriet, Opus xhigh, #552). **Venter på en ny session (start ikke uden jer):** Begyndelsen bygges (prompten i planen), Batteriet-planen (xhigh), Ild 3 "Sluk den!" plan først ([prompt-ild-3.md](prompt-ild-3.md)), Kvantefysik T1-T3.
- **Prøven med sønnen** (session_01VDmQu8a8upUS24RrRQtc4o, Sonnet, taler med jer direkte): tre punkter ét ad gangen, første er Batteriet. Den skriver svarene i `proeven-svar-2026-12.md` og melder til orkestratoren.
- **Åbne fund fra B20:** `docs/kode/tid.md` (ca. 20,4 KB) og `docs/kode/forloeb.md` (20,7 KB) er over 20 KB og skal deles op efter emne (Småting). "Massen bliver til energi" står stadig i Ordbogen og i Einsteins opslag (under Åbne punkter). Tjek `git log origin/main` og `list_events` (kinds result) ved hvert tjek, for en "færdig"-besked kan blive afvist af tilladelserne, og tjek fra `send_later` kan komme timer for sent.
- **Ved tvivl vælger orkestratoren selv** (jeres go 29. november): følg sessionens anbefaling, medmindre den bryder CLAUDE.md, DESIGN.md, stilguiden eller fakta, og skriv "valgt af orkestratoren <dato>, kan ændres af jer". Ingen nye dele, spor eller regler uden jer. Kvalitet er det vigtigste.
- Ved 5-timers-grænsen: "Fortsæt, hvor du slap." efter nulstillingen. `send_later` virker (ét tjek ad gangen, 60 min), `create_trigger` med cron gør ikke.
- **Køen (jeres go 28. november, "bare kør det med dine anbefalinger"):** Er tom. Kun SF3 (Batteriets spændingsfald, [plan-batteri-spaendingsfald.md](plan-batteri-spaendingsfald.md)) og Mørkt stof MS1-MS4 venter, og de venter på prøven med sønnen. Hver session får ønsket "Fra rettelse til regel" og "Mindre på skærmen" (DESIGN.md) med.
- Tjek BepiColombo efter 10. december (Småting). Ydelse (#502, #503) venter på jeres måling på Tab A11.

### Fra prøven 1. december 2026
De tre rettelser er merget (#535-#538). Detaljerne står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md). Beskeder fra arbejdssessioner kan blive afvist af tilladelserne: tjek altid PR'en med `gh api .../pulls/<n> --jq .merged`.



## Flyttet hertil 11. december 2026 (status 6.-11. december)
- **Orkestrator (10. december):** session_01VDmQu7toHqrdiPq2df9XcW ("Orkestrator · Grafik, Einstein og navigation"), startet med [prompt-orkestrator-9dec.md](prompt-orkestrator-9dec.md). Den gamle (session_01VDmQuAAsEdCFE9BweHJCAV) er arkiveret 10. december (jeres ønske), og dens tjek er slettet.
- **Kører 10. december kl. ca. 21:40 UTC:** "Småting · Grafiktrinene" (session_01VDmQuALXfAb2KeoSkYPBdP, gren `grafiktrin`) og "Måner · Sort hul i Enceladus ved landingen" (session_01VDmQuBGKvxCjs7W7KGANWp, jeres go 10. december). Rettelsen merger først; Grafiktrinene merger main ind bagefter.
- **11. december:** Merget #667 (målingerne), #669 (Grafiktrin 2: Høj-reglen med rigtigt ur, Tab A11's skarphed huskes, 0 shadere ved landingen, beskeder i kø rettet). **Kører:** "Videnskabsfolkene · Einsteins tempo, frem/tilbage og rullebjælken i bøgerne" (session_01VDmQuAS4o8QeCCJEgyG1sd; 2,5 s pr. trin, forrige/næste trin, rullebjælke med toning og "mere ↓"). **Jeres go 11. december: Højs løft 1+2 (skyggekort 4096 i alle lag, fontæner og regn ×1,5) bygges i "Jorden tæt på"** (blev ikke bygget i #669). MSAA venter til efter Jorden tæt på og en ny måling. Venter på jer: ny måling på de tre maskiner med det rigtige ur (Ikke afprøvet).
- **Køen efter Grafiktrinene (jeres ønske 10. december: nr. 4 rykkes frem, mens I måler):** (1) Tallene i Einsteins ligninger og bogen efter turen ([prompt-ligningerne-med-tal.md](prompt-ligningerne-med-tal.md)), (2) Jorden tæt på (månerne), (3) Jorden tæt på Mars, (4) "Hvor er jeg" ([prompt-hvor-er-jeg.md](prompt-hvor-er-jeg.md)), (5) A3, (6) L5, (7) A4. Hver med jeres go.
- **Status 8. december kl. 21:35 UTC:** Merget: L2 (#636), L3 (#640), L4 Titan (#647), asteroidebæltets drejebog (#634-#635), A1 (#637), A2 (#642), rettelserne 7. december (#645-#646) og rettelserne 8. december (#653 Asteroidebæltet, #659 Måner og tvillingen, #660 lysur prikket og kernesætninger i du-form). **Kører:** intet. Rest fra 8. december: linket "Se lysuret ›" (står i `lige-nu/smaating.md`). Grafikindstillingen Høj (session_01VDmQuAS3YnMg1ji65ZLSHP) nåede kun at starte (ingen ændringer). **Jeres ønske: start intet nyt før ugens nulstilling.** Venter på jeres go: køen i [prompt-orkestrator-9dec.md](prompt-orkestrator-9dec.md).
- **Grafiktrinene (jeres ønske 8. december):** I vil have ét trin, der udnytter Tab A11 næsten fuldt, ét til jeres Iris Xe og ét til jeres søns RTX 4060-laptop. Jeres go 8. december: [prompt-grafik-hoej.md](prompt-grafik-hoej.md) er skrevet om til to sessioner: (1) grafiktrinene og (2) "Jorden tæt på" (realistisk landskab de første 30-50 m på Europa, Enceladus og Titan). Startes, når ugegrænsen er nulstillet. Tidligere: jeres go 7. december til grafikindstillingen "Høj" efter L4 (skygger og detalje tæt på først, kun ét ekstra niveau), og en linje om elektronen i "Gennem bakken" (står i `lige-nu/kvantefysik.md`).
- **Jeres go 6. december: "du kører bare nu", gå med anbefalingerne.** Tablet-prøverne 6. december er merget (#606-#610).
- **Færdigt 6. december:** "Når atomer mødes" (#612), "Dit første atom" trin 5 ("Kun grafik" skjulte systemet, #613), rodaarsager.md delt op (#614) og de ustabile tests (#615).
- **Færdigt 6. december:** #617 Atomets toner, #619 Gådernes lampe, #620 Batteriet, #621 Jezero, #627 Reaktoren, #628 Stjerneovnen (plads på tablet/telefon), #629-#630 drejebogen "Land og stå på månerne" (6 trin, L1-L5). **Kører:** intet.
- **Jeres ønske 6. december: kun ÉN session ad gangen** (ugegrænsen 90 %, nulstilles 10. december kl. 08 UTC).
- **Køen (jeres ønsker 6. december, kvalitet i top, xhigh):** (1) Måner L1-L5 efter [drejebog-maaner-landing.md](drejebog-maaner-landing.md) (L4 max). **L1 er lavet og merget 6. december** (startet på en ny konto før nulstillingen). Den bestilte start af L1 10. december kl. 08:15 UTC (på den gamle konto) skal derfor slettes eller laves om til L2. Næste: L2, gerne med [prompt-maaner-orkestrator.md](prompt-maaner-orkestrator.md); (2) asteroidebæltet ([prompt-asteroidebaeltet.md](prompt-asteroidebaeltet.md)); (3) del `erfaringer/kamera-og-layout.md` (20,4 KB, lille).
- **Næste prøve (jeres):** Batteriet på tablet (#620), `?maal#gaader` på pc og tablet (#619), trin 5 i Dit første atom, "Når atomer mødes", de nye "Atomets toner", forløb 3, gættene, underteksterne og W1-W6.
- **Venter på jer:** Skal lampens UV i laboratoriet også være grå (den er lilla efter jeres svar 5)? Står i `lige-nu/kvantefysik.md`. Forslaget om gættene (`lige-nu/smaating.md`), som afgøres efter den næste prøve. Mørkt stof, SF3 og nye spor.
- Færdigt 4. december: Kvantefysik T3 (#584), de røde tests (#582), wow-serien W1-W6 (#572-#578), grafen i Tyngdebølger (#580), notaterne fra pc-prøven (#599) og prompten til tablet-prøverne (#600).
- **Jeres ønske 2. december: ingen byggesessioner uden jeres go.** Spørg kort med anbefaling, én ting ad gangen. Næste forslag: tages fra køreplanen og Åbne punkter (spørg først).
- **Jeres ønske 3. december: mere wow i 3D.** Wow-runden i hver PR, der rører 3D (stilguiden C1, tjekliste E). Effort høj, xhigh kun til nye shadere og svær fysik. Skriv det i prompterne til nye byggesessioner. Ugegrænsen gav en advarsel 3. december.
- **Effort:** høj, hvor xhigh ikke er nødvendig (xhigh koster ca. 15-27 $ pr. PR).
- **Prøven med sønnen:** en Sonnet-session på den anden konto guider jer; svarene skrives i `proeven-svar-2026-12.md`. Status "prøve": Ild 2, Kvantefysik forløb 3, Begyndelsens lyn.
- **Småting, der kan tages:** BepiColombo efter 10. december.
- Tjek altid PR'en med `gh api .../pulls/<n> --jq .merged`; beskeder fra sessioner kan blive afvist af tilladelserne. `send_later` virker, cron gør ikke.

## Flyttet fra status 14. december (orkestrator 2)
- **Merget 11.-12. december:** #678 Jorden tæt på, #679 Ryk på tabletten, #680 Tilbage-knapperne (A2), #681 status.
- **Merget 14. december:** #687 Høj PR 1, #689 status, #690 Høj PR 2 (pixelloft 8 mio., bakker med rygge langt ude, anisotropi 16), #692 PR 3 i bero, #693 Skyggerne hopper (blokkenes skyggekort sprang ca. 5 gange i sekundet; nu små skridt ca. 50 gange i sekundet), #695 Sten og blokke (8 former pr. måne, Europa/Enceladus/Titan; wow-svar: "nej, ikke alene, men klart mere troværdigt"; testbrowser: inden for støjen).
- **RTX-runden for Høj 14. december:** (a) 4,0 · (b) 3,3 · (c) 6,3 · (d) 9,4 · (e) 4,7 ms; I foretrak (d), orkestratoren valgte (c) (PIXEL_LOFT 8 mio., kan ændres af jer). Automatisk: Normal → Høj, Høj holder på alle tre måner.
- **Gamle beslutninger:** rækkefølgen fra 19. november (T3, Einstein, overblik, Planet 9, Kvantefysik forløb 1 før Lys og farver, se `docs/koereplan.md`); introduktion til ture (29. november, én kort linje i trin 1); S3b (I henter selv formmodellerne fra sbn.psi.edu); Tycho trin 2 og Betelgeuse som egen tur (20. november); Gennemgangen i Småting (20. november: G2, så G3 efter prøven, så L2).
- **Gamle regler for skift:** cron-skema virker ikke; brug `send_later` (se `prompt-orkestrator.md` afsnit 3 og 6).

## Flyttet hertil 21. december 2026
- **Ingen arbejdssession kører** (17. december kl. ca. 22:00 UTC). L5 "Måner · Eftersyn og ydelse" er færdig og arkiveret: #716 målepakken (`maane-tid.mjs`, nye kontakter i måleren), #717 eftersyn og wow-runde 2 (laboratoriet på telefon, Europas is riflet), #718 faktatjek (to Europa-formuleringer), hele samlingen 86/86. Ikke rettet: Europas klode blød 600-100 km (ca. 1 s, kræver nyt detaljekort), blokkenes skygger som sorte klatter fra 100-200 m. Solsystemets små knapper (toplinje 28-32 px, tidsknappen, to paneler på tablet) står som ét Småting-punkt.
- 15. december: Køen fra jeres go 14. december er færdig: #699 Skyggerne glider jævnt (blokkenes skyggekort ligger nu på jorden), #700 Tal, der står stille (stilguiden A10, `js/data/levende-tal.js`), #701 Rundere sten (bløde snit, LOD), #702 Fyldlyset i skyggerne (efter fakta, `fakta-maaner-lys.md`). Alle fire sessioner er arkiveret.


## Flyttet fra orkestrator-status.md 21. december 2026 (aften)
- **Natten til 22. december:** Ny orkestrator og natplanen står i [prompt-orkestrator-21dec-nat.md](../prompt-orkestrator-21dec-nat.md). Artefaktet "AtomLab Overblik" er opdateret 21. december efter jeres ønske.
- **Go til de tre ekstra opgaver (jeres svar 21. december: "Go til alle tre"):** nr. 5-7 i natplanen (Reaktorens ustabile test, planen for færre gæt og Asteroidebæltet A4). Højst to sessioner ad gangen, og A4 kun, hvis A3 er merget og ser godt ud, og der er forbrug tilbage.
- **Eftersyn af turenes plads og UX/UI (jeres ønske 21. december):** [prompt-eftersyn-ture-ux.md](../prompt-eftersyn-ture-ux.md), kun et dokument (Opus xhigh). Go 21. december: i nat, før Asteroidebæltet A4. Køres efter A3 og før Reaktorens test og planen for færre gæt.
- **Småting (PR #734) er merget og arkiveret 21. december.** "Småting · Advarslen om tokens" (session_01VDmQu7npdZwEJTW6zzMJC3) er startet.
- **Startet 21. december (jeres go samme dag):** "Videnskabsfolkene · Galilei G3" (Opus høj) og "Småting · Tre små rester" (Opus medium: BepiColombo, elektronen i "Gennem bakken" og linket til lysuret). Småting ejer `js/forloeb.js`, G3 ejer `js/opdagelser.js`.
- **Startet 21. december som tredje session (jeres go, gælder kun den):** "Måner · Europas skygger, sidste forsøg" ([prompt-europa-skygger.md](../prompt-europa-skygger.md), nyeste Opus, xhigh): ret dem ordentligt, ellers ton dem ned.
- **Derefter (jeres go 21. december):** Asteroidebæltet A3 "Vesta og Ceres" (Opus xhigh, prompten i [drejebogens afsnit 17](../drejebog-asteroidebaeltet.md)) starter, når en plads bliver ledig. A4 kræver et nyt go.
- **Pluto (jeres valg 21. december):** kun start på hjertesiden og en forklaring af bagsiden, ligger i Småting-sessionen. Resten er fravalgt.
- **17. december:** L5 (#716-#718) er færdig. **20. december:** Galileis drejebog, G1 og G2 (#720-#722).
- **Mål connectors (jeres ønske 21. december):** En ny session starter på ca. 97.000 tokens med rejse-, vejr-, Gmail- og Microsoft-connectors slået til (`first_request_input_tokens` i det første `result`, eller `usage` i sessionens egen log). Når I har slået dem fra, så sammenlign med den næste nye session, og skriv tallet i [netsider-og-arbejdsgang.md](../erfaringer/netsider-og-arbejdsgang.md).
- **Åbent fra #699:** Den takkede kant langs bakkens store skygge på Enceladus (terrænets 2 m pr. højdepixel) er ikke rettet. Kræver jeres go (blødere aflæsning i lag 0 eller fine detaljer tæt på).
- **Modtageren af målinger** (session_01VDmQuBQ1Y83krbuGHhVP8H) er inaktiv. Målinger sendes direkte til orkestratoren.
- Sidst merget: #722.
- **"Småting · Høj som ægte Høj"** (session_01VDmQu8rLV4aRXvb7rmsKQY, [plan-hoej-2.md](../plan-hoej-2.md)): PR 1 og 2 merget. PR 3 (skyggekanterne) i bero: kun hvis I bekræfter, at kanten stadig er takket (skærmbillede, Kopiér, måne, sted, klokken, afstand). Ellers droppes den, og luften går til 9 mio. pixel eller stenene.
- **Næste forslag (kræver jeres go):** Enceladus' bakkekant, færre gæt i turene, Jorden tæt på Mars, A3 (én vigtig knap), A4 (kant og 44 px), Newton-bogen (bog nr. 10, faktagrundlag klar).
- **Oprydning i dokumenterne (jeres go 21. december), når de tre sessioner er færdige:** `docs/ikke-afproevet.md` (49 KB) ned på ca. 10 punkter, resten flyttes til arkivet. `tests/README.md` (74 KB) deles efter emne med en kort oversigt. Intet slettes.
- **Advarsel om tokens (jeres go 21. december):** [prompt-token-advarsel.md](../prompt-token-advarsel.md), bygget på grenen `claude/token-advarsel`, gøres færdig af en ny lille session fra den gren, når Småting er merget. Grænserne vurderes igen, når connectors er slået fra og målt.
- **Galileis oversættelse (jeres feedback 21. december):** [prompt-galilei-oversaettelse.md](../prompt-galilei-oversaettelse.md) startes i en ny session, når G3 er merget.

## Flyttet 23. december 2026 kl. 08.10 af orkestrator (15)
Opdateret 23. december 2026 kl. 07.35 (dansk tid) af orkestrator (13), session_01VDmQu9sgNoS3QkgWCKqAmW, led 7 af 8, som følger [prompt-orkestrator-22dec-13.md](../prompt-orkestrator-22dec-13.md). (14), session_01VDmQuBeGHRqDtiqCT1occF, er led 8 og kan hverken starte sessioner eller bestille tjek (`send_later` afvises, set kl. 05.05). Derfor er (13) bedt om at beholde sine tjek, og (14) svarer på sessionernes beskeder. Start selv en ny med samme prompt, når I er vågne: [prompt-orkestrator-23dec-14.md](../prompt-orkestrator-23dec-14.md). Regler: [prompt-orkestrator.md](../prompt-orkestrator.md). Det ældre står i [arkiv/orkestrator-status-dec-2026.md](orkestrator-status-dec-2026.md). Hold filen under ca. 5 KB.

- **Kører (23. december kl. 07.35 dansk tid):** intet. (13) starter ikke mere, før brugeren har skrevet: Resten af ugens forbrug (84 % brugt kl. 05.39) gemmes til Lys og farver PR 4b, Newton N5 og rettelser efter brugerens prøver.
- **Newton N5 venter på jeres go til et domæne:** `iiif.wellcomecollection.org` og `wellcomecollection.org` (tegningen fra 1728) er lukket i miljøet. Archive.org er åben. Færre gæt PR 7 er merget, så N5 kan starte ([prompt-newton-5.md](../prompt-newton-5.md)).
- **Venter på jer: Lys og farver PR 4b, del 2,** session_01VDmQuB9vU323C8K2r2e3rK, `claude/lys-4b`, prøve nr. 37 (evt. 38). (13) afbrød den ved en fejl, og kun I kan sætte den i gang: skriv "fortsæt" i dens chat. Første del er pushet.
- **Forbruget:** ugegrænsen var 84 % brugt kl. 05.39 og nulstilles først 24. december kl. 22.00 dansk tid.
- **Merget af (13) i nat:** Færre gæt PR 4-7 (#822, #826, #829 og #836, nr. 33, 41, 43 og 45, hele rækken er lavet), gåden om mørk energi (#823, nr. 40), Newton N3b, N4 og N4b (#825, #828 og #833, nr. 39 og 42), gåden "Hvad var der før Big Bang?" (#832 og #835, nr. 44) og grafik-testen (#827).
- **Merget af (12) i nat:** Lys PR 3a (#813, nr. 32), Newton N2 (#814, nr. 30), Ankomsten på Mars, Jupiter og Saturn (#815, nr. 31) Lys PR 3b (#816, nr. 34), PR 3c (#818, nr. 36) og PR 4a (#819, nr. 37) og Newton N3 (#820, nr. 35). #819 og #820 blev afvist i sessionerne og merget af orkestratoren efter jeres regel.
- **Merget efter jeres ord "ja, merge både 808 og 806":** Færre gæt PR 3 (#808, prøve nr. 27) og Gåde 6 (#806, prøve nr. 26). Næste ledige nummer på prøvelisten: 46.
- **Næste, når en plads bliver fri:** køen står i [prompt-orkestrator-23dec-14.md](../prompt-orkestrator-23dec-14.md).
- **Jeres ord til natten (22. december kl. ca. 22.15):** "Jeg går i seng nu. Du er chefen. Du træffer beslutninger hvis nødvendigt." Rammerne står i [prompt-orkestrator-22dec-12.md](../prompt-orkestrator-22dec-12.md).
- **Merget 22. december om aftenen:** Kosmos' forside (#801, prøve nr. 24), Newtons drejebog (#802) Lys og farver PR 1 (#804, prøve nr. 25) Newtons forside (#807, prøve nr. 29) og Lys og farver PR 2 (#810, prøve nr. 28).
- **Merget senest:** Værkstedet (#797) og kvantebænken (#798). Prøven med GitHub Actions er stoppet af jer.
- **Merget 22. december:** Vesta (#743), sikkerhedstjekkene (#745), Europas skygger (#746, godkendt af jer samme dag), Galileis oversættelse (#748), Ceres (#749, A3 er færdig), Reaktorens pladstjek (#750) og eftersynet af turene, panelerne og UX/UI (#752), reviewet af 3D (#754) og den korte prøveliste (#755).
- **Merget 21. december:** Småtings fire rester (#734), advarslen om tokens (#737), Galilei G3 (#739) og Asteroidebæltet A3a (#740, kun kort og tal, intet kan ses endnu).
- **Kæden af sessioner:** `get_session` viser `lineage: depth, limit 8`. Det ser ud til at være, hvor mange led en session kan starte en ny session i, og hvert orkestratorskift bruger ét led. Starter I selv en ny orkestrator, begynder tællingen forfra. Orkestratoren fra 21. december kl. 22 var led 2.
