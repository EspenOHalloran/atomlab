# Blender, del 2: hele scener og borde

*Delt fra [blender.md](blender.md) 26. december 2026, fordi den var over 20 KB. Reglen om, hvornår noget laves i Blender, og faldgruberne står dér.*

## En hel scene fra Blender med datoen i koden (Stå i Danmark, 24. december 2026)
- **Del det efter, hvad der flytter sig:** Hus, træets skelet, cykel og barn er modeller. Løv, græs, hæk, lys og himmel laves i koden, fordi de følger datoen. Hvert blad har sin egen grænse i shaderen, så `sæt(dag)` kun ændrer nogle få tal.
- **Vis det, teksten siger:** "Næsten så lang som to biler" var svær at tro på, før der stod to biler. Kridt på græsset kunne ikke ses fra en lav vinkel (13°). Omrids, der står op og vender mod kameraet, virkede med det samme.
- **Hele kuplen er for lille på en telefon.** Dér starter man tæt på det, trinet handler om, og "Hele haven" er knappen.
- **Mål oprydningen fra besøg til besøg** (`renderer.info.memory`), ikke fra før det første. Andre billeder (Jordens) hentes undervejs og ligner en læk, også fra første til andet besøg, når maskinen har travlt. En rigtig læk vokser hver gang, så testen prøver op til fire besøg.
- **Guld i kode uden Blender** (introturens hylde, 24. december 2026): Rent metal er sort, når det ikke har noget at spejle, og så kan titlerne ikke læses. Halvt metal med guldfarven under gav både glans og tekst, der kan læses. Et lille rum med tre lysende flader (`PMREMGenerator.fromScene`) er nok at spejle.
- **Mange materialer koster ventetid uden grafikkort:** `lavShadereFørst` tager ét materiale pr. billede i testbrowseren. Saml materialerne om få slags, lav hver slags én gang, og hold scenen skjult imens (24 s blev til 5-7 s).

## Batteriet på et bord (25. december 2026)
- **Lodret aluminium blev brunt, også med en kølig tone.** Halvt metal (`metalness` 0,45) med lys fra rummet og lidt `uSelv` gav lyst metal med det samme.
- **Sæt et skilt ved den ting, det handler om:** "Afbryder: slukket" stod ved siden af pæren. Det var lettere at bytte om på tingene i modellen end at flytte skiltet, for kortet dækker den anden side.
- **Skal to billeder sammenlignes med tal, så stil alt ens:** Nyt batteri og samme frø lige før. Ionernes lysstyrke svingede 15 op og ned, før de sad ens. Kører flere sider på én gang, kan et tal stadig være forkert, så tag det om alene.
- **Lyse flader, der peger op mod lampen, brænder ud** (hjulets tal og papiret i Låsen L1b): Giv dem en mørkere farve i materialet i stedet for at skrue ned for lampen.
- **Nat på et bagt bord** (Låsen, trin 5, 25. december 2026): Dæmpes kun lampen, bliver messingen ved med at være lys, for den lever af spejlingen af rummet. Lad lampens farve og `uLampe` (ét fælles tal for alle materialerne) følges ad.
- **Den samme model flere gange:** `InstancedMesh` virker med shaderen i `bagt.js`, også i skyggen. Tag formen og dens plads (`matrix`, for den pakkede `.glb` har sin egen skala) fra den, der allerede er i scenen, og giv kopierne deres eget materiale med de samme `onBeforeCompile` og `customProgramCacheKey`.

## Atomets toner (26. december 2026, `billeder/kvante/lav_toner.py` og `js/kvante/toner-blender.js`)
- **Lad koden beholde sine net, og skift kun formen og materialet.** Koden viser, skjuler, toner og flytter selv stolperne, motoren og lampen. Med de samme net og de samme nulpunkter virkede hele turen i første forsøg. Lav derfor hver del om sit eget nulpunkt, som er det samme som den gamle forms.
- **En stang, der skal kunne blive længere,** strækkes ikke med `scale`, for så bliver foden også strakt. Flyt alle punkter under et knæk lige langt ned. Normalerne passer stadig, fordi stangen er lige.
- **Toner delene hver for sig, skal de have hver deres materiale.** Shaderen er den samme, så det koster ikke en ny. Toningen læser materialernes styrke, når den laves, så lav den igen efter byttet, mens delene står fuldt fremme.
- **`lavHentModel` henter med det samme, den laves.** Lav den først, når scenen åbnes (`henter ??= …`), ellers hentes modellen, også når man aldrig kommer derhen. Testen ser efter det.
- **Lyset i trinene løb sammen på grund af gløden, ikke formen.** Farver under 1 og kanter på det halve gjorde trinene tydelige uden at flytte noget. Trin 5 og 6 står så tæt i virkeligheden, at de kun kan ses hver for sig tæt på.
- **To flader i præcis samme højde flimrer** (glassets bund og bordets overside, også i den gamle). 0,006 op er nok.
- **Messing, der mest spejler vægge, blev orange igen.** Tonen `GULD` (0,82, 0,77, 0,35) passede på kraver, klemmer og ringe.
