# Drejebog: Isaac Newton, stenen og Månen

*Opus' udkast 22. december 2026, **lavet af Opus xhigh i stedet for Fable** (bogen "Newton" i [plan-videnskabsfolk.md](plan-videnskabsfolk.md), afsnit 8, startet af orkestratoren). Bog nr. 10 på listen, på hylden står den mellem Rømer (1676) og Ørsted (1820). Bygges med `js/bog.js` som [Galileis bog](drejebog-galilei.md). Faktagrundlaget er [fakta-videnskabsfolk/newton.md](fakta-videnskabsfolk/newton.md) (Fable 15. november 2026, Opus' noter og jeres svar 17. november 2026). Det, noterne bad drejebogen slå op (kanonkuglen, en figur til stilen, s. 401 og titelbladet), er gjort (afsnit 14). Intet er bygget. Valgene i afsnit 16 er besvaret af orkestratoren samme dag, så N1 kan bygges.*

**Det nye siden faktagrundlaget:**
1. **Newtons egen tegning er fundet, og den er fri.** Den står i *A Treatise of the System of the World* (London 1728), et år efter hans død: en skraveret Jord med et bjerg på toppen, buer til D, E, F og G og hele ringe udenom. Den er så god, at hele turen foregår **inde i tegningen**.
2. **Der er ingen kanon.** Newton skriver "a stone" og "a body". Kanonen har andre tegnet til senere. Turen handler derfor om **en sten**, og så passer den også til kernesætningen.
3. **Newton flytter selv stenen ud til planeterne.** Efter bjerget beder han læseren tænke på sten, der kastes "from greater heights", helt op til mange jordradier, og de går rundt "just as the Planets do in their orbs" (s. 7). Turens andet wow er altså hans egen tanke.
4. **Færre gæt** (reglen fra 22. december 2026, [plan-faerre-gaet.md](arkiv/plan-faerre-gaet.md)): Jeres svar fra 17. november (fire trin, to gæt, stenen og de to ure) holder, men de to gæt er skrevet om, så scenen svarer lige efter (afsnit 5 og valg 2).

## 1. Kernesætningen
*Efter fem minutter kan brugeren sige (jeres valg 17. november 2026):*

**"Det, der får en sten til at falde, er det samme, som holder Månen i dens bane. Newton regnede efter, og tallene passede, og jeg kan selv se den samme kraft styre planeterne om Solen."**

- **Det første wow** (stilguiden C1): Man kaster en sten fra bjerget, længere og længere. Så kaster man med 8 km i sekundet, og stenen forsvinder om bag Jorden, kommer frem på den anden side og suser forbi bjerget igen.
- **Det andet wow, bogens fedeste øjeblik:** Man trækker stenens ring ud. Tegningen zoomer ud, Jorden skrumper til en prik, stenen går langsommere og langsommere, og helt derude glider den på plads i Månen. Uret siger **27 døgn**, og det er Månens egen tid. Stenen *er* Månen.
- **Det, barnet fortæller en ven:** "Månen falder hele tiden. Den rammer bare aldrig."
- **Noget, man selv finder** (C3, ingen tekst nævner det): I laboratoriet kan man kaste med op til 11 km i sekundet. Ved 9 og 10 bliver banen en lang oval, og ved 11 kommer stenen aldrig tilbage.

## 2. Den røde tråd
Spørgsmålet **"Hvorfor falder Månen ikke ned?"** (bogens `spørgsmål` i `js/data/opdagelser.js`) driver alle fem opslag.

| Opslag | Delen af historien | Slutter med |
|---|---|---|
| 1 Forsiden | **Mysteriet og manden:** En sten falder, men Månen bliver hængende. En professor i Cambridge har et svar, og en ven får ham til at skrive det ned | "Begynd ›" |
| 2 Stenen og Månen (turen) | **Tanken:** stenen fra bjerget, hele vejen rundt, ud til Månen og de to ure | "Regn efter som Newton ›" (den vigtige knap) |
| 3 Månetesten (gåden) | **Beviset i tal:** Find reglen, der får stenen og Månen til at passe, og find ud af, hvor langt væk Månen skal være | "Se det i bogen fra 1687 ›" |
| 4 Bogen fra 1687 | **Kilden selv:** fire sider som en sti: Galileis fire måner (s. 403), Månen, der slippes (s. 406), den samme kraft (s. 407) og tegningen af bjerget (1728) | "Men hvad betød det? ›" |
| 5 Om Newton | **Hvad det betød:** De samme regler på Jorden og på himlen. Og hvad han ikke vidste | "Se planeterne falde rundt om Solen ›" (Gør det selv) |

**Trådene til de andre bøger** (Reolen hænger sammen på selve siderne, så hvert link har en grund):
- **Galilei:** Tabellen på s. 403 er **de fire måner, Galilei fandt i 1610**. Knappen "Læs Galileis bog ›" ved det glødende sted.
- **Huygens:** Stenens 4,9 meter er hans måling, og Newton nævner ham på s. 407. Knappen "Læs Huygens' bog ›".
- **Tycho:** Hans tal for Månens afstand (56½ jordradier) står på s. 406 og er med i gåden.
- **Einstein:** Newton vidste ikke, *hvad* tyngden er. Det svarede Einstein på i 1915 ("Om Newton", med link til "1915: Tyngden").

**Titlen på omslaget er "Stenen og Månen"**, ikke "Månen falder" (forslaget i Opus' noter): Den gamle titel fortæller svaret, før man har set det (stilguiden A6).

## 3. Bogen og stilen: hvad er 2D, og hvad er 3D
**Hele bogen er 2D** (planens regel, `js/bog.js`, lærred uden Three.js). **3D er kun Gør det selv**, som sender én ud i Solsystemets overblik. Intet nyt bygges i 3D. Grunden er ikke kun prisen: Turens wow er, at en gammel tegning bliver levende, og det kan en 3D-klode ikke.

- **Papiret** er lyst og gulligt som Smithsonians eksemplar, og **blækket** sort. Overskrifter og det store forbogstav: **IM Fell English** (samme fil, ingen ny skrift). Brødteksten: programmets skrift, mindst 15 px.
- **Ryggen** er gyldenbrunt læder (forslag: `ryg: '#6a4a1c'`, `rygKant: '#e0c070'`), så den ikke ligner Huygens' røde, Tychos blå, Rømers grønne, Galileis violette eller Einsteins vinrøde. Ses ved siden af Huygens' i N1, for de to ligger tættest.
- **Tegningerne** er kobberstikket fra 1728, tegnet om af os: Jorden som en kugle af tynde, vandrette skraveringslinjer med en lys plet, bjerget på toppen (V), Jordens midte (C) og bogstaverne D, E, F og G med Fell. Banerne er tynde, sorte streger. **Kun to ting har farve:** stenen (og dens spor) i varm guld og det, man kan trække i, i lyseblå (A7).
- **Fortælleren** taler i nutid og tredje person. Ingen opdigtede citater: Newtons ord kommer kun i vores oversættelse og med "skrev han".

## 4. Opslag 1: Forsiden
- **Titlen** er spørgsmålet **"Hvorfor falder Månen ikke ned?"**. Under den en vignet: den lille skraverede Jord med bjerget, tre buer og Månen som en prik ude til højre (stille, ingen bevægelse, bred og lav som Galileis).
- **Bogteksten** (stort forbogstav, 5 sætninger): "**Cambridge, 1684.** Isaac Newton er 41 år og professor i matematik. En dag får han besøg af astronomen Edmond Halley, der spørger, hvilken bane en planet får, når Solen trækker i den. Newton har svaret, og Halley får ham til at skrive en hel bog om det. Slipper du en sten, falder den lige ned. Men Månen bliver hængende deroppe, nat efter nat, så hvad er forskellen?"
- **Portrættet** (Kneller 1689, afsnit 11) og småt: "Isaac Newton · 1643-1727". Under portrættet: "Malet af Godfrey Kneller i 1689. Newton var 46."
- **Knappen** "Begynd ›" i den faste række som de andre bøger. Lav skærm: vignetten skjules under 500 px højde på langs.

## 5. Opslag 2: Turen "Stenen og Månen"
Fire trin, **to gæt** (trin 2 og 4), højst fem minutter. Hver "Så" har højst to sætninger. **Turens `om`:** "En tur i 4 trin om en sten, et bjerg og Månen. Bagefter leger du frit."

| Trin | Spørg | Gæt | Gør | Så |
|---|---|---|---|---|
| 1 *Et meget højt bjerg* | Newton tænkte på en sten, man kaster fra et meget højt bjerg. Jo hurtigere den flyver, jo længere når den | – | Træk stenen tilbage ved den lyseblå ring, og slip. Kast tre gange, længere hver gang | Stenen falder hele vejen, men den når længere og længere rundt om Jorden, fordi Jorden er rund |
| 2 *8 km i sekundet* | Nu kaster du med 8 km i sekundet. Hvad sker der med stenen? | *Den lander på den anden side af Jorden* / *Den kommer tilbage til bjerget* / *Den flyver væk og kommer aldrig igen* | Kast, og hold øje med bjerget | Stenen kom hele vejen rundt og tilbage til bjerget! Den falder stadig, men Jorden når hele tiden at runde væk under den (rettet 25. december 2026: "lige så hurtigt" gælder kun en cirkel, og ved 8 km/s er banen en ellipse) |
| 3 *Ud til Månen* | Newton flyttede stenen længere og længere ud. Hvad sker der med farten? | – | Træk stenens ring ud, til den når Månen | Herude er stenen 27 døgn om at komme rundt, ligesom Månen. Månen er som stenen: Den falder hele tiden, men den rammer aldrig |
| 4 *To ure* | Men er det den samme kraft? En sten falder 4,9 meter på ét sekund. Hvor langt falder Månen på ét minut? | *Et par millimeter* / *Lige så langt, 4,9 meter* / *Flere kilometer* | Tryk "Slip begge", og se de to ure | Lige så langt: 4,9 meter! Newton regnede efter: Det er den samme kraft, men så langt ude er den svagere (rettet 25. december 2026) |
| 5 **Det så du** | Kernesætningen og opsamlingen | – | Vælg en vej | – |

**De to gæt mod reglen (B4):**
| | (a) Overrasker det? | (b) Præcis ét rigtigt svar? | (c) Ses svaret lige efter? |
|---|---|---|---|
| Trin 2 | Ja, man venter, at den lander | Ja: Ved 8 km/s er banen lukket. Den lander kun under ca. 7,5 og flyver kun væk over ca. 10,8 (regnet, afsnit 14) | Ja, stenen passerer bjerget efter ca. 5 s |
| Trin 4 | Ja, tallet er det samme | Ja: 4,90 m | Ja, de to faldstreger stopper i samme højde |

**Svarene på gættene:**
- Trin 2: *Den lander …:* "Det gør den ved 7 km i sekundet. Med 8 når Jorden at runde væk under den." *Den kommer tilbage …:* "Den kom bagfra, og den havde lige så meget fart på som i begyndelsen." *Den flyver væk …:* "Så skal den have endnu mere fart på. Med 8 km i sekundet holder tyngden den fast."
- Trin 4: *Et par millimeter:* "Så lidt falder den på ét sekund, kun 1,4 millimeter. På et helt minut bliver det til meget mere." *Lige så langt …:* "Newton fik det samme, og det var ikke et tilfælde." *Flere kilometer:* "Månen farer 61 km frem på et minut, men den falder kun 4,9 meter."

**Hvorfor …? (`mereSpørg` og `mere`, B20):**
- Trin 1, "Kan man kaste sådan?": "Så højt et bjerg findes ikke, og luften ville bremse stenen. Newton skrev selv, at man skal tænke sig, at der ingen luft er."
- Trin 2, "Hvorfor rammer den aldrig?": "I det første sekund falder stenen 4-5 meter. Men den når også 8 km frem, og på 8 km runder Jorden ca. 5 meter nedad. Så stenen rammer ikke jorden."
- Trin 3, "Hvad hvis den ikke faldt?": "Så ville Månen fare lige ud ad den stiplede linje og blive væk. Tyngden trækker den væk fra linjen hele tiden, og derfor bliver banen rund."
- Trin 4, "Hvorfor et minut og et sekund?": "På ét sekund falder Månen kun 1,4 millimeter. Derfor skal den have et helt minut for at nå lige så langt som stenen. Hvor meget svagere er tyngden så derude? Det finder du ud af i Månetesten." (Siger ikke 60 · 60, for det er gådens del 1.)

**Scenen i hvert trin:**
- **Trin 1:** Kobberstikket fylder scenen. Stenen ligger på bjerget V med en lyseblå ring om, og man trækker den baglæns som en slangebøsse (målet er rundt, B5). Længden giver farten: 1 til 7 km i sekundet, vist ved stenen. Den flyver med et guldspor (1-2 s), lander med et lille støvpust, og et tal står dér: "2.200 km". Gamle spor bliver stående svagt, så tre kast ligner buerne til D, E og F på tegningen. Et kort kast tæller også, men trinet venter på tre, der hver når længere. "Vis mig" (Næste ›) kaster 4, 6 og 7.
- **Trin 2 (wow 1):** Farten står låst på 8. Gættet stilles, mens stenen ligger stille på bjerget. Så kastes den: Sporet går om bag G, op ad venstre side (A og B) og forbi V. Når den passerer bjerget, vipper et lille flag på toppen, der kommer et "✓", og stenen bliver ved med at gå rundt.
- **Trin 3 (wow 2):** Stenens ring kan trækkes ud. Billedet zoomer hele tiden ud, så ringen holder samme størrelse på skærmen, og Jorden skrumper. Øverst to levende tal med fast bredde (A10): **Fart** 8 → 1 km i sekundet og **En omgang** 1½ time → 27 døgn. Undervejs tegnes hans egne to yderste ringe fra 1728. Månen kommer til syne som en lille skraveret kugle i den rigtige afstand (60 jordradier) og i rigtig størrelse mod Jorden. Når ringen er næsten derude, glider stenen selv ind i Månen (1 s), et kort glimt, og "27 døgn" bliver guld. Den stiplede linje lige ud fra Månen viser, hvor den ville fare hen uden tyngde. **Det sværeste i bogen:** zoomet over 60 gange, der skal føles som én bevægelse.
- **Trin 4:** To billeder ved siden af hinanden (på højkant over hinanden). Til venstre en sten ved et tårn og et ur på ét sekund, til højre Månen på sin bane, den stiplede lige linje og et ur på ét minut. Begge er stille under gættet (B13). "Slip begge" starter dem samtidig, og de er lige længe om det (3 s, så stenen er langsommere og Månen hurtigere end i virkeligheden). To guldstreger vokser nedad i samme skala og stopper i samme højde: **4,9 m** og **4,9 m**. De glider sammen midt i scenen og passer. Mærket hele vejen (B14): "Månens fald er tegnet meget for stort".
- **Trin 5 "Det så du"** (B17): **Det så du:** "Det, der får en sten til at falde, er det samme, som holder Månen i dens bane. Newton regnede efter, og tallene passede, og du kan selv se den samme kraft styre planeterne om Solen." **Hvorfor er det spændende?** "Rumstationen er sådan en sten: Den farer knap 8 km i sekundet og falder hele tiden rundt om Jorden. Derfor svæver astronauterne. De falder sammen med den." **Hvad betød det?** "Siden oldtiden mente mange lærde, at himlen fulgte andre regler end Jorden. Newton viste, at stenen, Månen og planeterne følger de samme." **Vejene:** "Regn efter som Newton ›" (primær), "Bladr videre: Side 4, Bogen fra 1687 ›" (B21, sættes af klodsen) og "Tag turen igen".

**B17 mod "Rundt om Solen":** Overblikkets tur slutter med, at Newton i 1687 viste, at samme kraft får en bold til at falde og holder planeterne. Det er denne bogs kernesætning, så dér skal et link til bogen stå (afsnit 9). Opsamlingen her siger derfor noget andet: rumstationen og himlens regler.

**Laboratoriet** (tre kapitler, `.hs-kapitler`): "Kast" (1-11 km i sekundet, standard), "Ud til Månen" (ringen frit, og kontakten "Tyngde", som kan slukkes: Så farer stenen lige ud) og "To ure".

## 6. Opslag 3: Månetesten (gåden)
**Forordet** (bogtekst med stort forbogstav): "**London, 1687.** Newtons bog er trykt. På en halv side prøver han sin idé af: Er det den samme kraft, der trækker i stenen og i Månen? Han kender to tal. En sten falder 4,9 meter på ét sekund, det har Huygens målt. Og Månen er 27 døgn, 7 timer og 43 minutter om at komme rundt. Nu er det din tur." og "Prøv månetesten ›".

**Del 1: Find reglen.** To streger hænger ned fra samme linje. Den ene er fast: "Så langt falder Månen på ét minut: **4,9 m**" (regnet ud fra banen). Den anden er "Så langt ville tyngden trække den". Tre brikker kan trækkes (eller trykkes) derhen: "60 gange svagere", "60 · 60 gange svagere" og "60 · 60 · 60 gange svagere".
| Brik | Stregen bliver | Det, man ser |
|---|---|---|
| 60 gange | 294 m | Stregen ryger ud over bogens kant |
| **60 · 60 gange** | **4,9 m** | De to streger er lige lange og låser sammen |
| 60 · 60 · 60 gange | 8 cm | Man kan næsten ikke se den |

Linjen, når den passer: "60 · 60 = 3.600 gange svagere. Dobbelt så langt væk er tyngden fire gange så svag, og tre gange så langt væk ni gange." Forkerte brikker får ingen rød farve, stregen viser det selv.

**Del 2: Hvor langt væk er Månen?** "Vi regnede med, at Månen er 60 jordradier væk. Passer det? Astronomerne var ikke enige." (Rettet 25. december 2026: Før sagde broen svaret, lige før spørgsmålet kom.) Månen kan nu trækkes langs en lineal med fem mærker fra s. 406. De to streger ændrer sig hver sin vej:
| Mærke på s. 406 | Afstand | Månen falder | Tyngden trækker |
|---|---|---|---|
| Tycho | 56½ | 4,6 m | 5,5 m |
| De fleste | 59 | 4,8 m | 5,1 m |
| **Vendelin** | **60** | **4,9 m** | **4,9 m** |
| Kopernikus | 60⅓ | 4,9 m | 4,8 m |
| Kircher | 62½ | 5,1 m | 4,5 m |

Linjen, når de mødes: **"Kun ved 60 mødes de. I dag måler vi 60,3 jordradier, så Kopernikus var tættest på. Månen trækker nemlig også lidt i Jorden."** Slutbilledet: Linealen bliver til den rigtige afstand, og Månen begynder at gå rundt.

- **Hvorfor den gåde:** Man finder reglen ved at prøve den mod noget, der er målt, og det er netop delens kernesætning ("De gættede ikke bare"). Del 2 viser, at tallene kun kan passe ét sted.
- **"Se regnestykket"** (foldeboks, med afspilleren fra `js/bog-regnestykke.js`, ét trin ad gangen): *Newtons tal:* Jorden er 123.249.600 Paris-fod rundt. Månens vej er 60 gange så lang: 7.394.976.000 fod. Den tager 39.343 minutter, altså ca. 188.000 fod (61 km) i minuttet. Faldet er vejen gange sig selv, delt med to gange afstanden: ca. 15 fod. Og stenen falder 15 1/12 fod på ét sekund. *Tal fra i dag:* 1.023 meter i sekundet, 384.400 km, 1,4 mm på ét sekund og 4,9 m på ét minut.
- **Bagefter:** Boksen "Hvad nu hvis det var to forskellige kræfter?" (Newtons eget argument på s. 407): "Så ville begge trække i stenen, og den ville falde dobbelt så hurtigt. Det gør den ikke." Og knappen "Se det i bogen fra 1687 ›".
- *Valgt fra:* at udlede faldet geometrisk (tunge tal), Jupiters måner i gåden (står ved s. 403) og den halve procent mellem 15,01 og 15 1/12 fod (Opus' noter, punkt 6).

## 7. Opslag 4: Bogen fra 1687
**Linjen øverst:** "*Philosophiae Naturalis Principia Mathematica* (Naturens matematiske principper) blev trykt i London i 1687. Den er på latin, og den er svær. Newton skrev selv, at han først lavede en let udgave, 'så flere kunne læse den'. Den sidste side her er fra den." Fire sider som en sti, otte glødende steder. Bogen skriver det lange s (ſ), her står det som s.

| Side (billede) | Fane | Det glødende sted | Dansk (vores oversættelse) |
|---|---|---|---|
| **S. 403** (`n400`) | Galileis måner | Tabellen *Satellitum tempora periodica* og afstandene | "Månernes omløbstider" og deres afstand til Jupiters midte. Første tal er Io: 1 døgn, 18 timer og 28⅗ minut. I dag måler man næsten det samme. Knap: "Læs Galileis bog ›" |
| S. 403 | | *Haec a Keplero inventa ratio in confesso est apud omnes* | "Dette forhold, som Kepler fandt, er alle enige om." (Jo længere ude, jo længere tid, efter en fast regel) |
| **S. 406** (`n403`) | Månen slippes | *Lunam gravitare in terram, & vi gravitatis retrahi semper a motu rectilineo, & in orbe suo retineri* | "Månen er tung mod Jorden, og tyngdens kraft trækker den hele tiden væk fra den lige bevægelse og holder den i dens bane." |
| S. 406 | | *& si Luna motu omni privari fingatur, ac dimitti … haec spatio minuti primi cadendo describet pedes Parisienses 15 1⁄12* | "Forestil dig, at Månen mistede al sin fart og blev sluppet … så ville den på ét minut falde 15 1/12 Paris-fod." (4,9 m) |
| **S. 407** (`n404`) | Den samme kraft | *… tempore minuti unius secundi pedes Parisienses 15 1⁄12, uti Hugenius … demonstravit* | "… på ét sekund 15 1/12 Paris-fod, som Huygens har vist." Knap: "Læs Huygens' bog ›" |
| S. 407 | | *& propterea vis qua Luna in orbe suo retinetur, illa ipsa est quam nos gravitatem dicere solemus* | "Og derfor er den kraft, der holder Månen i dens bane, netop den, vi plejer at kalde tyngde." |
| **Tegningen, 1728** (Wellcome `n36`) | Stenen fra bjerget | Bjerget V og buerne til D, E, F og G | Det, du selv kastede. C er Jordens midte. De to yderste ringe er sten, der kastes endnu højere oppe fra |
| Tegningen, 1728 | | *it would reach at last quite beyond the circumference of the Earth, and return to the mountain from which it was projected* (s. 6) | "Til sidst ville den nå helt ud over Jordens rand og komme tilbage til det bjerg, den blev kastet fra." |

**Siderne `om`** (udkast): s. 403: "Først viser Newton, at Jupiters fire måner følger en regel. Det er dem, Galilei fandt 77 år før." · s. 406: "Så tager han Månen og slipper den i tankerne." · s. 407: "Stenens tal kom fra Huygens. Det var det samme." · 1728: "Tegningen kom først på tryk året efter hans død. Her er den på engelsk."

**Linje for linje:** s. 403, 406 og 407 skrives af fra sidebillederne (ikke OCR'en) og oversættes i N5, i en ny fil `docs/fakta-videnskabsfolk/newton-tekster.md`, som Galileis. Tegningen har ingen tekst selv, så dens foldeboks hedder **"Teksten til tegningen (s. 5-7)"** og siger, at den står på siderne ved siden af (fælden fra Rømer: find ikke på en kildetekst til et billede uden tekst).

## 8. Opslag 5: Om Newton
**Fremme:** "Isaac Newton (1643-1727)". To tal: **4,9 meter** (stenen på ét sekund og Månen på ét minut) og **3.600 gange** (så meget svagere er tyngden ude ved Månen). Tre sætninger: "Newton viste, at en sten, Månen, planeterne og Jupiters måner følger den samme regel. Den bruger man stadig, når man sender rumskibe af sted. Men hvad tyngden egentlig *er*, vidste han ikke, og det skrev han selv." Den vigtige knap: **"Se planeterne falde rundt om Solen ›"**.

**Fire spørgsmål:**
1. **Fik han et æble i hovedet?** Ikke så vidt vi ved. Over 30 år efter hans død skrev matematikeren Euler, at æblet ramte ham i hovedet. Men Newton fortalte som gammel kun, at tanken kom, da han så et æble falde: Hvorfor falder det altid lige ned mod Jorden? Det var 60 år efter, så vi ved ikke, hvor meget han huskede rigtigt.
2. **Hvad har fisk med Newton at gøre?** De lærde i London havde brugt pengene på en flot bog om fisk, som næsten ingen købte. Så da Newtons bog var færdig, var der ikke råd til at trykke den. Edmond Halley betalte selv. Bagefter fik han sin egen løn udbetalt i fiskebøger.
3. **Opdagede Newton tyngdekraften?** Alle vidste, at ting falder. Det nye var, at den samme kraft når helt ud til Månen og planeterne, og at den bliver svagere på en bestemt måde. Den del havde Robert Hooke også gættet på i et brev til ham, men Newton viste, at det passer.
4. **Hvad er tyngden så?** Det vidste Newton ikke. I 1915 kom Einstein med en ny forklaring: Tungt stof krummer rummet og tiden omkring sig. "Læs Einsteins bog ›" (`opdagelser:einstein:tyngden`).

**Ærligt talt:**
- Newton skrev om en sten. Kanonen, som mange tegner i dag, har andre fundet på.
- Tegningen står ikke i bogen fra 1687, men i den lette udgave, der blev trykt i 1728, året efter hans død.
- Bjerget er tegnet alt for højt (det ville være ca. 500 km), og luften er væk. Farterne er regnet ud for det bjerg.
- I trin 3 følger man kun banerne. Newton skrev ikke noget om at trække en sten derud i ét træk.
- I trin 4 er Månens fald tegnet meget for stort. 4,9 meter kan ikke ses ved siden af 61 km. Og de to ure går ikke lige hurtigt: Det ene viser ét sekund, det andet ét minut.
- Månens bane er ikke helt rund. Afstanden skifter mellem ca. 356.000 og 407.000 km. Vi bruger gennemsnittet.
- I gåden prøver du afstandene af. Newton nævnte dem alle, men valgte bare 60.
- Newton fandt reglen 60 · 60 ud fra Keplers og Jupiters måner, ikke ved at prøve sig frem som i gåden.
- Fortælleren og oversættelserne er vores egne. De engelske udgaver bygger på en senere udgave med andre tal.

**Vil du vide mere? (For nørder):**
- **Jupiters fire måner:** Gang afstanden med sig selv to gange, og del med tiden gange tiden. Med astronomen Flamsteeds målinger fra s. 403 (5,578 · 8,876 · 14,159 · 24,903 og 1,77 · 3,55 · 7,17 · 16,75 døgn) giver det ca. 55 for alle fire. Det er Keplers regel, og derfra kommer 60 · 60.
- **Kalenderen:** Newton blev født 1. juledag 1642 i England. I vores kalender var det 4. januar 1643.
- **Bogen er svær med vilje:** På s. 401 skriver han, at han først skrev den let, men lavede den om til matematik for at undgå skænderier med folk, der ikke havde læst begyndelsen.
- **Samuel Pepys** står på titelbladet, fordi han var formand for Royal Society. I dag kendes han mest for sin dagbog.
- **Der er ingen formel med G i bogen.** Newton skrev med ord og forhold. Tallet G kunne man først regne ud efter Cavendishs forsøg i 1798.
- **Merkur** drejer sin bane en lille smule mere, end Newtons regel siger. Det passede først med Einsteins teori.

## 9. Gør det selv
**"Se planeterne falde rundt om Solen ›"** åbner **Solsystemets overblik** med linjen: "Træk i tiden. Hver planet er som stenen: Den falder mod Solen hele tiden og rammer aldrig. Merkur er tættest på. Dér trækker tyngden hårdest, så den går hurtigst, og vejen rundt er kortest. Derfor når den fire omgange, mens Jorden går én." *N5 tjekker på skærmen,* at overblikket kan åbnes med `data-gaa` (`solsystem:overblik`), at skyderen er fremme, og at turen "Rundt om Solen" ikke starter oven i, når man kommer fra bogen.

Linjen gentager ikke overblikkets "Hvorfor er de inderste hurtigst?" ordret, men bygger videre på stenen. Mulighed B (Jupiter → Månerne) er Galileis og Rømers sted og bruges ikke en tredje gang.

**Links begge veje:** "Læs Newtons bog ›" 1) i Solsystemets overblik ved "Keplers 3. lov" (`js/data/sider/overblik.js`, én linje, skrives i sporet Solsystemets fil) og 2) i Kosmos → rumtiden, hvor Newton nævnes i 1713 (`js/kosmos/rumtid.js`, én linje).

## 10. Det, der er valgt fra
Bevægelseslovene (de fortjener deres egen plads og kommer kun, hvis I vil), prismet og farverne (hører til Lys), regnestykkerne med kraft, masse og F = ma, tidevandet, kometerne, pesten i 1665, alkymien, striden med Leibniz og Hooke (kun én sætning), "Hypotheses non fingo" (ikke i 1687), historien om, at månetesten lå i 20 år (usikker), og Westfalls halve procent.

## 11. Billederne (kilde og licens)
| Billede | Kilde | Licens | Bruges |
|---|---|---|---|
| **Portrættet** | Godfrey Kneller 1689, Commons `File:Portrait of Sir Isaac Newton, 1689.jpg` (2.218 × 2.671 px) | **Public domain** (Kneller døde 1723, § 70 stk. 4). **Sikker.** Ikke 1702-portrættet (krav om ophavsret) og ikke filen "(brightened)" | Forsiden og hylden, `lav_portraet.py newton`, 600 × 750, ca. 180 KB |
| **S. 403, 406 og 407** | *Principia* 1687, Smithsonian, archive.org `philosophiaenat00newt`, `n400`, `n403`, `n404` | **CC0** (Smithsonians side). **Sikker** | `lav_bogsider.py newton`, ca. 190 KB pr. side |
| **Tegningen** | *A Treatise of the System of the World*, London 1728, Wellcome Library, archive.org `b30538567`, `n36` (2.080 × 3.644 px). Teksten står på `n34`, `n35` og `n38` (s. 5-7) | **Public Domain Mark** (archive.orgs felt `rights`, læst 22. december 2026). **Sikker** | Klippet ind til tegningen, ca. 120 KB |
| Tegningerne i turen og gåden | Vores egne (lærred i 2D) | Vores | `js/bog/newton.js`, `js/bog/newton-gaade.js` |

I alt ca. 870 KB, under Retningens 1 MB. **Domænerne:** archive.org, library.si.edu, en.wikipedia.org og newtonproject.ox.ac.uk svarede 22. december 2026. `thumb.wikimedia.org` står på listen over åbne domæner igen (orkestratoren, 22. december 2026).

## 12. Ordene
Ingen nye fagord i turen. "Jordradius" forklares i gåden ("en jordradius er vejen fra Jordens midte til overfladen, 6.371 km"), og "Paris-fod" ved s. 406 ("32,5 cm"). **Forslag:** *Tyngdekraft* mangler i Ordbogen (kun *Bane* findes). Den får en linje i N3: "Tyngdekraft (eller tyngde): Alt stof trækker i alt andet stof. Jo mere stof, jo hårdere, og jo længere væk, jo svagere. Den får en sten til at falde og holder Månen i sin bane om Jorden." (186 tegn)

## 13. Prøven
Efter ti minutter uden hjælp: *Hvad gjorde du først? Hvor gik du i stå? Hvad handlede det om?* Og:
1. Hvorfor falder Månen ikke ned? (Den falder hele tiden, men flyver så hurtigt sidelæns, at den aldrig rammer.)
2. Hvordan vidste Newton, at det er den samme kraft? (Han regnede efter: Månen falder lige så langt på ét minut som en sten på ét sekund.)
3. Hvorfor svæver astronauterne i rumstationen? (De falder sammen med den.)

**Se efter imens:** Bliver stenen trukket, uden at I viser det? Kommer der en lyd fra barnet, når stenen kommer bagfra i trin 2, og når den bliver til Månen i trin 3? Forstår man de to ure i trin 4, eller tror man, at Månen falder langsomt ned? Prøver barnet selv 11 km i sekundet bagefter? Læser det tabellen i gådens del 2, eller trækker det bare?

## 14. Fakta
Alt fra faktafilen har kilde og sikkerhed dér. **Nyt eller slået op 22. december 2026:**
| Påstand | Kilde | Sikkerhed |
|---|---|---|
| Tegningen med bjerget: figuren "Page 6" og teksten s. 5-7 ("a stone projected …", "return to the mountain from which it was projected", "from greater heights … as many semi-diameters of the Earth … just as the Planets do in their orbs", "that there is no air about the Earth") | Wellcomes eksemplar (`b30538567`), figuren set som billede, teksten læst i OCR | Sikker. N5 læser siderne som billeder |
| Bogen fra 1728 er den "folkelige" udgave, Newton nævner på s. 401 | Forordet i 1728-bogen siger det selv. S. 401 er set som billede: "composueram Librum tertium methodo populari, ut à pluribus legeretur" og "ne res in disputationes trahatur" | Sikker |
| Titelbladet: "IMPRIMATUR. S. PEPYS, Reg. Soc. PRAESES. Julii 5. 1686", "Anno MDCLXXXVII" | Set som billede (`n6`) | Sikker |
| Halley besøgte Newton i 1684, sandsynligvis i august | Wikipedia "Principia" og "Edmond Halley" | Ret sikker, derfor kun "1684". Newton var 41 |
| Halley spurgte om **banen**, når Solen trækker i planeten ("what he thought the Curve would be that would be described by the Planets supposing the force of attraction towards the Sun …"), og Newton svarede en ellipse. Rettet i N1: Forsiden skrev før "hvilken kraft der styrer planeterne" | De Moivres notat, Newton Project `OTHE00034` (set i søgeresultatet 22. december 2026) | Sikker om indholdet, men notatet er Newtons egen erindring ca. 40 år efter |
| Fiskebogen: Royal Society kunne ikke betale for *Principia*, Halley betalte, og hans løn (50 pund om året) blev udbetalt i usolgte eksemplarer | Wikipedia "De Historia piscium" | Ret sikker. "Næsten ingen købte" tjekkes i N5 |
| Hooke skrev til Newton, at tiltrækningen aftager med afstanden i anden | Wikipedia "Robert Hooke" (brevet, Turnbull 1960, s. 309) | Ret sikker |
| Banerne fra bjerget (510 km, 0,08 jordradier): lander under 7,46 km/s, lukket bane 7,46-10,76, væk derover. 4 km/s når 1.580 km, 5 når 2.230, 6 når 3.300 og 7 når 6.210 km. 8 km/s: 112 minutter pr. omgang | Regnet (GM = 398.600 km³/s², R = 6.371 km) | Sikker. Testes i Node i N2 |
| Farten i 60 jordradier: 1,02 km/s, 27,4 døgn (Månen 27,3, fordi den også trækker i Jorden) | Regnet | Sikker |
| 8 km buer 5,0 m nedad, og faldet det første sekund er 4,9 m | Regnet (8² / (2 · 6.371)) | Sikker |
| Rumstationen: ca. 5 miles (8 km) i sekundet, en omgang på ca. 90 minutter | NASA "Space Station Facts and Figures". 28.200 km/t = 7,8 km/s (Wikipedia) | Sikker ("knap 8") |
| Himlen fulgte andre regler (Aristoteles) | Wikipedia "Sublunary sphere" | Ret sikker |
| Tallene i gåden (fem afstande) | Regnet med Newtons egne tal (omkredsen, 39.343 minutter, 15 1/12 fod) | Sikker |
| Jupiters måner: 55,4 · 55,4 · 55,3 · 55,0 med Flamsteeds målte række | Regnet med tabellen s. 403 | Sikker. Skriv "ca. 55". Brug ikke den nederste række (55,4 for alle): Den er regnet ud med Keplers regel |

**Tjekket i N5b** (resultatet står i [newton-tekster.md](fakta-videnskabsfolk/newton-tekster.md) afsnit 4): "Man bruger stadig Newtons regel til rumskibe" (NASA), Månens mindste og største afstand (NASA), og at Newton skrev i 1713, at han ikke kendte grunden (står allerede i `rumtid.js` med kilde).

## 15. Byggeriet (N1-N5)
*Model: Opus, effort høj (N3 xhigh, fordi zoomet skal sidde første gang). Én PR pr. session, hver under ca. 200.000 tokens. Turen er delt i to, fordi Galileis tur i én session blev for stor.*

| Trin | Hvad | Filer | Prøven og testene ser efter |
|---|---|---|---|
| [x] **N1 Forsiden** (lille, lavet 22. december 2026, [koden](kode/opdagelser-newton.md)) | Omslaget "Stenen og Månen", portrættet, forsiden og vignetten med bjerget | `js/data/opdagelser.js` (`newton`), ny `js/data/opdagelser/newton.js`, `js/bog.js` (vignetten), `style.css` (Opdagelsernes blok), `lav_portraet.py`, `newton.webp`, `KILDER.md`, `tests/opdagelser.mjs` | Hylden med seks bøger og to grå rygge på 375 × 667, ryggens farve ved siden af Huygens, "Begynd" skjult, til N2 giver turen |
| [x] **N2 Turen, trin 1-2** (mellem, lavet 22. december 2026, [koden](kode/opdagelser-newton.md)) | Kobberstikket på lærredet, kastet, banerne og wow 1. "Det så du" med kernesætningen og de veje, der findes | Ny `js/bog/newton.js`, ny `js/data/forloeb/newton.js`, `liste.js`, banerne som rene funktioner i `js/data/opdagelser/newton.js`, `opdagelser.js` (`forløb`, `scene`) | Node: hvor stenen lander ved 1-7, lukket bane ved 8, væk ved 11. Browser: kast med musen, stenen passerer bjerget, telefon på langs |
| [x] **N3 Turen, trin 3** (mellem, lavet 22. december 2026, [koden](kode/opdagelser-newton.md)) | Ringen ud til Månen, de to levende tal, "Ud til Månen" i laboratoriet og ordet Tyngdekraft | Ny `js/bog/newton-ud.js`, de samme som N2, plus `js/data/ordbog.js` (én linje) | Node: 27 døgn ved 60 jordradier. Browser: træk ud og ind, ROLIG, kontakten "Tyngde". Billeder af wow 2 (C1) |
| [x] **N3b Turen, trin 4** (mellem, lavet 23. december 2026, [koden](kode/opdagelser-newton.md)) | De to ure, det andet gæt og "To ure" i laboratoriet | Ny `js/bog/newton-ure.js`, `js/data/opdagelser/newton.js`, `js/data/forloeb/newton.js` | Node: 4,9 m begge steder. Browser: de to streger lige lange, ROLIG |
| [x] **N4 Månetesten, del 1** (mellem, lavet 23. december 2026, [koden](kode/opdagelser-newton.md)) | Forordet, "Find reglen" og boksen om de to kræfter | Ny `js/bog/newton-gaade.js` og `js/bog/newton-streger.js`, `js/data/opdagelser/newton.js` (`GÅDE` og de to fald), eksport i `js/bog/newton.js` | Node: kun 60 · 60 passer, og de to fald er kun ens ved 60. Browser: mus, tryk og tastatur, telefonen |
| [x] **N4b Del 2 og regnestykket** (mellem, lavet 23. december 2026, [koden](kode/opdagelser-newton.md)) | "Hvor langt væk er Månen?" med linealen og "Se regnestykket" | Ny `js/bog/newton-lineal.js` og `js/bog/newton-regn.js`, `js/bog/newton-gaade.js`, `js/data/opdagelser/newton.js` | Browser: Månen trækkes langs linealen med mus og tryk, og stregerne mødes ved 60 |
| [x] **N5a Bogen fra 1687** (mellem, lavet 23. december 2026, [koden](kode/opdagelser-newton.md)) | De fire sider, otte steder, "Linje for linje" og vejen fra gåden | `lav_bogsider.py`, fire webp, `KILDER.md`, `js/data/opdagelser/newton.js` (`BOGEN`), `js/bog.js` (link ved et sted), ny `newton-tekster.md` | Felterne, tabellen og linkene til Galilei og Huygens |
| [x] **N5b "Om Newton"** (mellem, lavet 23. december 2026, [koden](kode/opdagelser-newton.md)) | "Om Newton", Gør det selv og links begge veje. `/faktatjek` på alt | `js/data/opdagelser/newton.js` (`OM`), én linje i `js/data/sider/overblik.js` og `js/kosmos/rumtid.js` | Budgettet, linkene, og at overblikket åbner uden at turen starter. Så har Newton status "prøve" |

**Afvigelser i N1:** Halleys spørgsmål er rettet (afsnit 14). Vignettens bjerg er 0,35 jordradier højt (0,17 på stikket), fordi buerne ellers forsvinder i Jordens kant. Hylden blev lagt om, så seks bøger er på én række på pc og to på telefonen.

**Afvigelser i N2:** (1) Trin 1 er færdigt efter tre kast med hver sin fart, ikke "længere hver gang": Kastede man 7 først, kunne trinet ikke blive færdigt. Farten er hele km i sekundet på en skinne med mærker. (2) Trin 1 ser tæt på bjerget, og trin 2 zoomer ud til hele Jorden. Med hele Jorden i billedet var bjerget 10 px højt og gemt bag ringen. (3) Så i trin 1 siger "imens runder Jorden væk under den" i stedet for "fordi Jorden er rund": Det er farten, der får stenen længere. (4) "Hvorfor rammer den aldrig?" siger 4-5 meter: I 510 km højde falder stenen 4,2 m det første sekund (4,9 m ved jorden). (5) `om` er "en sten og et meget højt bjerg", til Månen er med i N3. (6) Vejene fra "Det så du" er "Kast flere sten" (laboratoriet) og "Tag turen igen".

**Afvigelser i N3** (valgt af orkestratoren 2026-12-22, kan ændres af jer): (1) N3 er delt i to: trin 3 nu og trin 4 i N3b, fordi samtalen nåede grænsen. Turen har derfor tre trin og ét gæt, til N3b er lavet. (2) Ringen vokser til det dobbelte på skærmen, mens den trækkes, så den hele tiden er under fingeren (drejebogen: "holder samme størrelse"). Zoomet er stadig 56 gange, fra bjergets top til Månen. (3) Månen er i den rigtige størrelse kun 2-4 px bred derude, så den ses i et forstørrelsesglas med skiltet "forstørret". (4) Farten har én decimal (7,6 → 1,0), for med hele tal stod den stille det meste af vejen. (5) Stenen efterlader en ring, hver gang afstanden er fordoblet, og der kommer små trykte stjerner frem, så midten af turen ikke er tom. (6) Trin 3 begynder med Newtons egne to ydre ringe (1,55 og 2,1 jordradier, målt på figuren).

**Afvigelser i N3b** (valgt af orkestratoren 2026-12-23, kan ændres af jer): (1) Skiltet siger "Månen og dens vej er tegnet meget for små" i stedet for "Månens fald er tegnet meget for stort". De to faldstreger er i samme skala, så det gamle skilt sagde det forkerte og fik de to ens streger til at ligne snyd. (2) De to billeder står altid ved siden af hinanden, også på højkant. (3) Banen tegnes først, mens Månen falder: Stod den der under gættet, viste dens ende svaret. (4) Tårnet er 4,9 m højt med en dør på 2 m, så stenen rammer jorden, netop når uret har gået ét sekund. (5) Ved urene står "vist langsomt" og "vist hurtigt", fordi begge er 3 sekunder om det. (6) Når stregerne mødes, får de et segl med "=", så der står "4,9 m = 4,9 m". (7) Spørg begynder med "Trækker den samme kraft i stenen og Månen?" (før "Men er det den samme kraft?"), så man ved, hvad testen skal vise. (8) Svaret er kun "Lige så langt" (tallet står i spørgsmålet), ellers blev scenen 121 px høj under gættet på en lille telefon. **Opdaget:** "Hvorfor et minut og et sekund?" siger 60 · 60, og det er svaret på gådens del 1. Løst i N4.

**Afvigelser i N4** (valgt af orkestratoren 2026-12-23, kan ændres af jer): Turens "Hvorfor et minut og et sekund?" siger nu "Så langt væk er tyngden meget svagere … Hvor meget svagere? Det finder du ud af i Månetesten." og røber ikke 60 · 60. **Valgt af sessionen (kan ændres af jer):** (1) N4 er delt: del 2 og regnestykket er N4b, fordi samtalen nåede grænsen. Til da får gåden sit ✓ efter del 1. (2) Boksen "Hvad nu hvis det var to forskellige kræfter?" står fremme efter del 1 og ikke som en foldeboks. (3) "Månen er 60 gange så langt fra Jordens midte som stenen" står i gådens første linje, for ellers kan man ikke vide, hvorfor brikkerne siger 60. (4) Hele tegningen er mål for en brik, og et tryk virker også. (5) Skiltet siger "Månen er tegnet meget for lille", som i N3b.

**Afvigelser i N4b** (valgt af sessionen 2026-12-23, kan ændres af jer): (1) Billedet zoomer ind på stregernes ender (kun de nederste ca. 1,3 meter er vist, og skiltet siger det), og et bånd i guld viser forskellen. I fuld længde var forskellen ved 60⅓ under 2 px. (2) Månen starter hos Tycho (56½), hvor forskellen er størst. (3) Navnene ved linealen er knapper, så man både kan trække og trykke. (4) Hvert navn får sin egen korte linje, når Månen ligger der, i stedet for en tabel. (5) "Jordradier" forklares i broen til del 2 ("60 gange så langt fra Jordens midte som os"). (6) Slutbilledet, hvor Månen går rundt, er ikke lavet. (7) Regnestykket kører ikke af sig selv, for hvert trin har en tekst, der skal læses. (8) Kopernikus' 60⅓ er tættere på de 60,3 fra i dag end Vendelins 60. Regnestykkets sidste linje siger hvorfor: Newton regnede, som om Jorden står stille.

**Afvigelser i N5a** (valgt af sessionen 2026-12-23, kan ændres af jer): (1) N5 er delt: "Om Newton" er N5b, fordi samtalen nåede grænsen. (2) Teksten ved s. 406 nævner også de fem afstande, så man genkender dem fra gåden. (3) De to yderste ringe på tegningen forklares i "Stenens baner", ikke som et niende sted. (4) "Page 6." under tegningen er skåret fra. (5) Kopernikus' ⅓ er slidt på siden (se [newton-tekster.md](fakta-videnskabsfolk/newton-tekster.md)).

**Afvigelser i N5b** (valgt af sessionen 2026-12-23, kan ændres af jer): (1) Fiskebogen "solgte dårligt" i stedet for "som næsten ingen købte" (ingen kilde siger så meget). (2) Bjerget er "ca. 500 km" i turen og endnu højere på Newtons tegning. (3) "Månens fald er tegnet for stort" er skiftet ud med "Månen og dens vej er tegnet for små" (N3b), og stregernes ender i del 2 (N4b) er med. (4) Nyt i "Ærligt talt": Rumskibe, der skal styres meget nøjagtigt, regnes også med Einsteins teori. (5) Linjen under Gør det selv begynder med "Træk i tidsskyderen nederst". (6) Kommer man til overblikket fra et link på en anden skærm, starter turen "Rundt om Solen" ikke af sig selv. Det gælder også linket fra gåden om en planet mere.

**Rækkefølgen er fast** (hvert trin bygger på det før), og kun ét kører ad gangen i sporet. N1 kan køre samtidig med andre spor. [Plan-faerre-gaet](arkiv/plan-faerre-gaet.md) PR 7 retter gæt i de andre bøger og `tests/opdagelser.mjs`, så den må ikke køre samtidig med N1-N5.

**Det, der er mest usikkert:** 1) Zoomet i trin 3 (60 gange) kan blive kedeligt i midten. Løsningen er at trække logaritmisk, så hver fordobling tager lige lang tid. 2) Trin 4 er en pointe i tal, ikke et billede, der overrasker af sig selv. Falder den igennem i prøven, er det det første, der skal laves om. 3) Del 2 i gåden kan føles som lektier.

## 16. Valgene (anbefalingen først)
*Sendt til orkestratoren 22. december 2026. Kernesætningen, portrættet, de fem lag og Gør det selv er valgt af jer 17. november 2026.*
1. **Stenen i stedet for kanonkuglen?** Anbefalet: stenen. Det er Newtons eget ord, og den er den samme sten som i kernesætningen. Eller kanonen (kendt fra andre bøger, men så skal "Ærligt talt" rette den).
2. **De to gæt:** Anbefalet: "Hvad sker der ved 8 km i sekundet?" og "Hvor langt falder Månen på ét minut?" (scenen svarer med det samme). Eller de gamle fra 17. november: "Hvorfor falder Månen ikke ned?" (er nu bogens spørgsmål) og "Hvor meget svagere er tyngden?" (er nu gådens del 1).
3. **Gåden:** Anbefalet: to dele, reglen og afstanden. Eller kun reglen (kortere, men så mangler Tychos og Kopernikus' tal og opdagelsen af, at det kun passer ét sted).
4. **Siderne:** Anbefalet: fire (s. 403, 406, 407 og tegningen fra 1728). Eller fem med s. 402 ("stenes fald i Europa og i Amerika"), ca. 190 KB mere, så bogen kommer over 1 MB.
5. **Byggetrin:** Anbefalet: fem små (N1-N5). Eller fire, hvor turen laves på én gang (hurtigere, men sessionen kan komme over grænsen).
6. **2D eller 3D:** Anbefalet: bogen i 2D og kun Gør det selv i 3D. Eller en ny scene ved Jorden i Solsystemet, hvor man kaster stenen i 3D (stort, et andet spor, kan skrives i idéerne).

**Svar (valgt af orkestratoren 22. december 2026, kan ændres af jer):** Alle seks anbefalinger: 1) stenen, 2) de to nye gæt, 3) gåden i to dele, 4) fire sider, 5) fem byggetrin (N1-N5), 6) bogen i 2D og Gør det selv i det 3D, der findes. **Om 2:** Jeres svar fra 17. november gælder stadig (fire trin, to gæt og de to ure). Kun gættenes tekst er ny. **Jeres svar 23. december 2026: behold A** (de to nye gæt, som de er bygget).
