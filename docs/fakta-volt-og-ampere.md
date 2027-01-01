# Faktagrundlag: Volt, ampere, ohm og watt

*Lavet 30. december 2026, **lavet af Opus xhigh i stedet for Fable**. Hører til [drejebog-volt.md](drejebog-volt.md). Bygger videre på [fakta-strom-og-lys.md](fakta-strom-og-lys.md) afsnit 2 (elektronernes antal og fart, 230 V og 50 Hz, strømmens retning, 30 mA), som ikke gentages her. Teksterne skal stadig gennem `/faktatjek`, når de bygges.*

**Sikkerhed:** **S** = regnet efter eller lærebogsfysik. **RS** = læst i en god sekundær kilde. **SR** = kun set som uddrag i et søgeresultat (siden kunne ikke åbnes). **U** = usikker, skriv det ikke, før det er slået op.
**Lukkede domæner 30. december 2026:** spark.iop.org, open.edu, cdc.gov, energizer.com, kanthal.com, energinet.dk, sik.dk. Der er brugt andre kilder.

## 1. Volt, ampere og ohm
| Påstand | Kilde | |
|---|---|---|
| Batterier i række lægger deres skub sammen: 4 gange 1,5 V er 6 V | Lærebog | S |
| Tegnes én kugle for hver milliard milliarder elektroner (10¹⁸), er 1 ampere **6,2 kugler i sekundet** og 0,5 ampere 3,1. Det kan tælles med øjnene | 1 / 1,602·10⁻¹⁹ | S |
| Strømmen er lige stor før og efter lampen. Elektronerne bliver ikke brugt op, det gør energien i batteriet | Lærebog (Kirchhoffs strømlov) | S |
| Mange elever tror, at strømmen bliver brugt op i lampen (Shipstone, fundet i flere lande). Skriv "mange", ikke en procent | Søgning: artikler, der henviser til Shipstone 1988 | SR |
| Ohms lov: ampere = volt / ohm. 6 V / 6 Ω = 1 A, 6 V / 12 Ω = 0,5 A, 3 V / 6 Ω = 0,5 A | Regnet | S |
| Dobbelt så lang tråd har dobbelt så mange ohm (samme tykkelse og materiale) | Lærebog | S |
| Loven gælder de fleste ledende materialer, men ikke alt. En lysdiode følger den ikke | Wikipedia "Ohm's law" ("some materials do not obey Ohm's law") | RS |
| **Georg Ohm** udgav den i 1827. Han begyndte med batterier, men skiftede til et termoelement (to metaller, varmt i den ene ende og koldt i den anden), fordi spændingen var mere stabil. Han målte strømmen med et galvanometer (en magnetnål, der drejer) og prøvede tråde med forskellig længde | Wikipedia "Ohm's law" og "Georg Ohm" | RS |

## 2. Tråden, der bremser
| Påstand | Kilde | |
|---|---|---|
| **Varmetråd af kanthal** (jern, chrom og aluminium) sidder bl.a. i brødristere. Den bremser næsten det samme kold og varm: +49 milliontedele pr. grad, altså ca. 3-4 % mere ved 700 °C. Smelter ved ca. 1.425-1.500 °C | Wikipedia "Kanthal (alloy)" | RS |
| **Lampens glødetråd** (wolfram) bremser ca. 15 gange mere, når den lyser, end når den er kold. Derfor passer Ohms lov dårligt på en glødepære, hvis man tror, at ohm er et fast tal | Wikipedia "Incandescent light bulb" ("about 1/15") | RS |
| Under 5 % af energien i en glødepære bliver til synligt lys. Resten bliver til varme | Samme | RS |
| **Hvorfor tråden bremser:** Elektronerne spredes af atomernes rysten og af uorden (urenheder og blandede atomer). I en blanding er uordenen det meste, og derfor ændrer varme næsten ikke modstanden. I rent kobber ligger atomerne i orden, og der er det mest rystelserne. "Elektronerne støder ind i atomerne" er en forenkling | Wikipedia "Joule heating" og "Electrical resistivity", lærebog | RS |

**Regnet til scenen (skøn, til PR 1-3):**
- **Lampen** er en 6 V-pære på 0,5 A (3 W). En glødetråds temperatur følger ca. volt i 0,42 og strømmen ca. volt i 0,55:

| Volt | Ampere | Watt | Temperatur | Ser ud |
|---|---|---|---|---|
| 1,5 | 0,23 | 0,35 | ca. 1.500 K | svagt, mørkt orange |
| 3 | 0,34 | 1,0 | ca. 2.000 K | orange |
| 4,5 | 0,43 | 1,9 | ca. 2.400 K | gult |
| 6 | 0,50 | 3,0 | ca. 2.700 K | varmt hvidt |

- **Varmetråden:** 0,15 mm tyk, 15 cm lang = 12 Ω, 7,6 cm = 6 Ω. I stille luft (skøn med varmetab til luft og stråling):

| Volt og ohm | Ampere | Watt | Temperatur |
|---|---|---|---|
| 6 V, 6 Ω | 1 | 6 | ca. 700 °C, gløder rødt |
| 6 V, 12 Ω | 0,5 | 3 | ca. 300 °C, mørk |
| 3 V, 6 Ω | 0,5 | 1,5 | ca. 300 °C, mørk |
| 3 V, 3 Ω | 1 | 3 | ca. 700 °C, gløder rødt |

  Gløden følger altså watt *pr. centimeter tråd*. Skriv ikke "flere watt gløder altid mere".
- **Rigtige AA-batterier** kan ikke holde 6 V ved 1 A, for de har selv lidt modstand (det, Batteriet viser som spændingsfald). Tallet for et AA-batteri er ikke slået op (**U**). "Ærligt talt" siger det uden tal.

## 3. Watt
| Påstand | Kilde | |
|---|---|---|
| Watt = volt · ampere = joule i sekundet. Fordobles volt ved samme ohm, bliver der fire gange så mange watt (3 V · 0,5 A = 1,5 W, 6 V · 1 A = 6 W) | Regnet | S |
| 1 joule er ca. det, det koster at løfte 100 gram 1 meter (0,1 · 9,82 · 1 = 0,98 J) | Regnet | S |
| På en cykel er watt trykket gange farten, præcis som volt gange ampere | Lærebog (P = F · v) | S |
| **En voksen i god form** kan træde ca. 50-150 W i en time, eliteryttere ca. 440 W. Skriv "en voksen", ikke "dig": Tallet for en 13-årig er ikke fundet | Wikipedia "Human power" | RS |
| **Elkedel:** 1.200-2.400 W (lex.dk: 600-2.400). 2.000 W / 230 V = 8,7 A. Ca. 3 minutter til en kande | lex.dk "Elkedel" (åbnet), Bolius (SR) | RS |
| **Spilcomputer:** ca. 300-500 W under spil | HP, PC Gamer og andre | SR |
| **Oplader:** 5 V · 2 A = 10 W. Hurtige opladere giver mere | Regnet. Slå en almindelig oplader op i PR 4 | S / U |
| **Lynlader** til en elbil: 150.000 W (1.500 cyklister) er drejebogens tal og ikke slået op | Slå op i PR 4 | U |
| Elkedlen i 3 minutter og en oplader på 10 W i 10 timer bruger lige meget energi: 100 watt-timer | Regnet | S |
| **Højspænding:** De samme watt med flere volt kræver færre ampere, og så går mindre tabt som varme i ledningen | Wikipedia "Electric power transmission" | RS |
| Banerytteren Robert Förstemann ristede et stykke brød med en brødrister på 700 W i 2015 (en studenterfilm fra Stockholm) | TNT Sports, Fast Company | SR |
| Et lyn har i gennemsnit ca. 30.000 ampere. Elektriske ål kan give op til 860 volt | Wikipedia "Lightning", "Electric eel" | RS |

## 4. Kroppen og stikkontakten
- Tør hud kan have op til ca. 100.000 ohm, våd eller såret hud ned til ca. 1.000 (NIOSH, ordret i Wikipedia "Electrical injury"). Høj spænding bryder huden ned, så modstanden falder. **RS**
- 230 V er ca. 153 gange 1,5 V. Regnet ved 1.000 ohm: 1,5 V giver 1,5 mA, 230 V giver 230 mA. Over ca. 30 mA vekselstrøm i over et sekund kan få hjertet til at flimre. **S** (regnet), **RS** (30 mA)
- Skriv altid begge dele: Strømmen gennem kroppen skader, og spændingen (og huden) bestemmer, hvor stor den bliver.

## 5. Billedet i hovedet
Reb-modellen bruges i engelske skoler: En holder et reb i ring og trækker (batteriet), en anden klemmer om rebet (lampen) og mærker, at hænderne bliver varme. Styrken er, at alt bevæger sig på én gang, og at man ser, hvor energien ender (Institute of Physics' lærerkurser i Physics World og Open University, **SR**). Drejebogen bruger det samme som en cykelkæde.

## 6. Fælder
Står i [fakta-faelder/strom.md](erfaringer/fakta-faelder/strom.md) under "Volt, ampere og watt".

## Tilføjet 31. december 2026 (PR 1, `/faktatjek`)
| Påstand i programmet | Kilde | Status |
|---|---|---|
| Volt er opkaldt efter Alessandro Volta, der i 1800 fortalte om det første rigtige batteri | APS News marts 2006 og Wikipedia "Alessandro Volta" (søgeresultat): brev til Royal Society 20. marts 1800, enheden fik navnet i 1881. Opfundet i 1799 efter nogle kilder, derfor "fortalte om" og ikke "byggede" | RS |
| Ampere er opkaldt efter franskmanden André-Marie Ampère | National MagLab, IEEE Spectrum og NIST (søgeresultat) | RS |
| På en oplader er V, hvor hårdt den skubber, og A det højeste, der kan løbe | Huawei support og Ankers forklaring (søgeresultat): "2A" er den største strøm, opladeren kan give | RS |
| Elektronerne kan være timer om en halv meter | HyperPhysics m.fl. (søgeresultat) og regnet: 2 mm kobber og 1 ampere giver ca. 8 cm i timen | S |
| "V og A står på mange ting med et stik eller et batteri" | Skrevet forsigtigere end "næsten alt". Almindelige AA-batterier har kun V | S |
| "Et stik til stikkontakten har mindst to ben" | Almindelig viden: Strømmen skal have en vej ud og en vej tilbage | S |

## Tilføjet 1. januar 2027 (PR 2)
| Påstand i programmet | Kilde | Status |
|---|---|---|
| Ohms lov med tallene 6/6 og 6/12, og firkanten 3 · 0,5 = 1,5 og 6 · 1 = 6 watt | Regnet (afsnit 1 og 3) | S |
| Varmetråden er jern, chrom og aluminium, sidder i mange brødristere og bremser næsten det samme kold og varm | Afsnit 2 (Kanthal) | RS |
| Lampens tråd bremser ca. 15 gange mere, når den lyser | Afsnit 2 | RS |
| "Over ca. 500 grader kan man se den gløde rødt i mørke" | Draper-punktet er ca. 525 °C, lærebog. Ikke slået op igen | S |
| Atomerne i et metal ligger helt tæt | Lærebog (tætpakkede kugler) | S |
| Temperaturen på skærmen (0,2 watt pr. cm er ca. 300 °C, 0,8 ca. 700 °C) | Skønnet i afsnit 2. Tallene vises ikke | Skøn |

## Tilføjet 1. januar 2027 (PR 3b, trin 5, `/faktatjek`)
| Påstand i programmet | Kilde | Status |
|---|---|---|
| "Cyklisten træder 100 watt. Så meget kan en voksen i god form holde i en time" | Princetons side om menneskets kræfter ([human_3](https://www.princeton.edu/~maelabs/hpt/pro/human_3.htm), søgeresultat): 100 watt er det, en rask person kan holde til stadighed. Utrænede mænd ligger under ca. 2,6 watt pr. kilo i en time (CyclistsHub, søgeresultat), så 100 watt er forsigtigt | RS |
| Elkedlen på 2.000 watt: 20 · 100 watt, og 2.000 / 230 = 8,7 ("knap 9 ampere") | Regnet, afsnit 3 | S |
| "To cyklister … mindst ti gange så længe om at koge" | Regnet: en tiendedel af effekten, og mere varme går tabt undervejs | S |
| "200 kunne drive ti elkedler" | Regnet: 20.000 / 2.000 | S |
| "En rigtig elkedel er ca. 3 minutter om en kande" | Regnet: 1 liter fra 10 til 100 grader er 378 kJ, 190 sekunder ved 2.000 watt. Passer med tests af 3.000 watt-kedler på 2-2,5 minutter (Expert Reviews, søgeresultat) | S |
| Stikkontakten skubber "over 150 gange så hårdt som ét AA-batteri", og det kan slå ihjel | Afsnit 4 (230 / 1,5 = 153) | S |
| "Ledninger med mange tusinde volt på de høje master", og færre ampere giver mindre varme i ledningen | 400.000, 150.000 og 132.000 volt i Danmark (Energinet, søgeresultat). Resten er afsnit 3 | S |
| "I stikkontakten går elektronerne frem og tilbage" | Almindelig viden: vekselstrøm | S |

## Tilføjet 1. januar 2027 (PR 4a, bordet "Derhjemme", `/faktatjek`)
| Påstand i programmet | Kilde | Status |
|---|---|---|
| En enkel telefonoplader giver 10 watt (5 V · 2 A). Hurtige opladere giver 20 watt eller mere | GSMArena, Anker og Belkin (søgeresultat) | RS |
| En telefon er mindst en time om at blive ladet op | GSMArenas test af iPhone 12 Pro: 1 time 22 minutter med 20 watt og 1 time 51 minutter med 10 (søgeresultat) | RS |
| En kraftig spilcomputer bruger ca. 400 watt i et tungt spil | Mezha målte 350-450 watt i tunge spil for hele computeren, Dot Esports siger 300-500 (søgeresultat). Kraftigere findes, derfor "ca." | RS |
| Næsten alt det, computeren bruger, bliver til varme | Lærebog (energien bevares, kun lidt forlader den som lys og lyd) | S |
| En lynlader kan give en elbil op til 150.000 watt | Mobilsiden om Clevers stationer: op til 150 kW pr. stik, Ingeniøren om den første 150 kW-lader i Danmark i 2018 (søgeresultat). Nyere ladere kan give mere, og bilen bestemmer, hvor meget den tager, derfor "op til" | RS |
| Ti minutter med 150.000 watt giver over 100 kilometer | Regnet: 25 kWh, og en elbil bruger ca. 15-20 kWh pr. 100 km | S |
| 10, 400 og 2.000 watt er 0,04, 1,7 og 8,7 ampere ved 230 volt | Regnet | S |
| Ti telefoner er én cyklist, og elkedlen er 200 opladere | Regnet: 100 / 10 og 2.000 / 10 | S |

## Tilføjet 1. januar 2027 (PR 4b, kortslutningen og to kort, `/faktatjek`)
| Påstand i programmet | Kilde | Status |
|---|---|---|
| Rigtige batterier kan ved en kortslutning blive så varme, at man brænder sig | Sikkerhedsblad for alkaliske batterier fra Ascent ([pdf](https://www.batteriesplus.com/493427/globalassets/pdfs/sds-sheets/battery/sds20001-8---ascent-sds-for-alkaline-batteries.pdf)) og den engelske skoletjeneste CLEAPSS om netop fire AA-batterier ([siden](https://science.cleapss.org.uk/Resource-Info/Four-AA-Batteries-Short-circuit-Danger.aspx)). Begge som søgeresultat. En målt temperatur er ikke fundet, så der står ingen grader | SR |
| Nogle typer kan gå i brand | Beredskabsstyrelsen: Brande i lithium-ion-batterier kan opstå ved bl.a. kortslutning ([brs.dk](https://www.brs.dk/link/8628d7fcfcb34a71aad46a47be34afd3.aspx), søgeresultat) | SR |
| Kortslutning: en vej, hvor næsten intet bremser, og som en sikring bryder | [lex.dk/kortslutning](https://lex.dk/kortslutning) (søgeresultat) | SR |
| En sikring har en tråd, der smelter med vilje | Wikipedia "Fuse (electrical)" (søgeresultat). Der findes også automatsikringer uden tråd. Derfor siger Ordbogen kun "en sikring bryder kredsen" | SR |
| Tråden smelter ved 2,2 ampere | Regnet med skønnet i afsnit 2: ca. 1.480 °C. Kanthal smelter ved ca. 1.425-1.500 °C. "Ærligt talt" siger, at tallet er regnet og ikke målt | Skøn |
| Georg Ohm prøvede tråde med forskellig længde, tykkelse og metal (1825-1826), målte med en kompasnål ved ledningen og skrev reglen i en bog i 1827 | [Linda Hall Library](https://www.lindahall.org/about/news/scientist-of-the-day/georg-ohm/) og [MacTutor](https://mathshistory.st-andrews.ac.uk/Biographies/Ohm/) (søgeresultat) | SR |
| En kilowatt-time er 1.000 watt i en time, og en familie i et hus bruger typisk 4.500 om året | [Bolius](https://www.bolius.dk/saa-meget-el-vand-og-varme-bruger-en-gennemsnitsfamilie-279) med Energistyrelsens tal: to voksne og to børn i 150 m² (søgeresultat) | SR |
| Det er fem cyklister dag og nat hele året | Regnet: 4.500 kWh / 8.760 timer = 514 watt | S |
