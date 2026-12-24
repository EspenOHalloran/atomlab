# Faktagrundlag: Asteroidebæltet (bæltet, Ceres, Vesta og Dawn)

*Lavet 6. december 2026 af Opus med effort xhigh, spor Solsystemet ([prompten](prompt-asteroidebaeltet.md)). Kun dokumenter, ingen kode eller tekster til programmet endnu. Drejebogen er [drejebog-asteroidebaeltet.md](drejebog-asteroidebaeltet.md). Før en tekst kommer med i programmet, skal den stadig gennem `/faktatjek` mod denne fil. To Sonnet-hjælpeagenter fandt kilderne til ca. 60 påstande, og Opus vurderede dem og åbnede selv de vigtigste (NASA's pressemeddelelser fra 2012 og 2020, JPL's database og Dawns kort hos USGS). Tallene mærket "regnet" har vi selv regnet, og metoden står ved dem.*

**Sikkerhed:** **S** = sikker (åbnet i en primær eller officiel kilde i dag), **RS** = ret sikker (en god sekundær kilde, fx Wikipedia med henvisning, eller kun et uddrag af en officiel kilde), **U** = usikker (kun et søgeresultat, eller kilderne er uenige). **Regnet** = vores egen udregning ud fra kilder, der er S.

**Adgang (6. december 2026):** science.nasa.gov, www.nasa.gov, nssdc.gsfc.nasa.gov, ssd.jpl.nasa.gov (også Horizons' API), ssd-api.jpl.nasa.gov, naif.jpl.nasa.gov, Wikipedia, arXiv, PMC og USGS' S3 (`asc-pds-services.s3.us-west-2.amazonaws.com` og `asc-planetarynames-data.s3…`) virkede. **Robotkontrol (Cloudflare), kan ikke løses med domæner:** `sbn.psi.edu`, `sbnarchive.psi.edu` (Dawns formmodeller i PDS) og produktsiderne på `astrogeology.usgs.gov`. Det gør ikke noget: Kortene ligger på USGS' S3 med etiketter (`.lbl`), og formmodellerne ligger også hos NAIF. www.jpl.nasa.gov/news gav 403 (NASA's egne kopier af pressemeddelelserne virker).

---

## Kort fortalt
- **Bæltet er næsten tomt.** Klipper større end 1 km ligger i snit ca. 2 millioner km fra den nærmeste nabo (regnet), ca. fem gange så langt som fra Jorden til Månen. Rumsonder flyver igennem uden at styre udenom.
- **Alt i bæltet vejer kun ca. 3 % af Månen** (Pitjeva og Pitjev 2018), og Ceres alene er over en tredjedel af det.
- **Jupiter forhindrede en planet.** Jupiters tyngdekraft gjorde stenenes fart så stor, at de knustes i stedet for at klæbe sammen, og fjernede det meste af stoffet. Hullerne i bæltet (Kirkwood-hullerne) ligger, hvor en klippe går rundt om Solen i takt med Jupiter.
- **Bæltet er ikke resterne af en planet, der sprang** (Olbers' gamle idé fra 1802). Det er byggeklodser, der aldrig blev til en planet.
- **Vesta** fik et kæmpe slag på sydpolen (Rheasilvia, ca. 500 km bredt, med et bjerg på over 20 km i midten), og stumper fra Vesta falder stadig ned på Jorden: ca. 6 % af de meteoritter, man ser falde (NASA).
- **Ceres** har lyse pletter af salt (natriumkarbonat) i krateret Occator. Saltet kom op med saltvand fra et reservoir ca. 40 km nede, og noget af det kom op for under 2 millioner år siden. Der kan stadig være flydende saltvand dernede (NASA 2020).
- **Dawn** (2007-2018) var den første rumsonde i bane om to kloder ud over Jorden: først Vesta, så Ceres. Den kredser stadig om Ceres, slukket.

## 1. Bæltet

| # | Påstand | Tal og ordlyd | Kilde | Sikkerhed |
|---|---|---|---|---|
| B1 | Hvor bæltet ligger | Mellem Mars og Jupiter, kernen ca. 2,1-3,3 AU fra Solen, mellem resonanserne 4:1 og 2:1 med Jupiter (2,06-3,27 AU). NASA siger kun "between Mars and Jupiter" | Wikipedia "Asteroid belt" og "Kirkwood gap"; vores tal fra JPL (afsnit 6) | RS |
| B2 | Hele bæltets masse | (4,008 ± 0,029) · 10⁻⁴ Jordmasser ≈ 2,39 · 10²¹ kg, ca. 3 % af Månens masse (2,39/73,46 = 3,3 %) | E. V. Pitjeva og N. P. Pitjev, *Astronomy Letters* 44 (8-9), 554-566 (2018), doi:10.1134/S1063773718090050, arXiv:1811.05191 (abstract åbnet). Omregningen til kg er vores og står også i Wikipedia | S |
| B3 | Ceres' andel | Ceres alene ca. 39 %, de fire største (Ceres, Vesta, Pallas, Hygiea) ca. 62 %. Regnet: 9,38 · 10²⁰ / 2,39 · 10²¹ = 39 % | Wikipedia "Asteroid belt" | RS (tal), S (udregningen) |
| B4 | Antal større end 1 km | "The belt is estimated to contain between 1.1 and 1.9 million asteroids larger than 1 kilometer (0.6 miles) in diameter." | NASA, science.nasa.gov/solar-system/asteroids/facts/ | S |
| B5 | Antal kendte | JPL's database 6. december 2026: 1.597.502 asteroider i alt (895.910 med nummer), heraf 1.496.861 i hovedbæltet (klasserne IMB, MBA og OMB). Skriv "ca. 1,5 millioner kendte i bæltet (december 2026)" | ssd-api.jpl.nasa.gov/sbdb_query.api (forespurgt i dag) | S |
| B6 | Afstanden mellem klipperne | **Regnet:** Klipper over 1 km har i snit ca. 2,1-2,6 mio. km til den nærmeste nabo, og ca. 1,6-2,0 mio. km, hvor bæltet er tættest (2,7-2,9 AU tæt ved ekliptikken). Det er ca. 4-7 gange afstanden til Månen. Metode: de 63.984 klareste asteroider (H < 15) fra JPL viser, hvor i rummet bæltet er tæt. Tallet ganges op til NASA's 1,1-1,9 mio. over 1 km, og afstanden til nærmeste nabo er 0,554 · n^(−1/3) (tilfældigt fordelt). Wikipedia siger "ca. 965.600 km (600.000 miles)" i snit uden at sige, hvor store klipper det gælder. **Tekst:** "over en million km", eller "ca. 2 millioner km mellem klipper større end 1 km (regnet)" | Regnet (`tests`-værktøjet i drejebogen skal regne det igen); Wikipedia "Asteroid belt" | Regnet, RS |
| B7 | Rumsonder flyver igennem | Pioneer 10 var den første: ind i bæltet 15. juli 1972, ude igen ca. februar 1973, uden alvorlige skader (få små støvkorn ramte, færre end ventet). Skriv "ingen skader af betydning" | Wikipedia "Pioneer 10"; NASA (søgeresultat: "45 years ago Pioneer 10 became first spacecraft to pass through asteroid belt") | RS |
| B8 | Den første forbiflyvning | Galileo fløj forbi Gaspra 29. oktober 1991 (den første asteroide, en rumsonde besøgte) og Ida 28. august 1993, hvor den fandt Dactyl, den første måne om en asteroide | Wikipedia "951 Gaspra" og "243 Ida" | RS |
| B9 | Kirkwood-hullerne | Først bemærket af Daniel Kirkwood i 1866, som også forklarede dem med resonanser med Jupiter | Wikipedia "Kirkwood gap" | RS |
| B10 | Hvor hullerne ligger | 3:1 ved 2,50 AU, 5:2 ved 2,82 AU, 7:3 ved 2,96 AU og 2:1 ved 3,28 AU. **Regnet:** a = 5,203 AU · (q/p)^(2/3) giver 2,501, 2,824, 2,957 og 3,277 AU. I JPL's data (afsnit 6) er der 5 asteroider i 3:1-hullet mod 400-800 på hver side (pr. 0,01 AU). **3:1 er ikke det største hul** (talt 24. december 2026 i 296.006 asteroider fra JPL med H < 16,5): 3:1 er ca. 0,03 AU bredt og 5:2 ca. 0,03 AU, mens der efter 2:1 (3,28 AU) næsten ingen er fra 3,26 og ud. **Tekst:** "et af de tydeligste" | Wikipedia "Kirkwood gap"; regnet; JPL | S |
| B11 | Hvorfor der er huller | En klippe ved 2,50 AU går 3 gange rundt om Solen (3,95 år), mens Jupiter går én gang (11,86 år). Jupiter trækker i den igen og igen på de samme steder i banen, og banen bliver mere aflang. Inden for nogle få millioner år krydser den planeternes baner og bliver slynget væk (eller rammer en planet eller Solen). Forskerne forklarer det med kaos fra flere resonanser oven i hinanden, men "skub i takt" er den rigtige grundidé | Wikipedia "Kirkwood gap" ("evolve onto planet-crossing orbits within a few million years"); ordet *resonans* findes i Ordbogen (gyngen) | RS |
| B12 | Hvor lang tid | Median levetid i 3:1-resonansen ca. 2 mio. år (Gladman m.fl. 1997, *Science* 277, 197-201, kun citeret, ikke læst). **Tekst:** "nogle få millioner år" | Sekundære kilder | U (tallet), RS ("nogle få millioner år") |
| B13 | Hullerne ses ikke på et billede | De fleste baner er aflange, så asteroider krydser hullernes afstand hele tiden. Hullerne ses kun, når asteroiderne sorteres efter banens størrelse (a), ikke på et billede af, hvor de er lige nu. **Det skal 3D-billedet respektere** | Wikipedia "Kirkwood gap"; vores data | RS |
| B14 | Bæltet er tykt | Halvdelen af de klareste asteroider er mere end 0,25 AU over eller under Jordens baneplan, og 10 % mere end 0,69 AU (regnet, JPL-data). Pallas' bane hælder 35°. Bæltet er en tyk ring, ikke en flad skive som Saturns ringe | Regnet; JPL (Pallas: i = 34,9°) | S |
| B15 | Hvorfor ingen planet | Jupiter blev hurtigt tung, og dens tyngdekraft gjorde stenenes fart så stor, at de oftere knustes end klæbede sammen. Det meste blev slynget ud. Det oprindelige bælte kan have haft omkring en Jordmasse, og under 0,1 % er tilbage (modeller, usikkert). Andre modeller lader bæltet være næsten tomt fra starten (Raymond og Izidoro 2017, omtalt i arXiv:1811.07916 og flere, søgning 24. december 2026). **Tekst:** "Mange forskere tror ... Andre tror" | Wikipedia "Asteroid belt" ("shattering often outpaced accretion"); NASA: "Jupiter's gravity stopped planet formation" | RS (hovedideen), U (de tidlige tal) |
| B16 | Ikke en sprængt planet | Olbers foreslog i 1802, at Ceres og Pallas var stumper af en større planet. Bæltets lille masse og forskellene i, hvad asteroiderne er lavet af, taler imod. NASA: asteroider er "rocky, airless remnants left over from the early formation of our solar system about 4.6 billion years ago" | Wikipedia "Asteroid belt"; NASA, asteroids/facts | RS |
| B17 | Hvordan bæltet ser ud indefra | **Regnet:** En klippe på 1 km ca. 1 mio. km væk har lysstyrke ca. 9-10 (øjet ser ned til ca. 6), så fra én klippe kan man næsten aldrig se den næste med øjet. De største (Ceres, Vesta) kan nogle gange ses som en svag stjerne fra en nabo i bæltet. Siges kun forsigtigt ("næsten aldrig") | Regnet (H ≈ 18 for 1 km og albedo 0,1; m = H + 5 log₁₀(r · Δ)) | Regnet |
| B18 | Trojanerne og Hilda | Jupiter har to sværme af asteroider 60° foran og bagved sig i banen (trojanerne, 16.796 kendte, december 2026). Hilda-asteroiderne (ca. 4 AU, 3 omgange for hver 2 af Jupiters) danner en trekant, der drejer med Jupiter. **Tjekket i data:** Med Jupiter ved 122° (9. juni 2026) står trojanerne ved +30-90° og −30-90° fra Jupiter (6.708 og 4.585), og Hilda-asteroiderne længst ude ved +60°, 180° og −60° | JPL (klassen TJN og vores regning); Wikipedia "Hilda asteroid" (ikke åbnet, men data viser det) | S (data), RS (ordene) |

## 2. Ceres

| # | Påstand | Tal og ordlyd | Kilde | Sikkerhed |
|---|---|---|---|---|
| C1 | Opdaget | 1. januar 1801 af Giuseppe Piazzi i Palermo. Den første asteroide, der blev fundet. Kaldt en planet i over et halvt århundrede, en dværgplanet siden 24. august 2006 | NASA "Ceres Facts"; Wikipedia | S |
| C2 | Størrelse | Middeldiameter ca. 940 km (939,4 km, Dawn). **Målt i Dawns højdekort:** radius ca. 482 km ved ækvator og ca. 447-449 km ved polerne, altså lidt fladtrykt (Park m.fl.: 965 × 961 × 891 km, ikke læst). NASA siger radius 476 km. **Tekst:** "ca. 940 km bred" | Wikipedia; NASA "Ceres Facts"; USGS-kortet (afsnit 5) | S |
| C3 | Masse og tyngde | 9,38 · 10²⁰ kg, tæthed 2,16 g/cm³, tyngden på overfladen ca. 0,28 m/s² (ca. 1/35 af Jordens) | Wikipedia (Dawn) | RS |
| C4 | Døgn, år og afstand | Drejer på ca. 9 timer og 4 minutter, et år er ca. 4,6 jordår, middelafstand 2,77 AU (JPL: a = 2,766) | NASA "Ceres Facts" ("9 hours", "4.6 Earth years"); JPL | S |
| C5 | Største i bæltet | "Dwarf planet Ceres is the largest object in the asteroid belt between Mars and Jupiter." Den eneste dværgplanet i bæltet og den eneste, hvis bane ligger inden for Neptuns. *Ikke* "den eneste i det indre solsystem" (står ikke i kilderne) | NASA "Ceres"; Wikipedia | S |
| C6 | Mørk | Geometrisk albedo ca. 0,09-0,10. "Mørk som asfalt" står ikke i NASA's tekst: skriv "mørk som kul" kun som vores sammenligning, eller "mørkegrå" | Wikipedia (0,097 ± 0,007) | RS |
| C7 | Vand | Ca. en fjerdedel af massen kan være vandis, og skorpen er højst ca. 30 % is. NASA: Ceres har "something a lot of other planets don't: water", nok en kappe af is | Wikipedia; NASA "Ceres Facts" | RS |
| C8 | Occator | Ca. 92 km bredt (NASA/JPL 10. august 2020: "57-mile-wide (92-kilometer-wide)"). Dybden er ca. 3 km i Wikipedia (ikke 4). **Målt i højdekortet:** fra randen (11,5 km over 470 km-kuglen) ned til bunden (6,4 km) er der ca. 5 km. Skriv "flere km dybt" | NASA 2020; Wikipedia "Occator"; USGS-kortet | S (bredde), RS (dybde) |
| C9 | Occators alder | Ca. 20 millioner år ("the crater-forming impact about 20 million years ago", NASA 2020). Andre tal: 20-24,5 mio. år (Neesemann m.fl. 2019) | NASA 2020 (åbnet) | S |
| C10 | De lyse pletter | Cerealia Facula i midten (IAU: 14 km, på en kuppel, Cerealia Tholus, 3,2 km) og Vinalia Faculae (19 km). "Deposits made mostly of sodium carbonate" (natriumkarbonat, det samme stof som soda). Pletterne lyser ikke selv: De kaster mange gange mere sollys tilbage end resten af Ceres (albedotal ikke fundet sikkert, kun et søgeresultat med 0,4-0,5 mod 0,09). **Tekst:** "flere gange så lyse som resten" | NASA 2020; De Sanctis m.fl. 2016, *Nature* 536, 54-57 (abstract via søgning); IAU's navneliste | S (salt), U (albedotal) |
| C11 | Saltvandet | "The liquid came from a deep reservoir of brine, or salt-enriched water … about 25 miles (40 kilometers) deep and hundreds of miles wide." Artiklen (Raymond m.fl. 2020, *Nature Astronomy*, og Scully m.fl. 2020 i PMC) siger ca. 35 km ved bunden af skorpen | NASA 2020 (åbnet); PMC 7417532 | S |
| C12 | Hvor nyt | "The bright regions are young – some less than 2 million years old; … the geologic activity driving these deposits could be ongoing." Salt med vand i (natriumchlorid med vand og ammoniumchlorid, i Cerealia Facula) mister vandet "within hundreds of years" (en artikel i *Nature Communications* siger "tens of years", søgeresultat 24. december 2026, så skriv "højst nogle hundrede år"), men har det stadig, så væsken kom op "very recently". Det er "evidence both for the presence of liquid below the region". **Tekst:** "Der kan stadig være flydende saltvand dernede" (ikke "der er") | NASA 2020 (åbnet) | S |
| C13 | Hvordan saltet kom op | Det meste salt i Cerealia Facula kom fra et sjapet lag lige under overfladen, smeltet af varmen fra slaget for ca. 20 mio. år siden. Slaget lavede også revner, der kan nå ned til det dybe reservoir, så saltvand kan blive ved med at sive op (Carol Raymond, NASA 2020) | NASA 2020 (åbnet) | S |
| C14 | Ahuna Mons | Et ensomt bjerg, ca. 4 km højt i snit (ca. 5 km på den stejleste side) og ca. 17-20 km bredt ved foden. Nok en isvulkan (kryovulkan) af saltholdig is og mudder. Seneste aktivitet inden for ca. 210 ± 30 mio. år (Ruesch m.fl. 2016, *Science* 353, aaf4286, kun abstract). **Målt i højdekortet:** ca. 5,5 km over omegnen langs 10,5° S. **Tekst:** "ca. 4 km højt" | Wikipedia "Ahuna Mons"; Ruesch m.fl. 2016 (søgning); USGS-kortet | RS |
| C15 | Solen fra Ceres | **Regnet:** Solen er ca. 0,19° bred (2,77 gange mindre end hos os) og giver ca. 13 % af lyset hos os (1/2,77²) | Regnet | Regnet |

## 3. Vesta

| # | Påstand | Tal og ordlyd | Kilde | Sikkerhed |
|---|---|---|---|---|
| V1 | Opdaget | "Vesta was discovered at Bremen, Germany, on Mar. 29, 1807 by Heinrich Wilhelm Olbers." | NASA "4 Vesta" | S |
| V2 | Størrelse | Middeldiameter ca. 523 km (522,77 km). **Målt i Dawns højdekort:** radius 265-291 km ved ækvator, ca. 233 km ved nordpolen og ca. 225 km ved sydpolen, og ned til ca. 213 km i bunden af Rheasilvia. Russell m.fl. 2012: 572,6 × 557,2 × 446,4 km (ikke læst, men passer med kortet). **Tekst:** "ca. 525 km bred, men skæv" | Wikipedia; USGS-kortet | S |
| V3 | Masse | Ca. 2,59 · 10²⁰ kg, tæthed ca. 3,46 g/cm³, den næsttungeste i bæltet. NASA siger "almost 9% of the total mass of all asteroids", men med Pitjeva og Pitjevs masse (B2) er det ca. 11 %. **Skriv ingen procent for Vesta** | Wikipedia; NASA "4 Vesta" | RS |
| V4 | Den klareste | "Vesta is the brightest asteroid visible from Earth", "occasionally visible to the naked eye from dark skies". At den er den *eneste*, der kan ses med det blotte øje, er ikke fundet: skriv "den eneste, man nogle gange kan se uden kikkert" kun, hvis en kilde findes, ellers "kan nogle gange ses uden kikkert" | Wikipedia | RS |
| V5 | Døgn, år og afstand | Drejer på 5,342 timer, middelafstand 2,36 AU (JPL: 2,361), et år ca. 3,63 jordår | Wikipedia; JPL | S |
| V6 | Rheasilvia | "About 310 miles (500 kilometers) wide – some 95 percent of the asteroid's mean diameter." Wikipedia: 505 km. **Fælde:** IAU's navneliste siger 450 km (afsnit 5). **Tekst:** "ca. 500 km, næsten lige så bredt som Vesta selv" | NASA "4 Vesta" (åbnet af hjælpeagenten); Wikipedia "Rheasilvia" | S |
| V7 | Toppen | Bjerget midt i Rheasilvia er ca. 20-25 km højt fra sin fod (Wikipedia), 22 km (Schenk m.fl., LPSC 2012), ca. 20 km (UCLA's Dawn-hold) og 23 km over den laveste del af bunden. Det hører til de højeste bjerge i Solsystemet. Mount Everest er 8,8 km, så det er ca. 2½ gang så højt. **Målt i højdekortet:** toppen er radius 240,7 km, bunden ned til 212,7 km. **Tekst:** "over 20 km højt, mere end dobbelt så højt som Mount Everest" | Schenk m.fl. 2012, *Science* 336, 694-697 (doi:10.1126/science.1223272, kun abstract og citater); Wikipedia; USGS-kortet | RS |
| V8 | Alder | Rheasilvia ca. 1 milliard år og Veneneia (under den) ca. 2 milliarder år (NASA 2012: "created the basin Veneneia approximately 2 billion years ago and the Rheasilvia basin about 1 billion years ago"). Talt med kratere, så usikkert | NASA, pressemeddelelse 12-153, 10. maj 2012 (åbnet) | S (at NASA siger det), RS (tallet) |
| V9 | Veneneia | Ca. 400 km bred, ældre og delvist dækket af Rheasilvia | NASA "4 Vesta"; Wikipedia | S |
| V10 | Meteoritter fra Vesta | HED-meteoritterne kommer fra Vesta. Dawn bekræftede det: "These objects account for about 6 percent of all meteorites seen falling on Earth. This makes the asteroid one of the largest single sources for Earth's meteorites." Det var første gang, en rumsonde besøgte kilden til prøver, man allerede havde på Jorden. **Tekst:** "ca. 6 % af de meteoritter, man ser falde ned" (ikke "som findes") | NASA 12-153, 2012 (åbnet) | S |
| V11 | Lag og jernkerne | Vesta er delt i skorpe, kappe og en jernkerne med en radius på ca. 110 km, dannet for ca. 4,56 milliarder år siden. "A layered, planetary building block with an iron core – the only one known to survive the earliest days of the solar system." Måske et hav af smeltet sten i begyndelsen. Kaldes en protoplanet | NASA 12-153, 2012 (åbnet) | S |
| V12 | Slaget slyngede stumper ud | Slaget, der lavede Rheasilvia, fjernede ca. 1 % af Vestas rumfang (NASA siger masse). Stumperne blev til Vesta-familien (vestoiderne) og HED-meteoritterne | Wikipedia "Rheasilvia"; NASA "4 Vesta" | RS |
| V13 | Furerne om ækvator | Divalia Fossae: den største fure er ca. 465 km lang, op til 22 km bred og ca. 5 km dyb. Nok dannet af slagene ved sydpolen (Rheasilvia, de nordlige Saturnalia Fossae nok af Veneneia), men det diskuteres | arXiv:2303.14955 (PDF læst af hjælpeagenten); Wikipedia | RS |
| V14 | Snemanden | Tre kratere i række på den nordlige halvkugle: Marcia (68 km), Calpurnia (50 km) og Minucia (23 km) | Wikipedia; IAU's navneliste | S |
| V15 | Nordpolen lå i mørke | "When Dawn arrived in July 2011, Vesta's north pole was in darkness. After more than a year at Vesta, the sunlight has now made it to Vesta's north pole." I marts 2012 lå ca. den øverste tredjedel af den nordlige halvkugle i skygge. **Målt:** USGS' mosaik er næsten sort nord for ca. 70° N | NASA/JPL PIA15676 og PIA15795 (søgning); USGS-mosaikken (afsnit 5) | RS (NASA), S (kortet) |
| V16 | Solen fra Vesta | **Regnet:** ca. 0,23° bred og ca. 18 % af lyset hos os (1/2,36²) | Regnet | Regnet |

## 4. Rumsonderne

| # | Påstand | Tal og ordlyd | Kilde | Sikkerhed |
|---|---|---|---|---|
| D1 | Dawn opsendt | 27. september 2007 | NASA, mission/dawn | S |
| D2 | Forbi Mars | Februar 2009 (17. februar, 18. februar UTC) | Wikipedia | RS |
| D3 | Ved Vesta | I bane 16. juli 2011, forlod Vesta 5. september 2012 (UTC). Næsten et år ved Vesta | Wikipedia; NASA 2012 | RS |
| D4 | Ved Ceres | I bane 6. marts 2015 | Wikipedia | RS |
| D5 | Slutningen | NASA meddelte 1. november 2018, at Dawn var løbet tør for hydrazin, som holdt den vendt rigtigt (ikke xenon til ionmotoren). Den svarede ikke 31. oktober og 1. november | NASA, "NASA's Dawn Mission to Asteroid Belt Comes to End" (åbnet af hjælpeagenten) | S |
| D6 | Rekorderne | "The first to visit a dwarf planet and go into orbit around two destinations beyond Earth." | NASA, mission/dawn | S |
| D7 | Stadig i bane | Dawn "will remain in orbit for at least 20 years", og "more than 99 percent confidence the orbit will last for at least 50 years". Den er slukket | NASA 2018 | S |
| D8 | Lavest over Ceres | Under 35 km over overfladen i 2018 ("less than 22 miles (35 kilometers)") | NASA 2020 (åbnet) | S |
| D9 | Ionmotoren | Xenon. Fuld kraft i fire døgn for at nå fra 0 til ca. 100 km/t, men i alt ændrede den farten med ca. 11,5 km/s. Kun Wikipedia: **ikke i turen**, kun i "Vil du vide mere?" med "ca." | Wikipedia "Dawn (spacecraft)" | RS |
| D10 | Kameraet | Framing Camera bygget af Max-Planck-Institut für Sonnensystemforschung og DLR (Tyskland). Billederne krediteres NASA/JPL-Caltech/UCLA/MPS/DLR/IDA | Wikipedia; USGS' etiketter | S |
| D11 | Dawns vej | Horizons (JPL) har Dawns plads (`-203`) fra 28. september 2007 til 30. oktober 2018, tjekket i dag: 1,00 AU ved start, ca. 2,27 AU ved Vesta i 2011, ca. 2,95 AU ved Ceres i 2015 | ssd.jpl.nasa.gov/api/horizons.api | S |
| P1 | Psyche opsendt | 13. oktober 2023 med en Falcon Heavy | Wikipedia; NASA | S |
| P2 | Psyche forbi Mars | 15. maj 2026, som planlagt (ca. 4.600 km over Mars) | Wikipedia (NASA's nyhed ikke åbnet) | RS |
| P3 | Psyche fremme | "To begin exploring asteroid Psyche by August 2029" | NASA, mission/psyche | S |
| P4 | Asteroiden Psyche | Ca. 278 × 238 × 171 km (Shepard m.fl. 2021), tæthed ca. 4 g/cm³. Nok rig på metal ("high metal content", NASA). Man har troet, den var den blottede kerne af en klode, der aldrig blev færdig, men målinger siden 2020 har sået tvivl. **Tekst:** "måske" og "det finder Psyche ud af i 2029" | Wikipedia "16 Psyche"; NASA | RS |
| L1 | Lucy | Opsendt 16. oktober 2021. Forbi Dinkinesh 1. november 2023 (fandt en lille måne, Selam, som er to klumper, der rører hinanden), forbi Donaldjohanson i bæltet 20. april 2025, ved trojanerne fra august 2027 (Eurybates) til 2. marts 2033 (Patroclus og Menoetius) | Wikipedia "Lucy (spacecraft)" | RS |

## 5. Kortene og formerne fra Dawn (tjekket med `curl` og målt i dag)

| Klode | Hvad | Fil | Format | Kan hentes? |
|---|---|---|---|---|
| Ceres | Højder | `mosaic/Ceres_Dawn_FC_HAMO_DTM_DLR_Global_60ppd_Oct2016.tif` (467 MB) på `asc-pds-services.s3.us-west-2.amazonaws.com` | 21600 × 10800, 16 bit med fortegn, **meter over en kugle på 470 km**, 0-360° Ø med 180° i midten, planetocentrisk, Positive East, ca. 137 m pr. punkt. Ukomprimeret, én række pr. strimmel, så rækker kan hentes med `Range` | Ja |
| Ceres | Polerne | `…_Npole_127mpp_Oct2016.tif` og `…_Spole_…` (ca. 250 MB hver) | 127 m pr. punkt, polar stereografisk | Ja |
| Ceres | Billedet | `mosaic/Ceres_Dawn_FC_DLR_global_20ppd_Oct2015.tif` (27 MB, 400 m pr. punkt, 8 bit, 0-360° Ø) og `wms_basemaps/asteroid_belt/Ceres/Ceres_Dawn_FC_DLR_global_59ppd_Feb2016.tif` (192 MB, ca. 140 m) | Gråtoner. Sydpolen mangler i 2015-udgaven syd for ca. 82° S (2016-udgaven og polkortene udfylder) | Ja |
| Vesta | Højder | `mosaic/Vesta_Dawn_HAMO_DTM_DLR_Global_48ppd.tif` (597 MB) | 17280 × 8640, 32 bit flydende, **radius i meter (ikke højde)**, −180° til 180° Ø, ca. 93 m pr. punkt, ukomprimeret | Ja |
| Vesta | Billedet | `mosaic/Vesta_Dawn_FC_HAMO_Mosaic_Global_74ppd.tif` (357 MB, 60 m pr. punkt, −180-180°) og `wms_basemaps/asteroid_belt/Vesta/Vesta_global.iau.clon180.DLR.tif` (fliser, komprimeret) og polkortene `…/north_pole/` og `…/south_pole/` | Gråtoner. **Næsten sort nord for ca. 70° N** (nordpolen lå i mørke, V15) | Ja |
| Begge | Formmodeller (til kontrol) | NAIF: `naif.jpl.nasa.gov/pub/naif/pds/data/dawn-m_a-spice-6-v1.0/dawnsp_1000/data/dsk/` med `dawn_ceres_grv_icq0256_v2.bds` og `dawn_vesta_grv_icq0256_v1.bds` (29 MB hver, JPL's Gravity Team, Vesta fra 2022) | SPICE DSK (læses med Python-pakken `spiceypy`) | Ja |
| Begge | Navne | `asc-planetarynames-data.s3.us-west-2.amazonaws.com/VESTA_nomenclature_center_pts.zip` og `CERES_…` (IAU, "Vesta 2015 IAU IAG" og "Ceres 2015 IAU IAG") | Shapefil med DBF (østlig længde) | Ja |
| Bæltet | Banerne | `ssd-api.jpl.nasa.gov/sbdb_query.api` (felterne a, e, i, om, w, ma, epoch, H, diameter, albedo; klasserne IMB, MBA, OMB og TJN) | JSON. Epoken for næsten alle er JD 2461200,5 (9. juni 2026). H < 15: 63.995 i bæltet og 11.652 trojanere (ca. 6 + 1 MB JSON) | Ja |
| Dawn | Vejen | `ssd.jpl.nasa.gov/api/horizons.api` med `COMMAND='-203'`, `CENTER='500@10'`, vektorer i ekliptikken | Tekst/CSV | Ja |

**Koordinaterne er tjekket:**
- **Vesta:** Kortet bruger IAU's system fra 2015 (det, hvor krateret Claudia ligger ved 146° Ø, også kaldet "Claudia double-prime"). Tjek: Marcia (8,98° N, 339,55° Ø i navnelisten) er en fordybning på ca. 7,3 km i kortet præcis dér, men ikke ved 189,5° Ø (hvor den ville ligge i Dawn-holdets gamle Claudia-system). **Fælde:** Ældre kort og artikler fra 2011-2013 bruger det gamle system, 150° forskudt.
- **Ceres:** Occator (19,82° N, 239,34° Ø) er en fordybning i kortet (midten ca. 2,6 km under omegnen, randen ca. 5 km over bunden), og Ahuna Mons (10,48° S, 316,2° Ø) rager ca. 5,5 km op. 180° væk er der intet.

**Licens og kreditering:** Dawns billeder og kort er NASA PDS-data (offentlige). Krediteres "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA" og kortene "DLR (Roatsch, Preusker m.fl.) via USGS". JPL beder om kreditering: "NASA/JPL Solar System Dynamics. Data retrieved on 2026 December 6. (SBDB Query API). https://ssd.jpl.nasa.gov".

## 6. Bæltet i JPL's tal (regnet 6. december 2026)
*De 63.984 asteroider i hovedbæltet med H < 15 og epoken JD 2461200,5, Keplers ligning uden planeternes træk. Værktøjet laves i byggetrin A1 og skal give de samme tal.*

- **Afstand fra Solen lige nu:** 1 % inden for 1,88 AU, 5 % inden for 2,10 AU, halvdelen inden for 2,85 AU, 95 % inden for 3,57 AU. **Højde over Jordens baneplan:** halvdelen over 0,25 AU, 10 % over 0,69 AU.
- **Kirkwood-hullerne i a (pr. 0,01 AU):** 3:1 ved 2,50 AU: 5 (mod 422 og 777 på hver side). 5:2 ved 2,82 AU: 20 (mod 623 og 272). 7:3 ved 2,96 AU: 143 (mod 236 og 899, svagere). 2:1 ved 3,28 AU: 7 (mod 1.187 indenfor og 39 udenfor, bæltets ydre kant). 4:1 ved 2,06 AU: 0 (indre kant).
- **Tætheden** (antal med H < 15 pr. AU³ i en skive |z| < 0,05 AU): størst ved 2,8-2,9 AU (ca. 4.400) og 2,7-2,8 AU (ca. 4.200), mindst ved kanterne (ca. 1.700 ved 3,2-3,3 AU).
- **Afstanden til nærmeste nabo for klipper over 1 km** (NASA's 1,1-1,9 mio.): 1,6-2,0 mio. km, hvor bæltet er tættest, 2,1-2,6 mio. km i snit (afsnit 1, B6).
- **Kuglen af hele bæltet** (til trinet "Saml dem alle"): 2,39 · 10²¹ kg. Ceres fylder 4,3 · 10¹⁷ m³ og Vesta 7,5 · 10¹⁶ m³. Resten (1,19 · 10²¹ kg) med en tæthed på 2-3 g/cm³ fylder 4,0-6,0 · 10¹⁷ m³. I alt 0,9-1,1 · 10¹⁸ m³ giver en kugle, der er **ca. 1.200-1.300 km bred**, ca. en tredjedel af Månens 3.474 km. **Tekst:** "en kugle ca. en tredjedel så bred som Månen" (regnet, og "tætheden er et skøn" i "Ærligt talt").

## 7. Ordene
- **Findes:** Asteroidebælte (teksten passer: "langt imellem", "mindre end Månen"), Dværgplanet (nævner Ceres), Resonans (gyngen), Nedslagskrater, Isvulkan og Sublimation.
- **Nye (højst ét pr. trin):** **Meteorit** ("En sten fra rummet, der er faldet ned på Jorden. Lysstriben på himlen er en meteor. De fleste meteoritter er stumper af asteroider, og nogle kommer fra Vesta, Månen og Mars.", faktatjekkes i A4: Mars- og Månemeteoritter findes, Wikipedia "Meteorite"). **Asteroide** kun, hvis teksten bruger ordet alene ("En klippeklode, der går rundt om Solen, fra nogle meter til ca. 500 km. De fleste er i asteroidebæltet."). **Protoplanet** og **Kirkwood-huller** kun i "Vil du vide mere?", ikke i Ordbogen.

## 8. Fælder fundet i dag (står også i [fakta-faelder/solsystemet.md](erfaringer/fakta-faelder/solsystemet.md))
- Rheasilvia er 500-505 km i NASA og artiklerne, men 450 km i IAU's navneliste.
- Vestas kort findes i to længdesystemer, 150° fra hinanden (det gamle Claudia og IAU 2015). Tjek med et navngivet krater.
- Vestas højdekort hos USGS er radius, Ceres' er højde over en kugle på 470 km.
- Kirkwood-hullerne ses ikke på et billede af, hvor asteroiderne er nu, kun når de sorteres efter banens størrelse.
- "Ca. 1 million km mellem asteroiderne" siger ikke, hvor store klipper det gælder. Sig det, eller brug vores udregning for klipper over 1 km.
- HED: ca. 6 % af de meteoritter, man **ser falde**, ikke af alle, der findes.
- Dawns bane holder "mindst 20 år" og med over 99 % sikkerhed mindst 50 år (ikke "95 % i 20 år").
- Occator er ca. 3 km dyb i Wikipedia, ikke 4. Fra randens top til bunden er der ca. 5 km.
- Psyche er "måske" en jernkerne. Tætheden er ca. 4 g/cm³ (ikke 7-8 som jern), så den er ikke rent metal.
- Ceres er ikke "den eneste dværgplanet i det indre solsystem" i kilderne. Skriv "den eneste i asteroidebæltet".

## 9. Faktatjek af A1's tekster (7. december 2026)
*`/faktatjek` på `js/data/sider/asteroider.js` og overblikkets "Ærligt talt" (Opus xhigh). Påstandene med et nummer ovenfor er tjekket mod dette grundlag. Fem nye påstande er tjekket med søgning (kun søgeresultater med uddrag, ikke åbnet i fuld længde).*

| Påstand | Resultat | Kilde |
|---|---|---|
| Inderst flest lyse stenasteroider (S), yderst flest mørke med kulstof (C) | **Rettet:** gælder især de store. Blandt de små er det mere blandet (DeMeo og Carry 2013). Teksten siger nu "blandt de store … blandt de små er det mere blandet" | arXiv 1506.04805, 1408.2787, 2403.18553 (Gradie og Tedesco 1982 er den klassiske kilde) |
| Daniel Kirkwood var amerikansk astronom og så hullerne i 1866 og forklarede dem selv med Jupiter | OK (Britannica siger "omkring 1860", de fleste 1866) | Wikipedia "Daniel Kirkwood" og "Kirkwood gap", Britannica |
| De fleste sten fra rummet, der falder ned, er stumper af asteroider | OK: 99,8 % af de over 50.000 fundne meteoritter kommer fra asteroider | NASA, science.nasa.gov/solar-system/meteors-meteorites/facts/ |
| Prikkerne (H under 15) er alle ca. 2 km brede eller større | OK, **regnet:** D = 1.329 km · 10^(−H/5) / √p. H = 15 giver 2,0 km med p = 0,45 og 3,0 km med p = 0,2 | Formlen: CNEOS (JPL) og NASA's NEO Properties |
| Ingen rumsonde er ramt af noget af betydning i bæltet | OK: Pioneer 10 og 11, Voyager 1 og 2, Galileo, Ulysses, Cassini, New Horizons og Juno er fløjet igennem, kun ramt af støvkorn. Ingen kilde om skader | NASA (Pioneer 10 crosses the asteroid belt), Scientific American |

**Tallene i afsnit 6 fra værktøjet** (`lav_asteroider.py`, 63.995 i bæltet, epoken): afstanden 1 % 1,90, 5 % 2,12, 50 % 2,88 og 95 % 3,62 AU (afsnit 6 sagde 1,88, 2,10, 2,85 og 3,57 AU fra et lidt andet udtræk), højden 0,25 og 0,69 AU (samme). Hullerne (antal i 0,01 AU om resonansen, naboerne 0,03-0,08 AU væk): 3:1 3 (343 og 714), 5:2 21 (654 og 278), 7:3 226 (271 og 707), 2:1 7 (658 indenfor). Ingen af tallene står i teksterne, så de små forskelle betyder intet.

## 10. Faktatjek af A2's tekster (7. december 2026)
*`/faktatjek` på stedet "Inde i bæltet" i `js/data/sider/asteroider.js`, tælleren og mærket (Opus xhigh). Alle tal kommer fra afsnit 1 og 6 eller er regnet her (metoden står ved dem). Ingen nye kilder var nødvendige.*

| Påstand | Resultat | Kilde eller udregning |
|---|---|---|
| Klipper over 1 km ligger i snit ca. 2 mio. km fra hinanden, ca. fem gange så langt som til Månen | OK (2,0 mio. / 384.400 km = 5,2) | B6 (regnet) |
| Nærfeltet: 0,03 klipper over 1 km pr. (mio. km)³, en terning på ca. 3 mio. km pr. klippe, nærmeste nabo ca. 1,8 mio. km | OK: (1/0,03)^(1/3) = 3,2 mio. km, 0,554 · 0,03^(-1/3) = 1,78 mio. km. Feltet med frø 20 har 1,85 i middel | B6, afsnit 6, `js/data/asteroider/klipper.js` (testen) |
| "Næste klippe: 2,3 mio. km (kan ikke ses)" | OK: Klippen er 3 km (H = 15,3 med albedo 0,15) og får lysstyrken m ≈ 8,5 set fra 2,34 mio. km (øjet ser ned til ca. 6) | Regnet med H-G (G = 0,15), B17 |
| En klippe på 1 km kan kun ses inden for nogle hundrede tusind km | **Rettet** fra "100.000-250.000 km": Med albedo 0,15 er grænsen ca. 90.000-250.000 km (fasevinkel 60-0°), men lysere klipper og et mørkere syn i rummet (ingen luft) skubber den ud. Teksten siger nu "nogle hundrede tusind km" | Regnet, B17 |
| Fra nogle steder i bæltet kan Ceres og Vesta ses som svage stjerner | OK: m under 6 inden for ca. 1,2 AU fra Ceres (H = 3,3) eller Vesta (H = 3,2) | Regnet, B17 (RS) |
| "Ingen kender banerne for de små klipper" | **Fjernet:** JPL kender ca. 1,5 mio. baner i bæltet, også mange over 1 km. Det rigtige er, at vi kun tegner de ca. 64.000 klareste med deres baner, og at klipperne tæt på er vores | B5 |
| Klippen drejer meget hurtigere, end den ville | OK: I spillet en omgang på 1-2,5 minutter. Klipper over ca. 200 m drejer næsten aldrig hurtigere end ca. 2,2 timer | Pravec og Harris (2000), "spin barrier" (kun som grænse, ikke i teksten) |
| Pioneer 10 var den første, der fløj gennem bæltet (1972) | OK | B7 |

## 11. Faktatjek af A3b's tekster (21. december 2026)
Står i [fakta-asteroidebaeltet-vesta.md](fakta-asteroidebaeltet-vesta.md) (F1-F9). **V11 er forældet:** Vestas jernkerne er meget mindre end ca. 220 km på tværs, eller der er ingen (Park m.fl. 2025). Brug F3 i A4's tekster.

## 12. Faktatjek af A3c's tekster (21.-22. december 2026)
Står i [fakta-asteroidebaeltet-ceres.md](fakta-asteroidebaeltet-ceres.md) (G1-G13).
