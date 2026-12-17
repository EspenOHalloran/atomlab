# Drejebog: Stå på månerne (Europa, Enceladus og Titans søer)

*Opus med effort xhigh, 6. december 2026, spor Måner, punkt 5 i [lige-nu/maaner.md](lige-nu/maaner.md) ([prompten](arkiv/prompt-maaner-landing.md)). Kun dokumenter, intet er bygget. Skabelonen er [drejebog-maaner.md](drejebog-maaner.md) ("Under isen" og "Land med Huygens"), [retning.md](retning.md), [stilguide.md](stilguide.md) og tjekliste [D](tjeklister/d-ny-del.md) og [E](tjeklister/e-animation-grafik-kamera.md). Teknikken bygger på Stå på Mars ([kode/staa-paa-mars.md](kode/staa-paa-mars.md), [erfaringer/staa-paa-mars.md](erfaringer/staa-paa-mars.md), [maalinger/mars-g1.md](maalinger/mars-g1.md)). Fakta: [fakta-maaner-liv.md](fakta-maaner-liv.md) og et nyt faktatjek i afsnit 15 (Opus vurderede, to Sonnet-hjælpeagenter fandt kilderne).*

**Jeres krav (6. december 2026, ordret):** "Den skal sidde der. Altså fortælling, ui/ux og 3d skal være i top. Hvis de betyder xhigh eller max så er det sådan det skal være."

## 0. Kort fortalt
- **Ét forløb i 6 trin, to pr. måne:** Europa, så Enceladus, så Titan. Den røde tråd er **"Hvor er havet?"**: Det kommer tættere på for hvert stop (20 km nede, sprøjter op, ligger på overfladen).
- **Tre steder med rigtige data:** isflagerne i **Conamara Chaos** på Europa (Galileos billeder, ned til ca. 9 m pr. punkt), revnen **Damascus Sulcus** ved Enceladus' sydpol (Cassinis kort, 100 m pr. punkt) og mundingen af floden **Vid Flumina** ved **Ligeia Mare** på Titan (Cassinis radar, 351 m pr. punkt, og kløftens målte dybde).
- **Wow i 3D:** Jupiter ca. 23 gange så bred som fuldmånen over isen (striberne står på højkant), Saturn ca. 55 gange så bred med ringene som en tynd streg og fontæner i modlys, og Titans orange dis over en spejlblank sø af metan. Landingen går fra kredsløb ned til øjenhøjde som ved Mars.
- **Det, man selv finder:** Solen går ned bag Jupiter. På Enceladus hopper man ca. 40 m op. På Titan synker isen.
- **5 byggetrin**, hver én PR: L1 kernen og isen på Europa, L2 landingen og Europa-turen, L3 Enceladus, L4 Titan (effort **max**: to nye, svære shadere), L5 eftersyn og ydelse. Effort xhigh på de andre. Prompterne står i afsnit 17.

## 1. Kernesætningen, det første wow og det, man selv finder
*Efter fem minutter kan brugeren sige:*

- **A (anbefalet):** "På Europa ligger havet langt under isen, på Enceladus sprøjter det op gennem revner, og på Titan ligger der søer på overfladen, men af flydende metan."
- B: "Månerne langt ude er isverdener: Europas is er brudt op i flager, Enceladus sprøjter vand ud i rummet, og på Titan regner det med metan."
- C: A og til sidst "Ingen har stået der, så det, du ser, er tegnet ud fra billeder fra rumsonder."

*Grunden til A:* Den har den røde tråd (havet kommer tættere på), den bygger videre på "Under isen" uden at gentage den, og den kan siges med egne ord. Det ærlige fra C står i "Det så du" (slutlinjen) og i "Ærligt talt", ikke i kernesætningen.

**Det første wow** (stilguiden C1): Kameraet lander på en isflage på Europa. Mens det sænker sig til øjenhøjde, rejser **Jupiter** sig over horisonten bag isklumperne, ca. 23 gange så bred som fuldmånen, med striberne på højkant. Himlen er sort, og Solen er en lille, skarp prik bag én. Det sker, før man har læst mere end én linje.

**De næste wow:** Enceladus: **Saturn** sidder på horisonten, ca. 55 gange så bred som fuldmånen, med ringene set fra kanten som en tynd streg. Foran én stiger fontænerne op af revnen og lyser i modlyset, og sne falder langsomt ned. Titan: Kameraet falder gennem en **orange dis**, der tynder ud, og under den ligger en mørk, spejlblank sø og en flod i en dyb kløft.

**Det, barnet fortæller en ven:** "Fra Europa er Jupiter 23 gange så stor som Månen, og Solen går ned bag den." / "På Enceladus kan man hoppe 40 meter op og er næsten et minut om at lande." / "På Titan synker is."

**Noget, man selv finder** (C3, ingen tekst fortæller om det):
- **Europa:** Skrues klokken frem til aften, nærmer Solen sig Jupiter, Jupiter bliver en tynd segl, og Solen forsvinder bag Jupiter ca. 9° over horisonten. Den kommer ikke frem igen, før den er gået ned. Om morgenen er Jupiter fuld. (Regnet i afsnit 15: Europa står i Jupiters skygge en kort stund i hvert omløb, og fra Conamara står Jupiter lavt i vest.)
- **Enceladus:** Dobbelttryk (eller mellemrum) er et hop: ca. 40 m op og ca. 50 sekunder i luften, så man ser revnen og fontænerne ovenfra.

## 2. Stederne
| | Europa | Enceladus | Titan |
|---|---|---|---|
| **Stedet** | En isflage i **Conamara Chaos**, ca. 8,8° N, 86,1° Ø (271,9° V). Navnet: IAU, centrum 9,7° N, 87,3° Ø | Kanten af revnen **Damascus Sulcus** nær dens ende mod Saturn, ca. 71-72° S, ca. 20-25° Ø | Østkanten af kløften **Vid Flumina**, hvor floden løber ud i **Ligeia Mare**, ca. 74° N, ca. 116-118° Ø. Ligeia: IAU, centrum 79,7° N, 112,1° Ø |
| **Hvorfor her** | Det bedst fotograferede kaos på Europa (Galileo, 1997): isflager op til 13 km brede, der er brudt op, drevet og frosset fast. Jupiter står lavt i vest (centrum ca. 4° over horisonten, ca. 87 % af skiven ses) | Revnen med målte varme pletter (mindst ca. −100 °C, NASA PIA12082) og fontæner. Fra enden mod Saturn står hele Saturn over horisonten (centrum ca. 16-18° oppe) | En flod med målt kløft (240-570 m dyb og fyldt med væske, Cassinis radar) løber her ud i havet. Ligeia er det bedst målte hav (dybde, sammensætning, glat overflade) |
| **Himlen** | Sort, stjerner, Jupiter (12,2° bred), Solen 0,1° bred og ca. 25 gange svagere end hos os | Sort, Saturn (28,4° bred, sydpolen opad, ringene som en streg), Solen 0,06° bred | Orange dis. Solen ses næsten ikke som en skive, kun som en lysere del af himlen (afsnit 15). Saturn står lige under horisonten herfra (regnet) og kan ikke ses gennem disen om dagen |
| **Lyset ved start** | Morgen: Solen ca. 15° oppe i øst bag én, Jupiter næsten fuld, lange skygger mod vest | Lav sol fra siden, fontænerne i modlys (vinklerne regnes i L3) | Nordlig sommer (2017, Cassinis sidste år): diffust tusmørkelys, bløde skygger |
| **Tyngde** | 1,31 m/s² (ca. 1/7 af Jordens) | 0,113 m/s² (ca. 1/87) | 1,35 m/s² (ca. 1/7) |

*Valgt fra:* Et sted midt på Europas side mod Jupiter (Jupiter højt på himlen, men så skal man kigge op for at se den, og billederne er dårligere), Kraken Mare (større, men mindre målt, og ingen målt kløft) og klitterne ved krateret Selk, hvor Dragonfly skal lande (en idé til senere i [ideer.md](ideer.md), for søerne og klitterne ligger langt fra hinanden).

## 3. Den røde tråd
Spørgsmålet **"Hvor er havet?"** driver turen. På Europa ligger det langt under isen, på Enceladus kommer det op gennem revnerne, og på Titan ligger der væske på overfladen, men det er ikke vand. Til sidst lukker isklumpen ringen: På Europa ligger isen oven på havet, på Titan synker den.

| Trin | Delen af historien | Slutter med |
|---|---|---|
| 1 *Land på Europa* | **Ankomsten:** Jupiter fylder himlen | "Men hvorfor ser isen så rodet ud?" |
| 2 *Puslespillet* | **Sporet:** Flagerne passer sammen, isen er brudt op over noget blødt | "Havet er måske 20 km nede her. På Enceladus kommer det op …" |
| 3 *Land ved revnen* | **Beviset, man kan se:** fontænerne fra havet, Saturn på himlen | "Men fontænerne er ikke lige stærke hele tiden." |
| 4 *Tidevandet* | **Motoren:** Saturns træk åbner revnerne længst ude i banen | "Og på Titan ligger der væske helt fremme." |
| 5 *Ned gennem disen* | **Søen:** metan, der regner, løber og samler sig | "Men hvordan opfører is sig i den sø?" |
| 6 *Isklumpen* | **Det overraskende:** Isen synker | "Det så du" |

## 4. Fortællingen, der kan læses højt
*Til jer og til prøven. Sådan føles turen, i nutid, med de tal, der er faktatjekket i afsnit 15.*

> Du svæver over Europa, en hvid kugle med brune striber. Under dig lyser en gul ring. Dér er isen brudt op i flager, som en frossen sø, der har revnet. Du trykker, og du falder. Billedet af isen bliver skarpere og skarpere, og så står du på en isflage. Himlen er kulsort. Bag dig står Solen, lille og skarp. Og foran dig, over horisonten, står Jupiter. Den er så stor, at 23 fuldmåner kunne ligge på række hen over den. Den står helt stille, for Europa vender altid samme side mod Jupiter. Og dens striber står på højkant, fordi du står ved Europas ækvator og ser den ude ved kanten.
>
> Rundt om dig ligger flager af is, nogle store som en by, og imellem dem et rodet felt af klumper. Fra oven ligner det et puslespil, der er blevet rystet. Du skubber tre flager tilbage, og de gamle striber passer sammen igen. Isen er brudt op og flyttet. Forskerne tror, at vand eller blød is var lige under. Langt under dig, måske 20 km nede, ligger havet.
>
> Nu Enceladus, en lille, kridhvid måne ved Saturn. Du lander ved sydpolen, på kanten af en revne, der er 500 meter dyb. Ud af den stiger fontæner af damp og is, og Solen skinner gennem dem, så de lyser. Det sner, meget langsomt. Over horisonten sidder Saturn, 55 fuldmåner bred, og ringene er bare en tynd streg, for du står næsten præcis i deres plan. Fontænerne kommer fra et hav under isen. Du spoler tiden frem, og Enceladus kredser om Saturn. Længst ude i banen sprøjter fontænerne flere gange kraftigere. Forskerne tror, at Saturn trækker i månen og åbner revnerne lidt.
>
> Til sidst Titan. Du falder ned i en orange dis, så tyk, at du ikke kan se noget. Først langt nede kommer jorden frem: en mørk, blank flade og en flod i en dyb kløft. Du lander på kanten af kløften. Det er tusmørke midt på dagen, og der er ca. −180 grader. Søen foran dig er ikke vand, men flydende metan, den gas, vi har i naturgas. Den regner ned, løber i floder og samler sig i søer. Du kaster en klump is i søen. Den synker, for flydende metan vejer kun halvt så meget som vand, og isen er tungere.
>
> Ingen har stået der. Kun Huygens er landet, på Titan, langt fra søerne. Det, du så, er tegnet ud fra billeder og radar fra rumsonder i kredsløb.

## 5. Forløbet trin for trin
Linjen er Forløb-klodsen (`js/forloeb.js`). Hver Så har højst to sætninger og under ca. 160 tegn. Gæt i alle seks trin. "Næste ›" står der hele tiden (B2), og "Vis mig" gør handlingen. Feltet `om`: *"En tur i 6 trin om at stå på tre måner. Bagefter leger du frit."*

| Trin | Spørg | Gæt (og svaret bagefter) | Gør | Så | "Hvorfor …?" (`mereSpørg` og `mere`) |
|---|---|---|---|---|---|
| 1 *Land på Europa* | Nu lander vi på Europa, hvor isen er brudt op. Hvor stor tror du, Jupiter ser ud på himlen derfra? | *Som en stjerne* ("Den er meget større.") / *Som Månen hos os* ("Endnu større.") / *Over 20 gange så bred som Månen* ("Ja, ca. 23 gange.") | Tryk på den gule ring på Europa for at lande | Jupiter er ca. 23 gange så bred som fuldmånen hos os. Den står altid samme sted, for Europa vender altid samme side mod Jupiter. | *Hvorfor står Jupiters striber på højkant?* Du står ved Europas ækvator og ser Jupiter ude ved horisonten. Jupiters akse peger mod nord, og det er til højre for dig, så striberne står lodret. |
| 2 *Puslespillet* | Rundt om dig ligger isflager, nogle store som en by. Hvad tror du, der er sket med isen? | *En meteorit slog ned* ("Så ville der være et krater.") / *Isen er brudt op og flyttet* ("Ja. Puslespillet viser det.") / *Den har altid set sådan ud* ("Så ville de gamle striber ikke være brudt over.") | Træk de tre gule flager tilbage, så stregerne passer sammen | Flagerne passer sammen som et puslespil. Isen er brudt op og flyttet, måske fordi der var vand eller blød is lige under. | *Hvordan kan is bryde op?* Forskerne tror, at vand eller blød is var kommet tæt på overfladen, måske kun ca. 3 km nede. Så kom flagerne fri, drev rundt og frøs fast igen. Ingen har set det ske. |
| 3 *Land ved revnen* | Nu lander vi ved Enceladus' sydpol, ved en af de fire lange revner. Hvad tror du, du ser fra kanten? | *Ingenting, det er bare en revne* ("Revnen er ikke tom.") / *Damp og is, der sprøjter op* ("Ja.") / *Gløder som lava* ("Nej. Revnen er over 100 grader varmere end isen omkring, men stadig langt under frysepunktet.") | Tryk på den gule ring ved revnen for at lande | Fontænerne sprøjter vand og is op fra havet under isen. Det meste falder ned igen som sne. | *Hvorfor er Saturns ringe bare en streg?* Enceladus kredser næsten præcis i ringenes plan, så du ser dem fra kanten. Ringene er brede, men meget tynde. |
| 4 *Tidevandet* | Fontænerne er ikke lige stærke hele tiden. Hvornår i banen tror du, de er stærkest? | *Tættest på Saturn* ("Nej, dér er de svagest.") / *Længst fra Saturn* ("Ja.") / *Det er ligegyldigt* ("Nej, de skifter med banen.") | Tryk ⏩, og se fontænerne, mens Enceladus kredser (banen øverst i midten) | Længst fra Saturn er fontænerne flere gange kraftigere. Forskerne tror, Saturns tidevandskraft åbner revnerne lidt dér. | *Hvordan kan Saturn åbne en revne?* Banen er ikke helt rund, så Saturn strækker månen lidt forskelligt hele vejen rundt, og isen bøjer. Det ælter også månen og holder havet flydende. |
| 5 *Ned gennem disen* | Titan har tyk luft og store søer ved nordpolen. Hvad tror du, søerne er lavet af? | *Vand* ("Vand er frosset til is her.") / *Flydende metan* ("Ja.") / *Lava* ("Nej, det er alt for koldt.") | Tryk på den gule ring ved Ligeia Mare, og fald ned gennem disen | Ved ca. −180 °C er metan flydende. Floden her løber i en kløft, der er flere hundrede meter dyb. | *Hvorfor ses jorden først langt nede?* Disen er tæt hele vejen ned. Huygens' kamera kunne først se jorden ca. 30 km oppe. |
| 6 *Isklumpen* | På Jorden flyder is på vand. Hvad tror du, der sker med en klump is i Titans sø? | *Den flyder* ("Det gør den i vand, men ikke her.") / *Den synker* ("Ja.") / *Den smelter* ("Nej, det er alt for koldt.") | Tryk på søen for at kaste en isklump | Den synker. Flydende metan vejer kun ca. halvt så meget som vand, så isen er tungere end søen. | *Hvorfor flyder isen så på Europa?* Is vejer ca. 9/10 af vand, så i vand flyder den. Derfor ligger Europas is oven på havet. I metan er isen den tunge. |
| **Det så du** | Kernesætningen. Slutlinjen: "Af de tre måner er der kun landet en rumsonde på Titan. Resten er tegnet ud fra billeder fra rumsonder i kredsløb." | – | Vælg en vej | – | – |

- **Opsamlingen** (B17, siger noget nyt, ikke det samme som "Under isen" og "Land med Huygens", som har varme kilder, Clipper og Juice, og "regn, floder og søer" og Dragonfly):
  - *Hvorfor er det spændende?* "Så langt fra Solen burde månerne være frosset helt igennem. Men kæmpeplaneterne ælter dem med tidevandskraft og holder dem varme indeni. Det er derfor, der er hav under isen på Europa og Enceladus."
  - *Hvad betød det?* "Før rumsonderne ledte man efter flydende vand på planeter tæt nok på en stjerne. Månerne viste, at tidevand kan holde et hav flydende under isen langt ude i kulden. Så kan der være mange flere have i universet, end man troede."
  - *Faktatjekkes i L4* mod NASA's side om "ocean worlds" (at tidevandet holder havene flydende, og at have under is findes langt fra Solen).
- **Vejene i "Det så du":** "Under isen ›" (primær, hvis den ikke er taget, ellers "Land med Huygens ›"), "Se Europa ved Jupiter ›", "Leg frit" og "Tag turen igen". En vej vises kun, når den findes (A9).
- **Mærker i trinene** (`mærke`, B16): trin 2 "Puslespillet ✓", trin 6 "Isen synker ✓".
- **Vinkene** (B5, kun mens trinet venter): trin 1 og 3 "Tryk på den gule ring.", trin 2 "Træk den gule flage hen til den stiplede kant.", trin 4 "Tryk ⏩ øverst, og hold øje med fontænerne.", trin 6 "Tryk på søen foran dig."
- **Tager turen over fem minutter i prøven** (6 trin med tre landinger er i overkanten), deles den i to: "Stå på Europa" (trin 1-2) og "Stå ved Saturns måner" (trin 3-6). Spørgsmål 1 i afsnit 18.

## 6. Wow i 3D pr. trin (stilguiden C1)
*Hvert byggetrin skriver wow-øjeblikket ned, tager skærmbilleder før og efter, spørger "ville en 13-årig sige wow?" og forbedrer mindst én gang (tjekliste E, Wow-runden). Her står, hvad der skal ses.*

### Trin 1: Land på Europa
- **De første 5 sekunder (i kredsløb):** Europa fylder det meste af billedet i halvlys fra siden (Solen til venstre), de brune striber og pletter skarpe i grænsen mellem dag og nat. Jupiter står *uden for billedet* bag kameraet, så svaret på gættet ikke ses (tjekliste D). En gul ring pulserer blødt over Conamara med navnet ved siden af.
- **Landingen:** Kameraet glider ned i en bue (pc ca. 8 s, tablet det samme). Over ca. 300 km skærpes kloden af Galileos regionale billeder (detaljekort som ved Mars M7a), og under ca. 5 km toner det over (0,35 s, et tæppe som `mars-taeppe`) til landskabet. Så sænker kameraet sig fra 1,2 km til øjenhøjde (1,7 m) og retter sig op mod vest: Jupiter rejser sig over isklumperne. Med `ROLIG` toner det direkte til stedet.
- **Lyset:** Ingen luft. Solen er en hvid prik på 0,1° og ca. 25 gange svagere end hos os, men isen er lys, så eksponeringen tilpasser sig (som `eksponering()` ved Mars). Skyggerne er sorte i kanten, men den side, der vender mod Jupiter, får et svagt varmt **Jupiterskær** (Jupiters lys kastet tilbage). Stjernerne er svage, når Solen er oppe, og klare om natten.
- **Jupiter:** Den rigtige størrelse (12,2°), det rigtige sted (vest, centrum ca. 4° oppe) og den rigtige fase efter Solen (fuld om morgenen, segl om aftenen), med striberne på højkant (Jupiters akse er parallel med Europas). `lavGasplanet` med Jupiter-kortet og vindene (genbrug fra `js/kosmos/jupiter.js`), og et tyndt lysende ring af luft, når Solen står bag den.
- **Overfladen:** Galileos billede af isen (gråhvid, en svag brun tone efter NASA's billede i naturlige farver), isflager med glatte toppe og stejle kanter, imellem dem et rodet felt af klumper, og tværs over flagerne de gamle dobbeltrygge (to parallelle volde). Tæt på: rimfrost og små isklumper tegnet i shaderen (efter mønstret fra Mars' sten, men kantede og lyse).
- **Bevægelse:** Næsten intet bevæger sig. Det er pointen: stille og koldt. Jupiters skyer driver langsomt. Klokken (tidsknappen) lader Solen gå (et døgn på Europa er 3,55 jorddøgn).
- **Wow-tjek:** Står Jupiter stort og skarpt mod den sorte himmel lige over flagernes kanter? Er der lange skygger mod Jupiter? Kan man se, at det er is (ikke sten)?

### Trin 2: Puslespillet
- **Første billede:** Kameraet stiger lodret op fra flagen til ca. 15 km og ser ned (1,5 s, `ROLIG`: toning). Galileos billede af Conamara toner frem som et kort over landskabet. Tre flager er tonet gule og ligger skævt, og deres rigtige pladser er stiplede.
- **Gør:** Man trækker hver flage (ring på flagen, stiplet mål, B5: inden for ca. 25 px glider den selv på plads og drejer rigtigt). Når den sidste klikker, lyser de gamle dobbeltrygge op hen over alle tre, så man ser stregerne fortsætte. "Puslespillet ✓".
- **Bagefter:** Kameraet sænker sig igen til flagen (1,5 s).
- **Ærligt:** De tre flager og deres "gamle" pladser er tegnet af os efter Galileos billede (forskerne har lavet den slags genopbygninger af Conamara). Det står som et mærke i scenen: "Pladserne er tegnet efter billedet".

### Trin 3: Land ved revnen (Enceladus)
- **Første billede:** Enceladus, kridhvid, fra siden mod sydpolen, med fontænerne svagt i modlys (`lavEnceladus` fra `fontaener.js`, men fontænerne slukket under gættet, tjekliste D). Ringen ved Damascus Sulcus. Saturn står bag kameraet.
- **Landingen:** Som på Europa, men kameraet lander med revnen foran sig og Saturn over horisonten til højre.
- **Lyset:** Lav sol fra siden og lidt foran, så fontænerne lyser i modlys (fremadspredning). Isen er den mest reflekterende i Solsystemet (NASA), så alt er lyst, og skyggerne er dybblå-sorte. Saturn kaster et svagt gyldent lys.
- **Saturn:** 28,4° bred (ca. 55 fuldmåner), sydpolen opad (man står ved Enceladus' sydpol), ringene set fra kanten som en tynd, lys streg, og ringenes skygge som et mørkt bånd på Saturn (Solen står lidt under ringplanet i 2026). `lavGasplanet` med ringskyggen (genbrug fra `js/kosmos/saturn.js`).
- **Overfladen:** Revnen (500 m dyb, 2 km bred, med volde på ca. 100 m på begge sider, gennemsnit fra Porco m.fl. 2006), isblokke på 10-100 m som på Cassinis billede i 4 m pr. punkt (PIA06252), og et glat tæppe af sne.
- **Bevægelse:** **Fontænerne** (nyt): gardiner af damp og iskorn, der stiger op af revnen fra flere kilder (gerne de steder, Cassini målte dem, Porco m.fl. 2014), lyser i modlyset og toner ud opad. **Sneen** (nyt): langsomme korn, der daler ned omkring én. Tyngden er så svag, at alt tager tid.
- **Wow-tjek:** Står fontænerne som lysende søjler mod den sorte himmel med Saturn ved siden af? Ses det, at sneen falder langsomt?

### Trin 4: Tidevandet
- **Første billede:** Uændret scene. Øverst i midten (B12) en lille tegning af banen: Saturn og Enceladus' bane, tegnet meget mere aflang end den er (mærket "Banen er tegnet mere aflang"), med en prik for Enceladus og en måler "Fontænerne".
- **Gør:** ⏩ (tidsknappen) lader Enceladus kredse (1,37 døgn på ca. 20 s). Fontænerne skruer op og ned i takt: kraftigst længst ude. Gjort, når en hel omgang er set.
- **Wow-tjek:** Kan man se forskel på fontænerne nær og fjern uden at kigge på måleren? Ellers gør forskellen tydeligere (og sig i "Ærligt talt", at den er gjort tydeligere).

### Trin 5: Ned gennem disen (Titan)
- **Første billede:** Titan som en glat, orange kugle (`lavTitan`), ringen ved Ligeia Mare nær nordpolen. Med kontakten "Under disen" kunne man se søerne, men den er slukket (svaret må ikke ses).
- **Faldet** (nyt, det svære): Kameraet falder ind i disen. Billedet bliver orange og tåget, Solen forsvinder i disen, og der er intet at se. Ca. 30 km oppe dukker jorden svagt frem: mørke søer, lysere land og en flod. Disen tynder ud nedad (som Huygens så). Kameraet lander på kanten af kløften og ser ned langs floden mod søen.
- **Lyset:** Tusmørke midt på dagen, diffust lys uden skarpe skygger, himlen lidt lysere, hvor Solen står (ingen skive), og mørkere opad. Ingen Saturn: Den står lige under horisonten. Farverne efter Huygens' målinger (de samme som i "Land med Huygens").
- **Overfladen:** Kløften (stejle sider, 240-570 m dyb, målt), floden i bunden i samme højde som havet, en bugt, der er en druknet floddal, og bakket land langs kysten (radarbilledet).
- **Søen** (nyt, det svære): mørk og næsten spejlblank, der spejler den orange himmel (radaren målte en meget glat overflade), helt nær kysten så klar, at man kan ane bunden. Små ringe, hvis det regner.
- **Wow-tjek:** Føles faldet som at dykke i tåge? Ser søen våd og blank ud, ikke som en flad farve?

### Trin 6: Isklumpen
- **Gør:** Et tryk på søen kaster en isklump i en langsom bue (tyngden er 1/7 af Jordens, og luften er tyk). Plask: dråberne flyver højt og falder langsomt. En lille rund **lup** (som lupen i "Under isen", `snit.js`) viser et snit ned i søen: klumpen synker mod bunden. "Isen synker ✓".
- **Regn** (i laboratoriet, kontakten "Regn (sjælden)"): store dråber (op til ca. 9,5 mm), der falder ca. 6 gange langsommere end på Jorden (regnet, afsnit 15), og ringe på søen. Ikke i turen, for det regner sjældent.
- **Wow-tjek:** Er det tydeligt i lupen, at klumpen synker (ikke bare forsvinder)?

### Nye effekter og genbrug
| Nyt (shadere og systemer) | Genbrugt |
|---|---|
| Overfladen af is (lys, Jupiterskær, rimfrost, isblokke efter Mars' sten) | Landskabets net i ringe, lagene, skyggerne i strimler og AO fra `js/solsystem/landskab.js` (se afsnit 10) |
| Himmel uden luft (sort, stjerner efter eksponeringen, Solen 0,06-0,1°) | Landingen fra 1,2 km, toningen, at dreje hovedet og kikkerten fra Stå på Mars |
| Jupiter og Saturn på himlen i rigtig størrelse, plads og fase, lys rand ved formørkelse | `lavGasplanet` (planet.js), kortene og vindene fra `jupiter.js` og `saturn.js`, ringskyggen |
| Fontæner og sne (punkter, der flyver i buer regnet i vertex-shaderen) | Kloderne til landingen: `lavIsmåne`, `lavEnceladus` og `lavTitan` |
| Titans dis indefra (himlen og tågen i landskabet) og faldet gennem den | Farverne på disen fra "Land med Huygens" (`nedtur.js`) |
| Søen af metan (spejling, Fresnel, gennemsigtig ved kysten, ringe) og regnen | Lupen fra "Under isen" (`snit.js`), kortkøen (`kortkoe.js`), `hent.js`, skarphed-vagten (`skarphed.js`) |
| Puslespillet (et lag i scenen) og banetegningen | Forløb-klodsen, fortælleren, Styr-boksen, tidsknappen og "Hvorfor?"-kortene |

## 7. UI og UX på telefon, tablet og pc (tjekliste D)
*Skærmbilleder af hvert trin på 844×390, 892×412, 1024×768, 1280×800, 800×1280 og 1920×1080, plus 2560×1080 for puslespillet og banetegningen.*

| Fase | Telefon på langs (844×390) | Tablet på langs og pc | Tablet på højkant (800×1280) |
|---|---|---|---|
| **I kredsløb** | Linjen i kolonnen til højre (260 px, B15), scenen 584 × 390. Ringen er mindst 44 px at trykke på, navnet står ved den | Linjen under scenen (tablet) eller i bunden (pc) | Linjen under scenen, månen fylder bredden |
| **Landingen** | Intet skifter højde (B15). Højden står lille øverst til venstre ("12 km", i midten lå den oven i Indstillinger, L4) | Som telefonen | Som telefonen |
| **Stående** | Billedet først (A6): 2-3 s uden linje efter landingen. Skilte "Jupiter: ca. 23 × Månen", "Solen" og "Mod Jupiter ›" inden for scenen (B18), mindst 13 px. Træk drejer hovedet, knib er kikkerten | Som telefonen, skiltene kan stå større | Jupiter skal ses: kameraets lodrette vinkel og retning regnes, så Jupiter og flagernes kant står i den høje, smalle scene |
| **Puslespillet** | Billedet fylder scenen (584 × 390). Flagerne er mindst 64 px, målet stiplet, en ring på flagen, man skal tage fat i. Linjen bliver i kolonnen | Billedet højst ca. 700 px bredt midt i scenen | Billedet i scenens bredde |
| **Banetegningen** | 120 × 80 px øverst i midten, dækker ikke fontænerne (de står i midten og nederst) | 160 × 100 px | 160 × 100 px |
| **Lupen (Titan)** | 120 px rund, nederst til venstre over fortælleren | 150 px | 150 px |
| **Det så du** | Kortet midt i scenen kan læses uden at rulle (`læsSlutKort`) | Som telefonen | Som telefonen |
| **Laboratoriet** | Højre panel foldet første gang (`FOLD_LAVT`), "‹" henter det | Panelet ved siden af | Panelet under scenen |

- **Stilguiden A:** Én stemme (linjen under en tur, fortælleren ellers). Stien "‹ Menu › Solsystemet › Stå på månerne › Europa". Én vigtig knap ("Land ›" som "Vis mig" i trin 1, 3 og 5 er klodsens). Kant og 44 px på alt, der kan trykkes. Lagene ens. Billedet først efter hver landing. Gul ring = tryk her (B9), gule flager = det, man flytter, gule gæt (B13). Rød og orange kun om varme: Titans dis er orange, fordi den *er* orange, men ingen knapper i orange.
- **Stilguiden B:** Scenen virker i alle faser (man kan dreje hovedet, også mens man gætter). Målene er runde (ringen, flagerne, et tryk hvor som helst på søen). Hvert træk har en start og et slut. Det, trinet ikke handler om, er tonet ud (skiltene i trin 2 og fontænerne under gættet i trin 3).
- **Tastatur:** Pilene drejer hovedet, Enter lander ved ringen, flagerne kan vælges med Tab og flyttes med pilene. Alt, der kan trykkes, er `<button>` eller har en knap ved siden af.
- **Risici, der skal måles:** Skiltene for Solen og Jupiter oven i hinanden om aftenen (slås sammen til ét, når de står under ca. 60 px fra hinanden). Jupiter på tablet på højkant (lille vandret synsvinkel). Banetegningen og fontænerne på telefonen. Puslespillets flager med fingre på telefonen.

## 8. Laboratoriet bagefter
Efter turen åbner laboratoriet i to skridt (B8): først scenen og det, man styrer med, så panelet, når man selv åbner det.
- **Bjælken:** "Europa", "Enceladus" og "Titan" (den måne, man står på, er grå). Et tryk letter, flyver og lander det nye sted (med `ROLIG` en toning). "Op i kredsløb" står først, mens man står.
- **Styr-boksen ("Indstillinger"):** skyderen **"Klokken"** (Solens plads på stedet), kontakterne **"Navne"** og på Enceladus **"Fontæner"**, på Titan **"Regn (sjælden)"**. Tidsknappen lader Solen gå (Europa: et døgn på ca. 2 min, Enceladus: ca. 40 s, Titan: ca. 4 min).
- **Højre panel** (budgettet): titel ("Conamara Chaos på Europa"), højst to tal (fx "Tyngde: ca. 1/7 af Jordens", "Ca. −160 °C"), højst tre sætninger, højst fire spørgsmål, så "Vil du vide mere?" og "Ærligt talt", lukkede.
- **Hvordan ved vi det?** (højst fire pr. måne):
  - *Europa:* "Hvordan ved vi, at flagerne har flyttet sig?" (de passer sammen, og de gamle rygge fortsætter fra flage til flage). "Hvorfor står Jupiter stille på himlen?" (bundet rotation, findes i Ordbogen). "Hvorfor står Jupiters striber på højkant?" "Hvorfor er himlen sort midt på dagen?" (ingen luft til at sprede lyset).
  - *Enceladus:* "Hvordan ved vi, at fontænerne skifter med banen?" (Cassini målte lysstyrken af sprøjtet mange gange gennem flere år). "Hvor varm er revnen?" (mindst ca. −100 °C målt ved Damascus, over 100 grader varmere end isen omkring). "Hvorfor er ringene bare en streg?" "Hvorfor kan man hoppe så højt?"
  - *Titan:* "Hvordan ved vi, hvor dyb søen er?" (Cassinis radar sendte signaler ned gennem metanen og hørte ekkoet fra bunden i maj 2013). "Hvordan ved vi, at kløften er så dyb?" (radaren målte højden af kanten og floden). "Hvor er Saturn?" (lige under horisonten, for søen ligger lige uden for den halvdel af Titan, der vender mod Saturn, og om dagen kan den alligevel ikke ses gennem disen). "Regner det tit?"
- **Hver tekst bor ét sted** (retningen, Indhold 8): Svarene på spørgsmålene står i `js/data/maaner/staamaaner.js` og bruges både i turens "Hvorfor …?" og i panelet, så de ikke kan sige noget forskelligt.
- **Vil du vide mere?** Europa Clipper flyver forbi Europa ca. 50 gange fra 2031, men lander ikke. En lander til Europa er kun foreslået. Dragonfly skal efter planen sendes af sted tidligst i juli 2028 og nå Titan sidst i 2034, hvor den lander i klitterne. Hvor meget Enceladus sprøjter ud (ca. 200 kg vand i sekundet). De "magiske øer" i Ligeia Mare.
- **Ærligt talt** (pr. måne, afsnit 9).

## 9. Data og ærlighed
### Kortene og højderne (tjekket med `curl` 6. december 2026)
| Måne | Hvad | Kilde | Opløsning | Licens | Kan hentes? |
|---|---|---|---|---|---|
| Europa | Isens billede tæt på (lag 1) | USGS, Bland 2021, "Photogrammetrically Controlled, Equirectangular Galileo Image Mosaics of Europa" (doi 10.5066/P9VKKK7C): `12ESCHAOS_01` (16. december 1997) i `Europa_Mosaics_Equirectangular.zip` på `asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/Europa/Europa_mosaics/` | 9 m pr. punkt i mosaikken, 41 × 17 km (NASA: de mindste ting, man kan se, er ca. 20 m) | "Use constraints: none" (USGS), credit NASA/JPL/USGS, Galileo SSI-holdet | Ja. Zip-filen kan læses fil for fil over nettet (centralkataloget og én fil ad gangen med `Range`) |
| Europa | Området omkring (lag 2) | Samme: `E6ESBRTPLN01` (20. februar 1997) | 53 m, 195 × 51 km | Som ovenfor | Ja |
| Europa | Regionen og kloden (lag 3) | Samme (`17ESREGMAP01`, 222 m) og den globale mosaik på 500 m (findes som `europa-8k.jpg`). *L1: Kun den globale blev brugt til lag 3 (512 m pr. punkt), for E6ESBRTPLN01 dækker lag 2 helt.* | 222-500 m | Som ovenfor | Ja |
| Europa | Højderne | **Ingen fri højdemodel af Conamara.** Tegnes ud fra skyggerne i billederne (fotoklinometri, Solens retning fra billedets etiket) og en model af flagerne (glatte toppe, stejle kanter), afstemt efter NASA's tal ("ridges hundreds of meters tall") | – | Vores | – |
| Europa | Farvetonen | NASA Photojournal PIA19048 (Galileos billede i naturlige farver) som en svag tone | – | NASA, public domain | Ja (photojournal) |
| Enceladus | Polkortet (lag 2-3) | USGS `Enceladus_Cassini_ISS_SPole30S_100m_HPF.tif` (Schenk og McKinnon 2024) | 100 m, polar stereografisk, 5824² | "Please cite authors" | Ja (S3) |
| Enceladus | Tæt på (lag 1) | Cassini ISS-billeder af Damascus fra lave forbiflyvninger, fra `pds-rings.seti.org/holdings/volumes/COISS_2xxx/` (søgemaskinen `opus.pds-rings.seti.org` er lukket i miljøet) | Undersøges i L3 | NASA, public domain | Arkivet ja, søgningen nej |
| Enceladus | Højderne | Bland m.fl. 2020 (USGS, `enceladus_2019pm_topography.tif`, 2,2 km pr. punkt) for det store, revnens tværsnit fra Porco m.fl. 2006 (500 m dyb, 2 km bred, volde 100 m), og fotoklinometri for resten | 2,2 km | "Please cite authors" | Ja (S3) |
| Enceladus | Fontænerne | Kildernes plads: Porco m.fl. 2014 (AJ 148:45, tabellen over ca. 100 kilder) | – | Artiklen | iopscience er åben, tabellen tjekkes i L3 |
| Titan | Kysten, floden og havet | USGS `Titan_SAR_HiSAR_MosaicThru_T104_Jan2015_clon180_128ppd.tif` (Cassinis radar til og med forbiflyvningen T104, mosaikken er fra januar 2015) | 351 m (46080 × 23040, 8 bit, Positive East). Ligeia fylder ca. 1.000 rækker | USGS/NASA/JPL | Ja (S3), læses række for række med `Range` (ca. 50 MB) |
| Titan | Højderne | Kløftens dybde 240-570 m og floden i havets højde (Poggiali m.fl. 2016), havbunden (Mastrogiuseppe m.fl. 2014, op til ca. 160 m) og lavt vand under 5 m langs en fjerdedel af kysten (Stofan m.fl. 2012). Landet: tegnet efter radarbilledet | – | Tal fra artiklerne | – |
| Titan | Farverne og lyset | Huygens DISR (Tomasko m.fl. 2005) og ESA's farvebillede PIA07232, som "Land med Huygens" bruger | – | ESA Standard Licence (findes) | Ja |
| Alle | Jupiter og Saturn | Kortene i repoet (`jupiter-4k`, Saturns kort) | – | Som i `KILDER.md` | Findes |

**Radarbilledet er ikke et foto.** Lyst betyder ru eller skrå jord for radaren, mørkt betyder glat (søen). Det bruges til at lægge søen, floden og bakkerne, ikke som farve. Huygens' farver er fra landingsstedet ved ækvator, ca. 4.000 km fra søerne (regnet), og det siges.

**Domæner:** Alle kilder, der skal bruges, er åbne i miljøet (`asc-pds-services.s3…`, `planetarynames.wr.usgs.gov`, `photojournal.jpl.nasa.gov`, `pds-rings.seti.org`, `pds-atmospheres.nmsu.edu`, `iopscience.iop.org`). Navnelisten hentes fra `asc-planetarynames-data.s3.us-west-2.amazonaws.com` (det virkede). **Lukket:** `opus.pds-rings.seti.org` (søgemaskinen til Cassinis billeder). Den skal kun åbnes, hvis L3 vil vælge Damascus-billeder med søgning i stedet for at gå arkivet igennem. `agupubs.onlinelibrary.wiley.com` og `science.org` har en robotkontrol (kan ikke løses med domæner, artiklerne læses gennem ADS, arXiv eller Wikipedia).

### Hvad er målt, og hvad er tegnet ("Ærligt talt")
- **Europa:** "Billedet af isen er Galileos fra 1997. Højderne er gættet ud fra skyggerne i billedet og tegnet af os, og alt mindre end ca. 20 m er tegnet. Jupiter står det rigtige sted, er den rigtige størrelse og har den rigtige fase, men skyerne er fra et kort, ikke fra den dag. Ingen har stået på Europa. Strålingen ville dræbe et menneske på kort tid, og der er ingen luft."
- **Enceladus:** "Kortet er Cassinis (100 m pr. punkt). Revnens form er tegnet efter målte gennemsnit (500 m dyb, 2 km bred), og isblokkene efter Cassinis skarpeste billede. Fontænerne er tegnet efter billeder fra rummet, for ingen har set dem nedefra, og sneen er tegnet tættere, end den er. Banen er tegnet mere aflang, og forskellen på fontænerne er gjort tydeligere."
- **Titan:** "Kysten og floden er fra Cassinis radar (351 m pr. punkt), og kløftens dybde er målt. Bakkerne, farverne og lyset er gættet, farverne ud fra Huygens' målinger ved ækvator, langt fra søerne. Kun Huygens er landet på Titan, i 2005 og ikke her. Regn er sjælden og kun set indirekte."

## 10. Motoren (teknikken)
- **Fra kredsløb til jorden** som Stå på Mars (`ståPå` i `js/kosmos/mars.js`): flyv mod stedet, læg kortene i grafikkortet, mens kameraet står stille over stedet (`lægÉt`, kortkøen i strimler), lav shaderne på forhånd (`lavShadereFørst`), regn de første skygger, ton over (0,35 s) og land fra 1,2 km til 1,7 m. Ingen ryk, mens noget bevæger sig.
- **Landskabet:** Det, der er fælles med Mars, er nettet i ringe (16 lagkagestykker, `regnSynlige`), højderne fra fire lag i vertex-shaderen, normalen i punkterne, skyggekortene i strimler (grove, mens Solen flytter sig), AO og frigivelsen, når man letter. Det, der er nyt pr. måne, er overfladens shader (is, sne, Titans jord og sø), himlen og det, der står på den.
  - **Anbefalet (spørgsmål 3):** L1 trækker den fælles del ud af `js/solsystem/landskab.js` til `js/solsystem/landskab-kerne.js`, så Mars og månerne bruger den samme motor. Mars skal være uændret: de samme billeder byte for byte (`landskab-lille.mjs` før og efter), testene `mars-*` og `staa-*` grønne og `staa-tid.mjs tablet` målt før og efter i samme session (erfaringen om, at testmaskinen skifter fart). Kræver Solsystemets go, for det er dets fil.
  - *Mulighed B:* Sporets egen motor i `js/maaner/isverden.js` med kopier af nettet og skyggerne. Rører ikke Mars, men to motorer skal holdes ved lige, og rettelserne fra Mars (skarphed, strimler, kortkø) kommer ikke af sig selv.
- **Data:** `billeder/solsystem/lav_isverden.py` (nyt) laver lagene (billeder i gråtoner, 16 bit-højder som Mars' lag, WebP eller PNG) fra kilderne i afsnit 9, med adresserne øverst. Det henter kun de vinduer, der skal bruges (zip-filen fil for fil, radarkortet række for række). Tjek af kanterne og søjlerne (tjekliste E: kopierede eller tomme søjler, Positive East eller West, skyggebillede af højderne gange 8).
- **Fotoklinometri** (Europa og Enceladus): Højden langs Solens retning regnes ud fra lysstyrken (lysere = hælder mod Solen), og driften fjernes med et højpasfilter, så kun formerne under ca. 2 km kommer fra billedet. De store former kommer fra modellen (flagerne) eller højdekortet (Enceladus). Testes på et skyggebillede: Skal ligne Galileos billede, når det belyses som i billedet.
- **Himlen på stedet:** Solens retning, Jupiters eller Saturns retning og fasen regnes i JS ud fra stedet, klokken og banen (bundet rotation, Jupiters akse parallel med Europas). En test tjekker tallene (højde over horisonten, retning, at Solen er bag Jupiter ved formørkelsen), ikke billedet (tjekliste E).
- **Faldet på Titan** bruger disens farver fra "Land med Huygens" og en ny tåge i landskabets shader (tæthed efter højden). Ingen fast længde fra kameraet i tågen (tjekliste E).
- **Søen:** Under havets højde tegner landskabets shader en sø i stedet for jord (ingen ekstra net): himlens farve spejlet med Fresnel, mørk nedad, bunden svagt synlig i lavt vand, små ringe ved regn og plask. På pc også en spejling af kysten i halv opløsning (en `#define`), på tablet kun himlen.

## 11. Ydelse (Tab A11 og `LAV_KVALITET`)
| | Pc | Tablet (`LAV_KVALITET`, Tab A11) | Tests (`TEST_HURTIG`) |
|---|---|---|---|
| Nettet | 1024 × 900 som Mars | 640 × 640 som Mars (Titan 512 × 512, lavere landskab) | 256 × 300 |
| Teksturer i grafikkortet pr. måne | højst ca. 250 MB | **højst ca. 150 MB** (Mars målte 403-849 MB) | små |
| Over nettet pr. måne | højst ca. 20 MB | højst ca. 15 MB (retningen: en klode højst 20 MB) | – |
| Skygger | skarpe i strimler, grove, mens Solen flytter sig | som Mars (strimler 128 × 256) | 128 × 128 |
| Skygger på Titan | ingen skyggekort (lyset er diffust), kun AO | ingen | ingen |
| Isblokke og sten tæt på | alle tre lag | uden mellemlaget (som Mars' `STEN_FULD`) | – |
| Fontæner | ca. 40.000 punkter | ca. 12.000 | 2.000 |
| Sne og regn | ca. 3.000-4.000 | ca. 1.000 | 300 |
| Søens spejling | himlen og kysten (½ opløsning) | kun himlen | kun himlen |
| Jupiter og Saturn | kort 4k, 128 segmenter | kort 2k, 64 segmenter | 1k |
| Gløden | slået fra, mens man står (som Mars) | slået fra | slået fra |

- **Kun én måne ad gangen:** Kortene frigives, når man letter (`frigivBilleder` med sporets egen ejer), og den næste månes kort hentes under flyvningen.
- **Punkterne bevæger sig i vertex-shaderen** (startplads, fart og tid som attributter), så JS ikke rører dem hvert billede. Store punkter tæt på kameraet koster fyld: højst ca. 24 px på tablet.
- **Skarphed-vagten** (`js/solsystem/skarphed.js`) bruges, mens man står på touch, som ved Mars.
- **`ROLIG`:** Ingen flyvninger (toning), puslespillets flager hopper på plads, hoppet på Enceladus bliver en toning op og ned, fontænerne og sneen bevæger sig stadig (de er det, man skal se), men flimrer ikke.
- **Måling:** Hvert byggetrin skriver i [ikke-afproevet.md](ikke-afproevet.md), hvad I skal måle med `?maal` på Tab A11 (stå stille, dreje hovedet, ⏩ og klokken). Et værktøj `tests/vaerktoejer/maane-tid.mjs` (som `staa-tid.mjs`) sammenligner delene i testbrowseren, og kontakter i måleren (`atomlabMålerKontakter`) kan slå fontæner, skygger og spejling fra på tabletten. Holder Tab A11 ikke ca. 60 billeder i sekundet stående, skrues der ned i den rækkefølge: fontænernes antal, spejlingen, isblokkenes mellemlag og nettet.
- **Trinnet "Let"** findes ikke endnu. Når det kommer, får månerne nettet fra tests og ingen skygger.

## 12. Hvor det bor, filerne og links begge veje
- **Anbefalet (spørgsmål 2):** Et nyt fænomen **`staamaaner`** ("Stå på månerne") i Solsystemet under Saturn ("Forsøg") sammen med "Under isen" og "Land med Huygens". Ingen ny del i menuen, og gitteret med kloderne er det samme. Turen `staa-paa-maanerne` i `js/data/forloeb/` og `liste.js`.
- **Filerne, sporet ejer:** `js/maaner/staamaaner.js` (fænomenet), `js/maaner/isverden.js` (overflader og himle pr. måne), `js/maaner/fontaener-naer.js`, `js/maaner/titansoe.js`, `js/maaner/puslespil.js`, `js/data/maaner/staamaaner.js` (stederne, tal og tekster uden Three.js, testes i Node), `js/data/forloeb/staa-paa-maanerne.js`, `billeder/solsystem/maaner-landskab/` med `lav_isverden.py`, `docs/kode/maaner-staa.md` og `tests/maaner-staa.mjs`.
- **Solsystemets filer med et go:** `js/solsystem/landskab.js` (kernen trækkes ud, spørgsmål 3), en linje i `js/solsystem.js`, `FÆNOMEN_IDER` i `js/data/faenomener.js` og knapperne "🧍 Stå på Europa" ved Europa (`js/data/sider/jupiter.js`) og "🧍 Stå på Enceladus" og "🧍 Stå ved Titans søer" ved Enceladus og Titan (`js/data/sider/saturn.js`), som linkene "Se under isen ›" i M3.
- **Links begge veje:** "Det så du" i "Under isen" får "Stå på Europa ›", og "Land med Huygens" får "Stå ved Titans søer ›" (sporets egne filer). Christiaan Huygens' bog spørges i Videnskabsfolkene-sporet.
- **Rør ikke:** Venus' og Mars' egne filer (ud over kernen med go), `scene3d.js` og de fælles klodser (bruges, ændres ikke).

## 13. Ordene
Ingen nye fagord er nødvendige: Turen bruger "isflager", "revne" og "tyk luft". Allerede i Ordbogen: **bundet rotation**, **tidevandskraft**, **fontæne**, **metan** og **radar**. Kun hvis L2 vil bruge ordet i linjen: **Kaos** (på Europa): "Et område på Europa, hvor isen er brudt op i flager, som er drevet rundt og frosset fast igen i et rodet felt af isklumper. Conamara Chaos er det bedst fotograferede." (faktatjekkes i L2).

## 14. Prøven med sønnen
Efter ti minutter uden hjælp ([guide-proeven.md](guide-proeven.md)): *Hvad gjorde du først? Hvor gik du i stå? Hvad handlede det om?* Og:
1. Hvordan ser det ud at stå på Europa? (Isen er brudt op i flager, og Jupiter fylder himlen.)
2. Hvor kommer fontænerne på Enceladus fra, og hvornår er de stærkest? (Fra havet under isen. Længst fra Saturn.)
3. Hvad er Titans søer lavet af, og hvad sker der med is i dem? (Metan. Isen synker.)
4. Har nogen stået der? (Nej. Kun Huygens er landet, på Titan. Resten er tegnet ud fra billeder fra rummet.)

Turen er god nok, når I bagefter kan sige kernesætningen med jeres egne ord. Tager den over fem minutter, deles den i to (afsnit 5).

## 15. Fakta
Alt fra [fakta-maaner-liv.md](fakta-maaner-liv.md) bruges med dens sikkerhed. **De nye påstande** (faktatjekket af Opus xhigh 6. december 2026 i stedet for Fable, kilderne fundet af to Sonnet-hjælpeagenter og vurderet af Opus, råtabellerne i sessionens notater). S = sikker (åbnet i en officiel eller primær kilde), RS = ret sikker, U = usikker.

| Påstand | Kilde | Sikkerhed og ordlyd |
|---|---|---|
| Conamara Chaos: 9,7° N, 87,3° Ø, ca. 144 km | IAU's navneliste (shapefilen `EUROPA_nomenclature_center_pts`, åbnet) | S |
| Flager op til 13 km brede, brudt op og flyttet, "enabled by ice-crusted water or soft ice close to the surface" | NASA PIA00591 (åbnet) | S. Skriv "nogle store som en by" og "måske vand eller blød is" |
| Billederne: 54 m pr. punkt 20. februar 1997, de mindste ting ca. 20 m 16. december 1997. USGS' mosaik af dem har 9 m pr. punkt | NASA PIA00591 og PIA01403 (åbnet), USGS-mosaikkens etiket (åbnet) | S. Skriv "Galileos billeder fra 1997", ikke "9 m skarpe" |
| Dobbeltrygge: "ridges hundreds of meters tall", sprækker 1-2 km brede, ét system over 300 m højt | NASA Europa Facts og PIA01664 (åbnet) | S. Flagernes højde over feltet er ikke fundet i en åbnet kilde: skriv intet tal |
| Kaos dannes måske over linser af vand "as shallow as 3 kilometres" | Schmidt m.fl. 2011, *Nature* 479:502 (abstract åbnet) | S, at det er en tolkning ("suggest"). Skriv "forskerne tror", "måske kun ca. 3 km nede" |
| Europa vender altid samme side mod Jupiter, omløb 3,55 døgn | NASA Europa Facts, NSSDC (åbnet) | S |
| Europa står i Jupiters skygge en kort stund i hvert omløb (ca. 3 % af omløbet) | arXiv:1608.07372 (åbnet, "eclipse relative time" 0,033) og regnet: skyggens halve vinkel set fra Europa 6,1° (asin(71.492/671.100)) mod Solens højeste afstand fra Europas baneplan ca. 3,6° (Jupiters hældning 3,13° + banens 0,47°) | RS. Skriv "en kort stund i hvert omløb" |
| Solen går ned bag Jupiter set fra Conamara | Regnet: stedet 8,8° N, 86,1° Ø ser Jupiters centrum 3,9° over horisonten i retning 269° (vest). Ved formørkelsen står Solen bag Jupiter, og den bevæger sig ca. 4,2° i timen, så den forsvinder ca. 9° oppe og kommer frem under horisonten | RS (regnet, tjekkes med en test i L1) |
| Jupiter er 12,2° bred set fra Europa, ca. 23 gange fuldmånen (0,52°) | Regnet: 2 · atan(71.492 / 671.100). Jupiters radius 71.492 km og Europas afstand 671.100 km (NSSDC og JPL, åbnet) | S (regnet). Skriv "ca. 23 gange" |
| Jupiters striber står næsten lodret fra Conamara | Regnet: Jupiters akse er parallel med Europas (Europa kredser i Jupiters ækvatorplan, hældning 0,47°), og ved ækvator ligger aksen vandret mod nord | RS (regnet, tjekkes i L1) |
| Sollyset ved Europa er ca. 25 gange svagere end ved Jorden | NASA Europa Facts (åbnet) | S |
| Europa har kun "a tenuous atmosphere of oxygen" | NASA Europa Facts (åbnet) | S. Skriv "ingen luft at tale om" |
| Ca. −160 °C ved ækvator i gennemsnit (ca. 110 K), ca. 50 K ved polerne | Wikipedia "Europa (moon)" (åbnet) | RS. Skriv "ca. −160 °C" |
| Tyngden på Europa 1,31 m/s² | NSSDC (åbnet), regnet af JPL's GM 3.202,7 km³/s² og radius 1.560,8 km: 1,315 | S |
| En lander til Europa er kun foreslået | Wikipedia "Europa Lander" (åbnet: "Cancelled NASA lander", aldrig finansieret) | S |
| Tigerstriberne: fire, i gennemsnit 130 km lange, 2 km brede og 500 m dybe, volde på ca. 100 m, ca. 35 km imellem | Wikipedia efter Porco m.fl. 2006, *Science* 311:1393 (Wikipedia åbnet, artiklen ikke) | RS. Skriv "ca." og "i gennemsnit" |
| Damascus Sulcus: centrum 80,6° S, 74,1° Ø, ca. 125 km, enderne ved ca. 17° Ø og 114° Ø | IAU's navneliste (åbnet) | S |
| 101 fontæner | NASA/JPL 28. juli 2014 (åbnet) | S. Skriv "over 100" |
| Det meste af sprøjtet falder ned igen som sne | NASA "Enceladus" ("most of it falling like snow back to the moon's surface", åbnet) | S |
| Sprøjtet er "several times greater" længst fra Saturn (apocentre) end tættest på | Hedman m.fl. 2013, *Nature* 500:182 (abstract åbnet) | S. At tidevandet åbner revnerne, er forskernes forklaring: skriv "forskerne tror" |
| Isblokke på 10-100 m ved sydpolen, set i ca. 4 m pr. punkt 14. juli 2005 | NASA PIA06252 (åbnet) | S |
| Mindst ca. 170 K (ca. −103 °C) nær Damascus Sulcus, over 100 K varmere end omkring | NASA PIA12082 (åbnet) | S. Skriv "mindst ca. −100 °C" |
| Enceladus er "the most reflective body in the solar system" | NASA "Enceladus" (åbnet) | S |
| Tyngden 0,113 m/s², undvigelsesfarten 0,239 km/s | Regnet af JPL's GM 7,21037 km³/s² og radius 252,1 km (åbnet). Wikipedias infobox siger 0,108 km/s, det er forkert (ny fælde) | S (regnet) |
| Et hop på ca. 40 m og ca. 50 s | Regnet: et hop på 45 cm på Jorden giver farten ca. 3 m/s. h = v²/2g = 39 m, t = 2v/g = 52 s | S (regnet, uden luft). Skriv "ca. 40 m" og "næsten et minut" |
| Enceladus kredser i Saturns ækvatorplan (ringplanet), omløb 1,37 døgn | JPL SSD (i = 0,0 mod Laplace-planet, åbnet), NSSDC (hældning 0,00, åbnet), NASA (32,9 timer) | S |
| Saturn 28,4° bred set fra Enceladus (ca. 55 fuldmåner) | Regnet: 2 · atan(60.268 / 238.400). Saturns radius 60.268 km (NSSDC) | S (regnet) |
| Fra Damascus' ende mod Saturn står hele Saturn over horisonten | Regnet: ca. 71-72° S, 20-25° Ø giver centrum 16-18° oppe, skiven 2-32° | RS (regnet, vinklerne endeligt i L3) |
| Solen krydsede Saturns ringplan i maj 2025, så Solen står lavt ved sydpolen i 2026 | Wikipedia "Saturn" (2025, åbnet), BAA og NASA APOD (6. maj 2025, kun søgeresultat) | RS. Skriv "foråret 2025" eller lad datoen være |
| Ca. 200 kg vand i sekundet | Hansen m.fl. 2006 og 2011 (kun søgeresultat), Wikipedia (åbnet) | RS. Skriv "et par hundrede kg i sekundet" (som fakta-filen) |
| Sprøjtet laver Saturns E-ring | NASA "Enceladus" (åbnet) | S |
| Ligeia Mare: centrum 79,7° N, 112,1° Ø (Wikipedia: 78-79° N), ca. 126.000 km², Titans næststørste hav | IAU's navneliste (åbnet), Wikipedia "Ligeia Mare" (åbnet) | S |
| Ligeia er op til ca. 160 m dyb, målt med radaren 23. maj 2013 (T91) | ESA om Mastrogiuseppe m.fl. 2014 ("We find the greatest depth to be about 160 m", åbnet) | S |
| Ligeia er mest metan | ESA om Le Gall m.fl. 2016 ("dominated by liquid methane rather than ethane", åbnet). Tallene 71/12/17 % står kun i Wikipedia | S for "mest metan". Skriv ingen procenter |
| Overfladen er meget glat, ingen tegn på bølger (højst nogle millimeter) | Heslar m.fl. (arXiv:2007.00804, åbnet, efter Zebker m.fl. 2014), Wikipedia ("flat within a few millimeters") | RS. Skriv "næsten spejlblank" |
| "Magiske øer": lyse pletter, der kommer og går, måske bølger, bobler eller noget, der svæver eller flyder | Hofgartner m.fl. 2014, *Nature Geoscience* (abstract åbnet), NASA Photojournal (åbnet) | S |
| Vid Flumina: kløfter knap 1 km brede, op til 570 m dybe (240-570 m), sider over 40°, fyldt med væske, væsken i nogle i havets højde | ESA 58303 og JPL "Cassini finds flooded canyons on Titan" (åbnet) | S. "Over 400 km lang" står kun i Wikipedia (RS) |
| Vid Flumina: centrum 72,9° N, 117,75° Ø, 71,3-74,1° N | IAU's navneliste (åbnet) | S |
| Ca. −180 °C (93,65 K ved Huygens, ca. 90-91,5 K ved polerne) og lufttrykket 1.467 hPa (ca. 1,5 gange Jordens) | Fulchignoni m.fl. 2005, *Nature* (åbnet), Jennings m.fl. 2016 (NTRS, åbnet) | S |
| Tyngden ca. 1,35 m/s² | Regnet af JPL's GM 8.978,1 km³/s² og radius 2.574,8 km (åbnet): 1,354 | S (regnet) |
| Lyset på jorden er ca. 1.000 gange svagere end sollys på Jorden | ESA 36280 (åbnet) | S. Skriv "som tusmørke" |
| Solen forsvinder i disen ved ca. 50° fra lodret, uden at skifte farve | Wikipedia "Atmosphere of Titan" efter beregninger (åbnet) | RS. Skriv "ses næsten ikke som en skive" |
| Saturn kan ikke ses om dagen gennem disen, kun som lidt lysere himmel | Wikipedia "Atmosphere of Titan" efter beregninger (åbnet). Ingen NASA- eller ESA-tekst fundet | RS (beregninger) |
| Ved Vid Fluminas munding står Saturn under horisonten | Regnet: 74° N, 116° Ø giver Saturns centrum ca. 7° under horisonten (Titan vender altid samme side mod Saturn, Saturn står over 0°, 0°) | S (regnet) |
| Flydende metan vejer ca. 0,45 g/cm³ ved 91-95 K, flydende ethan ca. 0,65 og vandis ca. 0,92 | NIST Chemistry WebBook (methane og ethane, åbnet), Wikipedia "Ice" (0,9167, åbnet) | S. Derfor synker vandis i alle blandinger af metan og ethan. Hofgartner og Lunine 2013 handler om is af metan og ethan, ikke vandis (ny fælde) |
| Huygens' "sten" var is af vand og kulbrinter | NASA PIA07232 (åbnet i M5b) | S |
| Regnen: dråberne kan blive op til ca. 9,5 mm og falder ca. 6 gange langsommere end på Jorden | 9,5 mm: Loftus og Wordsworth 2021 efter Lorenz 1993 (arXiv:2102.09570, åbnet). Farten er regnet: Faldfarten går som √(g · ρ(væske) · d / ρ(luft)), med g 1/7, metan 0,45 g/cm³ og luften ca. 4,4 gange tættere (5,3 kg/m³) giver ca. 1/8 for samme dråbe, ca. 1/6-1/7 for de større dråber | RS (regnet). Lorenz' 1,6 m/s er ikke åbnet |
| Regn er kun set indirekte: store ændringer på jorden efter en storm i 2010, "most consistent with widespread methane rainfall" | Turtle m.fl. 2011 (ESA, åbnet) | S |
| Vinden ved jorden er svag, ca. 1 m/s de nederste 5 km | Bird m.fl. 2005, *Nature* (åbnet) | S |
| Cassinis sidste tætte forbiflyvning af Titan: 22. april 2017 (UTC) | NASA og ESA (åbnet) | S |
| Dragonfly: tidligst juli 2028, fremme sidst i 2034, lander i klitterne i Shangri-La | NASA "Dragonfly" og dragonfly.jhuapl.edu (åbnet) | S |
| Huygens er den eneste landing i det ydre solsystem | Wikipedia "Huygens (spacecraft)" (åbnet) | RS |

**Nye fælder** (skrives i [fakta-faelder-liv.md](erfaringer/fakta-faelder-liv.md)): Wikipedias undvigelsesfart for Enceladus (0,108 km/s) passer ikke med JPL's GM og radius (0,239 km/s). Galileos "20 m" i NASA's tekst er de mindste ting, man kan se, ikke punktstørrelsen (USGS' mosaik har 9 m pr. punkt). "Europas temperatur er aldrig over −160 °C" står ikke på NASA's side: Gennemsnittet ved ækvator er ca. 110 K (−163 °C), og det kan blive varmere midt på dagen. "Is flyder i Titans søer" (Hofgartner og Lunine 2013): Artiklen handler om is af metan og ethan, der måske kan flyde, hvis den er fuld af små bobler. Vandis synker (NIST: metan ca. 0,45 g/cm³). "Bølger på 1,5 cm på Kraken Mare": Barnes m.fl. 2014 fandt de første bølger på Punga Mare, og tallene i Wikipedia hører til en anden tolkning. Skriv ingen bølgehøjde. "Solen ses som en lille plet fra Titan": Beregninger siger, at den forsvinder ca. 50° fra lodret, så ved søerne ses den næsten ikke som en skive.

## 16. Byggetrinene (et go pr. trin)
*Model: Opus. Effort **xhigh** til hvert trin og **max** til L4 (jeres krav: max til et trin med en ny, svær shader, når det løfter kvaliteten). Én session pr. trin. Status "prøve", til jeres søn har prøvet. Hvert trin har sin wow-runde (C1), skærmbilleder på alle størrelser (afsnit 7), 5-10 nye tjek og en linje i [ikke-afproevet.md](ikke-afproevet.md) om målingen på Tab A11.*

- [x] **L1: Kernen og isen på Europa** (stor, xhigh, lavet 6. december 2026, se [kode/maaner-staa.md](kode/maaner-staa.md) og [erfaringer/staa-paa-maaner.md](erfaringer/staa-paa-maaner.md)). Lavet som beskrevet, og desuden: linjerne i `js/solsystem.js` og `js/data/faenomener.js` (fænomenet under Saturn, svar 2), ankomsten kl. 6,6 (lange skygger mod Jupiter i stedet for kl. 7) og startblikket tilpasset smalle skærme. Kernen trukket ud af `landskab.js` med Mars uændret (spørgsmål 3, kræver Solsystemets go), `lav_isverden.py` for Europa (lagene og højderne), `js/maaner/isverden.js` med isens overflade, himlen uden luft, Jupiter med plads, størrelse og fase, Solen, stjernerne og klokken (Solen går ned bag Jupiter). Fænomenet `staamaaner` åbner direkte på flagen i Conamara (landingen kommer i L2). At dreje hovedet og kikkerten. Testen: tallene for Jupiter og Solen i Node, landskabet åbner, Mars' billeder uændrede, konsollen ren.
- [x] **L2: Landingen og Europa-turen** (mellem-stor, xhigh, lavet 6.-7. december 2026, se [kode/maaner-staa.md](kode/maaner-staa.md)). Lavet som beskrevet, med tre ændringer efter wow-runden: **Ingen toning**: Kloden og landskabet står i samme verden med samme lys, så kameraet flyver uden tæppe fra kredsløb til 1,7 m (landingen fra 1,2 km er den samme som ved Mars). **Kredsløbet nord for stedet** (Solen fra venstre, grænsen mellem dag og nat på højkant ved ringen). **Puslespillet** er tre stykker af én stribet flage i Galileos billede E6ESBRTPLN01 (53 m pr. punkt), flyttet ud i det rodede felt af os, så ryggene altid passer, og det står i billedet og i "Ærligt talt". Desuden svag tegnet uro i isen fra ca. 50 m til 2 km, så landingen ikke er slørret, "Jupiter ›" ved kanten, når man har drejet væk, og laboratoriets puslespil med "Puslespillet ✓".
- [x] **L3: Enceladus** (stor, xhigh, lavet 7. december 2026, se [kode/maaner-staa.md](kode/maaner-staa.md) og [erfaringer/staa-paa-maaner.md](erfaringer/staa-paa-maaner.md)). Lavet som beskrevet, med disse ændringer: **Stedet** står på voldens top lige ved kanten (73,16° S, 21,92° Ø, ca. 5 km fra enden), for fra 1,7 m bag en afrundet kant kunne revnen ikke ses. **Ankomsten kl. 10** (ikke lav sol fra siden): Solen står ca. 23° oppe på tværs af revnen, så den fjerne væg ligger i skygge, og fontænerne står i modlys foran den. Saturn er så en segl (ca. 20 %). **Saturn er 29,3° bred** (2 · asin, ca. 56 fuldmåner), ikke 28,4° (ny fælde). **Fontænerne** er søjler, et gardin og gnister (ikke kun punkter, som lignede klatter), ca. én stråle pr. 1,2 km. Kildernes plads fra Porco m.fl. 2014 kunne ikke læses (robotkontrol hos iopscience, CDS svarede ikke). **Polkortet** er Bland m.fl. 2018 (ikke Schenk og McKinnon 2024, ny fælde). Ringskæret på Saturns natside og flyvningen mellem månerne (væk, toning, ind) er lagt til.
- [x] **L4: Titan** (stor, max, lavet 7.-8. december 2026, se [kode/maaner-titan.md](kode/maaner-titan.md) og [erfaringer/staa-paa-maaner.md](erfaringer/staa-paa-maaner.md)). Lavet som beskrevet, med disse ændringer: **To steder:** kanten af kløften (ca. 300 m dyb, ca. 1 km før mundingen) og stranden ved bugten ("🌊 Ned til søen"), for fra kanten kan isklumpen ikke nå søen. **Kl. 18:** Solen står ca. 26° oppe mod vest, næsten lige frem ned ad kløften (modlys over bugten). **Lag i disen** under faldet (tegnet, fra wow-runden: ens orange dis i de første sekunder lignede en fejl). **Ingen skyggekort** på Titan (lyset er diffust, kun AO, `lavKerne({ skygger: false })`, Mars er uændret). **Kysten spejles kun på pc** (`SPEJL`). Faktatjekket rettede tre ting: radarkortet er en mosaik fra januar 2015 (billederne til og med forbiflyvningen T104), Saturn står under horisonten ved stedet (ikke ved hele Ligeia Mare), og regnen er skrevet som det, der er set (en storm i 2010 og et mørkere område).
- [x] **L5: Eftersyn og ydelse** (mellem, xhigh, lavet af Opus xhigh i stedet for Fable 17. december 2026, PR #716, #717 og PR 3, se [lige-nu/maaner.md](lige-nu/maaner.md)). Målepakken (`maane-tid.mjs`, kontakter i måleren og linjen i Ikke afprøvet), eftersynet (`maane-eftersyn.mjs`: højre panel foldet på telefonen, navnene inden for scenen, banetegningens knap på 44 px), wow-runde 2 (Europas rygge i mellemafstanden) og faktatjekket (to formuleringer rettet). Opgaven var: Hele turen på alle størrelser med et kritisk blik (stilguiden A, B og C, tjekliste D), wow-runde nummer to på alle tre landinger, faktatjek af alle tekster i programmet, målepakken til Tab A11 (`maane-tid.mjs`, kontakter i måleren), hele testsamlingen og en linje i [plan-fable.md](plan-fable.md) under "Kan tjekkes af Fable senere". Kan slås sammen med L4, hvis L4 ender lille.

## 17. Prompterne
*Kopieres til en ny session. Hver session navngives "Måner · L<n>: …", læser kun det, der står, og beder om go, før den bygger.*

**L1:**
> Spor Måner, trin L1 i docs/drejebog-maaner-landing.md: "Kernen og isen på Europa". Model Opus, effort xhigh. Læs: CLAUDE.md-læsekortet, docs/lige-nu/maaner.md, drejebogens afsnit 0-2, 6 (trin 1), 9, 10, 11 og 15, docs/kode/staa-paa-mars.md, docs/erfaringer/staa-paa-mars.md og tjekliste E og F. Du ejer js/maaner/staamaaner.js, js/maaner/isverden.js, js/data/maaner/staamaaner.js, billeder/solsystem/maaner-landskab/ (med lav_isverden.py), docs/kode/maaner-staa.md og tests/maaner-staa.mjs. Med go (står i drejebogens afsnit 18) må du trække den fælles del af js/solsystem/landskab.js ud til js/solsystem/landskab-kerne.js, men Mars skal være uændret: de samme billeder byte for byte med tests/vaerktoejer/landskab-lille.mjs før og efter, testene mars-* og staa-* grønne og staa-tid.mjs tablet målt før og efter i samme session. Byg Europa: lagene fra USGS' Galileo-mosaikker (12ESCHAOS_01, E6ESBRTPLN01, 17ESREGMAP01, den globale), højderne med fotoklinometri og en model af flagerne, isens shader, himlen uden luft, Jupiter med den rigtige plads, størrelse og fase, Solen, stjernerne og klokken. Tjek med tal i en test, at Jupiters centrum står ca. 4° over horisonten mod vest, og at Solen går bag Jupiter ved formørkelsen. Wow-runden (stilguiden C1) med skærmbilleder før og efter. Mål teksturerne med ?maal (højst ca. 150 MB på tablet). /faktatjek på nye tekster, /faerdig, PR og merge.

**L2:**
> Spor Måner, trin L2 i docs/drejebog-maaner-landing.md: "Landingen og Europa-turen". Model Opus, effort xhigh. Læs: CLAUDE.md-læsekortet, docs/lige-nu/maaner.md, drejebogens afsnit 1, 3, 5 (trin 1-2), 6 (trin 1-2), 7, 8 og 12, docs/kode/maaner-staa.md, docs/kode/forloeb.md og tjekliste D og E. Byg Europa i kredsløb med den gule ring, flyvningen ned (som ståPå i js/kosmos/mars.js: kortene lagt i grafikkortet, mens kameraet står stille, toningen og landingen fra 1,2 km), turen staa-paa-maanerne med trin 1-2 og puslespillet (Galileos billede af Conamara, tre gule flager med stiplede mål, runde mål), en midlertidig slutning, panelet, "Hvordan ved vi det?" og laboratoriets bjælke. Med go: knappen "🧍 Stå på Europa" i js/data/sider/jupiter.js (linjerne i js/solsystem.js og js/data/faenomener.js er lavet i L1). Vejen "Stå på Europa ›" i "Under isen". Skærmbilleder af hvert trin på 844×390, 892×412, 1024×768, 1280×800, 800×1280 og 1920×1080 (forloeb-plads og læsSlutKort). Wow-runden. /faktatjek, /faerdig, PR og merge.

**L3:**
> Spor Måner, trin L3 i docs/drejebog-maaner-landing.md: "Enceladus". Model Opus, effort xhigh. Læs: CLAUDE.md-læsekortet, docs/lige-nu/maaner.md, drejebogens afsnit 2, 5 (trin 3-4), 6 (trin 3-4), 7, 9, 11 og 15, docs/kode/maaner-staa.md og tjekliste E. Byg Enceladus ved Damascus Sulcus' ende mod Saturn: polkortet på 100 m (Enceladus er Positive East), revnens tværsnit (500 m dyb, 2 km bred, volde 100 m) og fotoklinometri, isblokke på 10-100 m, Saturn med ringene fra kanten og ringskyggen, fontænerne og sneen som punkter, der flyver i vertex-shaderen (kildernes plads fra Porco m.fl. 2014, hvis tabellen kan læses), banetegningen med fontænerne kraftigst længst fra Saturn (Hedman m.fl. 2013), hoppet (dobbelttryk, ca. 40 m og ca. 50 s, regnet af g = 0,1135 m/s²), trin 3-4, knappen ved Enceladus (go) og flyvningen mellem månerne. Regn vinklerne for Solen, revnen og Saturn først, så fontænerne står i modlys med Saturn i billedet (tjekliste E). Højst ca. 12.000 punkter på tablet. Wow-runden. /faktatjek, /faerdig, PR og merge.

**L4:**
> Spor Måner, trin L4 i docs/drejebog-maaner-landing.md: "Titan". Model Opus, effort max (jeres krav for nye, svære shadere). Læs: CLAUDE.md-læsekortet, docs/lige-nu/maaner.md, drejebogens afsnit 1, 2, 5 (trin 5-6 og "Det så du"), 6 (trin 5-6), 7, 9-11 og 15, docs/kode/maaner-staa.md, docs/kode/maaner-huygens.md (disens farver) og tjekliste E. Byg faldet gennem disen (jorden ses først ca. 30 km oppe), Titans himmel og tåge indefra (ingen fast længde fra kameraet, ASCII-navne i shaderen), kløften og floden ved Vid Flumina fra USGS' radarkort (351 m, Positive East, læst række for række) og de målte dybder, søen af metan i landskabets shader (spejling med Fresnel, mørk nedad, bunden svagt i lavt vand, ringe), regnen (kun i laboratoriet), isklumpen, der synker, med lupen, trin 5-6, "Det så du" med kernesætning A og opsamlingen, knappen ved Titan (go) og vejen fra "Land med Huygens". Wow-runden med skærmbilleder før og efter, også i modlys og med ROLIG. /faktatjek, /faerdig, PR og merge.

**L5:**
> Spor Måner, trin L5 i docs/drejebog-maaner-landing.md: "Eftersyn og ydelse". Model Opus, effort xhigh, lavet af Opus xhigh i stedet for Fable. Læs: CLAUDE.md-læsekortet, docs/lige-nu/maaner.md, drejebogens afsnit 1, 5-8, 11 og 14, docs/stilguide.md og tjekliste D og E. Gå hele turen og laboratoriet igennem på alle størrelser med et kritisk blik, og ret det, der bryder stilguiden. Wow-runde nummer to på de tre landinger. Faktatjek alle tekster i programmet mod drejebogens afsnit 15. Lav tests/vaerktoejer/maane-tid.mjs og kontakter i måleren, og skriv målepakken til Tab A11 i docs/ikke-afproevet.md. Kør hele testsamlingen. En linje i docs/plan-fable.md under "Kan tjekkes af Fable senere". /faerdig, PR og merge.

## 18. Spørgsmål til orkestratoren (anbefalingen først)
1. **Ét forløb eller tre?** Én tur i 6 trin, to pr. måne, med den røde tråd "Hvor er havet?" (anbefalet). Eller tre små ture (Europa, Enceladus, Titan) med hver sin kernesætning.
2. **Hvor bor det?** Et nyt fænomen "Stå på månerne" under Saturn ("Forsøg") med knapper ved Europa, Enceladus og Titan (anbefalet: som "Under isen", ingen ny del i menuen). Eller "Stå på …" bygget ind i Jupiters og Saturns egne filer som "Stå på Mars" (kræver Solsystemets filer i hvert trin).
3. **Motoren:** Træk den fælles del af `landskab.js` ud til `landskab-kerne.js` i L1 med Mars uændret og målt (anbefalet: én motor). Eller sporets egen motor (rører ikke Mars, men to motorer).
4. **Stederne:** Conamara Chaos, Damascus Sulcus' ende mod Saturn og Vid Flumina ved Ligeia Mare (anbefalet). Eller Europa midt på siden mod Jupiter (Jupiter højt på himlen) og Kraken Mare.
5. **Kernesætningen:** A (anbefalet), B eller C.
6. **Effort:** xhigh på L1, L2, L3 og L5 og max på L4 (anbefalet). Eller max også på L1 (isens overflade og fotoklinometrien).

**Svarene (valgt af orkestratoren 2026-12-06, kan ændres af jer): "Ja til anbefalingerne (1-6)".** Det betyder: 1) ét forløb i 6 trin, to pr. måne, 2) et nyt fænomen "Stå på månerne" (`staamaaner`) under Saturn ("Forsøg") med knapper ved Europa, Enceladus og Titan, 3) L1 trækker den fælles del af `js/solsystem/landskab.js` ud til `js/solsystem/landskab-kerne.js`, og Mars skal være målt uændret byte for byte. Det er godkendt af orkestratoren, fordi Solsystemet-sporet ikke kører nu, 4) Conamara Chaos, Damascus Sulcus' ende mod Saturn og Vid Flumina ved Ligeia Mare, 5) kernesætning A, 6) effort xhigh til L1, L2, L3 og L5 og max til L4. **Go til L1**, men L1 starter først efter ugenulstillingen 10. december 2026 kl. 08 UTC i en ny session (brugeren er på 90 % af ugegrænsen).
