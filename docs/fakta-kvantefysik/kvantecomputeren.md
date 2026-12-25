# Faktagrundlag: Kvantecomputeren (afsnit 5 i Kvantefysik)

*Afsnit 5 i [fakta-kvantefysik.md](../fakta-kvantefysik.md), lagt i sin egen fil, fordi tallene skal slås op igen, før de bruges ("Tjek igen" i afsnit 9 dér). Lavet 13. november 2026 af Fable. Sikkerheden (**S**, **RS**, **U**) og kilderne er forklaret øverst i hovedfilen. Fælderne om kvantecomputeren står i afsnit 7 dér.*

## Slået op igen 25. december 2026 (gælder før tabellen fra november)
*Af Opus xhigh i stedet for Fable, til [drejebog-kvantecomputer.md](../drejebog-kvantecomputer.md). Krypteringen har fået sin egen fil: [fakta-kryptering.md](../fakta-kryptering.md).*

| Hvad | Nu | Kilde | |
|---|---|---|---|
| Maskiner i drift | Uændret: IBM Heron 156 og Nighthawk 120 qubits (nyeste udgave "r2"), Google Willow 105, Quantinuum Helios 98 | ibm.com/quantum/hardware; arXiv:2408.13687 og 2511.05465 | S (Willow: at den findes) |
| IBM's plan | Uændret på IBM's side: Kookaburra i 2026, Starling i 2029 (200 fejlrettede qubits), Blue Jay fra 2033 (2.000). **Kookaburra er ikke fundet meldt leveret** | ibm.com/roadmaps/quantum; søgning | S (planen), U (at den mangler) |
| **Magne er forsinket** | **Læst i kilden:** Novo Nordisk Fonden 1. juli 2026: "we're working with others to deploy Magne in 2027". Først hed det omkring årsskiftet 2026/27 (17. juli 2025). 50 logiske og over 1.200 fysiske qubits, QuNorth bor i Innovation District Copenhagen (23. oktober 2025). **Kun set i søgeresultater, bruges ikke:** foråret eller sommeren 2027, og at bygningen er klar (september 2026) | novonordiskfonden.dk/en/news: `quantum-a-risk-worth-taking`, `new-quantum-computer-with-great-potential-to-boost-nordic-research-and-innovation` og `ceo-appointed-to-head-the-worlds-most-powerful-quantum-computer` | S (2027 og tallene), U (måneden og bygningen) |
| Største tal med Shor | Stadig **21** (2012), og med hjælp fra det kendte svar | Wikipedia "Shor's algorithm" | RS |
| Skøn for RSA-2048 | Nye siden sidst: under 100.000 qubits (februar 2026). "22.593 cat qubits på 3,14 døgn" er nu læst i resuméet på arXiv:2610.37839 (Shors metode regnet igennem, ingen maskine) | arXiv:2602.11457, 2610.37839 | S |
| "Kvantefordel" (IBM m.fl., juli 2026) | Stadig ikke afgjort. Listen, IBM selv var med til at starte, kalder resultaterne "candidates" | søgeresultater | U |
| Fejlrettede qubits | Quantinuum melder om 48 logiske qubits lavet af 98 fysiske | søgeresultater | U |

**Temperaturerne ned gennem maskinen (K2, 25. december 2026):** målt i en rigtig, tom maskine hos ETH Zürich og kaldt typiske af forfatterne: **35 K, 2,85 K, 0,88 K, 0,082 K og 0,006 K** på de fem plader under den øverste, som har stuetemperatur (Krinner m.fl. 2019, tabel 1, [arXiv:1806.07862](https://arxiv.org/abs/1806.07862), læst i pdf'en, **S**). Pladerne kaldes 50K, 4K, Still, Cold plate og Mixing chamber, så navnene er ikke de målte tal. Med ledninger til 50 qubits regner de med **14 mK** nederst. Skriv derfor ca. 0,015 K ved chippen (2,7 K / 0,015 K = 180), ikke 0,006.

**Faktatjek af trin 1 (K2, 25. december 2026):**
| Påstand | Dom | Kilde |
|---|---|---|
| Ca. 35 grader over det koldeste er ca. −238 °C, "omtrent som på Pluto" | OK (35 − 273,15 = −238). NASA: −226 til −240 °C. NASA's ældre faktaark siger 24-38 K | science.nasa.gov/dwarf-planets/pluto/facts og nssdc.gsfc.nasa.gov, set i et søgeresultat |
| "Omtrent som rummet mellem stjernerne" ved 2,85 K, "koldere" fra 0,88 K | OK. 2,7 K er strålingen fra Universets begyndelse, ikke gassen, og det står i "Vil du vide mere?" | tabellen nedenfor |
| "Ca. 180 gange koldere" | OK: 2,725 / 0,015 = 182 | regnet |
| Varme skubber til qubits, så de regner forkert | OK, forenklet: Varmestråling kan ramme en qubit og give fejl | quera.com (Dilution Refrigerator), set i et søgeresultat |
| Maskinen er normalt lukket inde i en stor dåse | OK (en "vacuum can") | EPJ Quantum Technology 6, 2 (Krinner m.fl. 2019), set i et søgeresultat |
| Tallene mellem pladerne | Vores egne: Kulden falder jævnt på en logaritmisk skala. Siges i "Ærligt talt" | – |

**Regnet til drejebogen (S):**
- **Fire kasser og ét kig** (Grover med to qubits): Fire lige høje bølger (½, ½, ½, ½). Kigget vender stjernens bølge (−½). Så spejles alle i gennemsnittet (¼): De tre forkerte bliver **præcis 0**, og stjernens bliver 1. Svaret er altså rigtigt hver gang, ikke kun næsten. Måler man lige efter kigget, får man en tilfældig kasse. En almindelig computer skal kigge 1-3 gange, 2,25 i gennemsnit.
- Midt i tricket er de to qubits helt sammenfiltrede (concurrence 1).
- Med en million kasser er det ca. 785 kig i stedet for op til en million. Gevinsten er stor, men ikke uendelig, og det er bevist, at det ikke kan gøres bedre.
- **Sammenfiltrede qubits har ingen pil hver for sig:** Pilens længde bliver 0. Pilen kan derfor tegnes, så den skrumper ind til midten af kuglen.
- **Drejning rundt om kuglen** (fasen) ses ikke i én måling. Men en kvart omgang mere giver altid 1, og med en halv omgang *rundt* imellem giver den altid 0.
- 20 målinger af en vandret pil giver mellem 6 og 14 af hver i 96 % af tilfældene.

**Faktatjek af K3's tekster (25. december 2026):** trin 4-5, opsamlingen, `PAR` og `KASSER`, de fire spørgsmål, "Vil du vide mere?", "Ærligt talt" og hjælpen.
| Påstand | Dom | Kilde |
|---|---|---|
| Sammenfiltrede: pilenes længde 0, svarene altid ens, 50 % for 00 og for 11, aldrig 01 eller 10 | OK | regnet med programmets egne funktioner (længde 2 · 10⁻¹⁶, concurrence 1) |
| De kan ikke sende en besked | OK, "no-communication"-sætningen | lærebogsviden |
| Fire kasser: højderne ½, −½, gennemsnit ¼, så 0, 0, 0 og 1. Målt for tidligt: tilfældig kasse | OK | regnet med `kassetrin()` |
| "Op til tre kig" for en almindelig computer | OK: Er tre kasser tomme, ligger den i den fjerde | regnet |
| En million kasser: ca. 785 kig, næsten sikkert | OK: 99,999996 % ved 785 | regnet |
| Lov Grover 1996, Peter Shor 1994 | OK | Wikipedia "Grover's algorithm", læst; Shor i tabellen nedenfor |
| Feynman foreslog det i 1981 | OK: foredraget. Artiklen er fra juni 1982, så begge årstal ses | Wikipedia "Quantum computing", læst (artiklen) |
| IBM, Google og Quantinuum: 98 til 156 qubits i december 2026 | OK: Heron 156, Helios 98, Willow 105 | ibm.com/quantum/hardware og arXiv:2511.05465, læst igen |
| 101 qubits som én holdt 2,4 gange længere, og fejlen ca. halveret for hvert trin | OK: Λ = 2,14 | arXiv:2408.13687, resuméet læst igen |
| 200 fejlrettede qubits i 2029 er IBM's plan | OK | ibm.com/roadmaps/quantum, læst igen |
| "Forskerne er ikke enige om, om der er løst noget nyttigt" | **Fjernet**, kun søgeresultater. Nu: "flere gange har forskere bagefter vist, at en almindelig computer også kunne klare opgaven" | arXiv:2603.18825 (oversigt over IBM, D-Wave og Google, marts 2026) og arXiv:2607.07530 (et debatindlæg fra juli 2026: alle på nær én), resuméerne læst |
| Magne "bliver samlet", og "de første forsøg ventes i 2027" | **Fjernet**, kun søgeresultater. Nu: "I juli 2026 var planen, at den tages i brug i 2027" | se ovenfor |
| Ioner holdes svævende af elektriske felter. "De ligner mere et bord med lasere" | OK, men rettet til "ligner **tit** mere": Nogle er bygget ind i skabe | Wikipedia "Trapped-ion quantum computer", læst (felterne) |
| Over 6.100 atomer holdt fast som qubits i 2025 | OK | arXiv:2403.12021, læst igen |
| Medicin og batterier "måske en dag" | OK som håb. Fonden nævner selv medicin | novonordiskfonden.dk, 17. juli 2025 |

## Sådan stod det 13. november 2026
**Idéen (S, lærebogsviden og regnet):**
- En **qubit** kan tegnes som en pil på en kugle (Bloch-kuglen): op er 0, ned er 1. En måling giver altid 0 eller 1. Chancen for 0 er cos²(θ/2), hvor θ er vinklen fra toppen: 100 % i toppen, 75 % ved 60°, 50 % ved ækvator. Efter målingen peger pilen på svaret.
- **Superposition** er altså en bestemt retning, ikke "begge dele". Tilfældet kommer først ved målingen. Vis det sådan: En kvart omgang fra toppen giver 50/50. To kvarte omgange *uden at måle imellem* giver altid 1. En mønt, der kastes to gange, er stadig tilfældig. Måler man imellem, bliver qubitten også tilfældig (som måleren ved sprækkerne).
- Hvor pilen peger rundt om kuglen (fasen), ses ikke i én måling, men afgør, om to veje forstærker eller udslukker hinanden. Det er **interferens**, og det er den, algoritmerne bruger.
- Kuglen gælder kun én qubit. **Sammenfiltrede** qubits kan ikke tegnes som hver sin pil: n qubits kræver 2ⁿ tal. Ved 300 qubits er det 2 × 10⁹⁰, flere end atomerne i det synlige univers (ca. 10⁸⁰). Men man kan kun læse n bits ud til sidst.
- **God til (i teorien):** at efterligne molekyler og materialer (Feynmans idé, 1981) og at dele store tal i primtal (Shor, 1994). Søgning bliver kun kvadratisk hurtigere (Grover: √N skridt, og det er bevist, at det ikke kan gøres bedre). **Ikke god til:** film, spil, internet og regneark. Den er ikke "en hurtigere computer".

| Hvad | Tal | Dato | Kilde | |
|---|---|---|---|---|
| Google Sycamore | 53 qubits, 200 sekunder mod "10.000 år" på en supercomputer. IBM svarede 2,5 døgn. I 2024 regnede Google selv med 6 sekunder | 2019, 2024 | Wikipedia "Quantum supremacy" | RS |
| Google Willow | 105 qubits. Fejlen falder 2,14 gange, hver gang koden gøres et trin større. Én "logisk" qubit af 101 fysiske lever 2,4 gange længere end den bedste enkelte | 2024 (Nature 638, 920, 2025) | arXiv:2408.13687 | S |
| Willows prøve: "5 minutter mod 10²⁵ år" | opgaven er valgt, fordi den er svær for almindelige computere. Ingen har brug for svaret | dec. 2024 | Googles blog, fra hukommelsen | RS |
| Quantinuum Helios | 98 ioner (barium), fejl i porte med to qubits: 0,079 % | nov. 2025 | arXiv:2511.05465 | S |
| IBM i drift | Heron (156 qubits) og Nighthawk (120 qubits) | 13. nov. 2026 | ibm.com/quantum/hardware | S |
| IBM's plan | Kookaburra 2026 (første modul med fejlrettet hukommelse), Starling 2029 (200 logiske qubits, 100 millioner porte), Blue Jay 2033 eller senere (2.000 logiske) | læst 13. nov. 2026 | ibm.com/roadmaps/quantum | S (at det er planen) |
| Atomer i lysfælder | 6.100 atomer holdt fast som qubits (Caltech). Ikke en computer endnu | Nature 647, 60 (2025) | arXiv:2403.12021 | S |
| Største tal delt med Shors algoritme | **21** (2012). 15 i 2001 (IBM, 7 qubits). Selv de forsøg "compile the circuit using prior knowledge of the solution" | uændret nov. 2026 | Wikipedia "Shor's algorithm"; søgning | RS |
| Hvad skal der til for at bryde RSA-2048? | 20 millioner qubits i 8 timer (2019) → under 1 million i under en uge (maj 2025) → "as few as 10,000" atom-qubits, men så tager det meget længere (marts 2026) | regnestykker, ingen maskine | arXiv:1905.09749, 2505.15917, 2603.28627 | S |
| Samme, nyeste skøn | 22.593 "cat qubits" på 3,14 døgn (firmaet Alice & Bob) | okt. 2026 | ePrint 2026/2665, kun set i søgeresultat | U |
| Nye koder | USA's NIST udgav 13. august 2024 de første tre standarder for kryptering, som kvantecomputere ikke menes at kunne bryde. Signal har brugt sådan kryptering siden 2023 og Apples iMessage siden 2024 | 2023-2025 | Wikipedia "NIST Post-Quantum Cryptography Standardization", "Post-quantum cryptography" | RS |
| Kulde | Superledende qubits køles til under 0,015 K: ca. 180 gange koldere end rummet mellem stjernerne (2,7 K) | – | Wikipedia "Superconducting quantum computing"; regnet | RS |
| "Kvantefordel" | IBM og partnere meldte 30. juli 2026 tre beregninger ud. En anden gruppe regnede den ene efter på 37 minutter på grafikkort (13. august). Ikke afgjort | nov. 2026 | søgeresultater, ikke læst i kilden | U |
| Danmark | **Magne** (ejet af QuNorth, betalt af EIFO og Novo Nordisk Fonden, bygget af Atom Computing og Microsoft): 1.225 atomer, mål 50 logiske qubits, planlagt klar omkring årsskiftet 2026/27. Ikke meldt færdig | nov. 2026 | pressemeddelelser via søgning | U |
| Sammenfiltring | målt uden smuthuller første gang i Delft i 2015 (1,3 km) og fra en satellit over 1.200 km i 2017. Nobelpris 2022 (Aspect, Clauser, Zeilinger) | – | Wikipedia "Bell test", "Quantum Experiments at Space Scale"; nobelprize.org | RS, S (prisen) |

**Sådan kan det siges i november 2026:** "Kvantecomputere findes, men de er små og laver fejl. De har vundet over almindelige computere i opgaver, der er lavet til dem. Ingen har endnu løst noget nyttigt, som en almindelig computer ikke kan, uden at andre har sået tvivl om det."
