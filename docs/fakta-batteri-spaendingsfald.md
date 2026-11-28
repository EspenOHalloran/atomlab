# Faktagrundlag: Spændingsfald under belastning i Batteriet ("voltage sag")

*Køreplanen nr. 14 (jeres ønske 28. november 2026: "Står der noget under batteriet om hvad voltage sag er? Evt en grafisk illustration af hvad der sker indeni / på kemisk niveau når batteriet sagger og hvad der så sker når belastningen stoppes og voltage stiger igen"). Lavet 28. november 2026 af Opus (effort high) i sporet Småting, startet af orkestratoren. Kun dokumenter, intet er bygget. Planen er [plan-batteri-spaendingsfald.md](plan-batteri-spaendingsfald.md). Før en tekst herfra kommer med i programmet, skal den gennem `/faktatjek` mod denne fil, og påstande mærket **Ret sikker** eller **Usikker** skal skrives forsigtigt.*

**Sikkerhed** (samme skala som [fakta-moerkt-anti-ukendt.md](fakta-moerkt-anti-ukendt.md)): **Sikker** = læst i selve artiklen i dag (hele teksten). **Ret sikker** = én pålidelig sekundær kilde (engelsk Wikipedia læst som wikitekst), et fortryk, der ikke er fagfællebedømt, eller min egen udregning ud fra en sikker kilde. **Usikker** = kun et søgeresultat, eller kilderne er uenige.

**Kilderne, der kunne åbnes:** arXiv, PMC, iopscience (JES) og Wikipedia. **Lukket i miljøet** (28. november 2026): batteryuniversity.com, osti.gov, hnei.hawaii.edu, blogs.keysight.com, e2e.ti.com, mouser.com, lygte-info.dk og mdpi.com. De er kun brugt som søgeresultater (mærket Usikker), og intet tal i teksterne til programmet hviler alene på dem. Der er ikke bedt om adgang, fordi de åbne kilder dækker det hele.

## 0. Det korte svar
Når batteriet skal levere strøm, falder spændingen i to tempi:
1. **Med det samme** (på under et tusindedel sekund) et lille trin, fordi strømmen skal skubbes gennem noget, der gør modstand: ionerne gennem elektrolytten og elektronerne gennem folierne, kornene og samlingerne. Det er den **indre modstand** (U = I · R).
2. **Langsomt** (fra et sekund til mange minutter) lidt mere, fordi lithium-ionerne ikke kan følge med: Ved den ene elektrode bliver der for mange, ved den anden for få, og især i overfladen af de små korn, hvor lithium skal ind og ud. Spændingen afhænger af, hvor meget lithium der er lige i overfladen, ikke af gennemsnittet.

Når strømmen stopper, sker det samme baglæns: Trin 1 forsvinder med det samme, og del 2 kryber tilbage, mens ionerne spreder sig jævnt igen (**diffusion**). De første sekunder går det hurtigt, så langsommere og langsommere. Helt i ro er batteriet først efter flere timer.

## 1. Det øjeblikkelige fald (den ohmske del)
| Påstand | Sikkerhed | Kilde |
|---|---|---|
| Spændingsfaldet over den indre modstand er strøm gange modstand (U = I · R), og klemspændingen er hvilespændingen minus faldet | Sikker (lærebog, Ohms lov) | Wikipedia "Internal resistance" (wikitekst 28.11.2026): "the voltage drop (the product of current and resistance) caused by the internal resistance" |
| Det øjeblikkelige trin (målt efter 2 ms) kommer fra ionernes modstand i elektrolytten (ionerne bliver trukket af det elektriske felt, ikke diffusion) og elektronernes modstand i elektroderne og folierne | Sikker | Geng, Thiringer og Lacey 2021, afsnit II: "an instantaneous voltage drop ∆V2ms can be observed which is related with the ionic resistance of the bulk electrolyte (due to the migration and not the diffusion process), as well as the electronic resistance of the electrodes and the current collectors" |
| Denne rene modstand afhænger ikke af ladetilstanden | Sikker (for deres celle, 26 Ah pouch, NMC/LMO og grafit) | Geng m.fl. 2021, afsnit III A: "R2ms is independent from the state of charge (SOC)" |
| Lige efter (0-1 s) kommer ladningsoverførslen: Lithium skal over grænsen mellem elektrolyt og korn (den kemiske reaktion i overfladen). Den opfører sig som en modstand og en kondensator side om side | Sikker | Geng m.fl. 2021: "this RC link dynamic behaviour dominates the voltage response between 0 s and 1 s" |
| Modstanden målt med en puls vokser, jo længere pulsen er, fordi flere processer når at bidrage: ved pulser på 1-30 s bidrager elektronernes vej, ionernes vej og diffusionen | Sikker | Barai m.fl. 2018 (Scientific Reports 8, 21), indledningen: "pulse lengths in the order of 1–30 seconds; at this timescale electron transfer, ion transfer and ion diffusion will contribute to resistance" |
| Målt med vekselstrøm ved 1 kHz (det tal, databladene ofte giver) ses mest den rene modstand. Tallet er derfor mindre end det fald, man ser under en belastning på sekunder | Ret sikker | Barai m.fl. 2018 (1 kHz-metoden og at den ikke kan sammenlignes direkte med pulser), Keysight-bloggen 2022 (søgeresultat: "internal resistance is not a fixed value; it increases with lower frequency or longer load duration") |
| I telefoner og små LiPo-pakker hører beskyttelseskredsløbet med (det har også en lille modstand) | Usikker (kun søgeresultat) | Datablad hos Mouser (søgeresultat): ≤ 180 mΩ med kredsløb og "main circuit on-state internal resistance ≤ 60 mΩ" |

**For en 13-årig:** Det er som at skubbe vand gennem en tynd slange. Jo hårdere man skubber (jo større strøm), jo mere tryk taber man på vejen. Det tab kommer og går i samme øjeblik, som man skubber og slipper.

## 2. Det langsomme fald og den langsomme genopretning
| Påstand | Sikkerhed | Kilde |
|---|---|---|
| Under op- og afladning er lithium ikke jævnt fordelt, hverken i elektrolytten eller i elektrodernes korn. Når strømmen stopper, udjævnes forskellene, og spændingen kryber mod hvilespændingen ("relaxation") | Sikker | Kirk, Please og Chapman 2021 (arXiv:2104.12626), indledningen: "During a (dis)charge, the internal state of the cell is transient with heterogeneities in lithium concentrations, in the electrolyte and the active materials of both the positive and negative electrodes. When the (dis)charge is stopped [...] the internal states then equilibriate and relax to a uniform steady state" |
| Det kan tage flere timer, op til 24 timer | Sikker (som kildens udsagn, med henvisning) | Kirk m.fl. 2021: "This relaxation could take several hours, even up to 24 hours" |
| Efter ca. 1 s styres spændingen mest af diffusionen inde i kornene (den langsomste proces), og spændingen ændrer sig så omtrent med kvadratroden af tiden | Sikker | Geng m.fl. 2021: "After 1 s, the voltage response is governed by the diffusion process in the solid as it is the slowest process" og "decreases with a linear relationship with the square root of the time" |
| Forskellige kornstørrelser gør genopretningen langsommere end i de simple modeller (de små korn bliver hurtigt færdige, de store bliver ved) | Sikker | Kirk m.fl. 2021, resuméet: "Size distributions allow for greater internal heterogeneities, giving a natural origin of slower relaxation timescales" |
| Forskere lader celler hvile i 2 timer efter en afladning for at måle genopretningen | Sikker | Chen m.fl. 2020 (J. Electrochem. Soc. 167, 080534): "resting periods of two hours" og forsøgene i Kirk m.fl. ("a relaxation period of 2 hours") |
| Et eksempel målt på en rigtig celle (LFP, 4680, 15 Ah): efter en afladning med 1C fik den 0,15 V tilbage inden for 0,1 s, og resten kom med næsten lige meget for hver tidobling af tiden fra 0,1 til 1.000 s | Ret sikker (fortryk 1. november 2026, ikke fagfællebedømt) | Teodorescu m.fl. 2026 (arXiv:2611.01938), trin 5: "the cell recovers 0.15 and 0.21 V within 0.1 s and the rest at a nearly constant rate per decade of time from 0.1 to 1000 s" |
| Efter en afladning tager det længere at falde til ro end efter en opladning, og 4 timer var ikke altid nok | Usikker (kun søgeresultat) | HNEI 2023, "A Study of the Relaxation Patterns of Commercial Cells" (søgeresultat) |
| Tidsskalaen for ionerne i **elektrolytten**: L²/D ≈ 170 s for hele cellens tykkelse (75,6 + 85,2 + 12 µm) med D ≈ 1,8 · 10⁻¹⁰ m²/s ved 1 mol/L. Den langsomste del af en udjævning i et lag dør ud med tiden L²/(π² D) ≈ 17 s, og porerne (ionerne må gå udenom kornene) gør det flere gange længere. Altså **ti sekunder til et par minutter** | Ret sikker (min udregning ud fra Chens formel [23] for D og tabellen med elektrodernes mål) | Chen m.fl. 2020 |
| Tidsskalaen **inde i kornene**: R²/D med Chens radier (5,86 µm grafit, 5,22 µm NMC) og diffusionstal (3,3 · 10⁻¹⁴ og 4 · 10⁻¹⁵ m²/s i deres tilpassede model) er ca. 17 minutter for grafit og ca. 2 timer for NMC. Udjævningen er godt i gang efter få minutter (delt med π²: ca. 2 og 11 minutter), men diffusionstallet skifter meget med ladetilstanden (10⁻¹⁰ til 10⁻¹⁶ cm²/s i kilden), og forskellige kornstørrelser trækker resten ud. Altså **minutter til timer** | Ret sikker (min udregning) | Chen m.fl. 2020 (tabellerne med parametrene), Kirk m.fl. 2021 |
| Spændingen bestemmes af koncentrationen i kornenes overflade. Derfor falder den mere, når overfladen er tømt, selvom der stadig er lithium inde i midten | Sikker (modellernes grundantagelse) | Chen m.fl. 2020 (overfladekoncentrationen `csurf` i spændingen), Geng m.fl. 2021 (Fick-diffusion i en kugle) |

**Det samme ved opladning, bare omvendt:** Mens der lades, er spændingen over hvilespændingen (ionerne hober sig op i overfladen af grafitkornene), og når laderen stopper, falder den lidt igen. Det er en af grundene til, at laderen skifter til konstant spænding ved 4,2 V: Den holder spændingen, mens ionerne når ind i kornene, og strømmen falder af sig selv (Batteriet viser allerede det skift).

**For en 13-årig:** Forestil dig en skolegård, hvor alle skal ind ad én dør i frikvarteret. Er der mange, der skal ind på én gang, opstår der kø ved døren, selvom der er plads inde i klassen. Køen ved døren (overfladen af kornene) er det, batteriet "mærker". Stopper strømmen, går køen langsomt ind og fordeler sig, og spændingen kommer tilbage.

## 3. Typiske tal
### 3a. Den indre modstand
| Celle | Modstand | Sikkerhed | Kilde |
|---|---|---|---|
| LFP-pouch, 20 Ah, 50 %, 25 °C, puls med 1C | 1,35 mΩ efter 0,1 s, 1,76 efter 2 s, 2,07 efter 5 s og 2,49 efter 10 s | Sikker | Barai m.fl. 2018, tabel 2 |
| Samme celle med 5C og 15C | 10 s: 2,12 og 2,05 mΩ (lidt **mindre** end ved 1C, bl.a. fordi cellen bliver varm) | Sikker | Barai m.fl. 2018, tabel 2 og teksten under |
| LFP 4680, 15 Ah, start på afladning med 1C | 4,7 mΩ efter 0,1 s, 7,9 efter 1 s og 11,7 efter 10 s. Ved slutningen af afladningen: 7,7, 16,5 og 35 mΩ | Ret sikker (fortryk) | Teodorescu m.fl. 2026 |
| Molicel P42A (21700, 4,2 Ah, en kraftig celle) | ca. 16 mΩ (jævnstrøm, 10 A i 1 s) | Usikker (databladet kun set i søgeresultater) | Søgeresultater: Scribd-kopi af databladet, forhandlere |
| 18650 Li-ion (Battery University) | ca. 36 mΩ ved 1 kHz, men ca. 110 mΩ under en jævnstrømsbelastning | Usikker (søgeresultat) | Battery University BU-902 (søgeresultat) |
| Små LiPo-celler på 1.000 mAh (telefon og elektronik) | Databladene giver højst ca. 70-180 mΩ ved 1 kHz (nogle med beskyttelseskredsløb) | Usikker (søgeresultater, flere datablade) | Søgeresultater: TI E2E, Mouser, Jauch m.fl. |

**Tommelfingerregel (regnet):** Faldet ved en strøm på "x C" er x gange modstanden gange kapaciteten: ΔU ≈ R · I = (R · Ah) · x. En celle på 1.000 mAh ved 1C trækker 1 A.

### 3b. Hvor meget falder spændingen ved 1C og 5C? (regnet, Ret sikker)
| Celle | 1C | 5C |
|---|---|---|
| LFP 20 Ah (Barai, 10 s) | 2,49 mΩ · 20 A ≈ **0,05 V** | 2,12 mΩ · 100 A ≈ **0,21 V** |
| LFP 4680 (Teodorescu, 10 s, start) | 11,7 mΩ · 15 A ≈ **0,18 V** (slutningen: ca. 0,5 V) | ikke målt |
| P42A (16 mΩ, Usikker) | ca. **0,07 V** | ca. **0,34 V** |
| Lille LiPo 1.000 mAh med 0,1-0,2 Ω efter nogle sekunder (skøn ud fra 3a) | **0,1-0,2 V** | 0,5-1 V, men sådan en celle er ikke lavet til 5C |

**Det, der kan siges i programmet:** "En god celle taber typisk et par tiendedele volt, når den arbejder hårdt" og "en lille telefoncelle mere end en kraftig celle til elværktøj". Præcise tal hører til i "Vil du vide mere?".

### 3c. Temperatur
| Påstand | Sikkerhed | Kilde |
|---|---|---|
| I kulde er både den rene modstand og den langsomme del større, fordi elektrolytten leder dårligere, reaktionen i overfladen går langsommere, og diffusionen er langsommere (målt fra −20 til 40 °C) | Sikker | Geng m.fl. 2021, afsnit III B: "at a lower temperature, both the resistive parameters R2ms and Rreg and the diffusive parameter k are higher. This is because the electrolyte conductivity, exchange current density and diffusion coefficients [...] decrease at lower temperature" |
| Ladningsoverførslen er meget følsom for temperaturen: For grafit-SiOx faldt den fra 14,72 Ω ved 25 °C til 3,74 Ω ved 60 °C (halvceller). Aktiveringsenergien er 17,8 kJ/mol (NMC) og 35,0 kJ/mol (grafit-SiOx), og andre har fundet ca. 50 kJ/mol for grafit | Sikker | Chen m.fl. 2020, tabel VI og teksten om figur 16 |
| Regnet med Arrhenius: Fra 25 °C til 0 °C bliver ladningsoverførslen ca. 2 gange (17,8 kJ/mol), 3,6 gange (35 kJ/mol) eller 6 gange (50 kJ/mol) langsommere. Ved −10 °C ca. 2,6, 6,5 og 15 gange | Ret sikker (min udregning) | Chen m.fl. 2020 |
| Wikipedia: Ved lave temperaturer kan den indre modstand stige, så opladningen bliver langsommere | Ret sikker | Wikipedia "Lithium-ion battery" (wikitekst 28.11.2026) |

**I programmet:** "I kulde bliver den indre modstand flere gange større" (ikke et præcist tal). Det passer med kortet "Hvorfor er et koldt batteri hurtigt tomt?", som Batteriet allerede har.

### 3d. Ladetilstand og alder
| Påstand | Sikkerhed | Kilde |
|---|---|---|
| Den rene modstand er den samme ved alle ladetilstande, men den langsommere del (efter 1 s) vokser, når batteriet er næsten tomt | Sikker | Geng m.fl. 2021: "Rreg and R1s show a clear increasing trend towards the low SOC range" |
| Ved slutningen af en afladning var modstanden efter 10 s tre gange så stor som ved starten (35 mod 11,7 mΩ) | Ret sikker (fortryk) | Teodorescu m.fl. 2026 |
| Li-ion har større modstand, når den er helt fuld og helt tom, og en lav, flad del i midten | Usikker (søgeresultat) | Battery University BU-802a (søgeresultat) |
| Den indre modstand vokser med opladninger og alder | Ret sikker | Wikipedia "Lithium-ion battery": "Internal resistance increases with both cycling and age"; Geng m.fl. 2021 (resuméet: "both the resistive and diffusive parameters increase with the battery capacity fading") |

**Derfor slukker en gammel telefon ved 20 %:** Når den arbejder hårdt, falder spændingen under grænsen, selvom der er energi tilbage (det står allerede for kulde i Batteriets kort). Den forklaring er ikke slået op i en kilde om telefoner, så den skal skrives forsigtigt ("kan").

## 4. Batteriet i dag og tallet `MODSTAND` = 0,2
**Koden** (`js/batteri.js`, 28. november 2026): cellen er "en lille celle på 1.000 mAh" (LiPo som i en telefon). `MODSTAND` = 0,2 V pr. ampere. Strømmen er 0,5, 1 eller 2 A (Langsom, Normal og Hurtig, altså 0,5C, 1C og 2C). `klemSpænding()` giver hvilespændingen (tabellen `SPÆNDING`) plus eller minus `MODSTAND · ampere`, og `ampere` følger strømmen med en lille forsinkelse (`strøm += (pr − strøm) · dt · 2`, altså ca. et halvt sekund). Ved "Pause" springer spændingen derfor tilbage på under et sekund. `beregnStrøm()` bruger det samme tal til at finde, hvornår laderen skifter til konstant spænding (hvile + 0,2 · I ≥ 4,2 V).

**Faldet i dag:** 0,1 V ved Langsom, 0,2 V ved Normal og 0,4 V ved Hurtig.

**Vurdering: Tallet holder og skal ikke ændres som helhed.** For en lille telefoncelle på 1.000 mAh er 0,2 Ω et rimeligt tal for hele faldet efter nogle sekunder ved stuetemperatur: Databladene giver højst ca. 0,07-0,18 Ω ved 1 kHz (Usikker), og faldet efter sekunder er større end tallet ved 1 kHz (1,8 gange fra 0,1 til 10 s hos Barai, ca. 2,5 gange fra 0,1 til 10 s i 4680-cellen, Sikker og Ret sikker). Det ligger i den høje ende for en ny celle og passer bedre til en celle med beskyttelseskredsløb eller lidt alder. En kraftig celle til elværktøj eller droner har ca. ti gange mindre modstand pr. Ah, og det kan siges i "Vil du vide mere?".

**Men tallet bør deles i to, når det langsomme fald bygges:** ca. **0,1 Ω med det samme** (`MODSTAND_STRAKS`) og ca. **0,1 Ω, der vokser og falder langsomt** (`MODSTAND_LANGSOM` med en tidskonstant). Så er faldet efter nogle sekunder stadig 0,2 V ved 1 A, CV-skiftet ved 4,2 V sker omtrent samme sted, og testene for konstant spænding holder. Fordelingen halvt og halvt passer omtrent med Barai (1,35 mod 2,49 mΩ, altså lidt over halvdelen med det samme) og er en forenkling: I virkeligheden fortsætter det langsomme fald i minutter.

**En lille ting, der ikke passer i dag:** Ved Hurtig (2C) siger databladene for små telefonceller ofte, at de højst må aflades med 1-2C. Det er ikke slået op i en sikker kilde, så det skal ikke stå i teksten. Teksten skal bare ikke kalde 2 A "normalt" for sådan en celle.

**Noget, man selv kan finde (C3):** I et rigtigt batteri stopper beskyttelsen ved 3,0 V *under belastning*. Ved stor strøm sker det tidligere, og efter en hvil kryber spændingen over 3,0 V igen, så batteriet kan give lidt mere med lille strøm. Det er derfor, en "tom" lommelygte kan lyse lidt igen efter en pause. Spillet stopper i dag først, når den sidste ion er flyttet (0 %). Kilden for genopretningen efter stoppet er Kirk m.fl. og Teodorescu m.fl. (2,8 V → 3,2 V efter 2C). Lommelygten er hverdagsviden og ikke slået op: skriv "kan".

## 5. Den ærlige forenkling til en 13-årig
### 5a. Udkast til "Hvorfor?"-kortet (id `batterisag`, til `js/data/hvorfor.js`)
- **Spørgsmål:** "Hvorfor falder spændingen, når batteriet arbejder?"
- **Svar (fire korte sætninger):** "Når batteriet giver strøm, falder spændingen lidt. En del sker med det samme, fordi ionerne skal skubbes gennem elektrolytten, og det koster lidt (batteriets indre modstand). Resten kommer langsomt: Lithium-ionerne kan ikke nå ind i de små korn så hurtigt, som de bliver sendt afsted, så de står i kø ved overfladen, og det er overfladen, batteriet mærker. Slukker du lampen, springer det første tilbage med det samme, og køen fordeler sig langsomt, så spændingen kryber op igen."
- **Nørd ("Vil du vide mere?"):** "Faldet med det samme er U = I · R. I et rigtigt batteri er det over på under et tusindedel sekund, så kommer reaktionen i kornenes overflade (under et sekund), og bagefter diffusionen i elektrolytten (sekunder til minutter) og inde i kornene (minutter til timer). En god celle falder et par tiendedele volt, når den arbejder hårdt. I kulde og når batteriet er næsten tomt, er modstanden større. På engelsk hedder det 'voltage sag'."
- **Ærligt talt:** "I spillet sker det langsomme på få sekunder, så du kan nå at se det. I et rigtigt batteri tager det minutter, og det sidste stykke flere timer. Farven over cellen viser, hvor mange ioner der er, men den slår elektrolytten og kornene sammen, og spillet tegner ikke laget på kornene eller varmen."

Fagord, der skal i Ordbogen: **indre modstand** (findes ikke i dag) og **diffusion** (findes ikke i dag). Udkast: *Indre modstand:* "Det, der gør det svært for strømmen at komme gennem selve batteriet. Den koster lidt spænding, når batteriet arbejder, og bliver til varme." *Diffusion:* "Når noget spreder sig af sig selv fra, hvor der er meget, til, hvor der er lidt, fx en dråbe saft i vand. Det sker, fordi molekylerne og ionerne hele tiden bevæger sig."

### 5b. Hvad animationen snyder med (til "Ærligt talt" og nørd-teksten)
1. **Tiden er trykket sammen:** Det langsomme fald og genopretningen tager få sekunder i spillet (tidskonstant ca. 3-5 s), i virkeligheden minutter til timer.
2. **Én slags kø:** Spillet har én langsom del. I virkeligheden er der mindst tre (overfladens reaktion, elektrolytten og kornene) med hver sin tid.
3. **Farven over cellen** viser en tænkt tæthed af ioner ved hver side, ikke en målt koncentration. **Rettet i SF2 (28. november 2026):** Den viser kun elektrolytten. Under afladning er der flest ioner i elektrolytten ved grafitten (de kommer ud dér) og færrest ved metaloxidet (de forsvinder ind dér), mens kornenes overflade går den anden vej (tom ved grafitten, fyldt ved metaloxidet). Farven kan derfor ikke "blande" de to, og kortet siger nu: "Farven viser kun ionerne i elektrolytten, ikke køen i kornene".
4. **Modstanden er fast** i spillet. I virkeligheden vokser den i kulde, når batteriet er næsten tomt, og med alderen.
5. **Ikke med:** laget på grafitten (SEI), at spændingskurven for op- og afladning ikke er helt den samme (hysterese), og varmen fra kemien (står allerede i varmekortet).
6. **24 ioner** står for hele cellen (som i dag).

## 6. Nye fælder (står nu også i `docs/erfaringer/fakta-faelder.md`)
- "Batteriets indre modstand er tallet i databladet." Tallet ved 1 kHz er mest den rene modstand. Under en belastning på sekunder er faldet 1,5-3 gange større (Barai m.fl. 2018: 1,35 mΩ efter 0,1 s og 2,49 mΩ efter 10 s). Sig, hvor længe der er målt.
- "Spændingen kommer tilbage med det samme." Kun den ohmske del gør. Resten kryber op over minutter, og helt i ro er cellen først efter flere timer (Kirk m.fl. 2021: "even up to 24 hours").
- "Faldet ved 5C er fem gange faldet ved 1C." Omtrent, men modstanden pr. ampere er lidt mindre ved stor strøm (Barai: 2,49 mod 2,12 mΩ efter 10 s), bl.a. fordi cellen bliver varm.
- "Modstanden afhænger af ladetilstanden." Den rene modstand gør ikke (Geng m.fl. 2021), men den langsomme del vokser, når batteriet er næsten tomt.

## 7. Kilder (åbnet 28. november 2026, medmindre andet står)
1. Z. Geng, T. Thiringer og M. J. Lacey: "Intermittent current interruption method for commercial lithium ion batteries aging characterization", arXiv:2104.09260 (v3, 7. november 2021). Hele teksten læst. 26 Ah pouch-celler, NMC/LMO og grafit.
2. T. L. Kirk, C. P. Please og S. J. Chapman: "Physical modelling of the slow voltage relaxation phenomenon in lithium-ion batteries", arXiv:2104.12626 (26. marts 2021). Hele teksten læst.
3. C.-H. Chen m.fl.: "Development of Experimental Techniques for Parameterization of Multi-scale Lithium-ion Battery Models", J. Electrochem. Soc. 167, 080534 (2020), open access (iopscience). Hele teksten læst. LG M50 (21700, NMC811 og grafit-SiOx).
4. A. Barai, K. Uddin, W. D. Widanage, A. McGordon og P. Jennings: "A study of the influence of measurement timescale on internal resistance characterisation methodologies for lithium-ion cells", Scientific Reports 8, 21 (2018), PMC5758786. Hele teksten læst. 20 Ah LFP-pouch.
5. R. Teodorescu m.fl.: "Parameterisation of NMC and LFP 4680 cells for electrochemical and thermal modelling", arXiv:2611.01938 (1. november 2026). **Fortryk, ikke fagfællebedømt.** Afsnittet om målingerne på LFP-cellen læst.
6. Wikipedia "Internal resistance" og "Lithium-ion battery", wikitekst (`action=raw`) 28. november 2026.
7. Kun søgeresultater (Usikker): Battery University BU-902 og BU-802a, Keysight-bloggen "A Deeper Look at Lithium-Ion Cell Internal Resistance Measurements" (31. maj 2022), HNEI 2023 "A Study of the Relaxation Patterns of Commercial Cells", datablade for LiPo-celler på 1.000 mAh (TI E2E, Mouser, Jauch) og for Molicel P42A.

## 8. Faktatjek af teksterne i 5a (28. november 2026)
| Påstand i teksten | Resultat | Kilde |
|---|---|---|
| En del af faldet sker med det samme og skyldes, at ionerne skubbes gennem elektrolytten | OK (elektronerne i folierne bidrager også, men ionernes vej er den, en 13-årig kan se) | Geng m.fl. 2021 |
| Resten kommer langsomt, fordi ionerne står i kø ved kornenes overflade, og spændingen afhænger af overfladen | OK som forenkling (elektrolyttens koncentration bidrager også, sagt i nørd-teksten) | Chen m.fl. 2020, Geng m.fl. 2021, Kirk m.fl. 2021 |
| Det første springer tilbage med det samme, og resten kryber op | OK | Geng m.fl. 2021, Teodorescu m.fl. 2026 |
| Under et tusindedel sekund, under et sekund, sekunder til minutter, minutter til timer | OK (2 ms og 0-1 s er Gengs valg for deres celle, elektrolytten og kornene er mine udregninger, "flere timer" er Kirk) | Geng, Chen, Kirk |
| En god celle falder et par tiendedele volt, når den arbejder hårdt | OK (0,05-0,34 V ved 1-5C i tabel 3b) | Barai, Teodorescu, udregning |
| Større modstand i kulde og når batteriet er næsten tomt | OK | Geng m.fl. 2021 |
| "Voltage sag" er det engelske ord | OK (brugt i Battery University og jeres egen formulering). Ordet bruges mest i hobby- og elektronikverdenen, forskerne skriver "polarization" og "overpotential" | Søgeresultater |
| I et rigtigt batteri tager det minutter, og det sidste stykke flere timer | OK | Kirk m.fl. 2021, Chen m.fl. 2020 |
| (SF2) Den lilla farve viser ionerne i elektrolytten: flest ved grafitten under afladning, færrest ved metaloxidet, og omvendt ved opladning | OK (Ret sikker: ionerne kommer ud af grafitten og går ind i metaloxidet, så elektrolytten får en forskel i koncentration, Kirk m.fl. 2021 "heterogeneities in lithium concentrations, in the electrolyte"). Udkastets "slår elektrolytten og kornene sammen" er rettet, for kornenes overflade går den modsatte vej | Kirk m.fl. 2021, egen udledning |
| (SF2) Kulden: kemien går langsommere, elektrolytten bliver sej, telefonen slukker, og det meste kommer igen, når den bliver varm. Uheldigt at lade frostkoldt (lithium som metal på minussiden) | OK (flyttet ordret fra det gamle kuldekort, som allerede var i programmet, og Geng m.fl. 2021 for den større modstand i kulde) | Det gamle kort, Geng m.fl. 2021 |
