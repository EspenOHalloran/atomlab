# Eftersyn af Huygens' bog (24. december 2026)

*Samme eftersyn som opgave 3-7 i [prompt-ti-minutter.md](../prompt-ti-minutter.md), lavet af Opus xhigh. Kun læst, intet er rettet, og ingen tests er kørt. Linjenumrene gælder `origin/main` ved `5f9bb0ec`. "data" er `js/data/opdagelser/huygens.js`, "forløb" er `js/data/forloeb/huygens.js`, "tegning" er `js/bog/huygens.js`, og "gåde" er `js/bog/huygens-gaade.js`.*

**Gennemgået:** alle tekster i data og forløb, koden i de to tegninger (læst, ikke kørt i en browser), faktafilen, s. 16, 18, 20, 30 og 35 og tavlen i *Systema Saturnium* (set som billeder) og enkelte andre steder i OCR-teksten. Ringens vinkel i 1610-1657 er regnet ud (se nederst).
**Mangler:** udseendet i browseren og på telefon. Oversættelserne af s. 46-48 er kun læst igennem på dansk og latin i data, ikke holdt op mod skanningen igen. Fælderne om Huygens og tjekliste B blev læst til sidst og ikke først, som prompten bad om, og fundene er holdt op mod dem bagefter.

**Kort sagt:** Bogens fakta holder godt. Det værste er, at turen viser hele svaret på gåden, lige før gåden stilles (fund 1). To steder er teksten misvisende (fund 2 og 3), og tegningen har ringen vendt forkert i 1655 (fund 5).

**Status 25. december 2026: Alle 12 fund er tjekket igen og rettet.** Ingen venter. De ændrede tekster er set på pc (1280×800) og telefon (375×667 og 812×375).

## Fundene, det værste først

### 1. Turen viser hele løsningen, før gåden stilles (gåde:127 og 133, data:46 og 66)
- **Står:** Når ANNULO er fundet i turens trin 4, flyver de syv andre latinske ord på plads **med den danske betydning under**. Bagefter spørger "Det så du": "Men ANNULO var kun det første ord. Hvad stod der med resten af de 62 bogstaver?", og gåden siger: "Kan du finde den først?"
- **Galt:** Barnet har lige set svaret på begge dele. I gåden skal de samme otte ord lægges på de samme otte betydninger.
- **Kilde:** Koden (`flyvResten`), og CSS'en skjuler kun betydningen af det første ord. Drejebogen (linje 38) planlagde det sådan, men 18. november blev sætningen gjort til "svaret på næste opslag" (kommentaren i data:41), og trin 4 blev ikke rettet med.
- **Forslag:** Lad trin 4 slutte, når ANNULO ligger der med "med en ring" under, og lad de andre 56 bogstaver blive i bunkerne. Så passer data:46 og 66, som de står. Trinets færdig (gåde:159) skal så følge nøgleordet, og `tests/opdagelser.mjs` ca. 1349-1361 og drejebogen linje 38 rettes med.
- **Status 25. december 2026:** Rettet som foreslået: Trin 4 slutter, når ANNULO ligger der med "med en ring" under, og 56 bogstaver bliver i bunkerne. Koden (`flyvResten`) er væk, testen tjekker, at intet andet af svaret vises, og drejebogen er rettet.

### 2. "Kl. 12" var midnat, ikke middag (data:156)
- **Står:** "Den 16. januar 1656 kl. 12 så han Saturn igen efter en rejse."
- **Galt:** En 13-årig læser kl. 12 som midt på dagen.
- **Kilde:** Regnet for Haag: Kl. 12 middag stod Saturn 14° **under** horisonten, og ved midnat 19° over den. Bogen skriver "hora 12" uden mere (s. 16).
- **Forslag:** "Den 16. januar 1656 kl. 12 om natten så han Saturn igen efter en rejse."
- **Status 25. december 2026:** Rettet som foreslået. Regnet igen med PyEphem: Saturn stod ca. 14° under horisonten i Haag kl. 12 om dagen og ca. 23° over den ved midnat.

### 3. Huygens' tal for Titan var meget bedre, end vi skriver (data:251)
- **Står:** "Titan går rundt om Saturn på ca. 16 døgn (Huygens), 15,95 døgn (i dag)."
- **Galt:** Det ser ud, som om han kun havde et rundt tal. I bogen regner han det ud til **15 døgn, 22 timer og 39 minutter**. I dag er det 15 døgn, 22 timer og 41 minutter. Han ramte altså 2 minutter ved siden af.
- **Kilde:** *Systema Saturnium* s. 30 (set som billede): "fiunt dies 15, horæ 22, scr. 39. spatium quo ad eandem fixam … Luna sua revertitur". Tallet fra i dag: 15,945 døgn, og 15 d 22 t 41 min på Smithsonian Libraries' side om bogen (søgeresultat).
- **Fælde:** Smithsonian sammenligner med 15 d 23 t 13 min. Det tal står også på s. 30, men er målt i forhold til Solen, ikke stjernerne.
- **Forslag:** "Titan går rundt om Saturn på ca. 16 døgn. I bogen regnede Huygens det ud til 15 døgn, 22 timer og 39 minutter. Det er kun 2 minutter fra tallet i dag." Det er godt nok til at stå et sted, der ikke er lukket.
- **Status 25. december 2026:** Rettet. Tallet er læst igen på s. 30 (`n47`), og 15,945 døgn er 15 d 22 t 41 min, så der står "ca. 2 minutter". Det står stadig under "Vil du vide mere?", for de åbne steder har allerede så mange tal, som drejebogen tillader.

### 4. "Nr. I" viser latin om en anden tegning (data:144-146)
- **Står:** Trykker man på Nr. I (Galileis tre kugler), kommer latinen "credibile est omnium emendatissimè …" og en tekst, der mest handler om nr. X (Divini).
- **Galt:** Latin og dansk hører ikke til det sted, man trykkede på. Tegning X lyser ikke.
- **Kilde:** S. 35 (set som billede) har Huygens' egen sætning om nr. I.
- **Forslag:** Latin: "Ac prima quidem harum formarum est quam Galileus adnotavit anno 1610, in qua triceps Saturnus spectatur, minoribus duobus orbiculis majori utrinque adjacentibus (s. 35)". Dansk: "Den første af formerne er den, Galilei skrev ned i 1610. Her ses Saturn med tre hoveder: to mindre kugler, der ligger op ad den store, én på hver side." Skal Divini med, så giv nr. X sit eget sted, ca. `[9.5, 64, 27.5, 11.5]`. Så bliver der syv steder, og drejebogens grænse er seks.
- **Status 25. december 2026:** Rettet med latinen fra s. 35 (set på billedet, `n54`). Divini er blevet til én sætning i teksten om hele tavlen ("Huygens troede mest på nr. X."), så der stadig er seks steder.

### 5. I 1655 så man ringen nedefra, og striben sidder på den forkerte side (tegning:51 og 120)
- **Står:** `B_1655 = 5` (ovenfra) og `sy = y - sinB * R * 1.1`, så striben altid ligger ved ringens **bageste** halvdel.
- **Galt:** Ringen blev set nedefra i foråret 1655 (ca. -7°) og ovenfra i oktober 1656 (ca. +5°). Striben ligger ved den **forreste** halvdel, for dér går ringen og dens skygge hen over kuglen. I dag er striben rigtig i 1655, men ringen vendt forkert. I trin 3 og laboratoriet er striben på den forkerte side ved alle vinkler.
- **Kilde:** S. 18 (set som billede): Båndet var "paulò inferior" end armene i oktober 1656, "cum anno 1655 superior fuisset". Han har vendt tegningerne om, så nord er op (s. 14-15, OCR). Vinklerne er regnet.
- **Forslag:** `B_1655 = -5` og `sy = y + sinB * R * 1.1`. Så passer både ringen, striben og Titans retning rundt. Ret også kommentaren i linje 85-87. Se det på et billede bagefter, for jeg har ikke kørt det.
- **Status 25. december 2026:** Rettet som foreslået og set på billeder. Vinklen er regnet igen med PyEphem (-6,7° 25. marts 1655, +4,8° 13. oktober 1656), og s. 14 siger, at tegningerne er vendt, så op er op. Et nyt tjek holder øje med stribens side.

### 6. "Lidt fra siden" lyder som "fra kanten" (forløb:70)
- **Står:** Svaret på "Vi ser dem fra kanten": "Ja. I oktober 1656 så han dem igen, lidt fra siden."
- **Galt:** For et barn er "fra siden" og "fra kanten" det samme. Så siger svaret, at armene både forsvinder og kommer igen, når man ser dem fra siden.
- **Forslag:** "Ja. I oktober 1656 vendte ringen lidt skråt mod os igen, og så kunne Huygens se armene." (Ikke "så han ringen": Han så arme og regnede sig frem til ringen, se fælderne.)
- **Status 25. december 2026:** Rettet, men med "stod ringen lidt skråt igen, set fra Jorden", så det ikke lyder, som om ringen vipper (en kendt fælde).

### 7. "Han så selv to kugler" kan misforstås (data:231)
- **Står:** "Hvorfor så Galilei tre kugler?" … "Han så selv to kugler, når han brugte en kort kikkert."
- **Galt:** Man kan ikke se, om "han" er Galilei eller Huygens, og hvorfor det er to og ikke tre.
- **Kilde:** S. 35: "binos globulos dictorum loco brachiorum" (to små kugler i stedet for armene).
- **Forslag:** "Huygens prøvede det selv: Med en kort kikkert blev armene til to små kugler, én på hver side af Saturn."
- **Status 25. december 2026:** Rettet som foreslået.

### 8. Grunden til anagrammet står fire gange
- forløb:94 og 97, data:65 og data:235. De tre første kommer lige efter hinanden: Alle kan tjekke bogstaverne, når han viser sætningen, og så kan han bevise, at han var først.
- **Forslag:** Behold data:65. Kort forløb:94 ned til "Han blandede bogstaverne i sin sætning, så ingen kunne læse den. Det hedder et anagram." I data:235 kan de to første sætninger gå ud, så det nye (bogstavgåden og Galilei) står tilbage.
- **Status 25. december 2026:** Rettet: Turens trin 4 er kortet ned, og svaret i "Om Huygens" siger nu grunden i én kort sætning, så det stadig svarer på spørgsmålet.

### 9. To gode oplysninger mangler i "Ærligt talt" (data:264)
- **Står:** "Ringen stod desuden mere åben i 1610 end i 1655 (vores udregning, usikker)".
- **Det holder:** Regnet igen på en anden måde: ca. 12° i juli 1610 og ca. 7° i marts 1655. "Usikker" kan slettes.
- **Mangler:** Linsen betød virkelig noget. S. 35 siger, at Riccioli og Hevelius så tre kugler i april og maj 1655, **samme forår** som Huygens så arme. Det støtter turens første trin.
- **Mangler også:** 16. januar 1656 så vi ikke ringen helt fra kanten (ca. 1,7°). Solen lyste på den anden side af den, så den side, vi så, var mørk (regnet, Solen ca. 0,5° på den modsatte side). Turens "fra kanten" er en rimelig forenkling, men den kan siges ærligt her.
- **Status 25. december 2026:** Rettet: vinklerne for 1610 og 1655 (regnet igen: 11,7° og 6,7-7,3°), Riccioli og Hevelius (s. 35) og ringens mørke side 16. januar 1656 (Jorden 1,7° på den ene side, Solen 0,5° på den anden) står i "Ærligt talt".

### 10. Tavlens tegninger lyser ved for små vinkler (tegning:58)
- **Står:** Divini lyser ved 11,5-18,5°.
- **Galt:** Divinis ring er tegnet, som den ses fra ca. 23° (målt på tavlen: ca. 54 høj mod 136 bred fra midten). Den lille tegning i koden har samme form (15 mod 38). I 1646-1648 stod ringen 21-27° åben.
- **Forslag:** Lille fejl. Flyt grænserne, fx Hevelius 5-15°, Divini 15-24° og Riccioli 24-28°, og se efter, om de stadig er lette at ramme.
- **Status 25. december 2026:** Rettet med de foreslåede grænser (5-15°, 15-24° og 24-28°). "Åbn armene" går i skridt på 7° og rammer dem alle tre.

### 11. Svære ord og tætte linjer i "Vil du vide mere?" (data:252)
- "Ekliptika" og "A-ringen" er ikke forklaret her, og "ekliptika" står ikke i Ordbogen. Punktet har fem vinkler i seks sætninger.
- **Forslag:** "Huygens målte ringen til 9/4 af Saturns bredde. I dag er tallet 2,27, altså næsten det samme. Ringen hælder ca. 28° i forhold til Jordens bane. Huygens skrev først 'over 20°' og senere 23½°."
- **Status 25. december 2026:** Rettet og delt i to punkter. Huygens skrev ikke 23½°, men at ringen er parallel med Jordens ækvator, så det står der nu.

### 12. "Her husker han forkert" er et gæt (data:167 og 200)
- Bogen har to forskellige datoer (s. 2 og s. 47). Det kan også være en trykfejl. **Forslag:** "Her står der en forkert dato: …"
- **Status 25. december 2026:** Rettet begge steder ("Her står der en forkert dato") og i drejebogen, faktafilen og fælderne.

## Tjekket, og det holdt
- **Anagrammet:** 62 bogstaver i begge, og de passer præcist (kørt i et script).
- **Datoerne** 25. marts 1655, 16. januar og 13. oktober 1656 (kl. 6 om morgenen): s. 14, 16 og 17 (s. 14 og 17 kun i OCR-teksten). Alderen 25 passer.
- **Titan i tegningen:** Første nat står prikken til højre (vest) og 2,9 bueminutter væk. Huygens skrev "næsten 3" mod vest (s. 14-15, OCR).
- **Ringens mål:** 136.775/60.268 = 2,27 (9 mod 4 er 2,25), 273.550 km er 21,5 Jordkloder, og ringens største vinkel er 27° (kontrol med 2017).
- **"Tyndere end et ark papir":** 10 m mod 270.000 km er ca. 10.000 gange tyndere i forhold til bredden end et A4-ark.
- **Lysets fart:** 110 millioner toiser i sekundet giver 214.000 km i sekundet.
- **Ringen på kant** i marts 2025 og oktober 2038: Min udregning giver 0,1° og 0,0°.
- **Forklaringen på kuglerne** (armene er klarest ude i spidserne): s. 35.
- **Galilei og håndtagene:** "Senere tegnede andre den med ører" er ikke forkert, men Museo Galileo skriver, at Galilei selv så Saturn meget forandret i 1616 (søgeresultat). Skriv ikke, at Galilei *kun* så kugler.
- **Sidde fast:** Ingen tilstand fundet i turen, laboratoriet eller gåden (kun læst i koden).

## Sådan er vinklerne regnet
JPL's omtrentlige baner for Jorden og Saturn (tabellen for år 3000 f.Kr. til 3000 e.Kr.) og IAU's retning for Saturns akse (40,589° og 83,537°). Kontrol: 23. marts 2025 giver 0,1°, og oktober 2017 giver 27,0°. Fejlen er sandsynligvis nogle tiendedele grad, så tallene for Solen i januar 1656 (0,5°) er de mest usikre.

**Set undervejs, ikke rettet:** Titans plads den første nat (`titanVinkel`, 0,45) passer ikke helt. Huygens skriver, at månen stod lige langt fra Saturn 25. og 26. marts og først var tættere på 27. marts (s. 9-12, OCR). I tegningen nærmer den sig fra første nat. En startvinkel på ca. -0,2 passer bedre med hans tal. Turens 16 nætter er de samme.
