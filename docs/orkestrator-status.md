# Orkestratoren: status

*Opdateret 29. november 2026 kl. ca. 20:40 UTC af orkestratoren session_01VDmQu9g5d4gdzkwgUXDRMq. Den gamle status fra 20.-22. november står i [arkiv/orkestrator-status-nov-2026.md](arkiv/orkestrator-status-nov-2026.md). Hold denne fil under ca. 5 KB.*

## 27.-28. november: lavet (orkestrator session_01YQoBWMNYQt2TGvRm9SqHWs)
- **Køen er tom, og skemaet er slettet** (28. november kl. ca. 17 UTC). Intet kører. Skriv i orkestratorens chat for at starte det næste.
- Lavet og merget: BepiColombo (#451), faktagrundlag Mørkt, anti og ukendt (#452) og jeres svar A til alle fire (#456), testen mars var allerede delt (#453), faktatjek E13 (#454), plan for Mørkt stof (#457), Rømer R1-R3 (#458, #466, #471, bogen har status "prøve"), prøven med sønnen (#459-#464), Kvantefysik forløb 1 rettet (#470), Ild 1 rettet (#468), "Dit første atom" og pæren på "Hvorfor?"-knapperne (#473), Batteriets faktagrundlag og plan for spændingsfaldet (#474), planen "Mindre på skærmen" og opsamlingen (#475). Regler: "Fra rettelse til regel" (#465), "Saml op, og sig hvorfor" og "Mindre på skærmen" (#472), B9-B14 i stilguiden.

## Natten 29.-30. november: B20 session 3-8 (jeres go 29. november kl. ca. 20:30 UTC)
Ordret: "fortsæt B20. Jeg går i seng. Bare fortsæt med B20 I nat. Ved tvivl træffer du beslutning. Husk at starte ny orkestrator når relevant. Du bestemmer model og effort. Kvalitet er det vigtigste."
- **Færdig 30. november kl. ca. 08:20 UTC: B20 er lavet for alle 19 ture.** Merget i nat: session 3 Liv 1 (#512), 4 Liv 2 (#513), 5 Kosmos (#514), 6 Solsystemet (#515), 7 Opdagelserne 1 (#517, Opus høj) og 8 Opdagelserne 2 (#518, Opus xhigh). Alle sessionerne er arkiveret, og der er ingen tjek bestilt. Orkestrator session_01VDmQuB8qipBB8Y71WYxS9Y skiftede kl. ca. 02:05 UTC til session_01VDmQu7FuWbRwPv9ng7kHqQ. Session 7 ramte 5-timers-grænsen kl. 02:16 og fortsatte efter nulstillingen (tjekket kl. 03:06 kom først frem kl. 05:21).
- **Session 7-8:** #517 rettede B13 i Saturns ører (trin 4 viste svaret under gættet), faktatjek 13 påstande OK. #518: Himlens ur viste 36 og 46 min under gættet (nu "?", til man har målt), E = mc² er delt i Så og "Hvad betyder E = mc²?", opsamlingen siger ikke længere "massen er blevet til energi", Einsteins tegning rettet (uret under "< Hylden", urene oven i hinanden), ny del `mereBagKnap` i klodsen (kun Opdagelserne). Faktatjek 18 påstande, én rettet. 62 tests grønne.
- **Fund til opsummeringen (til jer):** (1) `docs/erfaringer/forloeb.md` er over 20 KB og skal deles op efter emne (en Småting-session, ikke startet i nat). (2) ✓ Kosmos: myonernes trin i "Hvordan kan det ske?" kørte scenen under gættet (B13), rettet i #521 (30. november). (1) og "massen bliver til energi" er lavet i #520. Nyt: `docs/kode/tid.md` er ca. 20,4 KB og bør deles i Småting. (3) Session 5 fik `send_message` afvist af tilladelserne, så "færdig"-beskeden kom ikke frem; tjek derfor også `git log origin/main` og `list_events` (kinds result) ved hvert tjek. (4) Session 6 rettede B13 i Galileos måler, fontænerne i Under isen og Huygens' nedtur, og én faktafejl (isens hårdhed). (6) "Massen bliver til energi" står stadig i Ordbogen og i Einsteins opslag (under Åbne punkter). (7) `docs/kode/forloeb.md` (20,7 KB) er også over 20 KB. (8) Tjek fra `send_later` kan komme timer for sent (03:06 kom 05:21). (5) Session 3 tilføjede tjekket "Scenen afslører ikke svaret" i tjekliste D, session 5 "mål også Så".
- **Derefter, én ad gangen** (kun én session i Forløb): session 4 Liv 2, 5 Kosmos, 6 Solsystemet, 7 Opdagelserne 1, 8 Opdagelserne 2. Prompten står i [plan-b20-ture.md](plan-b20-ture.md) afsnit 4. Tilføj øverst orkestrator-teksten fra [prompt-orkestrator.md](prompt-orkestrator.md) punkt 2 med dit eget id, "Brugerens ønske: kvalitet er det vigtigste", og for Liv "docs/fakta-liv*". **Model og effort (valgt af orkestratoren):** Opus høj til session 4-7, **Opus xhigh til session 8** (Einsteins tur, E = mc² skal deles i Så og "Hvorfor …?", den sværeste).
- **Ved tvivl vælger orkestratoren selv** (jeres go): følg sessionens anbefaling, medmindre den bryder CLAUDE.md, DESIGN.md, stilguiden eller fakta, og skriv "valgt af orkestratoren 2026-11-30, kan ændres af jer". Ingen nye dele, spor eller regler uden jer.
- Ved 5-timers-grænsen: "Fortsæt, hvor du slap." efter nulstillingen. `send_later` virker (ét tjek ad gangen, 60 min), `create_trigger` med cron gør ikke.
- **Skift orkestrator ved ca. 250.000 tokens.** Hold din egen samtale kort (`list_events` med lille `limit` og `kinds`).
- Når session 8 er merget: skriv en kort opsummering til brugeren (hvad der er lavet i nat, og hvad der skal prøves med sønnen), opdatér denne fil, og bestil ikke flere tjek.
- Merget 29. november: M8 (#500), små kendte fejl (#499), plan for B20 (#501), Ydelse (#502, #503), kortkøen (#504), introduktionen (#506), B20 session 1 (#507) og 2 (#509), ustabile tests (#508).

## Planen 29. november: rettelser før nyt (jeres go: "Enig i rækkefølgen")
Ordret ønske: "Jeg vil foretrække at lukke åbne punkter og rettelser og ændringer til eksisterende fremfor nyudvikling." Rækkefølgen (orkestrator session_01YQoBWLCqyYVtfx9xtNr45d foreslog, I sagde ja 29. november):
1. ✓ (#500) **M8** (Forløb): opsamlinger i Kosmos, Solsystemet, Opdagelserne og "Under isen"s tavle. **Pause** (29. november kl. ca. 13 UTC, kun ca. 7 % af ugens forbrug tilbage, nulstilles torsdag 3. december kl. 08 UTC): Alt er pushet på grenen `claude/forloeb-m8`. Mangler kun `--ændret` efter merge af main, så PR og merge (se "Pause i M8" i lige-nu/forloeb.md). Session_01YQoBWM4Bbsib6nuDdpURY1 kan fortsættes med "Fortsæt, hvor du slap."
2. (i gang: session 1-2 af 8, #506, #507, #509) **Ret de andre ture efter B20, og giv alle ture en introduktion** (Forløb, efter M8). **Jeres ønske og valg 29. november 2026:** Kun første gang og kun i trin 1 står én kort linje over spørgsmålet, der siger, hvor mange trin turen har, hvad den handler om, og at man bagefter leger frit (eller kan trykke "Udforsk selv" nu). Fx "En tur i 5 trin om, hvorfor lys giver striber. Bagefter leger du frit." Intet nyt kort, intet ekstra tryk (Mindre på skærmen). Det spejler opsamlingen "Det så du" i slutningen.
3. ✓ (#493) **Ryd op i Åbne punkter** (Småting): filen er 42 KB (grænse ca. 5 KB). Løste punkter og gamle testlogs flyttes til arkivet, så det åbne kan ses (fx er Huygens' kamera rettet).
4. ✓ (#495) **De røde tests** (Småting, Opus høj): `frigiv` og `hentning` (Jordens kort, fejler på main også alene), `kvante-forloeb` (pause under spol) og dem, der fejler under belastning (`maaner-underisen`, `gaader`, `stjerneovn-mus`, `overblik`).
5. ✓ (#499, #504) **Små kendte fejl:** Rejsen ind i Solen springer fase 0 over, Huygens' Gåde mangler en introduktion (tjek først, om det er lavet), "Se Titan ved Saturn" slår ikke "Under disen" til.
6. ✓ (#502, #503, venter på jeres måling) **Ydelse:** billederne i Solsystemet frigives aldrig (ca. 937 MB), Stå på Mars tungt på tabletten, lange stop i Gåderne (linsens shader på forhånd). Dele kræver jeres måling på Tab A11.
7. ✓ (#496) **Faktatjek E13, resten** (Småting, efter de røde tests, Opus høj): I har åbnet `cccbdb.nist.gov`, `idp.nature.com`, `www.silverinstitute.org`, `www.iea.org`, `www.atsdr.cdc.gov`, `mst.dk` og `www.mst.dk` 29. november 2026. Tjek tabellen i afsnit 4 i `docs/fable/E13-faktatjek.md` (CCCBDB først). Sagans sidetal kræver et lån på archive.org i en browser (jeres opgave). `www.iea.org` svarede 403 til automatisk hentning.
Højst to ad gangen: Forløb (1-2) og Småting (3-6) side om side. Ingen nye dele eller spor uden jer. Prøven med sønnen venter stadig (ca. 28 punkter i Ikke afprøvet).

## Køen for den nye orkestrator (jeres go 28. november, kl. ca. 17 UTC)
Jeres go 28. november 2026 (ordret): "Du har go til alle de sessioner, du lister, og bare kør det med dine anbefalinger." Kør i denne rækkefølge, højst to tunge (Opus) ad gangen og én pr. spor:
- **Plads A, spor Forløb:** M1, M2, ... M8 fra [plan-mindre-paa-skaermen.md](plan-mindre-paa-skaermen.md) afsnit 5, én ad gangen, med prompten fra planen (Opus høj). Valgene i afsnit 6 gælder.
- **Plads B, spor Småting:** SF1, så SF2 fra [plan-batteri-spaendingsfald.md](plan-batteri-spaendingsfald.md) med svarene i "Jeres svar" (Opus høj). SF3 venter på prøven. Batteriet må ikke røre de fælles filer, som M-trinet i gang rører (aftal det i prompten), og grafen følger reglerne fra M1.
- **Venter stadig på jer (start ikke):** prøven med sønnen (Kvantefysik forløb 1 og Ild 1 rettet, Rømer, Huygens, Tycho, Einstein, Gåderne på tabletten, Måner), så Kvantefysik forløb 2-3, Ild 2, SF3 og Mørkt stof MS1-MS4. Tjek BepiColombo efter 10. december (Småting).
- Hver session får ønsket "Fra rettelse til regel" og "Mindre på skærmen" (DESIGN.md) med. Når køen er tom: slet skemaet, skriv status her, og skriv en kort opsummering til brugeren.

## Jeres beslutninger (gælder stadig)
- Højst **to tunge sessioner** (Opus) ad gangen. Skift orkestrator ved ca. 250.000 tokens (`get_session` uden id, `context_usage`).
- Når en session stopper ved grænsen, får den "Fortsæt, hvor du slap." ved første tjek efter nulstillingen.
- Nye spor (Lys og farver, Strøm og magneter, Kvantefysik) startes ikke uden jer.
- **Start altid sessioner med `source_url: https://github.com/EspenOHalloran/atomlab`.**
- Orkestratoren må selv oprette og slette sit skema og sine påmindelser (PR #350).
- **De tre forslag til optimering** (røgtest på GitHub Actions, `/proeveliste`, `/ny-session`): Orkestratoren anbefalede at lade dem ligge, fordi gevinsten er lille. I har ikke sagt go. Byg dem ikke.
- **Rækkefølgen (jeres go 19. november 2026):** T3 og Einsteins faktagrundlag, så overblikket, så Planet 9, så Kvantefysik forløb 1 før Lys og farver (står i `docs/koereplan.md`).
- **S3b:** I henter selv de fire formmodeller (Mimas, Tethys, Dione, Rhea) fra sbn.psi.edu i en browser 20. november. Spejlene er tjekket: SBN-UMD og NAIF har dem ikke (NAIF har kun Enceladus).

## Jeres go (20. november 2026, gennemgangen i Småting)
Orkestratoren må fortsætte automatisk (hver time, højst to tunge ad gangen, én pr. spor). Punkt 1-6 fra gennemgangen er lavet (#370-#406, se historikken i sporenes filer). Tilbage: Stjerneovnen (G3) venter på go efter prøven, så Mars ekstra 4 (L2, en session på jeres pc).

## Venter på jer
- **Prøven med sønnen** i weekenden 22.-23. november ([guide-proeven.md](guide-proeven.md)). Blokerer Ild 2 og Kvantefysik forløb 2-3.
- **Prøver på enhederne:** pc og mobil i Gåderne (navne, swipe, knib og zoom), Enceladus' skyggegrænse, stenene ved Naukluft, Curiosity og Planet 9 på tabletten, 4k-højdekortet på pc'en. Hvilken gåde gav lange stop (180-610 ms) på pc?
- **Rettighedslinjen** for Smithsonians skanning fra 1915 (biodiversitylibrary.org har robottjek, læses i en browser).
- **Hvad der sidst blev afgjort:** Grafik: G2 først, så Værkstedet (G3). L2 efter G2.

## Andet
- **Tycho trin 2 og Betelgeuse (jeres go 20. november, "ret"):** Betelgeuse er ikke en indstilling (jeres ord), men en tur for sig, som Tychos bog linker til.
- Kendte røde tests: `venus` (også alene), `batteri` (også alene på main), `frigiv` og `overblik` (kun under belastning).

## Skift af orkestrator (20. november 2026)
Den gamle orkestrator (session_01YQoBWJHjboVRT37tHFPvrZ) stod på 573.000 tokens, så **jeres ønske er: kontekst holdes kort.** Regler for orkestratoren:
- Hver time: Læs kun denne fil og `list_sessions`. Er der ikke noget nyt, så svar med én linje og stop.
- **Skift ved ca. 250.000 tokens** (`get_session` uden id, `context_usage`): Opret en ny orkestrator med `create_session` (`source_url: https://github.com/EspenOHalloran/atomlab`, Opus, medium), giv den prompten "Du er orkestratoren for AtomLab. Læs docs/orkestrator-status.md og følg den.", opret et nyt skema (cron `0 * * * *`, `persistent_session_id` = den nye session), slå dit eget fra, og skriv til brugeren. Opdatér denne fil, før du skifter.
- Hver gang en session er færdig og merget: Arkivér den, og flyt det færdige ud af denne fil.
