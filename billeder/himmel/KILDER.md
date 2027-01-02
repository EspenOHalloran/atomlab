# Kilder til himlen

| Fil | Hvad | Kilde | Vilkår |
|---|---|---|---|
| `maelkevejen-4k.webp` (4096 × 2048, pc) og `-2k.webp` (2048 × 1024, tablet og telefon) (22. december 2026) | Mælkevejen på hele himlen. Rektascension 0h i midten og voksende mod venstre, deklination +90° øverst (J2000). Lavet med `lav_maelkevejen.py` | NASA's Scientific Visualization Studio, Ernie Wright (USRA): [Deep Star Maps 2020](https://svs.gsfc.nasa.gov/4851), `milkyway_2020_8k.exr`. Kortet er tegnet af målingerne fra Gaia DR2 | NASA: "generally not subject to copyright", NASA skal nævnes ([vilkårene](https://www.nasa.gov/nasa-brand-center/images-and-media/)). Gaia: "open and free to use, provided credit is given to 'ESA/Gaia/DPAC'" ([vilkårene](https://gea.esac.esa.int/archive/documentation/GDR2/Miscellaneous/sec_credit_and_citation_instructions/)). Begge læst 22. december 2026 |
| `js/data/stjerner.js` (tal, ikke et billede) (22. december 2026) | De 2.529 klareste stjerner (til størrelsesklasse 5,4): plads, lysstyrke og farve. Lavet med `lav_stjerner.py` | Hipparcos-kataloget (ESA 1997), hentet fra ESA's arkiv (`public.hipparcos` på gea.esac.esa.int) | "The Hipparcos and Tycho Catalogues are distributed under the CC BY-NC 3.0 IGO licence", "Credit: ESA" ([vilkårene](https://www.cosmos.esa.int/web/hipparcos/catalogues), læst 22. december 2026) |

**Gaias licens (læst igen hos ESA 2. januar 2027):** ESA's [licensside for Gaia](https://www.cosmos.esa.int/web/gaia-users/license) siger nu: "Gaia data are distributed under the CC BY-NC 3.0 IGO license." Dokumentationen til DR2 (i tabellen) siger kun, at data er frie med kreditering. Vi følger den strengeste, så Mælkevejen regnes også som ikke-kommerciel.

**Krediteres:** NASA's Goddard Space Flight Center Scientific Visualization Studio, ESA/Gaia/DPAC og ESA (Hipparcos).

**Kun ikke-kommerciel brug:** Stjernerne ligger i deres egen fil (`js/data/stjerner.js`) og hører ikke under "Alle rettigheder forbeholdes" ([LICENSE](../../LICENSE)). Stjernerne må ikke bruges til at tjene penge uden ESA's tilladelse (data.licences@esa.int). [ESA's arkivvilkår](https://www.cosmos.esa.int/web/esdc/terms-and-conditions) siger det samme om alle data i arkiverne, også Gaia, selv om Gaias egen dokumentation kun kræver kreditering. Mælkevejen er NASA's billede, tegnet af Gaias data.

**Ændret af os:** Enkelte stjerner er skåret ned, billedet er sløret lidt (mest, hvor himlen er svag), himlens bund er trukket fra, og farverne er dæmpet 45 %. Programmet viser Mælkevejen meget kraftigere, end øjet ser den.

**UCAC3 er ikke med:** NASA har fyldt to huller i Gaia DR2 (ved 97,9°, +57,5° og 34,2°, +22,1°) med stjerner fra UCAC3 (US Naval Observatory). Vi kunne ikke finde vilkårene for UCAC3, så de to pletter (5° og 4° i radius) er skåret ud og fyldt med lyset fra himlen udenom.

**Ændret af os i stjernelisten:** Kun de klareste er med, tallene er afrundede, og tre poster uden plads i kataloget er udeladt. Programmet trykker forskellen på klare og svage sammen og forstærker farverne lidt.

**Kun Hipparcos, ikke Tycho-2:** Tycho-2's egen side hos ESA nævner ingen licens, og Hipparcos er nok til de klareste stjerner.

**NASA's billede af de klare stjerner (`hiptyc_2020`) bruges ikke.** Pladserne er taget direkte fra kataloget, så de er nøjagtige, og stjernerne tegnes som skarpe punkter.
