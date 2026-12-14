# Plan: Høj som ægte Høj (Høj 2)

*Skrevet 13. december 2026 af "Småting · Høj som ægte Høj" ([prompten](prompt-maalinger-rettelser.md) nr. 3, Opus høj). **Intet er bygget.** Venter på jeres go. Priserne er skøn ud fra måling 2, 8 og 9 i [grafiktrin-2026-12.md](maalinger/grafiktrin-2026-12.md), ikke målt: Testbrowseren har intet grafikkort, så kun jeres RTX 4060 kan afgøre dem.*

**Jeres ønske:** "Høj må gerne være ægte 'høj': det skal være lækkert på high end-udstyr (dedikerede grafikkort som vores RTX 4060 mobile)." Skru op for skygger, teksturer og kantudglatning.

**Efter planen kan I sige:** "På RTX'en ser isen skarp og rolig ud helt ud til bakkerne, og kanterne flimrer ikke, når jeg drejer rundt."

## Udgangspunktet
- Høj på RTX 4060 (3440×1440, 100 Hz) tegner i **5160×2160** (`skarphed()` i Høj er mindst 1,5) og bruger **9,6 af 10 ms**. Normal i 3440×1440 bruger 4,2 ms. Der er ingen luft.
- Opløsningen er den største post: 2,25 gange skærmens pixel er den dyreste form for kantudglatning (alt regnes 2,25 gange).
- Det, Høj giver i dag (kun på månerne): skyggekort 4096 i alle fire lag, nettet 1536×1200, flisens skygger i det små (8 + 4 skridt), forskydning tæt på, 2 × blokke og sten, anisotropi 8 på flisen og 16 på lagenes billeder, flere korn i fontænerne og mere regn.
- Grænsen: **Normal og Tablet må ikke blive tungere** (Iris Xe har ca. 1,5 ms luft i Normal, Tab A11 er fuld). Alt nedenfor gælder kun Høj (`grafiktrin() === 'hoej'` eller `efterTrin`).

## Punkterne med pris
*ms = grafikkortets tid pr. billede på RTX 4060 i 3440×1440 stående på Europa (skøn). MB = grafikkortets hukommelse.*

| # | Hvad | Tid | Hukommelse | Ses det? |
|---|---|---|---|---|
| 1 | **Højst ca. 5 mio. pixel** i Høj i stedet for altid 1,5 (`PIXEL_LOFT`): 1920×1080 beholder 1,5, 2560×1440 får ca. 1,15, jeres 3440×1440 og 4K får skærmens egen (1) | **ca. −4 til −5 ms** (fra 9,6 til ca. 5) | ca. −200 MB | Lidt blødere kanter på ultrawide, til 2 og 3 er med |
| 2 | **MSAA 4×** i Høj (fire prøver pr. pixel på kanterne, som Gåderne har i forvejen), SMAA bliver | ca. +1 til +2 ms | ca. +150-250 MB | Ja: kanterne på blokke, sten og bakker flimrer ikke, når man drejer. Det er det, jeres "ser mærkeligt ud, når man drejer rundt" mest handler om |
| 3 | **Detaljerne længere ud** (kun Høj): flisen toner ud ved ca. 150-250 m i stedet for 35-70 m, og en tredje, større udgave af flisen (ca. 20 m, drejet) giver bakkerne 70-400 m væk et mønster. Kun lys og krogene, ingen skygger i det små så langt ude | ca. +0,5 til +1 ms | 0 | Ja, det er jeres fund fra måling 7 |
| 4 | **Anisotropi 16** (skarpere billeder, når man ser langs jorden) på flisen, Titans lag og planeten på himlen. I dag 8 | ca. +0,2 til +0,5 ms | 0 | Lidt, mest mod horisonten |
| 5 | **Skyggekanterne glatte** (se "Ærligt om skyggerne"): Find først, hvorfor bakkernes skygge har en takket kant (jeres skærmbillede, måling 8), og ret det. I Høj læses kanten med fire opslag i stedet for ét, og blokkenes skygger får 8-12 opslag i stedet for 5 | ca. +0,3 til +0,8 ms | 0 | Ja, hvis kanten er takket |

**Samlet skøn i Høj på RTX'en:** ca. 7-9 ms af 10 (i dag 9,6). Det er stramt. Derfor laves 1 og 2 først og måles, før 3-5 lægges oven i. Målet er højst ca. 8 ms stående, så der er luft til fontænerne og regnen.

**Ikke med (bevidst):**
- *Større teksturer:* Lagenes billeder er 2-4 m pr. punkt, fordi det er alt, rumsonderne har set, og månernes kort er de største, repoet har (8k). Flisen er allerede ca. 2 mm pr. punkt. Der er ikke mere at hente; "skarpere teksturer" er anisotropien i punkt 4.
- *Større skyggekort:* Høj har 4096 i alle lag (det kostede 128 MB mere i #684). Kanten er ikke takket af kortets størrelse alene (se punkt 5).
- *Stå på Mars og resten af AtomLab* får kun 1 og 2 (de gælder hele lærredet). Mars' landskab læser ikke grafiktrinnet endnu; det er en senere opgave for sig.

## Ærligt om skyggerne
I bad om "bløde kanter, der bliver blødere med afstanden". **Det gør de allerede, og mere ville være forkert:** Kanten er Solens bredde set fra månen, og den bliver bredere, jo længere væk det, der kaster skyggen, står. Men Solen er lille derude: 0,10° ved Jupiter og 0,06° ved Saturn (fra Jorden 0,53°). En sten 10 m væk giver en kant på ca. 2 cm, en bakke 500 m væk ca. 90 cm. Skyggerne på Europa og Enceladus er altså skarpere end på Jorden. På Titan er de bløde, fordi lyset kommer fra den disede himmel, og det har Titan allerede. Det, der kan blive bedre, er, at kanten er **glat i stedet for takket**, og det er punkt 5.

## Rækkefølgen (min anbefaling)
1. **PR 1: opløsningen og kanterne (punkt 1 og 2).** `js/scene3d.js` (skarpheden og komponistens lag, kun i Høj), `js/grafiktrin.js` (`højSkarphed(dpr, bredde, højde)` som en ren funktion, der kan testes i Node, og `REGLER` 2 → 3, så en maskine, der er faldet fra det gamle Høj, prøver det nye én gang). Samspillet med Gådernes egen MSAA (`js/gaader/kanter.js`) tjekkes. Kontakter i måleren (kun `?maal`): "Høj: pixel 1 / 1,25 / 1,5" og "MSAA til/fra", så én måling på RTX'en kan vælge. Tests: 6-8 tjek i `tests/grafik.mjs` (reglen for skarpheden på fem skærme, MSAA kun i Høj, Normal og Tablet uændrede: samme skarphed, ingen prøver). Hele samlingen, fordi `scene3d.js` er fælles. Størrelse: én session.
2. **Jeres måling på RTX'en** (Høj valgt selv og Automatisk, Europa, med kontakterne). Iris Xe påvirkes ikke: Den prøver aldrig Høj (grafikkortet er over 60 % travlt i Normal), og Normal er uændret.
3. **PR 2: detaljerne længere ud og anisotropi 16 (punkt 3 og 4).** `js/maaner/detalje.js`, `isverden.js` og `titanverden.js` (Måners filer, men ingen anden session kører). Billeder før og efter med `jorden-kig.mjs` (også drejet rundt og mod horisonten), og et tjek af, at mønsteret ikke ses gentaget langt ude. Størrelse: én session.
4. **PR 3: skyggekanterne (punkt 5),** kun hvis kanten stadig er takket efter PR 1 (MSAA og SMAA kan tage noget af den) og der er luft efter jeres måling.
5. Til sidst sættes standardværdierne efter jeres måling (en lille rettelse).

**Prompt 4 (Sten og blokke, spor Måner)** rører `blokke.js` og venter, til PR 2 er merget, så de to ikke laver det samme om.

## Spørgsmål til jer
1. **Go til PR 1 (opløsningen og MSAA)?** Min anbefaling: ja, den giver luften, som resten bygger på.
2. **Skyggerne:** Er I enige i, at de skal være glatte, men ikke blødere (se ovenfor)?

## Jeres svar
**14. december 2026 (via orkestratoren): "Go med dine anbefalinger".** (1) Ja, go til PR 1 (punkt 1 og 2, `REGLER` 2 → 3, kontakter i måleren, hele testsamlingen). (2) Ja, glatte skyggekanter, ikke blødere. PR 2 og 3 venter på jeres måling på RTX'en efter PR 1.

**PR 1 er lavet 14. december 2026** (koden i [kode/grafiktrin.md](kode/grafiktrin.md)). Én rettelse til skønnet: MSAA i begge komponistens lag med dybde fylder mere end skønnet i tabellen, ca. +475 MB i 3440×1440, så netto ca. +200 MB i forhold til før (ikke −200 MB). Det er ingen sag på et kort med 8 GB, og målerens "teksturer" tæller den ikke med (den tæller kun teksturer, ikke lagene med flere prøver).

**PR 2 er lavet 14. december 2026 (#690)** efter jeres måling 12: pixelloftet 8 mio. (3440×1440 får ×1,25 med MSAA, valgt af orkestratoren, kan ændres af jer), flisen ud til 260 m, en kantet støj til bakkerne 30-1.000 m væk og anisotropi 16 (koden i [kode/maaner-jorden.md](kode/maaner-jorden.md)).

**PR 3 (skyggekanterne) er sat på pause 14. december 2026, intet bygget, skyggekoden er ikke rørt** (`landskab-kerne.js`, `skyggeLaes`/`skyggeAf` og blokkenes skyggekort er som før). Den takkede kant fra måling 8 kunne ikke genskabes i testbrowseren efter PR 1 og 2 (Europa i fire vinkler, også modlys og ned mod fødderne, forstørret tre gange: glatte, bløde kanter). Mistanke, ikke bevist: Lag 0 har ét punkt pr. 0,5 m i Høj, så kanten tæt på (under 10-20 m) kan blive et net af lige stykker, og rettelsen ville være en blødere aflæsning (fire opslag) i lag 0. PR 3 er i bero, til I har set, om kanten stadig er takket efter PR 1 og 2 (det, I skal sende, står i Ikke afprøvet). Er den ikke takket længere, droppes PR 3, og luften (ca. 1 ms) går til 9 mio. pixel eller stenene. **Bekræfter I kanten, tager "Måner · Skyggerne hopper" den med** (samme kode). Hint til den session (ikke bevist, ikke set i testbrowseren): Hoppet 3-4 gange i sekundet kan ligge i glidningens vægte (`uSkV`/`uSkS`) ved skiftet mellem runderne, og om `periode` passer, når billedtakten er 100 i stedet for 60.
