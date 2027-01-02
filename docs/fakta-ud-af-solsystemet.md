# Fakta: Ud af solsystemet (Kuiperbæltet, Arrokoth, Voyager og de næste stjerner)

*Lavet 2. januar 2027 af Opus xhigh i stedet for Fable, spor Solsystemet ([prompten](prompt-ud-af-solsystemet.md)). Hører til [drejebog-ud-af-solsystemet.md](drejebog-ud-af-solsystemet.md). Tallene om Voyagers opsendelse, strøm og forbiflyvninger står i [del 2](fakta-solsystemet/del2-voyager.md) og gentages ikke. Planet 9 står i [fakta-gaader-planet9.md](fakta-gaader-planet9.md).*

**Mærkerne:** **S** = læst i kilden eller hentet som tal fra JPL. **R** = regnet her (regnestykket står der). **RS** = kun set i et søgeresultat eller en oversigt. **U** = usikkert eller omstridt.
**Datoen for alle "nu"-tal er 2. januar 2027 kl. 0 (TDB).** 1 AU = 149.597.870,7 km. 1 lysår = 63.241 AU. 1 lysdøgn = 25,90 mia. km = 173,1 AU.

## 1. Kuiperbæltet
| # | Påstand | Mærke | Kilde |
|---|---|---|---|
| K1 | Bæltet begynder ved Neptuns bane (ca. 30 AU), og hoveddelen slutter ved ca. 50 AU. Det er formet som en tyk, pustet ring (NASA: "a puffed-up disk or donut") | S | NASA "Kuiper Belt: Facts" |
| K2 | Udenfor går "den spredte skive" ud til næsten 1.000 AU og overlapper bæltets yderkant | S | Samme |
| K3 | Kloderne er af is og sten. NASA regner med millioner, og hundredtusinder over 100 km | S (skøn) | Samme |
| K4 | JPL kender 9.686 kloder uden for Neptun (2. januar 2027). 3.938 af dem har en bane, der er god nok til at tegne (condition code højst 5, a 28-400 AU, e under 0,97) | S, optalt | JPL SBDB Query API, klassen TNO |
| K4b | Pluto har ingen condition code hos JPL og er ikke med i de 3.938. I U1 er den lagt til, og én klode faldt uden for grænserne, da banerne blev regnet om til solsystemets tyngdepunkt, så der tegnes stadig 3.938 | S, optalt | SBDB, `lav_yderst.py` |
| K5 | NASA's "more than 2,000" er forældet | S | K4 |
| K6 | Hele bæltet vejer ca. 2 % af Jorden (1,97 ± 0,03 · 10⁻² jordmasser), ca. 50 gange asteroidebæltet. Det er ca. 1,6 gange Månen (0,0197 / 0,0123). NASA skriver "højst ca. 10 %" | S for tallet, **U** i alt: skøn mellem ca. 2 og 10 %. Skriv "nogle få procent af Jorden" | Pitjeva og Pitjev 2018 (arXiv:1811.05191, abstract), NASA |
| K7 | Der er titals millioner km mellem de store kloder (over 100 km) | R, groft | Ringen 39-48 AU, ±10°: π · (48² − 39²) · 2 · 43 · tan 10° = 37.000 AU³. Med 100.000 kloder er nærmeste nabo i middel 0,554 · (V/N)^⅓ = 0,40 AU = 60 mio. km, med 300.000 er det 41 mio. km |
| K8 | Bæltet er rester fra dengang, planeterne blev til. Det meste (nok 7-10 jordmasser) forsvandt, da de store planeter flyttede sig | S som "en velunderbygget teori" | NASA |
| K9 | Plutinoerne (bl.a. Pluto) går 2 gange rundt, mens Neptun går 3 (a = 39,4 AU). 914 kendte har a 39,0-39,9 AU | S, optalt | SBDB. Omløbstid (39,4/30,07)^1,5 = 1,50 |

**De store kloder** (banerne fra JPL SBDB, pladsen nu regnet med Kepler):

| | a (AU) | Afstand til Solen | Omløb | Bredde | Afstand nu | Det særlige |
|---|---|---|---|---|---|---|
| Pluto | 39,6 | 29,6-49,6 | 249 år | 2.380 km (del 8) | – | Hjertet, den eneste dværgplanet derude med besøg |
| Haumea | 43,1 | 34,7-51,4 | 282 år (NASA 285) | aflang, ikke skrevet som ét tal | 49,7 AU | Drejer på 4 timer, aflang, har en ring (fundet 2017) (NASA, **S**) |
| Makemake | 45,6 | 38,3-52,8 | 307 år (NASA 305) | ca. 1.430 km (NASA, **S**) | 52,7 AU | Drejer på 22½ time |
| Eris | 67,9 | 38,2-97,7 | 561 år (NASA 557) | næsten som Pluto (**RS**) | 95,4 AU | Lyset er over ni timer om at nå derud (NASA, **S**; 95,4 AU = 13,2 t, **R**, se fælde 8) |

## 2. Arrokoth
| # | Påstand | Mærke | Kilde |
|---|---|---|---|
| A1 | New Horizons fløj forbi 1. januar 2019 i ca. 3.500 km afstand (3.538 km) | S (3.500), RS (3.538) | NASA "New Horizons", Spencer m.fl. 2020 |
| A2 | Afstanden til Solen var 43,3 AU = 6,5 mia. km. Lyset (og signalet) var 6 timer om turen | S | JPL Horizons, New Horizons −98, 1. januar 2019 kl. 5.33: 43,28 AU |
| A3 | New Horizons fløj 14,1 km/s (ca. 51.000 km/t) i forhold til Solen | S | Horizons |
| A4 | Arrokoth er ca. 35 km lang: 34,6 × 19,8 × 13,8 km i den nyeste model. Artiklen fra 2020 skriver 36 km | S, målt i filen | PDS, Porter m.fl. 2024 (.obj, 20.484 punkter), Spencer m.fl. 2020 (arXiv:2004.00727) |
| A5 | Den er to klumper, der sidder sammen. Den lille (Weeyo) er næsten rund, den store (Wenu) er fladere. Rumfanget er ca. 2 : 1 | S | Porter m.fl. (arXiv:2605.30069, abstract) |
| A6 | Klumperne mødtes meget langsomt: under ca. 5 m/s (18 km/t), og måske gled de helt blidt sammen fra en bane om hinanden | S (beregning) | arXiv:2005.06525, abstract ("less than 5 m/s", "a gentle contact … seems most plausible") |
| A7 | Overfladen er fra dengang, Solsystemet blev til, og den er aldrig blevet varmet op af Solen | S | Spencer m.fl. 2020, Stern m.fl. 2019 (arXiv:2004.01017), abstracts |
| A8 | Den er rød, rødere end Pluto | RS (NASA) | NASA om navnet |
| A9 | Navnet betyder "himmel" i Powhatan/Algonquian. Den hed først Ultima Thule | S (NASA, IAU ann19067 som søgeresultat) | En gammel ordliste kan også læses som "sky": skriv "et ord for himmel" |
| A10 | Det er den fjerneste klode, en sonde har besøgt | S (pr. januar 2027) | NASA |
| A11 | Den drejer på 15,92 timer | RS | arXiv:2006.07823 |

**Farven på grund af "tholiner" og methanol** er ikke tjekket og må ikke skrives uden en kilde.

## 3. Voyager 1 og 2 lige nu
Hentet fra JPL Horizons (−31 og −32, centrum Solen og Jorden) 2. januar 2027:

| | Voyager 1 | Voyager 2 |
|---|---|---|
| Afstand fra Solen | 172,82 AU | 144,89 AU |
| Afstand fra Jorden | 173,56 AU = **25,96 mia. km** | 145,65 AU = **21,79 mia. km** |
| Lyset undervejs (én vej) | **24 t 3 min** (rettet i U1: Horizons giver 24 t 3,44 min, før stod der 4) | 20 t 11 min |
| Fart i forhold til Solen | 16,9 km/s = 60.900 km/t = 3,57 AU om året | 15,3 km/s = 54.900 km/t = 3,22 AU om året |
| Retning (ekliptikken) | længde 256,8°, 35,2° nord | længde 290,7°, 38,6° syd |
| Plads (AU, ekliptikken J2000) | −32,274 / −137,556 / 99,523 | 40,116 / −105,966 / −90,311 |

| # | Påstand | Mærke | Kilde |
|---|---|---|---|
| V1 | Voyager 1 er det fjerneste, mennesker har bygget, og nåede ét lysdøgn fra Jorden 18. november 2026 som den første | S | NASA "Where are Voyager 1 and 2 now" |
| V2 | Den kommer ikke under ét lysdøgn igen. Den er 173,59 AU væk 22. januar 2027 og falder til 173,32 AU 22. april 2027 (Jorden flyver efter den), og det er stadig over 173,14 | R af Horizons | – |
| V3 | Et svar tager to døgn: Lyset skal ud og hjem | S | NASA, projektlederen Suzanne Dodd: "you wait two days before you finally get a response" |
| V4 | Voyager 1 gik ud af heliosfæren (Solens boble) 25. august 2012 ved ca. 122 AU, og Voyager 2 5. november 2018 ved ca. 119 AU. De er de eneste to, der har gjort det | S | NASA "Interstellar Mission", del 2 |
| V5 | Boblens form er ukendt: en komet med hale, et croissant eller næsten rund. Kun de to sonder har målt kanten | **U**, skal siges | NASA 2020, Opher m.fl. (søgeresultater) |
| V6 | Begge sendte stadig i starten af 2027. Voyager 1 var uden data fra 14. november, sendte tal om sonden igen 8. december og målinger fra 17. december 2026 | S | NASA's Voyager-blog 10. og 22. december 2026 |
| V7 | Voyager 1 har to instrumenter tændt (magnetfelt og plasmabølger), Voyager 2 har tre (også kosmisk stråling) | S | NASA's tabel, opdateret 17. april 2026 |
| V8 | De mister ca. 4 W om året. NASA håber på mindst ét instrument ind i 2030'erne, og antennerne på Jorden kan nå dem til ca. 2036 | S | NASA's FAQ og del 2. Ingen kender datoen |
| V9 | Set fra Voyager 1 er Solen en stjerne, men stadig ca. 14 gange så lysstærk som fuldmånen hos os | R | −26,74 + 5 · log₁₀(172,8) = −15,55. Fuldmånen −12,7. 10^(0,4 · 2,85) = 13,8 |
| V10 | Ud over bæltet: Voyager 1 passerede 50 AU i 1992-93 og Voyager 2 i 1996-97. Voyager 1 fløj højt over bæltet (35° nord), ikke gennem midten | R af Horizons | Skriv ikke "fløj gennem Kuiperbæltet" |
| V11 | Voyager 2 når ét lysdøgn fra Solen i 2035-36 | R af Horizons | – |

**Er de ude af solsystemet? To svar, der begge skal siges:**
1. **Ja, ud af Solens boble.** Solvinden når ikke længere, og sonden er i rummet mellem stjernerne (V4).
2. **Nej, ikke ud af Solens tyngdekraft.** NASA's FAQ: "they have not exited the solar system, based on the scientific definition". Først skal de forbi **Oorts sky**.

| # | Oorts sky | Mærke | Kilde |
|---|---|---|---|
| O1 | En kæmpe kugle af is-kloder om Solen. Inderkanten er nok 2.000-5.000 AU ude og yderkanten 10.000-100.000 AU. Man *tror*, den er der, for de langsomme kometer kommer derfra | S, **U** på grænserne | NASA "Oort Cloud: Facts" |
| O2 | Ud igennem den tager ca. 30.000 år | S og R | NASA. 105.000 AU / 3,5 AU om året = 30.000 år |
| O3 | **NASA's "ca. 300 år til inderkanten" passer ikke med NASA's egen grænse:** (2.000 − 173) / 3,52 = 520 år, og til 5.000 AU 1.370 år. 300 år er kun ca. 1.230 AU | R | Skriv "først om mange hundrede år" |
| O4 | Ingen har set selve skyen | RS | Skriv "ingen har set den, man regner sig frem til den" |

## 4. Stjernerne
**Ingen af sonderne er sendt mod en stjerne.** Vinklen mellem Voyager 1's kurs og Gliese 445 er i dag **77°**, og 83° til Proxima Centauri (**R**). De mødes, fordi **stjernerne selv flytter sig**.

| Hvem | Hvornår | Hvor tæt | Mærke og kilde |
|---|---|---|---|
| Voyager 1 og **Gliese 445** (en lille rød stjerne, 17,1 lysår væk i dag) | om ca. **44.000 år** | 0,575 pc = **1,9 lysår** | **S:** Bailer-Jones og Farnocchia 2019 (arXiv:1912.03503, tabel 1, Gaia DR2). **R:** 44.064 år og 1,87 lysår (nedenfor) |
| Voyager 2 og **Ross 248** (10,3 lysår væk i dag) | om ca. **42.000 år** | 0,529 pc = **1,7 lysår** | **S:** samme. **R:** 42.355 år og 1,74 lysår |
| Voyager 1 og Proxima Centauri | om ca. 16.700 år | 3,5 lysår | **S:** samme (1,072 pc). **R:** 16.636 år. Det er ikke et tæt møde: Proxima er næsten lige så tæt på Solen dengang |
| Voyager 1 og TYC 3135-52-1, den tætteste i en million år | om ca. 303.000 år | 0,97 lysår | **S**, men stjernen er måske dobbelt, så tallet er usikkert |

- **NASA's side siger 1,7 lysår i år 40.272** (om ca. 38.200 år), og Wikipedia 1,6 lysår. Det er ældre beregninger. Brug tallene fra 2019 med Gaias målinger: "om ca. 44.000 år, knap 2 lysår væk".
- **Regnestykket (R):** Stjernen og sonden går lige ud. Gliese 445 fra Gaia DR3 (parallakse 190,3251 mas, egenbevægelse 748,418 og 480,804 mas om året, radialhastighed −111,5 km/s, aflæst på Wikipedia med henvisning til Gaia). Voyager 1's sluthastighed fra artiklen: 16,6048 km/s mod rektascension 262,8760°, deklination 12,3199°.
- **Det overraskende (R):** Når de mødes, er Voyager 1 2,4 lysår fra Solen og 1,9 fra Gliese 445. Den er altså **tættere på en anden stjerne end på Solen**. Gliese 445 er selv kommet fra 17,1 til 3,3 lysår fra Solen, og Voyager har kun flyttet sig 2,4. **Stjernen har gjort det meste af arbejdet.**

| # | Påstand | Mærke |
|---|---|---|
| S10 | Den nærmeste stjerne skifter: Om ca. 36.500 år er Ross 248 tættest på Solen (3,0 lysår) og nærmere end Proxima Centauri, der er på vej væk igen (3,3 lysår) | R (lige linjer). Alpha Centauri A og B er ikke regnet med, tjekkes i U4 |

**Til programmet** (AU og AU om året, ekliptikken J2000, fra Solen):

| | Plads nu | Fart |
|---|---|---|
| Gliese 445 | −212.214 / 433.189 / 970.477 | 6,868 / −12,929 / −18,993 |
| Ross 248 | 465.967 / 146.865 / 431.365 | −8,135 / −5,037 / −14,132 |
| Proxima Centauri | −97.879 / −163.638 / −189.108 | −1,992 / 6,128 / 2,380 |
| Voyager 1 (langt ude) | som afsnit 3 | −0,4244 / −2,8182 / 2,0364 |
| Voyager 2 (langt ude) | som afsnit 3 | 0,8648 / −1,9110 / −2,3281 |

## 5. Skalaen: hvor langt er den nået?
Proxima Centauri: 4,2465 lysår = 4,2465 · 63.241 = **268.553 AU**.

- **Voyager 1:** 172,82 / 268.553 = 0,000644 = **0,064 %**. Er vejen 1 km, er den nået **64 cm: ét skridt**. Den går 3,57 / 268.553 · 100.000 cm = **1,3 cm længere om året**.
- **Voyager 2:** 144,89 / 268.553 = 0,054 %, altså 54 cm.
- **Hele vejen** med Voyagers fart: 268.553 AU / (16,60 km/s = 3,50 AU om året) = **ca. 77.000 år**.

| Ting | Er vejen til Proxima 1 km | Er Neptuns bane 1 m ude |
|---|---|---|
| Jorden fra Solen | 3,7 mm | 3,3 cm |
| Neptun (30,07 AU) | 11 cm | 1 m |
| Kuiperbæltets hoveddel | 11-19 cm | 1-1,7 m |
| Voyager 1 | **64 cm** | 5,7 m |
| Oorts skys yderkant (100.000 AU) | 370 m | 3,3 km |
| Proxima Centauri | 1 km | 8,9 km |
| Solens bredde | 0,035 mm (tyndere end et hår) | 0,31 mm |

## 6. Data, filer og licenser
| Hvad | Kilde | Rækker til | Licens |
|---|---|---|---|
| Kloderne i bæltet (a, e, i, Ω, ω, M, H) | `ssd-api.jpl.nasa.gov/sbdb_query.api` med `sb-class=TNO` (1,5 MB JSON, 832 forskellige epoker: **regn M om til én epoke**) | Kepler alene er fint i 1800-2100 | "NASA/JPL Solar System Dynamics" |
| Voyager 1 og 2 | `ssd.jpl.nasa.gov/api/horizons.api`, −31 og −32 | **1. januar 2100** | Som ovenfor |
| New Horizons | Samme, −98 | 1. januar 2050 | Som ovenfor |
| Arrokoths form | `pds-smallbodies.astro.umd.edu/holdings/pds4-nh_derived:arrokoth_shapemodel_porter2024-v1.0/` (`.obj` 3,5 MB, 20.484 punkter, 40.960 trekanter, i km, og et kort over lysheden) | – | NASA PDS (S. Porter, New Horizons) |
| Voyagers form | `science.nasa.gov/3d-resources/voyager/` (STL til 3D-print, 2,8 MB i 13 dele). Kun til målene | – | NASA: 3D-modeller er "generally not subject to copyright" og må bruges frit. Kilden nævnes, og det må ikke ligne en anbefaling fra NASA |
| Stjernerne | Gaia DR3 og artiklen | 50.000 år (lige linjer) | ESA/Gaia/DPAC krediteres |

- **Én plads og fart pr. år fra Horizons er nok:** Med en blød kurve (Hermite) mellem to punkter et år fra hinanden er fejlen højst 474 km. Med ti år imellem er den 860.000 km.
- **Efter 2100** slutter JPL's tal. Derefter går sonden lige ud med slutfarten.
- **Nede i dag (ikke lukket):** Gaias arkiv (`gea.esac.esa.int`, 503) og SIMBAD (`simbad.cds.unistra.fr`). Stjernetallene hentes igen i byggetrin U3. `pluto.jhuapl.edu` og `ntrs.nasa.gov` svarer ikke og skal ikke bruges.

## 7. Fælder
1. **"Voyager er på vej mod en stjerne."** Nej. En stjerne kommer forbi, og den er knap 2 lysår væk, når det sker.
2. **"Voyager har forladt solsystemet."** Kun Solens boble, ikke tyngdekraften.
3. **"1,6" eller "1,7 lysår om 38.000-40.000 år"** om Voyager 1: ældre tal. 1,7 lysår passer stadig for Voyager **2** og Ross 248.
4. **"300 år til Oorts sky"** passer ikke med grænsen på 2.000 AU (O3).
5. **"Kuiperbæltet er et tæt bælte."** Titals millioner km mellem de store.
6. **"Voyager fløj gennem Kuiperbæltet."** Voyager 1 fløj højt over det.
7. **Afstanden til Jorden falder hvert forår.** Skriv ikke "længere væk for hvert sekund" om Jorden. Fra Solen passer det.
8. **NASA's "over ni timer" til Eris** er middelafstanden (67,9 AU = 9,4 t). I dag er det 13 timer.
9. **Huller i kortet over bæltet:** Der er få kendte kloder i to retninger (længde 90-150° og 270-330°: ca. 120 pr. 30° mod 280-720 ellers). Det er sandsynligvis, fordi Mælkevejen står der og gør det svært at lede, ikke fordi bæltet er tomt (**R** for tallene. Forklaringen har fået kilder i U1: OSSOS, Bannister m.fl. 2016, arXiv:1511.02895: "We also avoid placement near the galactic plane, due to severe stellar crowding in this region", og figur 1 i den samlede OSSOS-artikel, arXiv:1805.11740, har to "galactic plane avoidance zones". Palomar-eftersøgningen, arXiv:1007.2954, undgik alt under 15° fra planet, kun set i et søgeresultat).
10. **"Arrokoths to klumper stødte sammen."** De rørte hinanden blidt (A6).

## 8. Skal tjekkes, når teksterne skrives
Haumeas og Eris' bredde, hvorfor Arrokoth er rød (A8), Oorts sky "aldrig set" (O4), forklaringen på hullerne (fælde 9), Voyagers mål (antennen ca. 3,7 m, 722 kg) og guldpladen. Og om sonderne stadig sender (NASA's blog).

**Tjekket i U1 (2. januar 2027):** hullerne (fælde 9), antennen på 3,7 m (NASA's side "Spacecraft"), Voyager 1 ved Titan og Voyager 2 over Neptuns nordpol (NASA's Voyager-side og PDS, søgeresultater), Jewitt og Luu 1992 (IAU Circular 5611 og NASA, søgeresultater), Eris fundet i 2005 og debatten, der endte med dværgplanet i 2006 (NASA "Eris"), Makemake fundet 31. marts 2005 og en af de klareste (NASA, søgeresultat), Haumeas form (ellipsoide) og 4 timer, mindst en halv time mellem billederne, når man leder (OSSOS). Regnet: 450 gange fuldmånen ved Neptun (10^(0,4 · 6,65) = 457) og 6 minutter til New York (6.190 km med 60.900 km/t). Oorts sky, Arrokoths farve og guldpladen mangler stadig (U2 og U3).
