# Faktatjek af Ceres' tekster (A3c)

*`/faktatjek` på siderne `ceres`, `occator` og `ahuna` i `js/data/sider/asteroider.js` (Opus xhigh, 21.-22. december 2026). Alle punkter er afgjort. C- og D-numrene står i [faktagrundlaget](fakta-asteroidebaeltet.md) afsnit 2 og 4. G-numrene er nye og står som kommentarer i koden. "Uddrag" betyder, at kun et søgeresultat er læst, ikke hele kilden.*

| Nr. | Påstand | Resultat | Kilde |
|---|---|---|---|
| G1 | Cerealia Facula er i snit ca. 6 gange så lys som resten af Ceres, og det friskeste salt er endnu lysere | OK: "average visual normal albedo of about 0.6 at a resolution of 1.3 km per pixel (six times Ceres average)", og det friskeste "probably around unity". **Rettet i forhold til prompten:** De 6 gange tæt på er altså det målte. Kun på afstand er pletterne gjort lysere (2 · (1 + 6) = 14 gange, `PLET` i `klode.js`) | Schröder m.fl. 2017, arXiv 1701.08550 (åbnet) |
| G1b | Pletterne var for lyse til mange af Dawns billeder | OK: "routinely overexposed during Survey", "overexposed in the majority of the images used for making the map" | Samme (åbnet), NASA PIA19889 (uddrag) |
| G2 | I februar 2015 så Dawn to pletter i samme krater, og ingen vidste, hvad de var | OK: "dimmer companion, which apparently lies in the same basin", billeder fra 19. februar. "Their nature was unknown" | JPL 25. februar 2015 (uddrag), NASA 10. august 2020 (åbnet) |
| G3 | Ceres er mørk, fordi overfladen er ler blandet med noget mørkt, nok især stoffer med kulstof | OK med "nok": Mg-serpentin, ler med ammonium og et mørkt stof, der ligner kulstofrige meteoritter. Magnetit er også foreslået | arXiv 2302.11685 og 2011.00157, De Sanctis m.fl. 2018 (uddrag) |
| G4 | Planet i bøgerne i over 50 år, dværgplanet i 2006, gudinde for landbrug | OK | Wikipedia "Ceres (dwarf planet)" (åbnet) |
| G5 | Skorpen: før højst ca. 30 % is, i 2024 ca. 90 % øverst | OK: tæt på 90 % is ved overfladen, mindre længere nede | Pamerleau, Sori m.fl. 2024, *Nature Astronomy* (Purdues nyhed, uddrag) |
| G6 | Energi nok til mikrober for 2,5-4 milliarder år siden, og ingen tegn på liv | OK: modeller, "does not mean that Ceres had life" | Courville m.fl. 2025, *Science Advances* (NASA's nyhed, åbnet) |
| G7 | Tyngden blev målt på Dawns radiosignal | OK: "use high precision X-band Doppler tracking and landmark tracking from optical images to measure the gravity fields of Vesta and Ceres", med NASA's antenner på Jorden (DSN). Kendte steder i billederne hjalp også, men tyngden kommer mest fra radiosignalet | Konopliv m.fl. 2011, *Space Science Reviews*, "The Dawn Gravity Investigation at Vesta and Ceres" (NASA's arkiv NTRS 20140010847, åbnet) |
| G8 | Salt sænker vands frysepunkt | OK, almindelig viden (salt på vejene) | – |
| G9 | Cerealia Facula ca. 15 km, kuplen ca. 3 km bred og 340 m høj, måske presset op af saltvand, der frøs | OK med "måske": "eruptive and/or frost-heave-like processes" | NASA/JPL 2020 (uddrag), Wikipedia "Occator" (åbnet), Scully m.fl. 2020 (uddrag) |
| G10 | Ahuna Mons er det højeste bjerg på Ceres, nok en isvulkan af salt mudder. Lyse striber af salt. Navnet er en høstfest | OK med "nok" (natriumcarbonat i striberne) | Wikipedia "Ahuna Mons" (åbnet), Ruesch m.fl. 2019 (uddrag), IAU's navneliste 15409 (uddrag) |
| G11 | Isvulkaner synker sammen på nogle hundrede millioner år. Der er fundet 22 bjerge og bakker, der kan være isvulkaner. Ahuna Mons er det ene, og de andre er fladere | OK (10⁸-10⁹ år, Sori m.fl. 2017, uddrag). Sori m.fl. 2018 fandt 32 kupler over 10 km brede og valgte forsigtigt 22 af dem ud, "which includes Ahuna Mons". **Rettet:** Teksten sagde "22 lave bakker" ud over Ahuna Mons, men Ahuna Mons er en af de 22, og nogle af de andre er også høje (National Geographic, uddrag), så de er "fladere" og ikke "lave" | Sori m.fl. 2018, *Nature Astronomy* 2, 946 (uddrag af artiklens tekst i tre søgninger, ikke åbnet: core.ac.uk og epss.ucla.edu er lukkede i miljøet), Wikipedia "Ceres" (åbnet: "22 features as strong candidates") |
| G12 | Noget tungt ca. 35 km under Ahuna Mons | OK: 32-36 km nede | Wikipedia "Ahuna Mons" (åbnet, med Ruesch m.fl. 2019) |
| G13 | I forhold til kloden ville bjerget være over 50 km højt på Jorden | OK, **regnet:** 4 / 470 · 6.371 = 54 km | – |
| – | Saltet: mest natriumcarbonat, natriumchlorid med vand, under 2 mio. år, sjap under krateret og dybe revner, saltvand ca. 40 km nede | OK (C9-C13 læst igen) | NASA 10. august 2020 (åbnet) |
| – | Dawn: slukket, i bane i mindst 20 år og med over 99 % sikkerhed i mindst 50 | OK (D5, D7 læst igen) | NASA 1. november 2018 (åbnet) |

**Undgået:** "Ceres kaster kun en tiendedel af lyset tilbage" (drejebogen) er den geometriske albedo, ikke andelen af lyset. Teksten siger "mørkegrå".
