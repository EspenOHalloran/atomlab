# Erfaringer: det, der virker, og det, der ikke virker

*Delt op i mindre filer 6. november 2026, så en ny session ikke skal læse det hele (filen var ca. 110 KB, ca. 50.000 tokens). Intet er slettet. Denne fil er nu kun en oversigt.*

Erfaringerne skal gøre os mere præcise og hurtigere. De har tre dele:
1. **Tjeklister**, som bruges, mens man arbejder: [docs/tjeklister/](tjeklister/).
2. **Rodårsager:** hvorfor fejlene opstod.
3. **Konkrete erfaringer:** det, der virker, og faldgruberne, sorteret efter emne.

Når noget går galt eller virker særlig godt, skrives det ind med det samme: kort, konkret og med det, vi gjorde ved det. Får en fejl en ny rodårsag, skal den også ind i en tjekliste. Nye erfaringer skrives ind under det emne, de hører til (lav en ny fil, hvis intet passer, og sæt den ind i listen her), ikke som et nyt afsnit pr. opgave.

**Rammer du en merge-konflikt i denne fil** (en anden session har skrevet i den gamle, store udgave): Flyt din nye tekst over i den fil nedenfor, hvor emnet hører til, og behold denne oversigt.

## 1. Tjeklisterne ([docs/tjeklister/](tjeklister/))
| Tjekliste | Hvornår |
|---|---|
| [A. Før et stykke arbejde er færdigt](tjeklister/a-foer-faerdig.md) | Altid før commit og push (`/faerdig`). |
| [B. Ny eller ændret tekst med fakta](tjeklister/b-fakta.md) | Før en tekst med tal, datoer, forklaringer eller citater skrives (`/faktatjek`). |
| [C. Ny regel, beregning eller spillogik](tjeklister/c-regler-og-spillogik.md) | Før en ny regel eller ny spillogik bygges. |
| [D. Ny del (skærm), eller ændring i start og stop](tjeklister/d-ny-del.md) | Før en ny skærm, et nyt fænomen, nye knapper eller kontakter. |
| [E. Ny animation, effekt, grafik, kamera eller fælles funktion](tjeklister/e-animation-grafik-kamera.md), med [E2. Kort og landskaber](tjeklister/e2-kort-og-landskaber.md) og [E3. Shadere, lys og skygger](tjeklister/e3-shadere-lys-skygger.md) | Før ny grafik, shadere, kort, kamerastop, flyvninger eller en ny fælles funktion. |
| [F. Tests](tjeklister/f-tests.md) | Før nye tests skrives, eller når en test fejler. |

## 2. Rodårsager og fælder
- [Rodårsager](erfaringer/rodaarsager.md): tabellen over, hvorfor fejlene opstod, og hvilken tjekliste der fanger dem.
- [Rodårsager: tests, testværktøj og skærmbilleder](erfaringer/rodaarsager-tests.md): resten af tabellen (delt ud 6. december 2026).
- [Rodårsager: 3D, grafik, skygger og ydelse](erfaringer/rodaarsager-grafik.md): rækkerne fra december om kameraet, målingerne, værnene og skyggerne (delt ud 14. december 2026).
- [Kendte fælder i fakta](erfaringer/fakta-faelder.md): populære påstande, der er forkerte eller for skarpe. Læses ved alle tekster med fakta.
- [Kendte fælder i fakta: Liv](erfaringer/fakta-faelder-liv.md): DNA, livets begyndelse og månerne med mulige betingelser for liv. Læses sammen med den forrige.
- [Kendte fælder i fakta: Videnskabsfolkene](erfaringer/fakta-faelder-videnskabsfolk.md): videnskabsfolk, bogsider og rettigheder. Læses sammen med den forrige. Einstein, Rømer, Newton, Ørsted og Bohr står i [del 2](erfaringer/fakta-faelder-videnskabsfolk-2.md).

## 3. Konkrete erfaringer ([docs/erfaringer/](erfaringer/))
| Emne | Indhold |
|---|---|
| [Arbejdsmåde, der virker](erfaringer/arbejdsmaade.md) | Mål i stedet for at gætte, faktatjek og kodereview med agenter, testadgangen, skærmbilleder, hjælpeagenter. |
| [Gåderne](erfaringer/gaader.md) | Skinnen, scenerne, kerner af kugler, billeder af et kort glimt. |
| [Faldgruber: kamera og layout](erfaringer/kamera-og-layout.md) | Kamera, layout, links i teksterne, dansk sortering, citater, testtal. |
| [Faldgruber: tid, timere og tilstand](erfaringer/tid-timere-tilstand.md) | Pause, `dt`, timere, tilstand ved skærmskift. |
| [Faldgruber: tests og værktøjer](erfaringer/tests-og-vaerktoejer.md) | Playwright, `koer-alle.mjs`, ventetider, processer. Også "Testsamlingen". |
| [Faldgruber: testværktøjet](erfaringer/testvaerktoejet.md) | `koer-alle.mjs` og `--ændret`: hvilke tests der vælges (style.css, index.html, hjælpedialogerne og `ALLE`). |
| [Faldgruber: tests under belastning](erfaringer/tests-under-belastning.md) | Tests, der kun fejler, når maskinen er travl: hvordan de genskabes, og hvad der var galt (spiltid mod rigtig tid, `polling`, sider, der ikke lukkes). De nyeste (fra 24. december 2026) står i [tests-under-belastning-3.md](erfaringer/tests-under-belastning-3.md). De ældste punkter står i [tests-under-belastning-okt-nov.md](erfaringer/tests-under-belastning-okt-nov.md). |
| [Planeter og måner](erfaringer/planeter-og-maaner.md) | Billeder, højdekort, net, luft, skyer, Phobos og Deimos. |
| [Asteroidebæltet](erfaringer/asteroider.md) | SwiftShaders unøjagtige sin og cos, trojanerne i takt med Jupiter, lysstyrken for mange prikker, spor af prikker, 16 bit i banefilen. |
| [Jupiter](erfaringer/jupiter.md) | Kortet (OPAL og Cassini), vindene, pletten, månerne og skyggerne. |
| [Venus](erfaringer/venus.md) | Magellans kort: huller med mørke kanter, sømme, springet ved 180°, tifffile i stedet for rasterio og drejningen efter datoen mod Horizons. Akatsukis skyer (DARTS i PDS4), FITS uden astropy, vindene målt med krydskorrelation og et kort af skyer, der flytter sig. V3: .cub-filer i fliser (brug tif-filen), 225 m-kortet række for række, lysstyrken mellem to radarkort, gløden gennem skyerne i jordens retninger, datoen vælger lyset ved et sted og flyvninger i tests. Flybyen og turen ned (V5): en kuppel om kameraet farver panelerne, en tur i to flyvninger og datoen, `bane` lodret ned. Turen ned efter feedback: billeder hele vejen, trin og søjle, rejsens bløde tid og telefonen på langs. |
| [Mars fra kredsløb](erfaringer/mars-kloden.md) | M7b-pol: data tjekket med curl og målt i eget højdekort, Vikings søm ved 180° bliver en linje ved polen (jævn overgang over ca. 3 km), et polarnet af ringe uden trekanter hen over 180°, tabsfri WebP til højdekort, og kløfterne ses mest på farven. |
| [Merkur](erfaringer/merkur.md) | MESSENGERs kort med numpy.memmap (StartByte tæller fra 1), striberne gjort jævne med LOI (udjævningen må ikke være for smal), gråtoner i én kanal kan ikke være sRGB, polen målt (Prokofiev fin, selve polen med stråler) og polkortet set ovenfra, lyset i polkortet, og tiden sætter Solen tilbage i billeder. MP2: et kort med et gitter lægges præcist på kloden (PIA15530), gul støj fjernes med en åbning, is i evig skygge skal lyse selv, skyggerne i mosaikken kommer fra flere sider, og et sted uden for træet får ikke sin titel. |
| [Pluto](erfaringer/pluto.md) | MP3: USGS' filer hentes helt, kortets midte (180°) beholdes med `midte` i klippeplaneten, farver fra det grove kort lagt på gråtonerne, kanten mod det, ingen har set, toppene i små kort, systemets midte er Plutos (dansen med fokus på tyngdepunktet langt ude), Charon ved siden af Pluto, navne skjules bag planeten, disen tæt på og testadgangens `side()` uden emner. MP4: kun rækkerne hentes med `Range`, `'F'`-billeder kræver float32, ét lokalt net med `midte` over hjertet og bjergene, lyset fra nordvest som i fotoene, og toppen ligger ikke ved navnelistens midte. |
| [Uranus og Neptun](erfaringer/uranus-neptun.md) | Kilderne til isgiganterne: grumsede kort, månernes kort, Horizons og domænerne. |
| [Kameraet, rejsen og flybyen](erfaringer/kamera-rejse-flyby.md) | Saturn i skala, kameraet ned til et sted, flybyerne, hop ved stop, hent på forhånd. |
| [Stå på Mars](erfaringer/staa-paa-mars.md) | Landskabet, lyset, Gale, Jezero og rovernes fotos. |
| [Stå på månerne](erfaringer/staa-paa-maaner.md) | Den fælles motor (trukket ud uden at ændre Mars), højder ud fra skyggerne tjekket ved at lyse dem op igen, stedet ved en klint, startklokken med lange skygger, lyset på is og om natten, startblikket på en smal skærm, og rykkene på tabletten (målerens navne, shaderne bag tæppet, strimlens størrelse ud fra målingerne). |
| [Skyggerne på månerne](erfaringer/staa-paa-maaner-skygger.md) | Skyggerne glider (bland det gamle og det nye kort, Solens højde lagt til hvert billede) og hopper ikke (blokkenes kort i små skridt), og hvordan skyggerne måles hver for sig med billedet tegnet med og uden. |
| [Jorden tæt på (månerne)](erfaringer/maaner-jorden.md) | Stedet i solen før detaljerne, sorte revner i lav sol, en sampler2DShadow uden dybdetekstur, mål med kontakter før der spares (anisotropi i løkker), og lagskiftet ved Enceladus (kredsløbet under grænsen). |
| [Lyd og musik](erfaringer/lyd.md) | Introturens lytteprøve: lyde målt i stedet for hørt, hvorfor de gamle var fesne, musik lagt på billederne, klip og en afspiller, der kan spole. |
| [Blender: modeller og bagt lys](erfaringer/blender.md) | Prøven med Ørsteds bord: Blender i skyen, rummet, messingen spejler, lyset delt i tre, lettere model til tabletten, alfa i WebP, og lys, der er bagt som nul. |
| [Blender, del 2](erfaringer/blender-2.md) | Hele scener og borde: Stå i Danmark (datoen i koden), Batteriet, Atomets toner (behold nettene, og skift kun formen), Gennem bakken (energi er lys og ikke en ting), Millers opstilling, pladen med bakterier og Volt og ampere. |
| [Blender, film af landskaber](erfaringer/blender-film.md) | Filmen over Olympus Mons: højder i 20 m og HiRISE, sømme i kortet, himlen på Mars, sten tæt på, klippevægge, lange regninger i skyen og striber i den færdige film. |
| [Gas og tåger i en shader](erfaringer/gas-i-shader.md) | Supernovaens sky: tråde i et kort, der tegnes én gang, skaller, huller, dybde og loft over lyset. |
| [Shadere og lysbøjningen](erfaringer/shadere.md) | Det sorte hul: fysikken i Node først, lysets bane i shaderen, tynde ting under en pixel, `dFdx`, dybden, langsom testbrowser. |
- [Det sorte hul i 4K](erfaringer/sorthul-4k.md): dynamisk opløsning på et fjernsyn, fine tråde uden flimmer og et kunstigt ur til målinger.
| [Himlen fra rigtige data](erfaringer/himlen.md) | Stjernerne og Mælkevejen: akserne byttet to gange, spejlvendt himmel, vilkårene for Hipparcos og årstider på Mars. |
| [Glødende baggrunde og glimt](erfaringer/plasma.md) | Plasmaet i Stjerneovnen: hvorfor lyst plasma ligner marmor, gløden på touch, tydelighed målt som farveforskel, og lamper, der lyser på røde og grå kugler. Solens korona og buer, og cellestøj med 8 naboer. |
| [Navigation og stien](erfaringer/navigation.md) | Stien i toplinjen ("Man kan altid se, hvor man er"): hvad der skjuler den, to linjer inden for knappernes højde, telefon på højkant. Hylden i Opdagelserne på en lille telefon, når en bog bygges. |
| [Skærme og UI](erfaringer/skaerme-og-ui.md) | Fælles skal, UX-eftersyn, styringen på billedet, siden i lag, ventetid ved skift af klode. |
| [Rulning og rullebjælker](erfaringer/rulning.md) | Den smarte rullebjælke i bøgerne (et lag efter elementet, ikke en maske på papiret), piletasterne med to opgaver. |
| [Forløb og ture: klodsens kode og tilstand](erfaringer/forloeb.md) | Forløb-klodsen: skjul med en klasse, scener, der deles med laboratoriet, `layout()` og flyvninger, lytte på skærmen, sideeffekter og belønninger under en øvelse. |
| [Forløb og ture: plads og layout](erfaringer/forloeb-plads.md) | Smalle og lave skærme: tekst i 3D, linjen i en kolonne, plads mod zoom, kort, der skal kunne læses på telefonen, og at måle Så på højkant. |
| [Forløb og ture: prøverne, gæt og svar](erfaringer/forloeb-proever.md) | Det, prøverne har lært: ventetid, ét trin og én idé, turene, man skal kunne finde, gættet, der ikke må afsløres (skilte, tal og scenen selv), og slutningen. |
| [Molekyler](erfaringer/molekyler.md) | Byttebørsen, Byg molekyler og knaldgassen (træk i 3D, klassenavne, der allerede findes, panelet uden rullebjælke, simulér i Node først, energien bevaret, kæden, der ikke må dø). |
| [Netsider, certifikater og arbejdsgang](erfaringer/netsider-og-arbejdsgang.md) | Certifikatfejl, flere små opgaver i træk, miljøets domæner, Wikipedia (429 og wikiteksten), NIST CCCBDB, USGS' S3-spand (store TIFF i stykker) og biologiens kilder (bot-beskyttelse, NCBI's sekvenser som tekst, hjælpeagenter og brugsgrænsen). |
| [Åbne punkter](erfaringer/aabne-punkter.md) | Ting, der ikke er opklaret eller testet. |
