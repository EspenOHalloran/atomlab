# Filmen over Olympus Mons: "En fugls drøm"

**Status: filmen er samlet og ligger ved Olympus Mons på Mars (2. januar 2027, se "Session 4"). Lyden er også lavet (se "Session 5"). Den er færdig og venter på jeres prøve.** **Session 3** (siden og åbningen, to klip på 9 sekunder, se "Session 3"). **Session 1** (turen ned langs klippevæggen, se "Session 1"). **Session 2 er færdig** (sletten og skrænten, to klip på 10 sekunder, se "Session 2"). **Prøve 3 er lavet** (1. januar 2027, sporet Solsystemet): flyveturen lavt over stenene og ud over kanten. Før den kom åbningen (prøve 2, del A) og stenene (del B). **Jeres go til hele filmen 1. januar 2027, én session ad gangen** (se lige herunder). **Pladsen og lyden er besvaret** (ved Olympus Mons på Mars, og rolig lyd).

*Jeres ønske 26. december 2026: "Ville det være muligt at lave en super fed flyby af Olympus mons I blender? Super flot, super realistisk?" og "Inspirationen kommer fra sangen bird dream of the Olympus mons af pixies … Det skal være flot og rigtig fedt. Og lærerigt."* Kun stemningen er brugt: lyset, der kommer tilbage efter natten, drømmen om at flyve og turen ned i bjerget. Musik, tekst og omslag er beskyttet og er hverken brugt eller citeret.

## Jeres prøve af filmen (2. januar 2027)
**Jeres ord:** "ok, vi har set filmen et par tanker: * den må gerne være længere - tænk på om der kan sættes nye sekvenser ind * jeg er lidt i tvivl om hvor på vulkanen vi er i de forskellige sekvenser - kan man lave noget der? * måske noget der viser vulkanen i profil, så man forstår størrelsen. * Kan vi slutte på toppen med et view ud over landskabet? Det er blot idéer, du er velkommen til at udfordre dem eller sige, hvis det ikke flugter med det der er lavet."

**Orkestratorens forslag (venter på jeres go, intet er bygget):**
1. **Hvor er vi?** Et lille kort over bjerget i hjørnet med en prik og kameraets retning. Lægges oven på filmen i koden ud fra banerne, så intet skal regnes om. Det skal også vise ærligt, at klippene springer mellem forskellige steder.
2. **Profilen** (ny sekvens, ca. 10 s): bjerget fra siden i rigtigt forhold, med Mount Everest og Danmark i samme mål. Pointen er, at det er meget bredt og fladt. Overdrives højden, skal det stå der.
3. **Slutningen** (ny sekvens, ca. 12 s): op af calderaen og højt op over toppen, så calderaen ligger under os, og siderne falder væk mod horisonten. **Ikke fra jorden på toppen:** Der er horisonten kun ca. 3 km væk, og man kan ikke se, at man står på et bjerg (`js/data/sider/mars.js`). Højden er ikke prøvet, så den skal findes med stillbilleder først.
4. **Længden:** ca. 45 → ca. 65-70 sekunder. Filen vokser (skønnet fra 34 til ca. 45 MB på pc).

**Rækkefølge:** Først stillbilleder af profilen og slutningen og en skitse af kortet, som I ser. Så regnes klippene. Lyden, underteksterne, `LÆNGDE` og testen følger med. **Lyden er godkendt** ("lyden er god", 2. januar 2027): Behold stilen, når den forlænges til de nye klip. **Den kører uden hak** (jeres svar samme dag på, om den kørte glat på tabletten).

**Én fil til alle enheder (jeres ønske 2. januar 2027):** "skal vi ikke bare bruge den samme på tværs af enheder? 34mb er jo ingenting. For min skyld kunne bitrate godt sættes op, hvis det ville gøre en positiv forskel." Den længere film laves derfor kun i 1080p (`FILER`, `filmFil`, `olympus_film_saml.sh` og testen rettes ved samlingen, og 720p-filen tages ud). Tabletten har hidtil kun fået 720p, så 1080p skal prøves på Tab A11. Om en højere bitrate kan ses, sammenlignes i session 6. GitHub tager højst 100 MB pr. fil.

 **Lyskanten ca. 6 sekunder inde rettes ikke:** I så den ikke ("Jeg så ingenting med lys efter ca 6 sekunder", 2. januar 2027).

**Jeres svar senere samme dag:** "go til dine idéer om prøvebilleder. jeg kan godt lide dine idéer." Goet gælder stillbillederne ([prompten](arkiv/prompt-olympus-film-6-proevebilleder.md)), lavet samme dag, se "Session 6" herunder.

### Teksten i filmen (jeres valg 2. januar 2027: A, korte ord)
**Jeres svar:** "A". Det gælder prøvebillederne. Programmet ændres først, når I har set dem og givet et go. Ordene nævner gerne stedet på bjerget.

**Jeres ord (2. januar 2027):** "en anden ting er at måske skriften i overlay kan gentænkes. min bekymring går på at det fjerner fokus fra den flotte film. blot et input, lad os diskutere muligheder."

**Talt op:** Teksten er fremme i ca. 38 af 45 sekunder, i hele sætninger (op til 126 tegn) i en mørk boks.

**Muligheder:**
- **A. Korte ord (orkestratorens anbefaling):** højst 3-6 ord pr. klip uden boks, lille i et hjørne, ca. 3 sekunder (fx "Skrænten · 7 km høj"). Forklaringerne flyttes til et kort efter filmen.
- **B. Helt uden tekst,** og forklaringerne på kortet bagefter.
- **C. En fortællerstemme** i stedet for tekst, indtalt af jer. Teksten kan så slås til.

Kortet "hvor er vi?" må have samme regel: kun et par sekunder efter hvert klipskift, ikke hele tiden.

## Session 7: de to nye klip og den længere film (2. januar 2027, i gang)
**Jeres go 2. januar 2027:** "Lav begge klip" og "Ja til kort og ord". crf 21 er valgt af orkestratoren.

**Filmen bliver 67 sekunder.** Klippene skifter ved 8, 18, 27, 36, 44 og 54 s: åbningen, **profilen (ny)**, sletten, skrænten, siden, klippevæggen, **slutningen (ny)**.
- **Profilen** (`klip` i `olympus_film_profil.py`): skråt oppefra, Danmarks omrids toner ind og ud, kameraet synker på 4,6 sekunder til helt vandret (0,1 grad) og glider så langsomt tættere på Mount Everest.
- **Slutningen** (`klip` i `olympus_film_slut.py`): fra 55 til 320 km mod nordvest. Farten er højst 161.800 km/t og 103.000 i snit (skønnet på 80.000 talte kun højden med), så "Ærligt talt" siger "op til ca. 160.000 km/t".
- **Billeder fra klippene:** [Danmark](blender-proeve/olympus-7-profil-danmark.jpg), [fra siden](blender-proeve/olympus-7-profil-everest.jpg), [slutningens begyndelse](blender-proeve/olympus-7-slut-55-km.jpg) og [det sidste billede](blender-proeve/olympus-7-slut-320-km.jpg).
- **Stregerne ved 16° nord** lå i MOLA-kortet og ikke i fotokortet, som session 6 troede. Trinnet er målt i hver kolonne og fordelt over 6 km til hver side (`uden_søm`). Målt bagefter: skråningerne ved linjen er de samme som lige ved siden af.
- **Valgt af sessionen, kan ændres af jer:** I profilen vises kortet ikke, for der ser vi hele bjerget. I slutningen står der "på vej op til 320 km", fordi ordene kommer lige efter klipskiftet, hvor vi kun er 55 km oppe. "Ærligt talt" siger "op til ca. 160.000 km/t". (Orkestratoren er enig i alle tre.)

## Session 6: prøvebilleder til den længere film (2. januar 2027, venter på jeres valg)
*Kun stillbilleder. Filmen og programmet er ikke ændret. Intet nyt klip er regnet.*

**Kort sagt:** Slutningen og profilen virker begge, og jeg vil anbefale at lave dem. Kortet og de korte ord virker bedst samlet ét sted. En højere bitrate kan ikke ses.

### 1. Profilen: ja
| Billede | Dom |
|---|---|
| ![Danmark på bjerget](blender-proeve/olympus-6-profil-danmark.jpg) | **Det stærkeste.** Hele Danmark med Bornholm kan ligge på bjerget. Det forstår man uden at læse noget |
| ![Helt fra siden](blender-proeve/olympus-6-profil-siden.jpg) | Ærligt og overraskende fladt, men som stillbillede er det næsten kun sort. Det virker som slutningen på en bevægelse, ikke alene |
| ![Med Mount Everest](blender-proeve/olympus-6-profil-everest.jpg) | Det samme tættere på. Mount Everest når kun omtrent op til skræntens overkant. Bedre end billedet ovenfor |
| ![De fem steder](blender-proeve/olympus-6-profil-steder.jpg) | Tydeligt, men det er et kort og ikke film. Det lille kort (punkt 3) gør det samme undervejs. Jeg ville ikke bruge det i filmen |

**Forslag til klippet (10 s):** Vi ser bjerget skråt oppefra med Danmark på. Omridset toner ud, kameraet synker, til vi ser helt fra siden, og glider tættere på Mount Everest. Det skal ligge lige efter solopgangen, så man kender størrelsen, før turen begynder ved skrænten.
**Det svage:** Det er en model på sort baggrund og skifter stemning fra resten af filmen. Synes I, det bryder drømmen, kan klippet i stedet ligge på kortet efter filmen.

**Ærligt om billederne:** Højde og bredde har det samme mål. Klodens krumning er rettet ud, og der er ingen luft. Danmark er vendt, så nord er opad i billedet, selv om vi ser bjerget fra nord. Mount Everest er målt fra havets overflade. Toppen er de rigtige højder, men foden er skåret til af os, for i virkeligheden står bjerget på et højt land. **Fundet undervejs:** Set bare 2 grader oppefra løftes toppen 13 km i billedet, fordi den ligger længere væk end Mount Everest. Derfor er billederne fra siden helt vandrette.

### 2. Slutningen: ja, og det er det flotteste af det nye
| Kameraets højde over nulpunktet (toppen er ca. 21 km) | Dom |
|---|---|
| [55 km](blender-proeve/olympus-6-slut-1-55-km.jpg) | Calderaen fylder billedet. Man ser ikke, at siderne falder. God som begyndelse |
| [100 km](blender-proeve/olympus-6-slut-2-100-km.jpg) | Hele calderaen ligger under os, og siderne begynder at falde væk |
| [180 km](blender-proeve/olympus-6-slut-3-180-km.jpg) | Siderne falder mod horisonten, og skrænten ses i disen. **Her virker jeres idé** |
| [320 km](blender-proeve/olympus-6-slut-4-320-km.jpg) | Hele bjerget i ét blik, med skrænten, skyggerne og Mars' runde kant. **Det bedste sidste billede** |

![Slutningen](blender-proeve/olympus-6-slut-4-320-km.jpg)

15 udsigter blev prøvet i lille størrelse: fem højder (32-320 km), set mod nord, nordvest og syd. Mod nordvest var bedst, for dér giver Solen skygger i calderaen. 32 km virker ikke: Man ser kun fladt land og ikke et bjerg.
**Forslag til klippet (12 s):** Fra ca. 55 km og op til 320 km mod nordvest, hurtigst i midten og næsten stille til sidst. Det blødes ind fra klippevæggen. **Ikke prøvet:** selve vejen op af calderaen under 30 km. Den kræver de fine felter fra klip 5, så jeg foreslår at springe den over.
**Skal pudses i klippet:** Ved 16° nord, hvor to felter i fotokortet mødes, kan man stadig ane nogle få svage streger (jævnet ud i `uden_søm`, men ikke helt).
**"Ærligt talt" skal rettes:** 265 km på 12 sekunder er i snit ca. 80.000 km/t, og i dag står der "op til ca. 6.500 km/t".

### 3. Kortet "hvor er vi?": ja, sammen med ordene
![Kortet](blender-proeve/olympus-6-kort.jpg)
Flere steder: [pc](blender-proeve/olympus-6-kort-pc.jpg) og [telefon](blender-proeve/olympus-6-kort-tlf.jpg). Prikken og retningen er regnet ud fra filmens egne baner, og nord er opad. Kort og ord står samlet nede til venstre, så øjet kun skal ét sted hen. Det toner frem efter et klipskift og er væk igen efter ca. 3 sekunder.
**Det svage:** Sletten og skrænten ligger næsten samme sted, så prikken flytter sig knap mellem klip 2 og 3. I solopgangen er kameraet uden for kortet (ca. 580 km fra midten), så prikken står på kanten.

### 4. Teksten: korte ord er klart bedre
Nu (øverst) og korte ord (nederst): [pc](blender-proeve/olympus-6-tekst-pc.jpg) og [telefon](blender-proeve/olympus-6-tekst-tlf.jpg). Den mørke boks dækker i dag midten af billedet. Ordene har i stedet en blød skygge bag sig, så de også kan læses på den lyse himmel. Uden skyggen var de for svage.

| Klip | Ord |
|---|---|
| Solopgangen | **Olympus Mons** · ved solopgang |
| Profilen (ny) | **Olympus Mons** · ca. 600 km bred. Ved omridset "Danmark", ved bjerget "Mount Everest". Fra siden: **Helt fra siden** · ca. 22 km høj |
| Sletten | **Sletten** · foran skrænten |
| Skrænten | **Skrænten** · ca. 7 km høj |
| Siden | **Siden** · størknet lava |
| Calderaen | **Toppen** · ved calderaens kant |
| Slutningen (ny) | **Olympus Mons** · set fra 320 km oppe |

Forklaringerne flyttes til [et kort efter filmen](blender-proeve/olympus-6-slutkort.jpg) med de samme, faktatjekkede sætninger. "Ærligt talt" bliver en knap på kortet. På en telefon på langs fylder kortet næsten hele højden, så der er ikke plads til mere end fire punkter.

### 5. Kompressionen: bliv på crf 21
![Kompressionen](blender-proeve/olympus-6-kompression.jpg)
| | 45 s (målt) | ca. 67 s (skøn) | Forskel til masteren i de hurtige steder (PSNR) |
|---|---|---|---|
| **crf 21 (nu)** | 33,6 MB | 42-52 MB | 39-42 dB |
| crf 18 | 52,3 MB | 65-80 MB | 41-44 dB |
| crf 16 | 70,5 MB | 90-110 MB | 42-45 dB |

Udsnittene er 1:1 fra de steder, hvor crf 21 er længst fra masteren. Jeg kan ikke se forskel på dem i almindelig størrelse. Himlen har flere små firkanter i crf 21, men kun når den forstærkes seks gange. **Anbefaling: crf 21**, som er den mindste. crf 16 kan også ramme GitHubs grænse på 100 MB, og i de hurtigste steder er den tæt på det, en billig tablet kan afkode (ca. 23 Mbit/s i snit i klippet Siden, og grænsen for level 4.0 er 25). Billederne er stillbilleder fra filmen, så jeg har ikke set forskellen i bevægelse.

### Regnetid, hvis I siger ja
| Klip | Pr. billede (målt, 1920 × 1080, 16 samples) | I alt |
|---|---|---|
| Profilen, 10 s (+ 1 s til overgange) | ca. 20-36 s (Blender 19-35 s, ingen luft) | ca. 2 timer |
| Slutningen, 12 s (+ 1 s til overgange) | ca. 41 s (Blender 31-34 s, luften 7 s) | ca. 3½ timer |

**Min anbefaling:** Lav begge klip i én session, og saml så filmen igen (ca. 67 s, crf 21, én fil i 1080p) med kortet, de korte ord og kortet efter filmen. Lyden forlænges i samme stil.

### Faktatjek af det nye
| Påstand | Resultat | Kilde |
|---|---|---|
| Ca. 600 km bred og ca. 22 km høj | OK, tjekket før | [Faktafilen](fakta-solsystemet/del3a-mars-kloden.md), afsnit 2. I kortet er toppen 21,4 km, og landet rundt om ligger i midten på -1,2 km (22,7 km forskel) |
| Mount Everest er 8,85 km over havet | OK, tjekket før | Samme. Højdekortet viste 8,74 km og er ganget op til 8,849 |
| Hele Danmark kan ligge på bjerget | OK, målt: ca. 450 km fra vest til øst med Bornholm og ca. 365 km fra nord til syd | Natural Earth, 1:10 mio. |
| Skrænten er ca. 7 km høj, størknet lava på siden, calderaen | OK, samme som i filmen nu | "Udkast til hele filmen" og session 2-3 |
| Kamerahøjderne og stederne på kortet | Regnet ud fra banerne i koden | `BANER`, `bane()` og `kamera()` |

**Nye kilder, hvis profilen laves:** Danmarks omrids er fra Natural Earth (public domain). Mount Everest er fra Copernicus DEM (30 m), som er gratis at bruge, når kilden nævnes: "produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved". Ordlyden gælder ændrede data (søgeuddrag fra [Copernicus Data Space](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) og Google Earth Engine; [licensen](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf) selv er ikke læst).

**Laves igen:** `lav_olympus_film.py bjerg <mappe>` (ca. 6 minutter) og `olympus_film_data.alt('<mappe>', 'caldera')`, så `olympus_film_profil.py <mappe> skraat,siden,taet,kort` og `olympus_film_slut.py <mappe> nv55,nv100,nv180,nv320`. Ordene og kortet på billederne er skitser lagt på bagefter og ligger ikke i koden.

## Filmen, én session ad gangen
*Jeres svar 1. januar 2027: "Kan den laves 1 session ad gangen? Så må du gerne fortsætte." Delingen er valgt af orkestratoren og kan ændres af jer. Hver session afleverer færdige klip, så de ca. 11 timers regnetid også bliver delt.*

| Session | Klip i udkastet | Regnetid (skøn) |
|---|---|---|
| 1. Klippevæggen: **færdig** ([klippet](blender-proeve/olympus-vaeggen-klip-1920x1080.mp4), prompterne [1](arkiv/prompt-olympus-film-1.md) og [1b](arkiv/prompt-olympus-film-1b.md)) | 34-45 s: over kanten og ned langs væggen | målt: 2,4 timer |
| 2. Skrænten: **færdig** ([sletten](blender-proeve/olympus-sletten-klip-1920x1080.mp4), [op over kanten](blender-proeve/olympus-skraent-op-klip-1920x1080.mp4)), prompterne [2](arkiv/prompt-olympus-film-2.md) og [2b](arkiv/prompt-olympus-film-2b.md) | 8-26 s: sletten, skrænten og op over kanten | målt: 5,2 timer |
| 3. Siden og åbningen: **færdig** ([siden](blender-proeve/olympus-siden-klip-1920x1080.mp4), [åbningen](blender-proeve/olympus-aabningen-klip-1920x1080.mp4)), prompterne [3](arkiv/prompt-olympus-film-3.md) og [3b](arkiv/prompt-olympus-film-3b.md) | 26-34 s og 0-8 s | målt: 4,8 timer |
| 4. Samlingen: **færdig** ([prompt 4](arkiv/prompt-olympus-film-4.md)) | Overgange, undertekster og pladsen i programmet | ca. 5 minutter |
| 5. Lyden: **færdig** ([prompt 5](arkiv/prompt-olympus-film-5-lyd.md)) | Svag vind og dybe toner, lavet i koden | ingen |
| 6. Prøvebilleder: **færdig**, venter på jeres valg ([prompt 6](arkiv/prompt-olympus-film-6-proevebilleder.md)) | Profilen, slutningen, kortet, ordene og kompressionen | kun stillbilleder |
| 7. De to nye klip og samlingen (**venter på jeres go**, [prompt 7](prompt-olympus-film-7-klip.md)) | Profilen 10 s og slutningen 12 s | ca. 5½ timer (skøn) |

Længden er 45 sekunder (anbefalingen, kan ændres). **Pladsen (jeres svar 1. januar 2027):** "Ja, læg den ved Olympus Mons på Mars", med en knap, man selv trykker på, så filmen først hentes, når man vil se den. **Lyden (jeres svar 1. januar 2027):** "Ja, rolig lyd med svag vind og dybe toner". Den laves af os selv, følger lydindstillingen i AtomLab, og "Ærligt talt" siger, at den ikke er optaget på Mars.

## Session 5: lyden (2. januar 2027, færdig, I skal selv høre den)
**Claude kan ikke høre, så lyden er kun målt. Om den lyder godt, skal I afgøre.** Den bliver lavet i browseren, mens filmen kører, og fylder intet at hente ([koden](kode/mars.md)).

**Sådan er den:** én rolig, dyb klang pr. klip (på D, B, F, g-mol og til sidst D-dur), der glider over i hinanden sammen med billedet. Vinden er svagest i åbningen og kraftigst, når kameraet går ud over kanten ca. 38 sekunder inde. De sidste tre sekunder toner den ud.

**Målt:**
| | Resultat |
|---|---|
| Højeste top | ca. -10 dBFS (grænsen var -6) |
| Styrken | jævn, -21 til -25 dBFS fra 1. til 42. sekund |
| Over 120 Hz (det, små højttalere kan spille) | ca. 2-5 dB under det hele |
| Vinden mod det hele, som øret hører det | 3-17 dB svagere |
| Start, pause, spol, lyd til og fra, seks hurtige tryk | ingen knald |
| Hele filmen i rigtig tid i testbrowseren | lyden begynder én gang og følger billedet |

**Rettet i kladden, før den blev brugt:** Vinden lå 20-30 dB under tonerne og kunne næppe høres. Lyden dykkede ved hvert skift mellem klip. Den kunne knalde ved et stop lige før slutningen, og støjen gentog sig hvert 4. sekund.

**Valgt af sessionen, kan ændres af jer:** tonerne, styrken, og at lydknappen står øverst til højre ved krydset. "Ærligt talt" siger nu, at lyden er lavet på en computer og ikke er optaget på Mars.

## Session 4: samlingen og pladsen (2. januar 2027, færdig, venter på jeres prøve)
**Se den:** Solsystemet › Mars › Olympus Mons, "▶ Se filmen (45 sek., 34 MB)". På tablet og telefon hentes en mindre udgave (17 MB).

**Filen:** 1920 × 1080 (33,6 MB) og 1280 × 720 (16,9 MB) i `billeder/solsystem/film/`, samlet fra billederne med `billeder/solsystem/olympus_film_saml.sh`. Kompressionen er 21 i hele filmen. Forstærket seks gange har himlen samme svage trin som ved 23, og uden forstærkning ses ingen striber i de billeder, der er set efter. Farverne ligger under 0,3 af 255 fra de oprindelige billeder.

**Overgangene:** fire på 1 sekund. Lyset springer ikke (målt i alle 1.080 billeder: højst 4,4 af 255 fra billede til billede, og det er, hvor filmen toner ned i sort). Overgangene er set billede for billede, men **filmen er ikke set i bevægelse** af en session.

**Valgt af sessionen, kan ændres af jer:** titlen "Morgen på Mars" de første to sekunder, og at teksten om hullet først kommer 36,8 sekunder inde, når man kan se det. Første undertekst er delt: "Morgen på Mars" står som titel og ikke i teksten. Et tryk på billedet holder pause. Til sidst kommer et kort med "Ærligt talt" og kilderne.

**Kanten af lys i åbningen (ca. 6 sekunder inde) er ikke rettet.** I ser hele filmen først.

**Licensen for CTX-fotokortet er fundet:** USGS' egen side siger "Use Constraints: public domain" og "please cite authors" ([Mars CTX Controlled Equatorial Mosaics](https://astrogeology.usgs.gov/search/map/mars_ctx_controlled_equatorial_mosaics), læst direkte 2. januar 2027). Forfatterne står ved filmen. Så er alt i filmen frit.

**Faktatjek (2. januar 2027):** "Less than 1 percent as dense as Earth's" er nu læst direkte hos [NASA](https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/). De andre undertekster er uændrede fra udkastet og er ikke slået op igen. Tallene i "Ærligt talt" (250 gange, 6.500 km/t) er vores egne mål (38 minutter på 9 sekunder, og højst 1.794 m/s).

## Session 1: ned langs klippevæggen (1. januar 2027, færdig)

*Væggen og banen er lavet af Opus xhigh i session 1, klippet er regnet og tjekket i session 1b.*

**Klippet** (11 sekunder): [1920 × 1080 (13,6 MB)](blender-proeve/olympus-vaeggen-klip-1920x1080.mp4).

| Dykket begynder | Langs væggen |
|---|---|
| ![Dykket](blender-proeve/olympus-vaeggen-dykket.jpg) | ![Klippevæggen](blender-proeve/olympus-vaeggen.jpg) |

De to billeder er nr. 126 og 210 af 264 fra klippet (5,2 og 8,8 sekunder inde).

### Dommen
**Væggen er god nok til filmen.** Det svageste i prøve 3 er blevet det flotteste: klippetrin med lag, lodrette revner, blokke og ur for foden, også få meter fra kameraet. Turen har nu fire dele, der ikke ligner hinanden: stenene, kanten, dykket ned langs væggen og en rolig afslutning ud over bunden.

**Det, der ikke er perfekt:** Klippen til venstre lige ved kameraet er sløret af farten. Lige under kanten er hylderne brede og brune og lidt ens. Turen slutter ca. 75 m under kanten og ikke på bunden, som er næsten 3 km nede. Helt ned ville kræve en fart, der ikke ligner en fugl. Set i hele klippet: Et par klippestykker tæt på (ca. 7 sekunder inde) er meget spidse og glatte og ligner lidt pap. Langt fremme gentager trinene sig, og der, hvor væggens fine net slutter, bliver skrænten helt glat (ses 4-6 sekunder inde).

### Sådan er væggen lavet
1. **Et skråt net:** Væggen ligger i et net, der hælder ligesom den (37°). Et almindeligt højdekort har næsten ingen punkter på en lodret klippe, og det var derfor, den lignede striber. Der er et groft felt (983 m, 12 cm mellem punkterne) og et fint (328 m, 4 cm) med de samme former.
2. **Hvor klippen er bar, kommer fra HiRISE-fotoet:** Der, hvor fotoet er ru, er der klippe, og hvor det er glat, støv og ur. Hvor væggen lå i skygge i fotoet, kan det ikke måles, og der er valgt klippe.
3. **Banen** går nu nordpå over kanten og følger væggen mod nordvest, 3-19 m fra klippen, højst ca. 39 m/s. Lukkeren er åben 0,17 af tiden (0,25 i prøve 3), så væggen er skarpere.

### Målt og tilføjet
**Målt:** væggen i stort (CTX og HiRISE, som i prøve 3), og hvor klippen er bar (fotoet). **Tilføjet af os, altså opdigtet:** lagene og trinene (ca. 1-15 m høje), revnerne, blokkene, uren, kløfterne mellem klipperne og farverne. HiRISE-fotoet viser rigtige lag i væggen her, men ikke, hvor høje de er, og vores ligger ikke præcis de samme steder. Trinene flytter kun klippen nogle meter ud eller ind, så væggen er lige så høj og i snit lige så stejl som i virkeligheden.

### HRSC er skiftet ud med MOLA
**Alt i klippet er nu frit (CC0 eller public domain).** 21 af 22 CTX-striber passer stadig sammen, og CTX dækker lige så meget som før (51 %). Hele kortet ligger 64 m længere mod syd end med HRSC, så stedet ved kanten er flyttet 76 m. **Prisen:** Uden for CTX er landet blødere, og calderaens nordøstlige væg er udflydende (ca. 65 km væk, ikke med i dette klip). Skal den med i et andet klip, så find flere CTX-striber til den. HRSC kan stadig vælges med `OLYMPUS_STOR=hrsc`.

### Målingerne (skyen, 4 kerner, intet grafikkort)
| | Samples | Blender (Cycles) | Luften | I alt |
|---|---|---|---|---|
| Fire billeder i session 1 (0, 70, 140, 210) | 9 | 39,4 s | 4,8 s | 44,1 s pr. billede (skønnet før klippet) |
| Klippet, den lange kørsel (167 billeder) | 9 | ca. 26 s | ca. 4 s | **29,1 s pr. billede.** Hele klippet tog 2,4 timer i to kørsler, med scenen bygget to gange (9-14 minutter hver) |

**Flimmer i klippet** (`måling`, af 255): i snit 2,0-2,7 tæt på og 0,6-0,9 i calderaen. Højst 0,5 % af punkterne skifter mere end 20. **Banen:** 7-39 m/s, drejer højst 24 grader i sekundet og uden ryk. Ingen spring mellem billederne, heller ikke hvor de to kørsler mødes (96/97).

**En fejl blev fundet og rettet undervejs:** En grå stribe langs klippen i billede 140, 175, 205 og 262. Den yderste række i det fine net stod op til 4,2 m for højt som en tynd mur. Efter rettelsen er det højst 0,3 m, og de fire billeder er regnet igen.

Scenen har 12,2 mio. trekanter og 201.000 sten (ca. 10 GB hukommelse). **Hukommelse:** Et forsøg med 19,7 mio. trekanter brugte over 14 GB og blev stoppet af systemet. Med 15,9 mio. var det 12,5 GB. Hele banen gennemførte uden fejl, men dens forbrug blev ikke målt. Data til calderaen: 10 minutter, HiRISE ca. 3 minutter.

## Session 2: sletten og skrænten (1. januar 2027, færdig)

*Stedet, lyset, terrænet og banerne er lavet af Opus xhigh. Klippene er regnet og tjekket i session 2b, som også flyttede banen til `slette` og skiftede blokkene ud.*

**Klippene** (10 sekunder hver): [sletten, 1920 × 1080 (8,0 MB)](blender-proeve/olympus-sletten-klip-1920x1080.mp4) og [op over kanten, 1920 × 1080 (8,4 MB)](blender-proeve/olympus-skraent-op-klip-1920x1080.mp4).

| Sletten (klip 1, billede 200 af 240) | Langs skrænten (klip 2, billede 150 af 240) |
|---|---|
| ![Sletten](blender-proeve/olympus-sletten.jpg) | ![Skrænten](blender-proeve/olympus-skraenten-op.jpg) |

**Dommen:** Begge klip er gode nok til filmen. **Klip 2 er det stærkeste:** modlys, lange riller i væggen og kanten, der åbner sig mod den flade top. **Klip 1 er roligere,** men nu sker der noget: Disen letter, og den rillede bjergside bliver ca. dobbelt så stor på de 10 sekunder (den gamle bane gav næsten ingen vækst).

**Det, der ikke er perfekt:** Støvet gør landet blødt og ensfarvet. Det er rigtigt her (HiRISE viser næsten glat støv), men det er mindre spændende end stenene i session 1. I de første 3-4 sekunder af klip 1 ændrer udsigten sig kun lidt. Sidst i klip 1 ses et par svage, buede streger på jorden i forgrunden. Årsagen er ikke undersøgt.

### Stedet er flyttet til den nordlige skrænt
Skrænten fra prøve 1 vender mod vest og ligger i skygge om morgenen. Den er målt hele vejen rundt om bjerget i MOLA. Ved **23,1° N, 136,1° V** vender den mod nord, går **7,2 km op over 20 km** (fra -1,3 til 5,9 km), og morgensolen (kompas 73°, 13° oppe) rammer den fra siden. Over 20 HiRISE-fotos ligger netop her.

### Banerne (to klip på 10 sekunder, et halvt sekund ekstra i hver ende til overgangene)
| | Hvad | Fart | Over jorden |
|---|---|---|---|
| `slette` | Mod syd ind i bugten, mod den rillede væg. Disen letter (støvdybde 0,50 til 0,15) | 1.299-1.513 m/s (4.700-5.400 km/t) | 130-290 m |
| `op` | Mod øst langs væggen, skråt op og over kanten | 1.040-1.785 m/s (3.700-6.400 km/t) | 620-1.330 m |

**Ærligt om farten:** Det er ca. 27-46 gange så hurtigt som i session 1 (højst 39 m/s). Set fra kameraet glider jorden forbi i et lignende eller roligere tempo, fordi det flyver meget højere, men ingen fugl kan flyve sådan.

### Målt og tilføjet
**Målt:** højderne (CTX 20 m, 46 % af området, ellers MOLA) og formerne under ca. 120 m fra 15 HiRISE-fotos i 2 m ("skygge til form", 69 % af 43 × 30 km). Solhøjden i fotoene passer med beskrivelserne inden for 0,2°. Højderne er ikke gjort større.

**Tilføjet af os, altså opdigtet:** små kratere (8-160 m), blokke (4-16 m, i klip 1 rigtige stenformer, i klip 2 buler i jorden, som er gode nok fra så højt oppe), skæret om Solen (som i et kamera), ujævn jord under 40 m, brudte klippetrin på de stejleste sider, farverne og disen, der letter meget hurtigere end i virkeligheden. **Rettet:** 96 huller og pukler i CTX-kortet, som fotoet ikke viste (det største var 440 m dybt), er glattet væk. En ægte bakke kan være forsvundet med dem.

### Målingerne (1920 × 1080, 9 samples, skyen, 4 kerner, intet grafikkort)
| | Trekanter | Pr. billede | Hele klippet (240 billeder) | Flimmer i snit (af 255) | Lyset skifter højst pr. billede |
|---|---|---|---|---|---|
| `slette` | 5,7 mio. og 45.000 blokke | 41,4 s | 2,9 timer | 0,4-0,7 | 0,4 |
| `op` | 7,8 mio. | 33,3 s | 2,4 timer | 0,5-0,8 | 1,2 |

Ingen punkter skifter mere end 20 i de målte billeder (hvert 15.), og lyset springer ikke. Farten skifter højst 1,5 m/s (`slette`) og 11,6 m/s (`op`) fra billede til billede. Hukommelsen var ca. 7-9 GB. To scener på én gang blev stoppet af hukommelsen. Billederne ligger på grenen `claude/olympus-film-billeder` i `skraent_klip/`.

**Filmene er samlet med crf 16 og ikke 20,** fordi 20 gav striber i himlen. Farvestandarden (bt709) skrives nu i filen. **Til session 4:** Klippene fra session 1 og prøverne mangler den, så saml dem igen fra billederne.

## Session 3: siden og åbningen (1.-2. januar 2027, færdig)

*Stedet, lyset, terrænet og banerne er lavet af Opus xhigh. Klippene er regnet og set efter i session 3b.*

### Siden: stedet
**19,85° N, 133,49° V, på nordsiden, 14-15 km oppe** (valgt af sessionen, kan ændres af jer). Her løber størknede lavastrømme mod nord med tydelige kanter, kanaler og volde. Morgensolen (kompas 73°, 13° oppe) rammer dem fra siden og giver lange skygger. HiRISE-fotoet ESP_076834_2000 ("Olympus Mons lava flow", 0,5 m) og CTX-højder i 20 m dækker hele turen. 94 HiRISE-fotos mellem skrænten og calderaen blev set igennem. Nummer to var 20,8° N, 133,2° V (ESP_034028_2010), men der er kun lidt CTX-højdekort.

### Siden: banen (`side` i `BANER`, 9 sekunder, 216 billeder)
Mod syd op ad siden, først 970 m over jorden ved et lille krater og så lavere og lavere, til 360 m over jorden ved en bugtet lavakanal. Kameraet krænger 6° til hver side som en fugl. Farten er 1.719-1.794 m/s (6.200-6.500 km/t), turen er 15,7 km lang, og jorden stiger fra 13,85 til 15,30 km (ca. 5°). **Underteksten passer** (lavaen kom op det samme sted igen og igen).

![Lavastrømme og kanaler på siden](blender-proeve/olympus-siden-lava.jpg)

**Klippet:** [1920 × 1080 (13,9 MB)](blender-proeve/olympus-siden-klip-1920x1080.mp4). Billedet er nr. 145.

**Dommen: Ja, den er klar til filmen.** Krateret kommer først, så strømmenes kanter og volde og til sidst den bugtede kanal. De lange skygger viser formerne tydeligt. **Det, der ikke er helt godt:** Alt har næsten den samme orange farve, så klippet lever af skyggerne og ikke af farverne. Helt tæt på kameraet er jorden blød, mest på grund af farten. Det sidste billede (0215) mangler sløringen fra farten og skal ligge i overgangen. Lyset er målt i alle billeder og flimmer 14 steder, men klippet er kun set som enkelte billeder (fem før regningen og fire fra selve filmen). Om bevægelsen føles rigtig, er jeres øjne bedst til at afgøre.

**Målt:** 50,1 s pr. billede, 3,2 timer i alt med 9 samples. Lyset ligger mellem 116 og 122 (af 255) og skifter højst 0,4 pr. billede. Flimmer (14 steder): i snit 1,3-1,5 tæt på og 1,5-1,8 længere væk end 5 km, og højst 0,01 % af det nære skifter mere end 20. Det er mere end i session 2 (0,4-0,8), men det meste kommer af målingen selv: Flyttes ét billede en halv pixel, giver det 1,0-1,3 og 1,9-2,2, fordi jorden er fuld af små skarpe former. **Kompressionen er 19 og ikke 16** (22,4 MB). Himlen ser ens ud med begge, også når forskellene gøres seks gange større.

### Åbningen (9 sekunder, 216 billeder)
Som prøven, men to ting er ændret (valgt af sessionen, kan ændres af jer): **Det blå bånd er svagere** (`ISDIS` 0,005 i stedet for 0,008), og **kameraet vipper langsomt fra 0,8 til 3 grader længere ned**. Så er der god plads til en titel på den sorte himmel først og mere bjerg til sidst. Tiden går nu ca. 250 gange for hurtigt (600 i prøven), fordi de samme 38 minutter varer 9 sekunder.

**Underteksten til åbningen er rettet i udkastet:** Solen ses ikke i klippet, og det blå er en tynd dis af is, ikke støvet om Solen.

![Åbningen til sidst](blender-proeve/olympus-aabningen-2.jpg)

**Klippet:** [1920 × 1080 (3,0 MB)](blender-proeve/olympus-aabningen-klip-1920x1080.mp4)

**Dommen: Ja, den er klar til filmen, og den er bedre end prøven.** Kameraets vip giver mere bjerg til sidst, calderaens kant lyser op som det sidste, og det blå bånd ligner ikke længere Jorden. **Det, der ikke er helt godt:** Mens lyset når siden under calderaen (ca. 6 sekunder inde), ses en kort, lodret og lige kant mellem lys og skygge i omkring et sekund. Den er ca. 40 pixel høj og kommer sandsynligvis fra en grænse mellem to striber i fotokortet (ikke undersøgt). Den er lille, og den kan rettes, men så skal klippet regnes igen (ca. 1,6 timer).

**Målt:** 26,3 s pr. billede (21,7 s, når intet andet kørte), 1,6 timer i alt med 16 samples. Lyset vokser jævnt fra 7 til 78 (af 255) og skifter højst 0,4 pr. billede. Flimmer: i snit 0,2-0,3 af 255 (billedet mod gennemsnittet af naboerne, 10 steder), og næsten ingen punkter (højst 0,0001 %) skifter mere end 20.

### Målt og tilføjet (siden)
**Målt:** højderne (CTX 20 m, ellers MOLA) og formerne under 250 m fra HiRISE ("skygge til form", 1 m i nettet og 0,5 m i lyset). Skalaen er tjekket: Former på 70-180 m, som CTX måler, findes i HiRISE-formerne med 83-96 % af højden, så intet er gjort større. De to kort lå ca. 57 m forskudt, og det er rettet. CTX glattes, hvor fotoet giver formerne, så intet tælles to gange. Uden for HiRISE-strimlen (6,6 km bred) kommer formerne fra CTX-fotoet, målt op mod HiRISE (r = 0,92).

**Tilføjet af os, altså opdigtet:** uden for strimlen ujævn jord under 80 m, lige så ru som den målte ved siden af (fotoet dér er for groft til at vise den), farverne og støvet i luften. Der er **ingen** opdigtede sten eller kratere på siden. Formerne på 125-250 m fra CTX-fotoet er ganget med 1,26, så de er lige så høje som i HiRISE.

**Den gamle scene er tjekket:** Koden til skrænten er ændret, så to billeder af `op` (120 og 239) er regnet igen. De ligner de gemte (i snit 0,1 af 255 i forskel).

**Ikke godt nok endnu:** Skråninger, der vender mod nord eller syd, er svagere end i virkeligheden, fordi Solen stod i vest i fotoet.

## Prøve 3: lavt over stenene og ud over kanten (1. januar 2027)

*Lavet af Opus xhigh.*

| Lige før kanten | Lige efter |
|---|---|
| ![Før](blender-proeve/olympus-kanten-foer.jpg) | ![Efter](blender-proeve/olympus-kanten-efter.jpg) |

**Klippet** (6 sekunder): [1920 × 1080 (7,3 MB)](blender-proeve/olympus-kanten-klip-1920x1080.mp4). De to billeder er nr. 62 og 106 fra klippet.

Kameraet flyver 1-1,5 m over jorden mod calderaens sydlige kant (17,7260° N, 133,3862° V). Jorden stiger ca. 5° op mod kanten og skjuler det meste af dybet, til der er ca. 15 m tilbage. Så falder skrænten ca. 28° de første 30 m og i snit ca. 38° over 60 m, og kameraet dykker blødt med ned. Bunden ligger ca. 2,9 km under kanten.

### Dommen
**Ja, det er filmens bedste øjeblik, og det virker.** Først er der kun sten, lange skygger og himmel, så en smal stribe langt væk, og så åbner hele calderaen sig. Kanten kommer som en overraskelse, og det er det rigtige landskab, der gør det.

**Det gode:**
- **Jorden følger med.** Der er sten og grus langs hele banen, ingen synlige kanter mellem felterne, og intet dukker op eller hopper, for alle sten er der fra første billede.
- **Nære sten er ikke længere grødede.** Blender regner selv bevægelsen, og lukkeren er kun åben en fjerdedel af tiden. En sten lige ved kameraet er stadig sløret som i en rigtig film.
- **Bunden og væggen er meget skarpere,** og det er målt: Formerne kommer nu fra HiRISE-fotos (1 m pr. punkt) i stedet for 6 m og 20 m.

**Det, der ikke er godt nok endnu:**
- **Skrænten nederst til højre i de sidste 1-2 sekunder er det svageste.** Klippen ligner udtværede striber, og der mangler blokke og skarpe klippetrin.
- **De sidste 2 sekunder ligner hinanden,** fordi bunden er flere kilometer væk. I filmen bør turen fortsætte tættere på væggen eller klippes videre ca. 1 sekund efter kanten.
- **Bunden er stadig lidt blød enkelte steder,** mest i venstre side og i felterne uden CTX-højder.
- **Sandet lige foran kameraet** har fået flere pletter og klynger af sten, men det er stadig lidt ens.

### Sådan blev de fire ting løst
1. **Jorden:** Ét fast felt på 82 × 82 m med 1 cm mellem punkterne dækker hele banen. Udenom ligger to grovere felter (490 m og 4,9 km). En længere tur kræver flere felter efter hinanden. Det er ikke prøvet.
2. **Bevægelsen:** Blenders egen sløring (Cycles) koster højst ca. 20 % mere tid (41,8 mod 34,0 s for det samme billede, og det første tal har også noget af opstarten med). Alle 276.515 sten ligger i én punktsky, så Blender ikke skal holde styr på dem én for én.
3. **Calderaens bund:** Seks HiRISE-fotos er lagt på plads efter CTX-fotoet (de lå ca. 100-180 m forkert) og regnet om til hældninger. Solens retning er regnet ud fra fotoets dato og klokkeslæt. Hvor CTX-højderne mangler, er 200 m-kortets falske, bløde buler glattet væk, og formerne op til 400 m kommer fra HiRISE.
4. **Stenene** ligger i klynger med småsten om de store, og der er flere store imellem.

### Målt og tilføjet
**Målt:** landet i stort (CTX, 20 m, ellers HRSC+MOLA) og formerne på ca. 4-120 m på kanten, væggen og bunden (op til 400 m, hvor CTX mangler). De sidste er regnet ud fra lyset i HiRISE-fotos ("skygge til form"). Det er et skøn: En mørk plet i støvet kan blive til en lille skråning. HiRISE dækker 77 % af de 16 × 16 km foran kameraet. Højderne er ikke gjort større.

**Tilføjet af os, altså opdigtet:** alle sten og alt grus, alt på jorden under ca. 4 m (bakker, trin, sandkorn, støv om stenene), hvor klippen stikker frem, og de lyse og mørke lag i den. Lysstyrken er 35 % højere i begyndelsen og falder blødt, som når et kamera retter sig ind. Solen står 13° oppe (9° i prøve 2), for ellers lå forgrunden i mørke.

### Målingerne (skyen, 4 kerner, intet grafikkort)
| | Samples | Blender (Cycles) | Luften | I alt |
|---|---|---|---|---|
| Klippet (144 billeder, 1920 × 1080) | 16 | 31,1 s | 3,6 s | **34,8 s pr. billede, 1 time og 29 minutter med opstart** |

Data: CTX 13 minutter, HiRISE ca. 2,5 minutter. Scenen bruger mindst 9,4 GB hukommelse (målt ved enkelte billeder, ikke ved hele klippet).

**Flimmer** (som i prøve 2, 0-255): tæt på i snit 2,0-2,3 og 0,1-0,3 % over 20, calderaen 0,7-0,8. Det er lidt mere end i prøve 2 (1,8 og 0,04 %), men farten er ca. 4-11 gange så høj. Om det kan ses, er jeres øjne bedst til at afgøre.
**Banen er blød:** Farten stiger fra 7 til 21 m/s og skifter højst 0,24 m/s pr. billede. Drejningen er højst 9° i sekundet og skifter højst 0,24° i sekundet pr. billede.

**Ny tid for 45 sekunder:** 8 sekunder åbning (17,2 s pr. billede), 10 sekunder sten og kant (ca. 36 s) og 27 sekunder flyvetur (40,8 s) er **ca. 11 timer og ca. 27 MB**, altså det samme som før. Fordelingen af sekunderne er et gæt.

### Kan hele filmen anbefales?
**Ja.** De tre svære ting (åbningen, stenene og kanten) er nu prøvet og holder. Det vigtigste, der mangler, er en flottere klippevæg tæt på. Det bør være det første i arbejdet med filmen, og det kan tage en session for sig.

### Faktatjek af det nye
| Påstand | Resultat | Kilde |
|---|---|---|
| HiRISE-billederne er frie | OK. Beskrivelsen siger CC0-1.0, og HiRISE skriver "public domain" | [astrogeo-ard](https://astrogeo-ard.s3.us-west-2.amazonaws.com/mars/mro/hirise/uncontrolled/PSP_009317_1980_RED/PSP_009317_1980_RED.json), [HiRISE](https://www.uahirise.org/PSP_007959_1980) |
| Deres plads på kortet er usikker med ca. 100 m | OK, læst samme sted. Vi flyttede dem 98-183 m | Samme |
| Væggen under kanten har mange tynde lag | OK: "hundreds of thin discontinuous layers" | [HiRISE](https://www.uahirise.org/PSP_007959_1980) |
| Solens retning i fotoene | Regnet ud. Højden passer med beskrivelsen inden for 0,1° i alle seks | PDS-beskrivelserne (LBL) |
| Kanten: 5° op og 28-38° ned, 2,9 km til bunden | Målt i vores samlede kort. Under ca. 40 m er kortet for groft til at sige, hvor skarp kanten er | `caldera_g.npy` |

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
- **Licensen for fotokortet:** public domain, og forfatterne skal nævnes (fundet 2. januar 2027, se "Session 4").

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

## Prøve 1 (skrænten, siden og calderaen)
Resultat, dom og målinger er flyttet til [arkiv/plan-olympus-film-proeve-1.md](arkiv/plan-olympus-film-proeve-1.md) (1. januar 2027).

## Udkast til hele filmen (forslag, I bestemmer)
**Ca. 45 sekunder, fra mørke til morgen, fem klip med bløde overgange, ingen tale.** Turen ender nede i calderaen.

| Tid | Ruten | Undertekst | Det lærer man |
|---|---|---|---|
| 0-8 s | Mørkt. Lyset kommer fra venstre, og hele bjerget dukker op | "Morgen på Mars. Solen er ved at stå op over Olympus Mons. Det blå øverst er en tynd dis af is, højt oppe i luften." (rettet i session 3: Før handlede den om det blå om Solen, men Solen ses ikke i klippet) | Skyer af is på Mars |
| 8-17 s | Lavt over sletten. Skrænten vokser frem af disen | "Drøm, at du er en fugl. I virkeligheden kunne du ikke flyve her: Luften er ca. 100 gange tyndere end på Jorden." | Den tynde luft |
| 17-26 s | Langs skrænten og op over kanten | "Olympus Mons ender i en skrænt. Her er den ca. 7 km høj." (rettet i session 2, fordi stedet er flyttet. Før stod der 8 km og Mount Everest) | Hvor stor den er |
| 26-34 s | Hurtigt op ad den lange side, hen over størknet lava | "Skorpen på Mars flytter sig ikke som Jordens plader. Så lavaen kom op det samme sted igen og igen, og bjerget blev kæmpestort." | Hvorfor den blev så stor |
| 34-45 s | Ind over kanten og ned i calderaen (klippet i prøven, men længere og roligere) | "Hullet er ikke lavet af et nedslag. Taget sank ned over et tømt kammer med smeltet sten, mindst seks gange." | Hvorfor der er hul i toppen |

**Bjergets linje:** Siderne skråner kun nogle få grader, så hele Olympus Mons ses aldrig som en spids. Tæt på er det kun skrænten, der rejser sig (første billede). Åbningen skal derfor ses langt væk fra eller højt oppefra, og den vinkel er ikke prøvet endnu.

**Faktatjek (26. december 2026):**
| Påstand | Resultat | Kilde |
|---|---|---|
| Luften er ca. 100 gange tyndere | OK ("less than 1 percent as dense as Earth's"; en anden NASA-artikel siger ca. 1,5 %, derfor "ca."). Læst som søgeuddrag | [NASA, Ingenuity](https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/) |
| En fugl kunne ikke flyve der | Egen slutning: Opdriften følger luftens tæthed, og Mars' tyngdekraft er kun ca. 2,6 gange mindre. Ingenuity skulle have meget store og hurtige rotorer | Samme |
| Væggen er ca. 8 km høj her (prøve 1's sted. Det nye sted: 7,2 km over 20 km, målt i MOLA) | OK: 8,3 km op over 20 km, målt i kortet. Mount Everest er ca. 8,85 km over havet | Kortet og [faktafilen](fakta-solsystemet/del3a-mars-kloden.md) |
| Lava løb ud over skrænten nogle steder (billedet Siden) | OK ("In some places, it has been partially overflown by lava emanating from the upper shield"). Gælder sydøst i kilden; ved vores sted i vest ses det i kortet, men uden en kilde. Læst som søgeuddrag | [DLR 2013](https://www.dlr.de/en/latest/news/2013/20130705_lava-flows-at-the-foot-of-olympus-mons_7520/@@download/file) |
| Skorpen flytter sig ikke, så lavaen hobede sig op ét sted | OK (USGS: Mars menes ikke at have aktiv pladetektonik; NASA: skorpen bliver, hvor den er, og lavaen hober sig op). Den lave tyngdekraft hjælper også. Læst som søgeuddrag | [USGS](https://www.usgs.gov/news/volcano-watch-volcanism-other-planets), [NASA](https://mars.nasa.gov/gallery/atlas/olympus-mons.html) |
| Mindst seks indsynkninger over et tømt kammer | OK, tjekket 30. oktober 2026 | [Faktafilen](fakta-solsystemet/del3a-mars-kloden.md), afsnit 2 |
| Blålig himmel om en lav Sol på grund af fint støv | OK. Kilden handler om solnedgang, og støvet virker på samme måde ved solopgang. Læst som søgeuddrag | [NASA/JPL 2015](https://www.jpl.nasa.gov/news/nasas-curiosity-rover-views-serene-sundown-on-mars/) |

## Kilder og licens
- **CTX-højdekort og -fotos:** USGS Astrogeology, Analysis Ready Data (`astrogeo-ard`), **CC0**. Kameraet er NASA/JPL/MSSS.
- **HiRISE-fotos (prøve 3):** USGS Astrogeology, Analysis Ready Data (`astrogeo-ard`, uncontrolled), **CC0**. Kameraet er NASA/JPL-Caltech/UArizona.
- **MOLA:** NASA/GSFC, CC0. **Viking:** NASA/JPL/USGS, public domain.
- **HRSC+MOLA** (hvor CTX mangler, og de store højder): ESA/DLR/FU Berlin, **CC BY-SA 3.0 IGO**. Derfor deles **prøvens billeder og klip under CC BY-SA 3.0 IGO:** Andre må bruge dem, også til at tjene penge, hvis de skriver kilden og deler videre på samme måde. Ordene "ESA/DLR/FU Berlin" skal stå ved filmen.
- **Hele filmen bruger MOLA i stedet for HRSC** (lavet i session 1, standard i dataskriptet). Så er alt frit, og filmen kan få den licens, I vil.

## Spørgsmål til jer
1. Er turen ud over kanten (prøve 3), åbningen og stenene (prøve 2) flotte nok? Skal det blå bånd i åbningen være svagere?
1. Skal hele filmen laves? (Min anbefaling: ja. Begynd med klippevæggen tæt på, for den er det svageste nu.)
2. **Besvaret 1. januar 2027:** Den skal bo ved Olympus Mons på Mars med en knap.
3. 30, 45 eller 60 sekunder? (Min anbefaling: 45.)
4. **Besvaret 1. januar 2027:** Ja, rolig lyd med svag vind og dybe toner, lavet af os selv.

## Sådan laves det igen
**Siden (session 3):** data med `olympus_film_data.alt('<mappe>', 'side')` (ca. 7 minutter), så `skraent-billede <mappe> side 0,108,162` og `skraent <mappe> side`. HiRISE hentes og laves af sig selv første gang (ca. 6 minutter, op til 9 GB hukommelse). Stederne står i `STEDER` i `olympus_film_skraent.py`. `olympus_film_gem.sh` gemmer billederne på en gren undervejs.

**Skrænten (session 2):** data med `olympus_film_data.alt('<mappe>', 'nord')` (10 minutter), så `skraent-billede <mappe> <slette|op> 20,130,230` og `skraent <mappe> <slette|op>`. HiRISE hentes og laves af sig selv første gang (ca. 4 minutter). Saml med `film <mappe> 24 skraent_op 16`. Kræver også `scikit-image` (stenformerne). Koden er i `olympus_film_skraent.py`.

**Væggen (session 1):** som kanten herunder, men `kant <mappe> 1920 9` giver nu hele turen på 11 sekunder (264 billeder), og `film <mappe> 24 kant_klip 20` samler den (20 er kompressionen, 17 gav 20,6 MB). Koden til væggen er i `olympus_film_vaeg.py`. Prøve 3 kan laves igen med koden fra PR #1240.

**Kanten (prøve 3):** data til calderaen som ved stenene (13 minutter), så `lav_olympus_film.py kant-billede <mappe> 62,106` og `kant <mappe>` (kan stoppes og fortsætte), og `film <mappe> 24 kant_klip`. Koden er i `olympus_film_kant.py` (banen, felterne, stenene, `måling`) og `olympus_film_hirise.py` (henter HiRISE og laver former af dem, sker af sig selv). Kræver ca. 10 GB hukommelse, så kør kun én ad gangen.

**Åbningen (prøve 2):** `lav_olympus_film.py bjerg`, `aabning-billede`, `aabning` og `film <mappe> 24 aabning`. Koden er i `olympus_film_aabning.py` (Solen, luften set udefra, kameraet) og `olympus_film_bjerg.py` (hele bjerget i 100 m).

**Stenene (prøve 2, del B):** `lav_olympus_film.py data <mappe>` (kun calderaen: `olympus_film_data.alt(<mappe>, 'caldera')`, ca. 9 minutter), så `sten-billede`, `sten` og `film <mappe> 24 sten_klip`. Koden er i `olympus_film_sten.py` (jorden, fordelingen, materialerne, billedet, klippet og `flimmer`) og `olympus_film_stenform.py` (de 14 former). Kræver også `scikit-image`.

**Prøve 1:** `billeder/solsystem/lav_olympus_film.py` (kommandoerne står øverst), `olympus_film_data.py` (henter og samler), `olympus_film_scene.py` (nettet, luften, farverne) og `olympus_film_blender.py` (Blender). Data fylder ca. 6 GB, tager ca. en halv time at lave og ligger ikke i repoet. Dataskriptet er prøvet fra bunden for ét område, Siden: 8,6 minutter og næsten det samme kort (32 % dækning mod 35 % i prøven). Skrænten og calderaen er lavet med de kladder, skriptet er samlet af, så der kan være små forskelle.
