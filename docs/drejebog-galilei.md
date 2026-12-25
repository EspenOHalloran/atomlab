# Drejebog: Galileo Galilei og de tre små stjerner

*Opus' udkast 20. december 2026 (effort høj, bogen "Galilei" i [plan-videnskabsfolk.md](plan-videnskabsfolk.md), afsnit 8). Jeres go kom samme dag ("Vi går med din anbefaling"), og Galilei tages derfor før Ørsted, Curie, Bohr og Lehmann, selv om planen satte ham til sidst. Bog nr. 9 på listen, men den første på hylden (1610). Bygges med `js/bog.js` som [Rømers bog](drejebog-roemer.md) og med den røde tråd fra begyndelsen. Faktagrundlaget er [fakta-videnskabsfolk/galilei.md](fakta-videnskabsfolk/galilei.md) (Fable 15. november 2026, Opus' noter og jeres svar 17. november 2026). Det, Opus' noter bad drejebogen om (facit nat for nat, den samme oversættelse som citatet, at se billederne `n15`, `n62` og `n63`), er lavet her (afsnit 14). Intet er bygget. Spørgsmålene i afsnit 16 er besvaret samme dag ("alle anbefalinger"), så G1-G3 kan bygges (afsnit 15).*

## 1. Kernesætningen
*Efter fem minutter kan brugeren sige (jeres valg 17. november 2026):*

**"Jupiter har fire måner. Galilei fandt dem ved at tegne de samme lysprikker nat efter nat og se, at de flyttede sig, og jeg kan selv se dem gå rundt om Jupiter."**

Delens kernesætning ("De gættede ikke bare. De så efter og målte …") passer bedre end hos nogen af de andre: Galilei gættede forkert to gange (stjerner langt bagved og Jupiter, der flyttede sig), men han så efter igen næste nat og tegnede, hvad han så.

**Det første wow** (stilguiden C1): Kikkerten rettes mod en lysende prik på aftenhimlen over Padova. Billedet farer ind, og prikken bliver til en lille skive med tre små, skarpe stjerner på en lige linje, før man har læst mere end én linje. **Det andet wow:** I trin 4 lægges de syv nætter under hinanden, prikkerne begynder at glide fra nat til nat og trækker fire bølgende spor efter sig, og så vipper billedet, til man ser banerne fra oven: fire ringe om Jupiter. **Det, barnet fortæller en ven:** "Galilei så kun tre måner den første nat, fordi to af dem stod lige bag hinanden." **Noget, man selv finder** (C3): I gåden opdager man selv, at to måner kan gemme sig i én prik, og at en måne kan forsvinde helt ved Jupiter. Det står ingen steder, før man har fundet det.

## 2. Den røde tråd
Spørgsmålet **"Hvad var de små stjerner ved Jupiter?"** (bliver bogens `spørgsmål` i `js/data/opdagelser.js`) driver alle fem opslag. Hvert opslag slutter med en knap, der leder videre.

| Opslag | Delen af historien | Slutter med |
|---|---|---|
| 1 Forsiden | **Mysteriet og manden:** En professor i Padova har bygget sin egen kikkert og retter den mod himlen. Ved Jupiter står tre små stjerner på en lige linje | "Begynd ›" |
| 2 Tre små stjerner (turen) | **Sporene:** den første nat, alle tre på den anden side, skyer, kun to, og så fire. Nætterne under hinanden viser, at de går i ring | "Men hvem er hvem? Sæt navne på prikkerne ›" (den vigtige knap) |
| 3 Hvem er hvem? (gåden) | **Beviset med egne øjne:** Sæt de fire måner på tre af hans nætter, og find selv ud af, hvorfor han kun så tre den 7. januar | "Se nætterne i bogen fra 1610 ›" |
| 4 Bogen fra 1610 | **Kilden selv:** fem sider som en sti: den første nat, en helt anden opstilling, han forstår det, fire, og hans slutning om Kopernikus | "Men hvad betød det? ›" |
| 5 Om Galilei | **Hvad det betød:** bogen kom 11 dage efter hans sidste nat ved kikkerten, han brugte månerne som argument for Kopernikus, og det fik han problemer med. Og du kan selv se månerne | "Se Jupiters måner gå rundt ›" (Gør det selv) |

**Tråden frem til Huygens:** Huygens' forside viser Galileis tegning af Saturn med "ører" fra samme år. Det står i "For nørder" i "Om Galilei" med knappen "Læs Huygens' bog ›". **Tråden frem til Newton** (når hans bog bygges): Newtons *Principia* bruger de samme fire måner (s. 402-403, [newton.md](fakta-videnskabsfolk/newton.md)).

## 3. Bogen og stilen
Bogen er en 2D-bog som de fire andre (planen, afsnit 3 og 4, `js/bog.js`). Én ting ad gangen, billedet fylder mindst to tredjedele af et opslag, siden vendes om ryggen, og "Om Galilei" er sidste opslag. Galileis bog ligner **et lille trykt hæfte fra Venedig i 1610**:
- **Papiret** er varmt og lidt gulligt med svage pletter (som Smithsonians eksemplar), og **blækket** er brunsort. Overskrifter og det store forbogstav står med **IM Fell English** (samme fil, `fonts/atomlab-fell.woff2`, ingen ny skrift). Brødteksten står med programmets skrift (mindst 15 px).
- **Ryggen** er dyb violet med guld (fx `ryg: '#3a2645'`, `rygKant: '#c9a24a'`), så den ikke ligner Huygens' røde, Tychos blå, Rømers grønne eller Einsteins vinrøde.
- **Tegningerne** er i bogens egen stil: Jupiter som en lille ring, månerne som små stjernetegn (✳), og "Ori." og "Occ." ved enderne, ligesom på siderne. De kan flytte sig, det kan en skanning ikke. **Kikkerten** er et rundt synsfelt med mørk himmel. Galileis kikkert så kun et lille stykke himmel (et felt på en halv fuldmåne), så synsfeltet er smalt, og månerne står tæt ved Jupiter.
- **Øst er til venstre** i alle tegninger, som hos Galilei (sådan ser himlen ud, når man står og kigger mod syd). Det siges én gang i trin 1 med mærkerne "Ori. = øst" og "Occ. = vest".
- **Fortælleren** taler i nutid og tredje person ("Padova, januar 1610. Galileo Galilei er 45 år …"). Ingen opdigtede citater: Det, der står i bogen, kommer kun som hans egne ord i vores oversættelse (i turen markeret med anførselstegn og "skrev han").

## 4. Opslag 1: Forsiden
- **Titlen** er spørgsmålet **"Hvad var de små stjerner ved Jupiter?"**, og under den hans tegning fra den første nat som vignet: "Ori. ✳ ✳ ◯ ✳ Occ." (vores egen tegning i bogens stil, bred og lav som Rømers vignet).
- **Bogteksten** (stort forbogstav, 5 sætninger): "**Padova, januar 1610.** Galileo Galilei er 45 år og professor i matematik. Han har hørt om et rør med to glas, som en nederlænder har lavet, og som får fjerne ting til at se nærmere ud. Nu har han selv bygget et, der er meget bedre, og han retter det mod himlen. En aften ser han tre små, klare stjerner ved planeten Jupiter, og de står på en helt lige linje. Hvad er de?"
- **Portrættet** (Sustermans, afsnit 11) og småt: "Galileo Galilei · 1564-1642". Under portrættet (jeres valg 17. november 2026): "Malet af Justus Sustermans i 1635. Galilei var omkring 70."
- **Knappen** "Begynd ›". Første gang er det det eneste, man kan trykke på. Telefon og lav skærm: mindre portræt, så "Begynd" ses uden at rulle (som de andre bøger), og under 500 px højde på langs skjules vignetten.

## 5. Opslag 2: Turen "Tre små stjerner"
Hvert trin er et opslag i bogen: billedet (scenen) og fortællerens linje med handlingen. Hver "Så" har højst to sætninger. Gæt i tre af fire trin. **Turens `om`:** "En tur i 4 trin om de små stjerner, Galilei så ved Jupiter. Bagefter leger du frit."

| Trin | Spørg | Gæt | Gør | Så | Ord |
|---|---|---|---|---|---|
| 1 *Padova, 7. januar 1610* | Den lysende prik i øst er planeten Jupiter. Ret Galileis kikkert mod den | *Stjerner langt bag Jupiter* / *Noget, der hører til Jupiter* (stilles, når de tre stjerner er kommet) | Træk kikkertens ring hen over den lysende prik | Ved Jupiter står tre små, klare stjerner på en helt lige linje. Galilei troede, de var almindelige stjerner langt ude, men linjen undrede ham | – |
| 2 *Den 8. januar* | Næste aften kigger Galilei igen. Nu står alle tre stjerner vest for Jupiter. Hvad har flyttet sig? | *Jupiter* / *De små stjerner* | Skift mellem 7. og 8. januar, og se, hvad der flytter sig | Galilei troede først, at det var Jupiter. Men så gik Jupiter den forkerte vej efter astronomernes tabeller, og det passede ikke | – |
| 3 *Skyer, og så kun to* | Den 9. er himlen fuld af skyer. Den 10. er der kun to stjerner. Hvor er den tredje? | *Bag eller foran Jupiter* / *Den er fløjet væk* / *Den var aldrig en rigtig stjerne* | Bladr frem nat for nat til den 11. januar | Det er stjernerne, der flytter sig, ikke Jupiter. Den 11. slog Galilei fast, at de går rundt om Jupiter, "ligesom Venus og Merkur om Solen" | – |
| 4 *Den 13. januar: fire* | Den 13. ser Galilei for første gang fire. Læg alle hans nætter under hinanden. Hvad gør stjernerne? | – | Træk nætterne sammen (eller tryk "Læg nætterne under hinanden") | Stjernerne svinger frem og tilbage om Jupiter, fordi de går i ring om den, og vi ser ringene fra kanten. Det er måner | – |
| 5 **Det så du** | Kernesætningen og opsamlingen (nedenfor) | – | Vælg en vej | – | – |

**Svarene på gættene** (stilguiden B4 og B20: et svar står under sit spørgsmål og starter aldrig med et nøgent "Ja" eller "Nej"):
- Trin 1, *Stjerner langt bag Jupiter:* "Det troede Galilei også. Men det undrede ham, at de stod på en helt lige linje og var klarere end andre stjerner af samme størrelse." *Noget, der hører til Jupiter:* "Det er et godt gæt, men det vidste Galilei ikke endnu. Han troede, de var stjerner langt ude. Følg med næste nat."
- Trin 2, *Jupiter:* "Det troede Galilei også først. Men Jupiter gik langsomt den anden vej mellem stjernerne i januar 1610, det sagde astronomernes tabeller. Så kunne det ikke passe." *De små stjerner:* "Det er rigtigt, men Galilei var ikke sikker endnu. Han ventede på næste nat for at se igen."
- Trin 3, *Bag eller foran Jupiter:* "Det gættede Galilei også. I dag ved vi, at den stod helt tæt ved Jupiter, så den ikke kunne ses i lyset fra planeten." *Den er fløjet væk:* "Den var der igen nætterne efter. Den stod bare så tæt ved Jupiter, at den ikke kunne ses." *Den var aldrig en rigtig stjerne:* "Det havde du ret i på en måde: Det var ikke en stjerne, men en måne. Den stod så tæt ved Jupiter, at den ikke kunne ses."

**Hvorfor …? (`mereSpørg` og `mere`, B20):**
- Trin 1, "Hvorfor står øst til venstre?": "Galilei skrev 'Ori.' (øst) til venstre og 'Occ.' (vest) til højre. Sådan ser himlen ud, når man står og kigger mod syd: Øst er til venstre, hvor stjernerne står op."
- Trin 2, "Hvorfor var det den forkerte vej?": "I januar 1610 gled Jupiter langsomt mod vest mellem stjernerne. Hvis de små stjerner stod stille langt ude, skulle de så komme til at stå øst for Jupiter. Men de stod alle vest for den."
- Trin 4, "Hvorfor ser vi dem på en linje?": "Månernes baner ligger næsten i samme flade, og vi ser den flade næsten fra kanten. Derfor står månerne altid på en linje ved Jupiter, ligesom når man ser en karrusel fra siden."

**Scenen i hvert trin:**
- **Trin 1 (det første wow):** Aftenhimlen over Padovas tage (silhuetter, mørkeblå himmel, få stjerner). Lavt i øst en klar, gullig prik: Jupiter, med navnet ved sig (B9). Kikkertens ring er en tynd, lys cirkel, der kan trækkes (mål er runde, B5: tæt på tæller, og ringen glider selv det sidste stykke). Når ringen er over Jupiter, farer billedet ind (0,8-1 s, med ROLIG med det samme): Synsfeltet fylder scenen, Jupiter bliver til en lille, lys skive, og tre små stjerner bliver skarpe én ad gangen, som når man stiller skarpt. To mod øst og én mod vest, på en helt lige linje. Mærkerne "Ori. = øst" og "Occ. = vest" står ved kanten af synsfeltet. Så kommer gættet. Efter gættet tegnes nattens tegning med blæk under synsfeltet: "Ori. ✳ ✳ ◯ ✳ Occ." og datoen "7. jan.", som om en pen tegner den (1-2 s). Den tegning bliver stående i de næste trin som den første række på papiret.
- **Trin 2:** Synsfeltet med 8. januar: alle tre mod vest, tættere på hinanden og med lige store mellemrum (som han skriver). 7. januar står svagt bag (grå, stiplet), så forskellen kan ses. Under synsfeltet to datoknapper, "7. jan." og "8. jan.". Hvert tryk får stjernerne til at glide over til den anden nat (1 s), mens Jupiter står stille i midten (den står jo stille i kikkerten, fordi han peger på den). Færdig efter to skift (eller "Næste ›", B2). Efter Så tegnes "8. jan." som anden række under den første.
- **Trin 3:** Knappen "Næste nat ›" (stille knap, den vigtige er "Næste ›" i linjen). **9. januar:** Skyer driver hen over synsfeltet, og det bliver gråt. Rækken på papiret får kun ordet "Skyer". **10. januar:** To stjerner, begge mod øst. Gættet stilles her. **11. januar:** To mod øst, den yderste tydeligt større. Først nu kommer Så med hans egne ord. Rækkerne 10. og 11. tegnes på papiret.
- **Trin 4 (det andet wow):** **12. og 13. januar** kommer af sig selv (12.: én på hver side og en lille ved Jupiter, 13.: fire, én mod øst og tre mod vest, mærket "For første gang fire"). Så står de syv nætter på papiret under hinanden (7., 8., 10., 11., 12., 13. og 15. januar, skyerne den 9. og 14. som tomme rækker). Handlingen: træk rækkerne sammen (eller tryk). Papiret bliver til en strimmel, hvor tiden går nedad, og stjernerne begynder at glide fra række til række efter de rigtige baner, med et farvet spor efter sig. Fire bølgende linjer vokser frem (den hurtigste, Io, svinger tættest og oftest, Callisto bredest og langsomst). Galileis prikker ligger præcis på sporene. Til sidst (automatisk, 3 s) vipper strimlen bagover, og bølgerne bliver til fire ringe om Jupiter set fra oven. Mærket hele vejen (B14): "Prikkerne: Galileis tegninger. Sporene: regnet ud i dag." Navnene på månerne kommer først i gåden (de var ikke opfundet endnu).
- **Trin 5 "Det så du"** (B17): Kortet midt i scenen. **Det så du:** "Jupiter har fire måner. Galilei fandt dem ved at tegne de samme lysprikker nat efter nat og se, at de flyttede sig, og du kan selv se dem gå rundt om Jupiter." **Hvorfor er det spændende?** "Det var første gang, nogen så noget gå rundt om en anden klode end Jorden. Så kunne Jorden ikke være midten, som alt på himlen drejer om." **Hvad betød det?** "Galilei brugte det som et argument for, at Jorden går rundt om Solen og har Månen med: Jupiter har jo fire måner med på sin vej." **Vejene:** "Hvem er hvem? Sæt navne på prikkerne ›" (primær), "Bladr videre: Side 4, Bogen fra 1610 ›" (B21, sættes af klodsen) og "Tag turen igen".

**Sporene i trin 4 regnes ikke af os:** Månernes pladser hentes fra JPL Horizons for 7.-15. januar 1610 hver anden time (som i faktafilens afsnit 4, månerne 501-504 set fra Jorden) og står som tal i `js/data/opdagelser/galilei.js`. En test i Node tjekker, at de syv nætter har det rigtige antal prikker på de rigtige sider (afsnit 6, facit). **Det sværeste** at bygge er overgangen fra rækker til bølger og fra bølger til ringe, så den føles som én bevægelse. Rækkernes afstand passer ikke med tiden (der er skyer imellem), så strimlen strækkes, når den bliver til en tidsakse. Det siges i Ærligt talt.

## 6. Opslag 3: Hvem er hvem? (gåden)
**Forordet** (bogtekst med stort forbogstav, broen fra turen): "**Padova, marts 1610.** Galilei kaldte de fire bare stjerner. Navnene Io, Europa, Ganymedes og Callisto fik de først fire år senere. Men vi kan finde ud af, hvem der var hvem, for hver måne har sin snor: Den kommer aldrig længere væk fra Jupiter end sin bane. Io har den korteste snor, Callisto den længste." og "Prøv gåden ›".

**Gåden:** Øverst står Galileis egen tegning af natten (udsnit af sidebilledet, eller vores blækkopi, hvis udsnittet bliver for lille på telefonen). Under den samme nat "målt i dag": Jupiter i midten og prikkerne, hvor de virkelig stod (JPL Horizons, i rigtig afstand). Under Jupiter hænger de fire snore i hver sin farve med månens navn: Io (kort), Europa, Ganymedes og Callisto (lang). Man trækker et navn hen på en prik (eller trykker på navnet og så på prikken). Er prikken længere væk end snoren, strammes snoren synligt og fjedrer tilbage (B5, intet rødt). To navne må gerne ligge på samme prik, og et navn kan lægges på Jupiter selv ("for tæt på til at se"). Hver prik skal have mindst én måne. To måner i samme prik tegnes i "målt i dag" som to prikker, der næsten rører hinanden (et tryk på dem viser dem forstørret), for Io kan lige akkurat nå +2,2′ den 7. januar, og Europa kan ikke nå Ganymedes' plads den 10. Snoren tæller som "nået" med en lille margen (B5). Tre nætter, fra let til svær:

1. **15. januar** (lær reglen): fire prikker, alle mod vest. *Facit:* Io (tættest), Europa, Ganymedes, Callisto (yderst). Linjen bagefter: "Den yderste kan kun være Callisto. Så kan den næste kun være Ganymedes, og så videre."
2. **7. januar** (den første nat): tre prikker, men fire måner. *Facit:* yderst mod øst Callisto, mod vest Ganymedes, og Io og Europa i samme prik tæt ved Jupiter mod øst. Linjen: **"To måner i én prik! Derfor så Galilei kun tre den første nat."** (Io og Europa stod kun 6 buesekunder fra hinanden, det står i "For nørder".)
3. **10. januar:** to prikker mod øst. *Facit:* yderst Callisto, og Europa og Ganymedes i samme prik. Io kan ikke nå ud til nogen af prikkerne med sin korte snor, så den må være ved Jupiter. Linjen: **"Io stod helt tæt ved Jupiter. Galilei troede, den gemte sig bag planeten."**

- **Bagefter:** En lille boks "Kan man se det i dag?": "Ja. Med en almindelig håndkikkert, holdt helt stille, kan du se op til fire små prikker ved Jupiter. Kig flere aftener i træk, og se dem skifte plads." Og knappen "Se nætterne i bogen fra 1610 ›" (bladrer).
- **Hvorfor snore og ikke hans tegninger alene** (Opus' noter, punkt 2, sagde: spørg om rækkefølgen på hans tegninger): Tegningerne er ikke målfaste, og rækkefølgen alene giver ikke ét facit (fx kan den yderste prik den 13. januar være flere af månerne). Med afstandene fra i dag og snorenes længde har de tre nætter præcis ét svar, og man finder det selv ved at tænke, ikke ved at gætte. Hans tegning står over, så man ser, at den passer. Spørgsmål 1 i afsnit 16.
- **Snorenes længde** (G3, regnet ud fra banernes størrelse og afstanden til Jupiter den 8. januar 1610, 4,28 AE fra JPL): Io 2,3′, Europa 3,6′, Ganymedes 5,8′ og Callisto 10,1′ (bueminutter). Til barnet ingen tal, kun snore. Svarer til ca. 3, 5, 7½ og 13 Jupiter-bredder.
- *Valgt fra i gåden:* 8., 11., 12. og 13. januar. Med snorene alene har de ikke ét facit (fx 11. januar, hvor både Ganymedes og Callisto kan nå begge prikker). De ligger i turen og i bogen.

## 7. Opslag 4: Bogen fra 1610
*Sidereus Nuncius* (Stjernebudbringeren), Smithsonians eksemplar (afsnit 11). Fem sider som en sti (én mere end de andre bøger, spørgsmål 2). **Linjen øverst:** "*Sidereus Nuncius* (Stjernebudbringeren) blev trykt i Venedig den 13. marts 1610, kun 11 dage efter Galileis sidste nat ved kikkerten. Den er skrevet på latin. Her er de nætter, du har set, og hans slutning." Hver sides `om` er et stykke af historien (2 sætninger), og "Næste side ›" fører videre. På den sidste: "Men hvad betød det? ›" (bladrer). Syv glødende steder i alt (de andre bøger har seks). Et sted kan have flere felter (sætningen og tegningen). Bogen skriver æ, det lange s (ſ) og u for v ("obseruata"). Uddragene står her med almindelige bogstaver.

| Side (billede) | Fane | Det glødende sted (latin) | Dansk (vores oversættelse) |
|---|---|---|---|
| **Blad 17 forside** (`n40`) | 7. januar | *Die itaque septima Ianuarii instantis anni millesimi sexcentesimi decimi, hora sequentis noctis prima, … tres illi adstare stellulas, exiguas quidem, veruntamen clarissimas, cognovi* og tegningen | "Den 7. januar i dette år 1610, i nattens første time, … så jeg, at der stod tre små stjerner ved den, ganske små, men meget klare." (Samme ord som citatet `galileiJupiter`, Opus' noter punkt 5.) Tegningen: "Ori." er øst, "Occ." er vest, ringen er Jupiter |
| Blad 17 forside (`n40`) | | *quae licet e numero inerrantium a me crederentur, non nullam tamen intulerunt admirationem, eo quod secundum exactam lineam rectam, atque Eclypticae parallelam dispositae videbantur* | "Jeg troede, de hørte til fiksstjernerne, men de undrede mig alligevel, fordi de stod på en helt lige linje, parallelt med ekliptika." (Fiksstjerner: de almindelige stjerner, der ikke flytter sig. Ekliptika: linjen på himlen, som Solen og planeterne følger.) |
| **Blad 17 bagside** (`n41`) | 8.-10. januar | *longe aliam constitutionem reperi; erant enim tres Stellulae occidentales omnes a Iove* og tegningen af 8. januar | "… fandt jeg en helt anden opstilling: Alle tre små stjerner stod vest for Jupiter." |
| Blad 17 bagside (`n41`) | | *maximo cum desiderio sequentem expectavi noctem; verum a spe frustratus fui, nubibus enim undiquaque obductum fuit caelum* | "Jeg ventede på den næste nat med den største længsel. Men mit håb blev skuffet, for himlen var dækket af skyer overalt." |
| **Blad 18 forside** (`n42`) | 11. januar | *apparentem commutationem non in Iove, sed in Stellis adnotatis repositam esse comperi* | "Jeg fandt ud af, at forandringen ikke lå i Jupiter, men i de stjerner, jeg havde tegnet." (Svaret på hans eget gæt fra 8. januar.) |
| Blad 18 forside (`n42`) | | *Statutum ideo, omnique procul dubio a me decretum fuit, tres in coelis adesse Stellas vagantes circa Iovem, instar Veneris, atque Mercurii circa Solem* | "Derfor slog jeg fast, uden nogen tvivl, at der på himlen er tre stjerner, der vandrer rundt om Jupiter, ligesom Venus og Merkur om Solen." |
| **Blad 18 bagside** (`n43`) | 13. januar | *Die decimatertia primum a me quatuor conspectae fuerunt Stellulae* og tegningen af 13. januar | "Den 13. så jeg for første gang fire små stjerner." |
| **Blad 28 forside** (`n62`) | Slutningen | *nunc enim nedum Planetam unum circa alium convertibilem habemus, dum ambo magnum circa Solem perlustrant orbem; verum quatuor circa Iovem instar Lunae circa Tellurem, sensus nobis vagantes* [fortsætter på bagsiden:] *offert Stellas, dum omnes simul cum Iove 12. annorum spatio magnum circa Solem permeant orbem* | "For nu har vi ikke bare én planet, der går rundt om en anden, mens begge går den store bane om Solen: Vores øjne viser os fire stjerner, der vandrer om Jupiter, ligesom Månen om Jorden, mens de alle sammen med Jupiter går den store bane om Solen på 12 år." |

**Siderne `om`** (2 sætninger hver, udkast):
- 7. januar: "Den første nat. Galilei tegnede, hvad han så: Jupiter som en ring og stjernerne som små tegn."
- 8.-10. januar: "Næste nat stod alle tre på den anden side, og Galilei troede, at Jupiter havde flyttet sig. Så kom skyerne, og den 10. var der kun to."
- 11. januar: "Nu forstod han det: Det var stjernerne, der flyttede sig. Det skrev han, mens han kun havde set tre."
- 13. januar: "Den 13. så han fire for første gang. Han tegnede videre til den 2. marts." (blad 27 bagside, `n61`)
- Slutningen: "På bogens sidste blad bruger han månerne som et argument for Kopernikus: Hvis Jupiter kan have fire måner med rundt om Solen, kan Jorden også have Månen med."

**Linje for linje** (foldeboksen pr. side): hele teksten på de fem sider afskrives fra sidebillederne (ikke OCR'en, det lange s bliver til f) og oversættes af Opus i G3, pr. sætning ved de linjer, den hører til, som hos Rømer. Den står i en ny fil, [fakta-videnskabsfolk/galilei-tekster.md](fakta-videnskabsfolk/galilei-tekster.md) (laves i G3), så denne drejebog ikke bliver for lang, og faktatjekkes dér. Det, der allerede er læst på billederne 20. december 2026 (afsnit 14), bruges som udgangspunkt.

## 8. Opslag 5: Om Galilei (bogens sidste opslag)
*Budgettet: titel, højst to tal, højst tre sætninger, højst fire spørgsmål. Derefter "Vil du vide mere?" og "Ærligt talt", lukkede.*

**Fremme:** "Galileo Galilei (1564-1642)". To tal: **4 måner** (fundet 7.-13. januar 1610) og **20-30 gange** (så meget nærmere så tingene ud i hans kikkert, rettet 25. december 2026). Tre sætninger (slutningen på historien): "Galilei mente, ligesom Kopernikus, at Jorden går rundt om Solen, og Jupiters måner var et af hans argumenter. Det fik han problemer med: I 1633 dømte kirkens domstol ham for en bog om netop det, og han levede resten af livet i husarrest. I dag kendes over 100 måner om Jupiter, men de fire store kaldes stadig de galileiske måner." Den vigtige knap: **"Se Jupiters måner gå rundt ›"** (Gør det selv, afsnit 9).

**Fire spørgsmål ("Hvorfor?"):**
1. **Opfandt Galilei kikkerten?** Nej, og det skriver han selv i bogen: Han hørte et rygte om, at en nederlænder havde lavet en. Så byggede han sin egen og gjorde den meget bedre. Han var heller ikke den første, der kiggede på himlen med en, men han var den første, der skrev en bog om, hvad man ser.
2. **Hvem gav månerne navne?** Galilei kaldte dem "de mediceiske stjerner" efter fyrstefamilien Medici i Firenze, som han gerne ville arbejde for. Navnene Io, Europa, Ganymedes og Callisto kom fra den tyske astronom Simon Marius i 1614. Marius skrev selv, at han så dem den 8. januar 1610, én nat efter Galilei. Galilei beskyldte ham for at have stjålet opdagelsen, og forskerne er stadig uenige (rettet 25. december 2026).
3. **Sagde han "Og dog bevæger den sig"?** Det ved ingen. Ingen fra hans egen tid skriver det, og historien står på tryk første gang i 1757, over 100 år efter hans død.
4. **Kan jeg selv se månerne?** Ja. Med en almindelig håndkikkert, holdt helt stille (læn den mod noget), kan du se op til fire små prikker ved Jupiter. Galilei skrev selv, hvordan man tester sin kikkert: Sæt to papirstykker på en væg, det ene 20 gange så bredt som det andet, se på det lille gennem kikkerten og det store med det andet øje. Ser de lige store ud, forstørrer den 20 gange.

**Ærligt talt:**
- Galileis tegninger er ikke målfaste. Afstandene i gåden er regnet ud i dag (JPL Horizons) og ikke hans egne.
- Sporene og ringene i turen er regnet ud i dag. Galilei så kun prikkerne, og han kunne endnu ikke regne omløbstiderne ud, det skriver han selv.
- I turen står nætterne lige langt fra hinanden, og tiden går meget hurtigere end i virkeligheden. Kikkerten viser Jupiter, som den ses i en lille kikkert, ikke præcis som i hans.
- I bogen fra 1610 kalder han dem "stjerner" og "planeter", ikke måner (i en bog fra 1632 skriver han "fire måner", rettet 25. december 2026). Fortælleren siger "måner", for det er det, de er.
- Vi ved ikke, hvorfor Callisto ikke kom med på hans tegning den 8. januar. Den stod helt ude ved kanten af det, han kunne se.
- Han tog også fejl: Han troede, at månerne nogle gange så dobbelt så store ud, fordi der var en tæt luft om Jupiter. Den forklaring holder ikke (bogens sidste side, blad 28 bagside).
- Månerne viste ikke, at Jorden går om Solen. De viste, at ikke alt går om Jorden. Galilei brugte det selv som et argument, ikke et bevis.
- Billederne i turen og gåden er vores egne tegninger. Fortælleren og oversættelsen fra latin er vores egen.

**Vil du vide mere? (For nørder):**
- **Kikkerten:** Hans første gjorde tingene 3 gange nærmere, den, han brugte til bogen, "mere end tredive gange" (han skrev "næsten tusind gange større", men det er fladen: 30 × 30 = 900). To af hans kikkerter står i Museo Galileo i Firenze (14 og 21 gange, synsfeltet kun en halv fuldmåne). **Linsen fra den kikkert, han fandt månerne med, findes endnu:** Den er revnet og sidder i en ramme af elfenben (38 mm bred).
- **Papirstrimlen:** Først ville han kalde månerne "Cosmica" efter storhertug Cosimo 2. I netop det eksemplar, du ser, er der klistret en lille papirstrimmel med "MEDICEA" hen over ordet (blad 5, `n12`).
- **Den første nat:** Io og Europa stod kun ca. 6 buesekunder fra hinanden (en tiendedel bueminut). Ingen kikkert i 1610 kunne skille dem ad.
- **Omløbstiderne:** Galilei skrev, at den yderste kommer tilbage efter ca. en halv måned, og at de inderste går hurtigst. I dag: Io 1,8 døgn, Europa 3,6, Ganymedes 7,2 og Callisto 16,7.
- **Bogen:** Den sidste iagttagelse er fra 2. marts 1610, tilegnelsen fra 12. marts, og bogen kom 13. marts.
- **Saturn:** Samme år så Galilei Saturn som tre kugler, der næsten rørte hinanden (rettet 25. december 2026). Hvad det var, fandt Huygens ud af ("Læs Huygens' bog ›", `data-gaa="opdagelser:huygens"`).

## 9. Gør det selv
**Knappen "Se Jupiters måner gå rundt ›"** åbner Solsystemet ved **Jupiter → Månerne** (`data-gaa="solsystem:jupiter:maaner"`) med en linje: "Drej, til du ser banerne helt fra kanten. Så står månerne på en linje, som i Galileis tegninger. Tryk ⏩, og se dem skifte side." *Tjekkes i G3 på skærmen:* at man kan dreje helt ned til kanten ved Månerne (Opus' noter, punkt 7, kameraet flyver ind "lidt fra oven", `flyvTilMåner` i `js/kosmos/jupiter.js`). Kan man ikke, så siger linjen i stedet "Drej, så du ser banerne mere fra siden".

**Links begge veje** (planen, afsnit 6):
- Ved **Jupiter → Månerne**, emnet "Hvem fandt dem?" (`js/data/sider/jupiter.js`): knappen "Læs Galileis bog ›" (`data-gaa="opdagelser:galilei"`) under teksten, som Rømers kort. Det rører sporet Solsystemet (Jupiters fil), så det laves i emnets egen linje og skrives i [lige-nu/solsystemet.md](lige-nu/solsystemet.md).
- **Citatet** `galileiJupiter` i `js/data/citater.js` får `bog: { id: 'galilei', tekst: 'Læs Galileis bog' }` som Tycho og Huygens.
- *Idé til senere* (ikke en del af bogen, står allerede i Galileis faktafil afsnit 6 som mulighed B): "Som Galilei så dem" ved Jupiter, kikkertens synsfelt og en skyder for nætterne 7.-15. januar 1610. Passer sammen med "Set fra Jorden" ved Saturn i [ideer.md](ideer.md).

## 10. Det, der er valgt fra
Månens bjerge og Mælkevejen (halvdelen af bogen), Venus' faser og solpletterne (senere år), retssagen i detaljer (kun én sætning), tårnet i Pisa (en myte), pendulet, Simon Marius' strid med Galilei, alle iagttagelserne efter 15. januar (bogen fortsætter til 2. marts), hvordan han målte afstandene med kikkerten, Medici-familiens politik og det håndskrevne ark fra Michigan (en forfalskning, står kun i fakta-fælderne). "Ekliptika" og "fiksstjerne" står kun i "Linje for linje" med en forklaring, ikke i turen.

## 11. Billederne (kilde og licens)
| Billede | Kilde | Licens | Bruges |
|---|---|---|---|
| **Portrættet** | Justus Sustermans, 1635, Uffizi. Commons: `File:Justus Sustermans - Portrait of Galileo Galilei (Uffizi).jpg`, 2.113 × 2.500 px, fra `upload.wikimedia.org` | **Public domain** (Sustermans døde 1681, et foto af et frit maleri har ingen egen ret i Danmark, § 70 stk. 4). **Sikker.** Ikke filen med "1636" i navnet (Greenwich, et andet maleri) | Forsiden og hylden, `lav_portraet.py galilei`, 600 × 750, WebP ca. 180 KB, udsnit: hovedet og skægget |
| **De fem sider** | *Sidereus Nuncius* (Venedig 1610), Smithsonian Libraries, archive.org `Sidereusnuncius00Gali`, billederne `n40`, `n41`, `n42`, `n43` og `n62` (`page/n<nr>_w1400.jpg`) | **CC0** (Smithsonian: "free of copyright restrictions"). **Sikker** | `lav_bogsider.py galilei`, ca. 140 KB pr. side, så bogen holder sig under ca. 1 MB (Retningen) |
| Udsnit til gåden | Tegningerne af 7., 10. og 15. januar fra `n40`, `n41` og `n43` | CC0 | Små strimler, ca. 15 KB hver. Bliver de for små på telefonen, så vores blækkopi |
| Tegningerne i turen og gåden | Vores egne (lærred i 2D) i bogens stil | Vores | `js/bog/galilei.js` og `js/bog/galilei-gaade.js` |

Bogen i alt ca. 950 KB (portræt ca. 180 KB, fem sider ca. 700 KB og udsnittene). Skriften er hentet i forvejen (Huygens). **Ingen nye domæner:** archive.org, `upload.wikimedia.org` og JPL Horizons (`ssd.jpl.nasa.gov`) er åbne (tjekket 20. december 2026).

## 12. Ordene
**Ingen nye ord i turen.** "Kikkert", "måne", "planet" og "bane" kendes (Planet og Bane står i Ordbogen), og "øst" og "vest" har mærker i scenen. "Fiksstjerne" og "ekliptika" forklares i parentes i "Linje for linje" og bruges ikke i turen. "Kopernikus" forklares i teksten ("at Jorden går rundt om Solen"). *Valgfrit (lille):* Ordet "Måne" findes ikke i Ordbogen (kun i sammensætninger). Det kan få en linje i G3, hvis I vil: "Måne: En klode, der går rundt om en planet. Jorden har én, Jupiter over 100. De første måner om en anden planet fandt Galilei i 1610." (153 tegn.)

## 13. Prøven
Efter ti minutter uden hjælp: *Hvad gjorde du først? Hvor gik du i stå? Hvad handlede det om?* Og:
1. Hvad var de små stjerner ved Jupiter? (Måner, der går rundt om Jupiter.)
2. Hvordan fandt Galilei ud af det? (Han tegnede dem nat efter nat og så, at det var dem, der flyttede sig, ikke Jupiter.)
3. Hvorfor så han kun tre den første nat? (To af dem stod så tæt, at de lignede én prik.)

## 14. Fakta
Alle tal og årstal står med kilde og sikkerhed i [fakta-videnskabsfolk/galilei.md](fakta-videnskabsfolk/galilei.md) (15. og 17. november 2026). *Kan tjekkes af Fable senere* (ikke et Fable-trin, men oversættelsen fra latin er ikke tjekket af andre): oversættelserne i afsnit 7 og i `galilei-tekster.md`.

**Det, Opus' noter bad drejebogen om (20. december 2026):**
- **Billederne `n15`, `n62` og `n63` er set** (archive.org, 1000 px): `n15` er blad 6 bagside med advarslen om mindst 20 gange ("bisdecuplo viciniora") og papirprøven ("circulos binos, aut quadrata bina cartacea"). `n62` er blad 28 forside (sidetallet 28 står øverst) med "periodos numeris colligere nondum detur", "in circulis inaequalibus", "restitutiones semimenstruas" og hele Kopernikus-argumentet til "sensus nobis va-". `n63` er blad 28 bagside med resten ("…gantes offert Stellas, dum oes simul cu Ioue 12. annorum spacio magnu circa Sole permeant orbe"), forklaringen med den tætte luft om Jupiter og "FINIS". Fables numre passer.
- **Blad 17-18 (`n40`-`n43`) er læst igen** på billederne. Tegningerne passer med faktafilens afsnit 4: 7. jan. `* * O *`, 8. jan. `O * * *`, 10. jan. `* * O`, 11. jan. `* * O`, 12. jan. `* *O *`, 13. jan. `* O***`, 15. jan. `O * * * *`. 14. januar: "nubilosa fuit tempestas".
- **Nyt fra siderne:** Den 8. januar skriver han, at han frygtede, at Jupiter "i modsætning til astronomernes beregninger" gik fremad ("veritus sum ne forte, secus a computo astronomico, directus foret") og var kommet foran stjernerne (`n41`). Den 11. skriver han, at forandringen "ikke lå i Jupiter, men i de stjerner, jeg havde tegnet" (`n42`). Den 15. tegnede han i nattens tredje time ("hora noctis tertia", `n43`).
- **Facit nat for nat** (punkt 2 i noterne, JPL-tallene i faktafilens afsnit 4, + er øst):
  | Nat | Prikkerne (øst → vest) | Facit |
  |---|---|---|
  | 7. jan. | ✳ ✳ ◯ ✳ | Callisto · Io og Europa (én prik) · Jupiter · Ganymedes |
  | 8. jan. | ◯ ✳ ✳ ✳ | Jupiter · Io · Europa · Ganymedes. Callisto stod langt mod øst, ude ved kanten, og kom ikke med |
  | 10. jan. | ✳ ✳ ◯ | Callisto · Europa og Ganymedes (én prik, 0,4′ fra hinanden) · Jupiter. Io helt tæt ved Jupiter (0,5′ fra midten) |
  | 11. jan. | ✳ ✳ ◯ | Ganymedes (yderst og størst, som han skriver) · Callisto · Jupiter. Io og Europa helt tæt ved Jupiter |
  | 12. jan. | ✳ ✳◯ ✳ | Ganymedes · Io og/eller Callisto (begge ved +1,2′, den lille, der dukkede op i tredje time) · Jupiter · Europa |
  | 13. jan. | ✳ ◯✳✳✳ | Europa · Jupiter · Ganymedes · Io · Callisto |
  | 15. jan. | ◯ ✳ ✳ ✳ ✳ | Jupiter · Io · Europa · Ganymedes · Callisto |
- **Samme oversættelse som citatet** (punkt 5): Den første nat bruger ordene fra `galileiJupiter` ("Den 7. januar i dette år 1610, i nattens første time, … så jeg, at der stod tre små stjerner ved den, ganske små, men meget klare.").

**Faktatjekket af drejebogen (20. december 2026, Opus).** Hver påstand i afsnit 1-9 og 12 er holdt op mod faktafilen og fælderne i [fakta-faelder-videnskabsfolk.md](erfaringer/fakta-faelder-videnskabsfolk.md). Nyt, som ikke stod i faktafilen:
| Påstand | Kilde | Sikkerhed |
|---|---|---|
| Jupiter gik "baglæns" (mod vest mellem stjernerne) i januar 1610 og stod stille først i februar | JPL Horizons: rektascension 77,64° (1. jan.), 76,90° (8. jan.), 76,30° (15. jan.), laveste 75,51° (5. feb.) | Sikker |
| Jupiter stod i øst om aftenen | Horizons: ca. 150° fra Solen, så den stod op før solnedgang | Ret sikker (regnet) |
| Snorene: Io 2,3′, Europa 3,6′, Ganymedes 5,8′, Callisto 10,1′ | Banernes størrelse (NSSDC) og afstanden 4,28 AE den 8. januar (Horizons). Passer med de største tal i faktafilens tabel (Callisto 10,0′, Ganymedes 5,7′) | Sikker (regnet) |
| De tre nætter i gåden har ét facit med snorene | Regnet med tabellen i afsnit 4 i faktafilen | Sikker |
| Månerne kan ses med en almindelig håndkikkert | Almindelig viden (de er ca. størrelsesklasse 4½-6). Tjekkes med en kilde i G3 | Ret sikker |
| Medici: "som han gerne ville arbejde for" | Han blev hofmatematiker i Firenze samme år (Wikipedia "Galileo Galilei"). Ikke i faktafilen | Ret sikker. Tjekkes i G3 |
| Dømt i 1633 for en bog (*Dialog om de to største verdenssystemer*, 1632) | Wikipedia "Galileo affair". Faktafilen har dommen, ikke bogen | Ret sikker. Tjekkes i G3 |
| "Han tog fejl om den tætte luft om Jupiter" | Læst på `n63` ("circa Iouem densiorem reliquo aethere ponere orbem") | Sikker (at han skrev det) |
| "De galileiske måner" | Wikipedia "Galilean moons" | Sikker |

Rettet undervejs: "Galilei var 71" → "omkring 70" (jeres valg). "Callisto var uden for synsfeltet" → "vi ved ikke hvorfor" (Opus' noter, punkt 1). "Han opdagede månerne den 7. januar" bruges ikke (fælden). Navnene kommer først i gåden, ikke i turen (de fandtes ikke i 1610).

## 15. Byggeriet (G1-G3, efter jeres go)
*Model: Opus, høj effort. Én session pr. trin, prompten står i [lige-nu/videnskabsfolkene.md](lige-nu/videnskabsfolkene.md). `js/bog.js` findes, så det er lille til mellem pr. trin.*
- [x] **G1: Forsiden og bogen** (lille, lavet 20. december 2026, [koden](kode/opdagelser-galilei.md)). Bogen står nr. 2 på hylden (efter Tycho 1572, ikke først), og portrættet kom fra `thumb.wikimedia.org`, som skulle åbnes igen (`upload.wikimedia.org` svarer 429). Hylden på en telefon fik mindre omslag, så der stadig er to rækker. `galilei` bygget i `js/data/opdagelser.js` (stil, portræt, `spørgsmål`, tekster, forløb, scene), `js/data/opdagelser/galilei.js` (FORSIDE, OPSLAG), portrættet med `lav_portraet.py galilei` og `KILDER.md`, og vignetten med den første nats tegning. Bogen står først på hylden (1610). Test 1, 3 og 8 for Galilei.
- [x] **G2: Turen** (mellem til stor, lavet 20. december 2026, [koden](kode/opdagelser-galilei.md)). Månernes pladser hentet fra JPL Horizons (x og afstand, hver anden time) og testet nat for nat i Node. **Afvigelser fra afsnit 5:** 1) Trin 1: gættet står fra begyndelsen, og trækket med ringen fjerner det ikke. Kikkerten zoomer ind, men rækken på papiret kommer først efter gættet. 2) Trin 2 starter den 8. med den 7. som spøgelse, og nætterne skifter med en overtoning, ikke en glidning (den ville vise, hvilken prik der er hvilken måne). 3) Knappen hedder "Næste nat" uden "›". 4) Strimlen strækkes ikke: rækkerne ligger allerede en dag fra hinanden, og skyerne den 9. og 14. er tomme rækker. 5) Vippet lægger den fjerne side øverst og "↓ mod Jorden" nederst, så månerne går mod uret set fra nord. 6) Synsfeltet er 9,5′ i radius (Callisto 9,1′ med den 7., 10,0′ ude den 8.). 7) Callisto har kun en halv bane i tallene, så banerne efter 15. januar regnes som cirkler, og de svage hele ringe er tegnet med pile. 8) "Det så du" har indtil G3 vejen "Se Jupiters måner gå rundt ›" (Gør det selv, afsnit 9) som den vigtige vej, for en tur skal have mindst to veje videre. **Rettet undervejs:** "Det så du" mistede teksten på "Tag turen igen", når turen er bogens sidste opslag (`js/opdagelser.js`). Wow'et poleret efter skærmbilleder (pile på banerne, glorie om månerne, større måner og Jupiter). Planen var: `js/data/forloeb/galilei.js` (fire trin og "Det så du") og `js/bog/galilei.js` (aftenhimlen og kikkerten, nætterne, skyerne, rækkerne på papiret, bølgerne og ringene fra oven). Månernes pladser fra JPL Horizons (7.-15. januar 1610, hver anden time) som tal i dataene, og en test i Node af prikkerne nat for nat. Wow'et poleres (stilguiden C1: skærmbilleder før og efter). Test 4, 5 og 8.
- [x] **G3: Gåden, bogen fra 1610 og "Om Galilei"** (mellem, lavet 21. december 2026, [koden](kode/opdagelser-galilei.md), kontrollen af teksterne i [galilei-tekster.md](fakta-videnskabsfolk/galilei-tekster.md)). **Afvigelser fra afsnit 6-9:** 1) Den 7. og 10. januar vises den delte prik som én prik, ikke to, der næsten rører hinanden: Så finder man selv de to måner (C3), og en lup viser dem først, når natten er løst. Snorene og "hver prik skal have mindst én måne" giver derfor tre mulige svar de to nætter, og ligger en måne forkert ved Jupiter, siger linjen, at den ikke var dér. Kun ét svar er rigtigt (testen prøver alle). 2) Snorene hænger ikke under Jupiter fra starten: Månerne ligger som fire brikker, og snoren og et bånd, der viser dens længde, kommer frem, når man tager en. 3) Ny slutning: "Slip dem løs ›" vipper himlen, og månerne går rundt med navne (wow'et). 4) Otte glødende steder (tabellen i afsnit 7 har otte, teksten sagde syv). 5) Hele teksten står kun i `BOGEN.linjer`, ikke også i galilei-tekster.md. 6) "Kan jeg selv se månerne?" står i gåden, så det fjerde spørgsmål i "Om Galilei" er, hvordan man måler en kikkerts forstørrelse. 7) Gør det selv: "Træk opad i billedet" (tjekket: man kan dreje helt ned til kanten). 8) "Se Jupiters måner gå rundt" er flyttet fra "Det så du" til "Om Galilei". 9) Rettet efter faktatjekket: "lagt mærke til" i stedet for "tegnet" (11. januar), Medici, dommen i 1633, "den sidste nat i bogen" og "ingen kikkert kunne skille dem ad" (fjernet). Planen var: `js/bog/galilei-gaade.js` (snorene, de tre nætter, testen i Node af facit), `lav_bogsider.py galilei` med de fem sider og syv glødende steder, `galilei-tekster.md` (linje for linje), "Om Galilei", Gør det selv og links begge veje (Jupiters emne, skrevet i [lige-nu/solsystemet.md](lige-nu/solsystemet.md), og citatet). `/faktatjek` på alle teksterne og `/faerdig`. Så har Galilei status "prøve".

## 16. Spørgsmål til jer (anbefalingen først)
*Stillet i chatten som en dialog 20. december 2026. Kernesætningen, portrættet og de fem lag er besvaret 17. november 2026. Jeres svar står nedenfor.*
1. **Gåden:** "Hvem er hvem?" med snorene og tre nætter (anbefalet: ét facit, man finder ved at tænke, og man opdager selv de to måner i én prik). Eller rækkefølgen på hans egne tegninger alene (tættere på kilden, men flere nætter har mere end ét svar, så det bliver gætteri).
2. **Siderne:** fem sider: 7. januar, 8.-10. januar, 11. januar, 13. januar og slutningen på blad 28 (anbefalet: hele opdagelsen som en sti og hans egen slutning). Eller fire sider uden 8.-10. januar (som de andre bøger, men så mangler hans fejl og skyerne).
3. **Trin 4:** Nætterne bliver til bølger og vipper til ringe fra oven (anbefalet: det store wow, og det viser, hvorfor de står på en linje). Eller kun bølgerne (lettere at bygge, men så ser man ikke ringene).
4. **Gør det selv:** Jupiter → Månerne, som de er nu (anbefalet: findes allerede). Eller vent og byg "Som Galilei så dem" ved Jupiter først (et større stykke arbejde i sporet Solsystemet).

**Jeres svar (20. december 2026, i dialogen):** Alle fire anbefalinger. Det betyder: 1) gåden "Hvem er hvem?" med snorene og de tre nætter (15., 7. og 10. januar), 2) fem sider (7. januar, 8.-10. januar, 11. januar, 13. januar og slutningen på blad 28), 3) trin 4 med bølgerne og ringene fra oven, 4) Gør det selv: Jupiter → Månerne, som de er nu. G1-G3 kan bygges.
