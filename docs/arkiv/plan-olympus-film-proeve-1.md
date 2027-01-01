# Filmen over Olympus Mons, prøve 1 (december 2026)

*Flyttet fra [plan-olympus-film.md](../plan-olympus-film.md) 1. januar 2027. Uændret.*

## Prøve 1: resultatet
| | |
|---|---|
| **Skrænten**, set lavt | ![Skrænten](../blender-proeve/olympus-skraenten.jpg) |
| **Siden**, hvor lavaen er løbet ned mellem klipperne | ![Siden](../blender-proeve/olympus-siden.jpg) |
| **Calderaen**, krater ved krater | ![Calderaen](../blender-proeve/olympus-calderaen.jpg) |

**Klippet** (6 sekunder: ind over calderaens sydlige kant og ned langs den 3 km høje væg, mod morgensolen): [1280 × 800 (1,6 MB)](../blender-proeve/olympus-klip-1280x800.mp4) og [1920 × 1080 (3,1 MB)](../blender-proeve/olympus-klip-1920x1080.mp4)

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

