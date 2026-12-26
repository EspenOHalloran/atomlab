# Filmen over Olympus Mons: "En fugls drøm"

**Status: prøve, venter på brugeren** (26. december 2026, lavet i sporet Solsystemet). Der er kun ja til prøven: tre billeder, ét kort klip og målinger. Der er ikke ja til hele filmen eller til noget i programmet.

*Jeres ønske 26. december 2026: "Ville det være muligt at lave en super fed flyby af Olympus mons I blender? Super flot, super realistisk?" og "Inspirationen kommer fra sangen bird dream of the Olympus mons af pixies … Det skal være flot og rigtig fedt. Og lærerigt."* Kun stemningen er brugt: lyset, der kommer tilbage efter natten, drømmen om at flyve og turen ned i bjerget. Musik, tekst og omslag er beskyttet og er hverken brugt eller citeret.

## Resultatet
| | |
|---|---|
| **Skrænten**, set lavt | ![Skrænten](blender-proeve/olympus-skraenten.jpg) |
| **Siden**, hvor lavaen er løbet ned mellem klipperne | ![Siden](blender-proeve/olympus-siden.jpg) |
| **Calderaen**, krater ved krater | ![Calderaen](blender-proeve/olympus-calderaen.jpg) |

**Klippet** (6 sekunder: ind over calderaens sydlige kant og ned langs den 3 km høje væg, mod morgensolen): [1280 × 800 (1,6 MB)](blender-proeve/olympus-klip-1280x800.mp4) og [1920 × 1080 (3,1 MB)](blender-proeve/olympus-klip-1920x1080.mp4)

## Dommen
**Ja, det er flot nok til at bygge videre på, men det er en prøve, ikke en færdig film.** Skrænten og klippet er det bedste: Man kan mærke, hvor stort det er, og lyset ligner Mars. Calderaen er god. Siden er svagest og ligner klitter mere end lava.

**Det, der ikke er godt nok endnu:**
- **Forgrunden er blød tæt på.** Højdekortet har 20 m mellem punkterne, og der er ingen sten. Kommer kameraet under ca. 1 km fra jorden, kan man se det.
- **Bløde felter på calderaens væg.** Der mangler CTX-data nogle steder, så væggen er skiftevis skarp og glat.
- **Farverne er ens:** støv og sten, næsten uden lyse eller mørke lag.
- **Kanten mod himlen er lidt takket** på det andet billede (Siden).
- **Hele bjerget er ikke med,** kun skrænten. Åbningen af filmen er derfor ikke prøvet.
- **To slags lys:** De tre billeder er eftermiddag og aften, klippet er morgen.

**Det vil gøre den hele film bedre, vigtigst først:** 1) sten og grus tæt på kameraet, 2) lag og mørkere klippe i væggene efter fotos fra HiRISE-kameraet, 3) en rute, der holder sig, hvor kortet er skarpt, 4) flere samples og glattere kanter mod himlen, 5) åbningen med hele bjerget. Det er ca. to sessioner mere, før filmen skal regnes (et skøn, ikke målt).

## Målt og tilføjet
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

## Målingerne (skyen, 4 kerner, intet grafikkort)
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
1. Skal hele filmen laves? (Min anbefaling: ja, men byg først åbningen og sten i forgrunden som én prøve til, for det er dér, det kan gå galt)
2. Hvor skal den bo: som en knap ved stoppet Olympus Mons, eller som en lille film for sig?
3. 30, 45 eller 60 sekunder? (Min anbefaling: 45.)
4. Skal der være lyd? Sangen må vi ikke bruge. Vind og en rolig, egen lyd kan laves i koden.

## Sådan laves det igen
`billeder/solsystem/lav_olympus_film.py` (kommandoerne står øverst), `olympus_film_data.py` (henter og samler), `olympus_film_scene.py` (nettet, luften, farverne) og `olympus_film_blender.py` (Blender). Data fylder ca. 6 GB, tager ca. en halv time at lave og ligger ikke i repoet. Dataskriptet er prøvet fra bunden for ét område, Siden: 8,6 minutter og næsten det samme kort (32 % dækning mod 35 % i prøven). Skrænten og calderaen er lavet med de kladder, skriptet er samlet af, så der kan være små forskelle.
