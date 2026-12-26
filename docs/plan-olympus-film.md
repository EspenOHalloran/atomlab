# Filmen over Olympus Mons: "En fugls drøm"

**Status: prøve 2 er lavet** (26. december 2026, sporet Solsystemet): åbningen (del A) og sten og grus tæt på (del B). Næste er jeres svar på spørgsmålene nederst. Der er kun ja til prøverne, ikke til hele filmen eller til noget i programmet.

*Jeres ønske 26. december 2026: "Ville det være muligt at lave en super fed flyby af Olympus mons I blender? Super flot, super realistisk?" og "Inspirationen kommer fra sangen bird dream of the Olympus mons af pixies … Det skal være flot og rigtig fedt. Og lærerigt."* Kun stemningen er brugt: lyset, der kommer tilbage efter natten, drømmen om at flyve og turen ned i bjerget. Musik, tekst og omslag er beskyttet og er hverken brugt eller citeret.

## Prøve 2, del B: sten og grus tæt på (26. december 2026)

![Stenene](blender-proeve/olympus-stenene.jpg)

**Klippet** (2 sekunder lavt forbi stenene): [1920 × 1080 (2,35 MB)](blender-proeve/olympus-sten-klip-1920x1080.mp4)

Kameraet står 1,45 m over jorden ved calderaens sydlige kant (17,7236° N, 133,384° V) og ser mod nord. Klokken er tidlig morgen, og Solen står 9° oppe til højre. Bunden af calderaen, som man ser ned på, er 5-13 km væk.

### Dommen
**Ja, stenene er gode nok til filmen, og det er det mest virkelige billede til nu.** Man står ved kanten og ser ned i calderaen, og i almindelig størrelse kan det ligne et foto fra en rover. Stenene ligger rigtigt i støvet, og basalten ligner den på Spirits foto. I klippet er der næsten intet flimmer.

**Det, der ikke er godt nok endnu:**
- **Calderaens bund er blød i højre side.** Højdekortet har 20 m mellem punkterne og dækker kun halvdelen her, og man ser det tydeligt ved siden af de skarpe sten.
- **Sandet er lidt ens** og ligner filt, når man ser helt tæt på. Der mangler små forskelle, fx skorper og felter med groft sand.
- **Stenene er lidt for jævnt fordelt.** På rigtige fotos ligger de mere i klynger, og der er flere store imellem.
- **I klippet er stenene lige foran kameraet udviskede.** Bevægelsen lægges på bagefter, og kanten af en nær sten bliver grødet. Flyver kameraet hurtigere, skal Blender selv regne den.
- **Klippet flyver ikke ud over kanten.** Det finere felt af jord er kun 41 m bredt, så en længere tur kræver, at det følger med kameraet. Det er ikke prøvet.

### Hvad der blev prøvet
| Retning | Dom |
|---|---|
| **Mod nord, Solen fra højre** (valgt) | Stenene får form, skyggerne er lange, og basalten er grå som på fotoet fra Spirit |
| Mod nordøst, Solen skråt forfra | Calderaens væg til højre er meget flot, men stenene er næsten kun mørke pletter. God til klippet, hvor man flyver ind over kanten |

### Målt og tilføjet
**Målt:** landet i stort (CTX, 20 m mellem punkterne), calderaen, væggen og skyggerne på bunden. Højderne er ikke gjort større.

**Tilføjet af os, altså opdigtet:**
- **Alle sten og alt grus.** Ingen har stået her. **Tharsis er støvet, så der er nok færre sten i virkeligheden.** Helt grebet ud af luften er de ikke: På HiRISE-billedet af væggen lige under stedet er der mange små, mørke prikker, der ligner store sten (vores egen læsning af billedet), og USGS' kort beskriver blokke i revnerne på calderaens bund, som støv og slid langsomt skjuler.
- **Formerne:** 14 sten med brud, slidte kanter og huller efter gasbobler, drejet og gjort større eller mindre. Otte er lagt med hånden, resten er tilfældige. Forbilledet er Spirits foto fra Gusev-krateret (PIA04995), et andet sted på Mars.
- **Størrelserne** følger formlen fra Golombek og Rapp med 8,5 % af jorden dækket: ca. 1,6 sten over 10 cm og 15 over 2 cm pr. m². Gruset under 2 cm er 2,6 gange tættere end formlen, valgt efter fotoet.
- **Jorden under ca. 20 m:** små bakker, sandkorn, klippetrin og støvet, der er blæst op om stenene. Vindens retning er valgt.
- **Lagene i calderaens væg** (lyse og mørke bånd) er støj, der følger højden, ikke målt.

### Rettet
- **Kraterne fra fotoet er nu belyst fra den rigtige side.** Fotoet er regnet om til hældninger (`fotoform`), og Blender lyser dem op. Solen i fotoet blev fundet til kompas 240, som passer med de 226-246, der blev målt før (r = 0,44 mod CTX-højderne). Kun denne scene bruger det. **Prøve 1's klip er ikke regnet om.**
- **Trappetrin, hvor land står foran land, er glattet ud.** Hver pixel får nu også den afstand, der er blandet over hele pixlen, og luften regnes for både det nære og det fjerne og blandes efter det. Det tager ingen ekstra tid i Blender. Forskellen er størst 30 af 255 og ses i ca. 640 pixel i 1280 × 720, så det er en lille forbedring.
- **Lagene i væggen** kan kun lige anes på den fjerne væg i dette billede. De skal ses efter igen i klippet ned langs væggen.

### Målingerne (skyen, 4 kerner, intet grafikkort)
| | Størrelse | Samples | Blender (Cycles) | Luften | I alt pr. billede |
|---|---|---|---|---|---|
| Stenene, stillbillede | 1920 × 1080 | 64 | 150,2 s | 7,5 s | 231 s med opstart |
| Klippet (48 billeder, 24 i sekundet) | 1920 × 1080 | 16 | 33,2 s | 8,3 s | **42,8 s** |

Luften i de to rækker er målt, før kantberegningen blev gjort hurtigere: I åbningen faldt den bagefter fra 12,0 til 4,3 s med det samme billede (størst forskel 1 af 255). Klippet er ikke målt igen, men bør være ca. 4 s hurtigere pr. billede. Åbningen og Calderaen fra prøve 1 er regnet om med den nye kode og ser ud som før.

Scenen har ca. 143.000 (167.000 i klippet) sten og 2,3 mio. trekanter på jorden (stenene er kopier af de samme 14 former).

**Flimmer** (målt i klippet, 0-255): Når naboerne lægges oven på et billede, er der i snit 1,8 til forskel tæt på og 0,6 i calderaen. Kun 0,04 % af det nære er over 20. Tallene er lidt for høje, for at flytte billederne giver også små forskelle. Målt i 11 billeder.

**Ny tid for 45 sekunder:** 8 sekunder åbning (192 billeder á 17,2 s), 10 sekunder tæt på stenene (240 á 42,8 s) og 27 sekunder flyvetur (648 á 40,8 s) er **ca. 11 timer og ca. 28 MB** i 1920 × 1080. Stenene gør altså næsten ingen forskel for tiden, men de fylder mere (ca. 1,2 MB pr. sekund mod 0,5). Fordelingen af sekunderne er et gæt. Selve klippet tog 36 minutter med opstart.

### Faktatjek af det nye
| Påstand | Resultat | Kilde |
|---|---|---|
| Formlen for stenenes størrelser: k · e^(−q·D), q = 1,79 + 0,152/k | OK, formlen er nu læst i en artikel (ligning 1). Den kalder den "Golombek-Huertas". Golombek og Rapps egen artikel fra 1997 er ikke læst | [arXiv 2609.34702](https://arxiv.org/pdf/2609.34702) |
| Der er blokke i calderaen, og støv dækker dem med tiden | OK for revnerne (graben) på bunden, ikke for kanten. Afsnittet er læst | [USGS, kort 3470](https://pubs.usgs.gov/sim/3470/sim3470_pamphlet.pdf) (pubs.usgs.gov er åben, www.usgs.gov er lukket) |
| Væggen har mange tynde lag, og calderaens bund kan bestå af lavastrømme på ca. 10-15 m | OK, læst (det sidste gælder Hera Patera, én af de seks) | Samme og [HiRISE](https://www.uahirise.org/PSP_007959_1980) |

## Prøve 2, del A: åbningen (26. december 2026)
*Jeres svar på "Skal jeg få lavet én prøve til af Olympus Mons, med åbningen med hele bjerget og sten tæt på?": "Ja".*

![Åbningen](blender-proeve/olympus-aabningen.jpg)

**Klippet** (4 sekunder, 38 Mars-minutter af en solopgang): [1920 × 1080 (1,3 MB)](blender-proeve/olympus-aabning-klip-1920x1080.mp4)

### Dommen
**Ja, åbningen er flot nok til at bære filmen, og den er det bedste billede til nu.** Olympus Mons ligner ét kæmpe bjerg og ikke en flad plet. Lyset kommer ind fra øst, og bjerget dukker op af mørket: først kanten af Mars, så skrænten og til sidst calderaens kant. Stemningen fra jeres idé er der. Målt i 20 billeder midt i klippet er der næsten intet flimmer (i snit under 0,1 af 255).

**Det, der ikke er godt nok endnu:**
- **Den nederste del er lidt mat og brun,** især i højre side, hvor bjergets egen skygge ligger. Det er rigtigt, men ikke spændende.
- **Skrænten er lidt blød,** når man ser efter i fuld størrelse. Kommer kameraet meget tættere på end her, skal CTX-kortet i 20 m bruges.
- **Den sorte himmel fylder en tredjedel.** Det er en god plads til en titel, men ellers kan kameraet vinkles lidt ned.
- **Det blå bånd kan ligne Jorden.** Det er rigtigt nok (se nedenfor), men det kan gøres svagere, hvis I synes, det ligner for meget.
- **4 sekunder er for kort.** Som åbning bør den vare 8, så man når at se lyset flytte sig.

### Udsigterne, der blev prøvet
| Udsigt | Dom |
|---|---|
| **Fra nord, 550-580 km fra midten, 120 km oppe** (valgt) | Bjerget samles til én form: skjoldet, den flossede skrænt forrest og toppen med calderaen op over horisonten |
| Højt oppe (1.500 km) med grænsen mellem nat og dag hen over bjerget | Nummer to. Hele omridset ses, men det ligner et kort og ikke et bjerg |
| Fra vest mod Solen, 190-230 km oppe | Smukt lys, men bjerget er næsten kun en skygge |
| Fra syd, 1.000 km væk og 400 km oppe | Hele bjerget ses, men fladt |
| Fra nordvest, 110-120 km oppe | Godt omriss, men siden ligger i dis og skygge |
| Tæt på fra syd, 95 km oppe | Siden fylder det hele, og man mister formen |
| Langt væk og lavt (620-1.100 km væk, 45-60 km oppe) | Virker ikke: Disen æder bjerget |

### Data: alt er frit nu
- **HRSC er væk.** MOLA (NASA, CC0) var lige så god i denne afstand, og HRSC var plettet. Åbningen har derfor ingen krav fra ESA/DLR.
- **De små former er regnet ud fra skyggerne i et foto** ("skygge til form"): USGS' samlede CTX-fotokort i 100 m (Robbins, Kirchoff og Hoover 2023) dækker hele bjerget. Solen stod i vest (kompas 261), så en skråning mod vest er lys. Det er regnet om til højder og lagt oven på MOLA, så lyset om morgenen falder rigtigt. Sammenlignet med de målte CTX-højder passer det rimeligt (r = 0,61). Former på langs af lyset bliver svagere, og enkelte steder mangler fotoet, så dér er det blødt.
- CTX-højdekortene i 20 m blev også prøvet (670 striber): De dækker kun 36 % af bjerget og gav lige streger i kanterne. De bruges kun til at kalibrere.
- **Licensen for fotokortet** er ikke fundet skrevet ud. Kameraet er NASA/JPL/MSSS, og kortet ligger hos USGS. Tjek den, før filmen deles.

### Målt og tilføjet
**Målt:** højderne (MOLA, ikke gjort større), krumningen, lavastrømmene og kraterne (fra fotoet, se ovenfor), farveforskellene i stort (Viking) og Solens bane den dag (Solen 10° nord for ækvator, som om foråret). Bjergets skygge mod vest er regnet med.

**Tilføjet eller valgt af os:**
- **Luften er klarere end normalt** (støvdybde 0,10), ellers forsvinder bjerget i dis.
- **Det blå bånd** er en tynd dis af vandis i ca. 44 km højde. Den er rigtig nok: NASA's Odyssey så is-skyer op til ca. 50 km over Olympus Mons 11. marts 2024 ([PIA26305](https://science.nasa.gov/photojournal/odysseys-themis-views-olympus-mons/), hele siden er læst). Styrken og den blå farve er valgt af os.
- Grundfarver, kontrast og eksponering. Der er ingen stjerner, for de er for svage ved siden af en solbelyst planet.
- **Tiden går ca. 600 gange for hurtigt,** og kameraet flyttes 34 km.

### Målingerne (skyen, 4 kerner, intet grafikkort)
**Målt:**
| | Størrelse | Samples | Blender (Cycles) | Luften | I alt pr. billede |
|---|---|---|---|---|---|
| Åbningen, stillbillede | 1920 × 1080 | 64 | 43,4 s | 4,1 s | 51,1 s (96,3 s med opstart) |
| Klippet (94 billeder i træk, 24 i sekundet) | 1920 × 1080 | 16 | 11,2 s | 3,8 s | **17,2 s** (27½ minut med opstart) |

Klippet fylder **1,3 MB**. Åbningen er over dobbelt så hurtig at regne som flyveturen i prøve 1 (40,8 s), for der er færre trekanter i billedet. Data til hele bjerget tager ca. 4 minutter at hente og samle.

**Regnet for 45 sekunder, uden sten:** 8 sekunder åbning (192 billeder á 17,2 s) er ca. 55 minutter, og 37 sekunder flyvetur (888 billeder á 40,8 s som i prøve 1) er ca. 10 timer. **I alt ca. 11 timer og ca. 22 MB** i 1920 × 1080. Tallet med sten står i del B ovenfor.

**Kan en lang kørsel stoppes og fortsætte? Ja, prøvet.** Kørslen blev slået ihjel efter tre billeder og startet igen med den samme kommando. Den sprang de færdige billeder over. Ét billede blev slettet og regnet om efter stoppet: Den største forskel var 1 ud af 255 og kan ikke ses. Hvert billede gemmes nu først under et midlertidigt navn, så der aldrig ligger et halvt. **Husk i skyen:** Lukker containeren, er billederne væk, så de skal skubbes til en gren undervejs (ca. 1,3 MB pr. billede).

### Rettet undervejs
- **Kanten mod himlen er glat:** En pixel i kanten er nu både land og himmel (`læg_sammen`). Det gælder også prøve 1's scener, når de regnes om (prøvet med Calderaen i 640 × 360). **Løst i del B:** Hvor land står foran land (skrænten foran sletten bagved), var der trappetrin på én pixel, for luften blev regnet efter én afstand pr. pixel.
- **Fejl fundet i prøve 1:** De små kratere fra fotoet er belyst fra den forkerte side i klippet, for fotoet er taget om eftermiddagen (Solen i sydvest, målt), og klippet er om morgenen. Rettet i del B, men kun i scenen med stenene (klippet i prøve 1 er ikke regnet om).
- Luftmassen sprang med en faktor 2, når Solen gik under horisonten, og gav en hård streg.

### Faktatjek af det nye
| Påstand | Resultat | Kilde |
|---|---|---|
| Toppen får Sol før sletten | **Kun delvist, så det står ikke i underteksten.** Regnet i kortet: Østsiden af toppen får lys, når Solen står ca. 4° under horisonten dér, og sletten først ved ca. 0-1° (ca. et kvarter senere, hvis de lå lige langt mod øst). Men sletten øst for bjerget når Solen lidt før toppen, og sletten vest for ligger i bjergets skygge ca. en time længere | Egen udregning |
| Luften er under 1 % så tæt som Jordens | OK, nu læst helt | [NASA, Ingenuity](https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/) |
| Blåt skær om Solen, fordi støvet er så fint | OK, nu læst helt | [NASA, Gale-krateret](https://science.nasa.gov/photojournal/sunset-in-mars-gale-crater/) |
| Calderaens væg har hundredvis af tynde lavalag | OK, læst helt (kan bruges i filmen) | [HiRISE](https://www.uahirise.org/PSP_007959_1980) |
| Skorpen flytter sig ikke, og lava løb ud over skrænten | Stadig kun søgeuddrag: usgs.gov er lukket i miljøet, og DLR's side gav ingen tekst | Se tabellen nedenfor |

**Forslag til underteksten i åbningen:** "Morgen på Mars. Sollyset kommer fra øst og kravler hen over Olympus Mons. Bjerget er over 20 km højt og ca. 600 km bredt." (tallene er tjekket 29. oktober 2026 i [faktafilen](fakta-solsystemet/del3a-mars-kloden.md))

## Prøve 1: resultatet
| | |
|---|---|
| **Skrænten**, set lavt | ![Skrænten](blender-proeve/olympus-skraenten.jpg) |
| **Siden**, hvor lavaen er løbet ned mellem klipperne | ![Siden](blender-proeve/olympus-siden.jpg) |
| **Calderaen**, krater ved krater | ![Calderaen](blender-proeve/olympus-calderaen.jpg) |

**Klippet** (6 sekunder: ind over calderaens sydlige kant og ned langs den 3 km høje væg, mod morgensolen): [1280 × 800 (1,6 MB)](blender-proeve/olympus-klip-1280x800.mp4) og [1920 × 1080 (3,1 MB)](blender-proeve/olympus-klip-1920x1080.mp4)

## Prøve 1: dommen
**Ja, det er flot nok til at bygge videre på, men det er en prøve, ikke en færdig film.** Skrænten og klippet er det bedste: Man kan mærke, hvor stort det er, og lyset ligner Mars. Calderaen er god. Siden er svagest og ligner klitter mere end lava.

**Det, der ikke er godt nok endnu:**
- **Forgrunden er blød tæt på.** Højdekortet har 20 m mellem punkterne, og der er ingen sten. Kommer kameraet under ca. 1 km fra jorden, kan man se det.
- **Bløde felter på calderaens væg.** Der mangler CTX-data nogle steder, så væggen er skiftevis skarp og glat.
- **Farverne er ens:** støv og sten, næsten uden lyse eller mørke lag.
- **Kanten mod himlen er lidt takket** på det andet billede (Siden).
- **Hele bjerget er ikke med,** kun skrænten. Åbningen af filmen er derfor ikke prøvet.
- **To slags lys:** De tre billeder er eftermiddag og aften, klippet er morgen.

**Det vil gøre den hele film bedre, vigtigst først:** 1) sten og grus tæt på kameraet, 2) lag og mørkere klippe i væggene efter fotos fra HiRISE-kameraet, 3) en rute, der holder sig, hvor kortet er skarpt, 4) flere samples og glattere kanter mod himlen, 5) åbningen med hele bjerget. Det er ca. to sessioner mere, før filmen skal regnes (et skøn, ikke målt).

## Prøve 1: målt og tilføjet
**Målt (ægte data):**
- **Højderne.** Der findes et meget finere kort end det, programmet bruger: USGS' højdekort fra CTX-kameraet med **20 m** pr. pixel (programmets kort har 220-520 m, og kilden HRSC+MOLA 200 m). 26, 11 og 21 striber er rettet ind og lagt sammen ved skrænten, siden og calderaen. De dækker lidt over halvdelen af de to områder ved skrænten og calderaen (57 % og 53 %), ved Siden kun 35 %, men det meste af det, man ser tæt på. Resten er HRSC+MOLA. En stribe af væggen i klippet er også HRSC+MOLA og derfor blødere.
- **Højderne er ikke gjort større.** Alt er 1:1, også Mars' krumning, så der er ingen udgave med "rigtige højder" ved siden af. Målt i kortet: skrænten går 8,3 km op over 20 km ved 21,8° N, 137,9° V (fra −1,6 til 6,7 km).
- **De små kratere og striber på jorden** er fra CTX-fotos med ca. 6 m pr. pixel. Fotoet er delt med sit eget middel, og forskellene er gjort større (ca. 4,5 gange), fordi Solen står lavere hos os, end da billedet blev taget.
- **Farveforskellene i stort** er fra Viking (925 m).

**Tilføjet eller valgt af os:**
- Ujævnheder under ca. 20-150 m på de stejle klipper og små knolde på jorden er **støj**, ikke målt. Der er ingen sten.
- Små huller i højdekortet er fyldt ud, og korn i de flade områder er dæmpet. På calderaens væg er kanterne om hullerne glattet, og tre spidser, der var fejl i kortet, er fjernet. Små, ægte former kan være forsvundet med det.
- Grundfarverne (støv på det flade, mørkere sten på det stejle), kontrasten og eksponeringen er valgt af os.
- Støvet i luften er en enkel model: tyndere opad (halveret for hver ca. 7,6 km), en meget klar dag ved skrænten og lidt mere støv ved calderaen. Det blålige skær om Solen er rigtigt på Mars, men styrken og den præcise farve er valgt af os.
- Solen står 8-11° over horisonten. I klippet er det morgen (Solen i østnordøst, som sidst på foråret). Vinklerne på de tre billeder blev valgt, før stemningen med morgenen kom, og de viser eftermiddag og aften (Solen i vest). I hele filmen skal alt være morgen.
- **Fuglen flyver ca. 5.200 km/t** i klippet (8,6 km på 6 sekunder), 0,55-1,7 km over jorden. I en rigtig fugls fart ville man næsten stå stille på 6 sekunder, så stort er det hele.

## Prøve 1: målingerne (skyen, 4 kerner, intet grafikkort)
**Målt:**
| | Størrelse | Samples | Blender (Cycles) | Luften | I alt med opstart |
|---|---|---|---|---|---|
| Skrænten | 1920 × 1080 | 48 | 103,9 s | 3,3 s | 142,6 s |
| Siden | 1920 × 1080 | 48 | 97,7 s | 3,4 s | 130,4 s |
| Calderaen | 1920 × 1080 | 48 | 106,2 s | 3,4 s | 136,4 s |
| Klippet, pr. billede (144 billeder, 24 i sekundet) | 1920 × 1200 | 10 | 36,6 s | 4,2 s | 40,8 s (1 time og 42 minutter for det hele) |

Klippet på 6 sekunder fylder **1,6 MB i 1280 × 800** og **3,1 MB i 1920 × 1080** (H.264, crf 17, uden lyd). Den første udgave af klippet tog 37,4 s pr. billede, så tiden svinger ca. 10 %.

**Regnet ud fra klippet** (samme kvalitet, 24 billeder i sekundet; sten og finere jord vil fylde mere og tage længere):
| Filmens længde | Billeder | Regnetid | 1280 × 800 | 1920 × 1080 |
|---|---|---|---|---|
| 30 s | 720 | ca. 8 timer | ca. 8 MB | ca. 16 MB |
| **45 s** | 1.080 | ca. 12 timer | ca. 12 MB | ca. 23 MB |
| 60 s | 1.440 | ca. 16 timer | ca. 16 MB | ca. 31 MB |

Kørslen kan stoppes og fortsætte, hvor den slap. Det er ikke prøvet, om en session i skyen kan køre 12 timer i træk, så billederne skal gemmes undervejs. På jeres pc med grafikkort går det måske hurtigere (ikke prøvet).

## Udkast til hele filmen (forslag, I bestemmer)
**Ca. 45 sekunder, fra mørke til morgen, fem klip med bløde overgange, ingen tale.** Turen ender nede i calderaen.

| Tid | Ruten | Undertekst | Det lærer man |
|---|---|---|---|
| 0-8 s | Mørkt. Himlen bliver blålig, hvor Solen er på vej op, og bjergets lange, flade linje kommer frem | "Morgen på Mars. Himlen er blålig omkring Solen, fordi støvet i luften er så fint." | Himlen på Mars |
| 8-17 s | Lavt over sletten. Skrænten vokser frem af disen | "Drøm, at du er en fugl. I virkeligheden kunne du ikke flyve her: Luften er ca. 100 gange tyndere end på Jorden." | Den tynde luft |
| 17-26 s | Langs skrænten og op over kanten | "Olympus Mons ender i en skrænt. Her er den ca. 8 km høj, næsten som Mount Everest over havet." | Hvor stor den er |
| 26-34 s | Hurtigt op ad den lange side, hen over størknet lava | "Skorpen på Mars flytter sig ikke som Jordens plader. Så lavaen kom op det samme sted igen og igen, og bjerget blev kæmpestort." | Hvorfor den blev så stor |
| 34-45 s | Ind over kanten og ned i calderaen (klippet i prøven, men længere og roligere) | "Hullet er ikke lavet af et nedslag. Taget sank ned over et tømt kammer med smeltet sten, mindst seks gange." | Hvorfor der er hul i toppen |

**Bjergets linje:** Siderne skråner kun nogle få grader, så hele Olympus Mons ses aldrig som en spids. Tæt på er det kun skrænten, der rejser sig (første billede). Åbningen skal derfor ses langt væk fra eller højt oppefra, og den vinkel er ikke prøvet endnu.

**Faktatjek (26. december 2026):**
| Påstand | Resultat | Kilde |
|---|---|---|
| Luften er ca. 100 gange tyndere | OK ("less than 1 percent as dense as Earth's"; en anden NASA-artikel siger ca. 1,5 %, derfor "ca."). Læst som søgeuddrag | [NASA, Ingenuity](https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/) |
| En fugl kunne ikke flyve der | Egen slutning: Opdriften følger luftens tæthed, og Mars' tyngdekraft er kun ca. 2,6 gange mindre. Ingenuity skulle have meget store og hurtige rotorer | Samme |
| Væggen er ca. 8 km høj her | OK: 8,3 km op over 20 km, målt i kortet. Mount Everest er ca. 8,85 km over havet | Kortet og [faktafilen](fakta-solsystemet/del3a-mars-kloden.md) |
| Lava løb ud over skrænten nogle steder (billedet Siden) | OK ("In some places, it has been partially overflown by lava emanating from the upper shield"). Gælder sydøst i kilden; ved vores sted i vest ses det i kortet, men uden en kilde. Læst som søgeuddrag | [DLR 2013](https://www.dlr.de/en/latest/news/2013/20130705_lava-flows-at-the-foot-of-olympus-mons_7520/@@download/file) |
| Skorpen flytter sig ikke, så lavaen hobede sig op ét sted | OK (USGS: Mars menes ikke at have aktiv pladetektonik; NASA: skorpen bliver, hvor den er, og lavaen hober sig op). Den lave tyngdekraft hjælper også. Læst som søgeuddrag | [USGS](https://www.usgs.gov/news/volcano-watch-volcanism-other-planets), [NASA](https://mars.nasa.gov/gallery/atlas/olympus-mons.html) |
| Mindst seks indsynkninger over et tømt kammer | OK, tjekket 30. oktober 2026 | [Faktafilen](fakta-solsystemet/del3a-mars-kloden.md), afsnit 2 |
| Blålig himmel om en lav Sol på grund af fint støv | OK. Kilden handler om solnedgang, og støvet virker på samme måde ved solopgang. Læst som søgeuddrag | [NASA/JPL 2015](https://www.jpl.nasa.gov/news/nasas-curiosity-rover-views-serene-sundown-on-mars/) |

## Kilder og licens
- **CTX-højdekort og -fotos:** USGS Astrogeology, Analysis Ready Data (`astrogeo-ard`), **CC0**. Kameraet er NASA/JPL/MSSS.
- **MOLA:** NASA/GSFC, CC0. **Viking:** NASA/JPL/USGS, public domain.
- **HRSC+MOLA** (hvor CTX mangler, og de store højder): ESA/DLR/FU Berlin, **CC BY-SA 3.0 IGO**. Derfor deles **prøvens billeder og klip under CC BY-SA 3.0 IGO:** Andre må bruge dem, også til at tjene penge, hvis de skriver kilden og deler videre på samme måde. Ordene "ESA/DLR/FU Berlin" skal stå ved filmen.
- **Anbefaling til hele filmen:** Skift HRSC ud med MOLA (`grund()` i dataskriptet). Så er alt frit, og filmen kan få den licens, I vil. Prisen er lidt blødere landskab i baggrunden, hvor CTX mangler.

## Spørgsmål til jer
1. Er åbningen og stenene (prøve 2) flotte nok? Skal det blå bånd i åbningen være svagere?
1. Skal hele filmen laves? (Min anbefaling: ja, for både åbningen og stenene holder. Men lav først ét klip til i lille størrelse, hvor man flyver lavt hen over stenene og ud over kanten. Det er filmens bedste øjeblik, og det er ikke prøvet.)
2. Hvor skal den bo: som en knap ved stoppet Olympus Mons, eller som en lille film for sig?
3. 30, 45 eller 60 sekunder? (Min anbefaling: 45.)
4. Skal der være lyd? Sangen må vi ikke bruge. Vind og en rolig, egen lyd kan laves i koden.

## Sådan laves det igen
**Åbningen (prøve 2):** `lav_olympus_film.py bjerg`, `aabning-billede`, `aabning` og `film <mappe> 24 aabning`. Koden er i `olympus_film_aabning.py` (Solen, luften set udefra, kameraet) og `olympus_film_bjerg.py` (hele bjerget i 100 m).

**Stenene (prøve 2, del B):** `lav_olympus_film.py data <mappe>` (kun calderaen: `olympus_film_data.alt(<mappe>, 'caldera')`, ca. 9 minutter), så `sten-billede`, `sten` og `film <mappe> 24 sten_klip`. Koden er i `olympus_film_sten.py` (jorden, fordelingen, materialerne, billedet, klippet og `flimmer`) og `olympus_film_stenform.py` (de 14 former). Kræver også `scikit-image`.

**Prøve 1:** `billeder/solsystem/lav_olympus_film.py` (kommandoerne står øverst), `olympus_film_data.py` (henter og samler), `olympus_film_scene.py` (nettet, luften, farverne) og `olympus_film_blender.py` (Blender). Data fylder ca. 6 GB, tager ca. en halv time at lave og ligger ikke i repoet. Dataskriptet er prøvet fra bunden for ét område, Siden: 8,6 minutter og næsten det samme kort (32 % dækning mod 35 % i prøven). Skrænten og calderaen er lavet med de kladder, skriptet er samlet af, så der kan være små forskelle.
