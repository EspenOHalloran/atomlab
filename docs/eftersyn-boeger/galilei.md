# Eftersyn og faktatjek: Galileis bog

*Lavet 24. december 2026 af Opus xhigh (opgave 7 i [prompt-ti-minutter.md](../prompt-ti-minutter.md)). Bogen er læst, som den lå på `origin/main` (a9466ef0). Intet er rettet i programmet, og ingen tests er kørt.*

**Gennemgået:** alle danske tekster i `js/data/opdagelser/galilei.js` og `js/data/forloeb/galilei.js`, regnestykkerne i datafilen (kørt i Node), koden i `js/bog/galilei.js` og `js/bog/galilei-gaade.js` og begge faktafiler.
**Mangler:** Bogen er ikke set i en browser. Latinen og de 33 oversatte rækker er læst, men ikke holdt op mod siderne igen. De påstande, der ikke er tjekket mod en ny kilde, står nederst.

**Status 25. december 2026: Alle ti fund er tjekket igen og rettet.** Ingen venter. Status står under hvert fund. De ændrede tekster er set på pc (1280×700) og telefon (667×375 og 375×667).

## Fundene, det værste først

### Fejl
**1. "Han kaldte dem aldrig måner" er forkert** (`js/data/opdagelser/galilei.js:516`, "Ærligt talt")
- **Der står:** "Han kaldte dem aldrig måner, kun stjerner og planeter."
- **Galt:** Det passer på bogen fra 1610, men ikke på hele hans liv. I *Dialogen* fra 1632 skriver han "vediamo Giove, quasi un'altra Terra, non in conserva di una Luna, ma accompagnato da quattro Lune, andare intorno al Sole in 12 anni". Lige efter spørger Sagredo, hvorfor han kalder dem måner, og Salviati svarer, at sådan ser de ud for en, der står på Jupiter.
- **Kilde:** *Le Opere*, Edizione nazionale bind VII, s. 368 (archive.org `le-opere-di-galileo-galilei-edizione-nazionale-volume-7`). Læst i OCR-teksten, ikke på siden. Sidetallet er talt ud fra sidehovederne.
- **Forslag:** "I bogen fra 1610 kalder han dem aldrig måner, kun stjerner og planeter. I en bog fra 1632 skriver han, at Jupiter har fire måner. Fortælleren siger måner hele vejen, for det er det, de er."
- Den samme påstand står i kommentarerne i `js/data/forloeb/galilei.js:5` og `js/data/opdagelser/galilei.js:279` og i Opus' noter i faktafilen. Den bør også ind i fælderne.
- **Status 25. december 2026:** Rettet næsten som foreslået ("kalder han dem stjerner og planeter, ikke måner"), også i kommentarerne, faktafilen, drejebogen og fælderne. Stedet i *Dialogen* er læst igen i OCR-teksten, også randnoten "Stelle Medicee sono come quattro Lune intorno a Giove".

**2. Datoen i gådens slutning løber forbi februar** (`js/bog/galilei-gaade.js:465`)
- **Der står:** ``døgn <= 31 ? … : `${døgn - 31}. feb.` ``
- **Galt:** Tiden går 10 timer i sekundet uden at stoppe (linje 507). Efter ca. 2 minutter står der "29. feb." (1610 havde kun 28 dage), efter 2½ minut "42. feb." og efter 3 minutter "54. feb.". Regnet ud fra koden, ikke set på skærmen.
- **Forslag:** Lad datoen komme fra en rigtig kalender (`new Date(Date.UTC(1610, 0, døgn))`), eller begynd forfra den 10. januar, når Callisto har været et par gange rundt.
- **Status 25. december 2026:** Rettet med en rigtig kalender (`datoEfter` i `js/data/opdagelser/galilei.js`) og et tjek i `tests/opdagelser.mjs` (28. feb. og så 1. marts).

**3. Saturns "ører" passer ikke med Huygens' bog** (`js/data/opdagelser/galilei.js:502`, "Vil du vide mere?")
- **Der står:** "Samme år så Galilei Saturn med to "ører"."
- **Galt:** I 1610 så han tre kloder. I brevet fra 30. juli 1610 skriver han, at Saturn er sat sammen af tre, der næsten rører hinanden. Vores egen Huygens-bog siger det rigtigt (`js/data/opdagelser/huygens.js:22`): "lignede den tre kugler. Senere tegnede andre den med ører og håndtag". Knappen lige under teksten fører hen til den bog, så barnet får to forskellige svar.
- **Kilde:** Brevet til Belisario Vinta, gengivet af Museo Galileo og Astronomy.com (læst som søgeresultat).
- **Forslag:** "Samme år så Galilei Saturn som tre kugler, der næsten rørte hinanden. Hvad det var, fandt Christiaan Huygens ud af næsten 50 år senere."
- **Status 25. december 2026:** Rettet som foreslået, også i drejebogen. Museo Galileos side om brevet siger tre kloder (igen kun læst som søgeresultat, siden er lukket her), og vores egen faktafil om Huygens' tavle siger det samme.

### For skarpt eller mangler
**4. Marius' dato står som et faktum, men den er omstridt** (`js/data/opdagelser/galilei.js:480`)
- **Der står:** "Hans første notat om dem er fra den 8. januar 1610, én nat efter Galilei."
- **Galt:** Datoen er kendt fra Marius selv, i hans bog fra 1614. Galilei beskyldte ham i 1623 for at have stjålet opdagelsen, og forskerne er stadig uenige. Zik, Hon og Manulis (2020) regner på aftenen og mener, at himlen over Ansbach var for lys kl. 17, og at han ikke kan have set dem. Vanin (2022) afviser ham også. Pasachoff og en hollandsk komité (1907) giver ham ret.
- **Kilde:** arXiv 2002.04643 (resultaterne og appendiks 2-3 læst). arXiv 2204.10388 og Pasachoff kun som søgeresultat.
- **Forslag:** "Marius skrev selv, at han så dem den 8. januar 1610, én nat efter Galilei. Galilei mente, at han havde stjålet opdagelsen, og forskerne er stadig uenige."
- **Status 25. december 2026:** Rettet næsten som foreslået: "Galilei beskyldte ham for at have stjålet opdagelsen". Vanins indledning, afsnittet om datoen og konklusionen (arXiv 2204.10388) er nu læst: Han afviser datoen, men skriver også, at himlen var mørk nok 10-15 minutter senere, så det er ikke bevist umuligt. Pasachoff er stadig kun set som søgeresultat.

**5. Linjen stod på skrå på himlen, og det siges ikke** (`js/data/forloeb/galilei.js:41` og "Ærligt talt")
- **Der står:** "Sådan ser himlen ud, når man står og kigger mod syd."
- **Galt:** I det samme trin står Jupiter i øst, og dér ligger linjen ikke vandret. Den 8. januar hældede den ca. 40° med østsiden nedad (regnet ud fra højder og retninger i arXiv 2002.04643, som er afrundede tal, så det er et ca.-tal). I sine håndskrevne noter tegnede Galilei den også på skrå. Først i den trykte bog er den vandret.
- **Kilde:** arXiv 2503.12543, afsnit 12 (Longhin m.fl. 2025).
- **Forslag:** Et punkt i "Ærligt talt": "Linjen med stjernerne stod på skrå på himlen, for Jupiter stod i øst. I sine egne noter tegnede Galilei den på skrå. I den trykte bog er den vandret, og sådan har vi også tegnet den."
- **Status 25. december 2026:** Rettet som foreslået i "Ærligt talt", med "de første nætter", for den 15. er linjen vandret i noterne. Regnet igen med astropy: ca. 40° på skrå kl. 17 UT den 7. og 8. januar. Galileis noter er set i arXiv 2503.12543 (figur D5 og tabel D2, ca. 20-24°). Teksten i trin 1 er ikke ændret, for den er rigtig, når man kigger mod syd.

**6. "Alle tre" den 8. januar er ikke de samme tre** (`js/data/forloeb/galilei.js:49` og `:59`)
- **Der står:** "Nu står alle tre små stjerner vest for Jupiter" og "Det er de små stjerner, der har flyttet sig."
- **Galt:** Den 7. så han Callisto, Ganymedes og én prik med både Io og Europa. Den 8. så han Io, Europa og Ganymedes hver for sig, og Callisto kom ikke med. Longhin m.fl. siger det samme. Turen må gerne vise det, som Galilei troede, men det siges ingen steder. Et barn, der løser gåden, kan opdage det og tro, at turen tog fejl.
- **Forslag:** Læg det til punktet om Callisto (linje 517): "De tre stjerner den 8. var altså ikke helt de samme tre som den 7. Det vidste Galilei ikke."
- **Status 25. december 2026:** Rettet som foreslået i "Ærligt talt". Han skriver selv den 10., at det hele tiden var de samme stjerner (blad 18 forside).

**7. Skærmlæserens tekst siger "Lavt i øst"** (`js/bog/galilei.js:733`)
- **Galt:** Kl. 17 UT stod Jupiter ca. 39° oppe, næsten halvvejs mod toppen af himlen, i retning 98° (øst). Regnet ud fra stedet kl. 17.49 UT den 8. januar i arXiv 2002.04643. Retningen er altså rigtig, men højden er ikke.
- **Forslag:** "I øst står Jupiter …". Tegningen med tagene kan blive, for den siger ikke noget om højden.
- **Status 25. december 2026:** Rettet som foreslået. Regnet igen med astropy: 38° oppe og retning 97° den 7. januar kl. 17 UT.

### For en 13-årig
**8. Kopernikus bliver ikke forklaret** (`js/data/opdagelser/galilei.js:404` og `:466`)
- **Der står:** "bruger han månerne som et argument for Kopernikus". Hvad Kopernikus mente, står først i "Linje for linje" og på næste opslag, og han står ikke i Ordbogen.
- **Forslag:** Linje 404: "… som et argument for Kopernikus, der 67 år før havde skrevet, at Jorden går rundt om Solen". (Kopernikus' bog er fra 1543, tjekket som søgeresultat.)
- **Status 25. december 2026:** Rettet som foreslået (1610 - 1543 = 67).

**9. "Bueminut" bruges, før det er forklaret** (`js/data/opdagelser/galilei.js:437` og `:440`)
- **Der står:** "De stod hver to bueminutter fra Jupiter." Den eneste hjælp er fuldmånen på 30 bueminutter, og den kommer først på næste opslag (linje 499). Ordet står ikke i Ordbogen.
- **Forslag:** En parentes i linje 437: "(et bueminut er et lille mål på himlen: fuldmånen er ca. 30 bred)", eller et opslag i Ordbogen.
- **Status 25. december 2026:** Rettet med en parentes i den første af de to rækker. Ikke lagt i Ordbogen, for ordet bruges kun i de lukkede lag.

**10. 20 gange eller over 30?** (`js/data/opdagelser/galilei.js:463` og `:496`)
- **Der står:** "ca. 20 gange" som det store tal og "mere end tredive gange" i "Vil du vide mere?". Begge har en kilde, men forskellen bliver ikke forklaret. Vores egen fælde siger "Skriv 20-30 gange".
- **Forslag:** Tallet "20-30 gange", eller en sætning i linje 496: "De to, vi har endnu, forstørrer 14 og 21 gange."
- **Status 25. december 2026:** Rettet: Tallet er "20-30 gange", og "Vil du vide mere?" siger, at mange kilder i dag siger ca. 20 (NASA og Linda Hall Library, søgeresultat). De 14 og 21 gange stod der allerede i punktet efter.

## Det, der blev tjekket og holdt
| Påstand | Tjekket mod | Resultat |
|---|---|---|
| Månernes pladser i turen og gåden | Zik m.fl. 2020, regnet med et andet program (Guide). 8. januar kl. 17.49 UT: Io 1,77′, Europa 3,26′, Ganymedes 4,74′ og Callisto 10,07′ | **Holder.** Vores tal giver 1,75, 3,22, 4,72 og 9,99 |
| Callisto var der den 8., men kom ikke med på tegningen | Zik m.fl. og Longhin m.fl. | **Holder.** Det er rigtigt, at teksten ikke giver en grund |
| Io og Europa sås som én prik den 7. | Drake (1983), gengivet hos Longhin: Han kunne som regel skille to måner ad, når der var over ca. 10″ imellem. Der var 5,7″ | **Holder** |
| "Nattens første time" er ca. kl. 17 UT, og den tredje den 15. er ca. kl. 19 | Longhins tabel 12: 17.44 og 19.55 dansk tid, altså 16.44 og 18.55 UT | **Holder** |
| Portrættet i Uffizi er fra 1635 | Uffizis egen side (inv. 1890 nr. 745), læst som søgeresultat, for uffizi.it er lukket her | **Holder.** Greenwich og en italiensk side skriver 1636 |
| "Og dog bevæger den sig" kendes først på tryk fra 1757 | Favaro, Finocchiaro og Livio (søgeresultat) | **Holder** |
| Harriot tegnede Månen i juli 1609, men udgav det ikke | Physics Today, Space.com og Linda Hall Library (søgeresultat): 26. juli 1609, først udgivet længe efter hans død | **Holder** |
| Dommen 22. juni 1633 og husarrest resten af livet | MacTutor (St Andrews) og Wikipedia (søgeresultat) | **Holder** |
| Månernes vej rundt (mod uret set fra nord) | Fortegnene i `MÅNER`: foran Jupiter går de fra øst mod vest | **Holder** i både turen og gåden |
| Gåden har kun ét svar hver nat | Alle kombinationer kørt i Node | **Holder.** Den 15. er der ét muligt svar. Den 7. og 10. kan snorene nå tre, og de to forkerte får altid et hint |
| Kan man sidde fast? | Læst i koden: alle fire trin, "Vis mig", fri leg og gåden | **Ingen fejl fundet** |
| Bliver svaret røbet for tidligt? | Forsiden, introduktionen og spørgsmålene i trin 1-3 | **Ingen fejl fundet.** Ordet "måner" kommer først i trin 4 |

**Ikke tjekket mod en ny kilde:** at han var den *første*, der udgav en bog om det, man ser i kikkerten (kun at Harriot ikke gjorde det), papirstrimlen "MEDICEA", linsen på 38 mm og oversættelsen. Dem bygger bogen på faktafilens kilder.

**Lukkede domæner:** uffizi.it, it.wikisource.org, math.dartmouth.edu, ousia.it og moodle2.units.it. *Dialogen* blev i stedet læst på archive.org.
