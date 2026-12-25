# Review af forsiden og karrusellen

*Lavet 23. december 2026 af Opus (xhigh) efter jeres ønske: "Efter ture er kommet med er det ikke ensartet. Det skal være enkelt og lækkert", og "det skal være 100 % i orden både visuelt og ux". Intet i programmet er ændret. Skitserne ligger kun på grenen `claude/review-karrusel-skitse` (`?skitse=a` og `?skitse=b`) og merges ikke.*

**Sådan læses det:** **Set** = prøvet i testbrowseren. **Regnet** = regnet ud fra koden. **Smag** = min vurdering. Testbrowseren har intet grafikkort og ingen fingre, så om ringen kører glat og føles rigtig, kan kun ses på Tab A11.

> **PR 1 er lavet 23. december 2026** (fund 2, 3, 5, 6, 9 og 10 og Bibliotekets linje, status prøve, nr. 67 i [Ikke afprøvet](arkiv/ikke-afproevet-25-dec-2026.md)). Teksten nedenfor er reviewet, som det var før. Målt med `node tests/vaerktoejer/menu-eftersyn.mjs` i syv størrelser:
>
> | Fund | Før | Efter |
> |---|---|---|
> | 2. Underteksten | 31-43 px inde bag kortene for en ny bruger (1280×700 og 360×640) | Vises kun, hvor der er plads, ellers får atomet og kortene pladsen |
> | 3. Kort, der skinner igennem | naboerne ses gennem kortet på touch | kortet er helt tæt |
> | 5. Kontrast ved docken, den laveste | Kernerne 1,2, Kemi 2,6, de andre 3,6-4,5 | Kernerne 5,5, alle andre mindst 5,7 |
> | 6. Et roligt træk | halvdelen af et kort | en fjerdedel |
> | 9. Tilbage i menuen | turens verden | det kort, man gik fra |
> | 10. Trykflader | 32-38 px | 44 px, dog 42 × 44 på 360 px bredde og ned til 33 × 44 på 740×360. "?" er fri af logoet |
>
> Kernerne skulle bruge mere end de 40 % i fund 5 (det gav kun 2,2), så der ligger også en blød skygge nederst bag docken.
>
> ![Før og efter PR 1](review-karrusel/pr1-foer-efter.jpg)

## Dommen
Grundidéen er stærk: verdener, der kredser om et atom, og højst to tryk til alle 17 dele. Men I har ret: **Ture er bygget efter andre regler end de syv andre kort**, og det bliver det kraftigste på skærmen, også når det står ved siden af. Dertil kommer tre synlige fejl, som en ny bruger på jeres egen tablet eller telefon møder i det første sekund. Forsiden er ikke 100 % i dag: 6 af 14 punkter i tjeklisten er opfyldt. Fejlene er små at rette. Det ensartede kræver et valg mellem A og B nedenfor. **Jeg anbefaler B.**

## Det gode, der skal blive
- Ringen, atomet i midten, fjederen og baggrunden, der skifter med verdenen. På højkant på tabletten er det rigtig flot.
- Docken: Alle verdener er ét tryk væk, også de bagerste.
- "Start her: Dit første atom" til en ny bruger, og at ringen starter, hvor man sidst var.
- Turlinjen under docken (jeres skitse B) er rolig og skifter ikke højde.
- Hentningen: 1,0 MB (budgettet er 1,5), og bjælken er fremme efter under 1 s. Forsiden er fremme efter ca. 3-4 s på almindeligt net og 8 s på langsom 4G (set).

## Alle kort ved siden af hinanden
![De otte kort i dag på pc, 1280×800](review-karrusel/alle-kort-nu.jpg)

| | De syv verdener | Ture (#785) |
|---|---|---|
| Form | Glaskort, 290×360 px | Rund ring uden kort, 304 px |
| Motiv | Tegnet ikon, 65 px | Foto, der fylder hele ringen |
| Navn | Under ikonet | Oppe i ringens åbning |
| Forklaring | 1 linje på 54-77 tegn | Ingen (turens navn i stedet) |
| Knapper | Rækker under hinanden med ikon og "›" | To piller ved siden af hinanden, uden for formen |
| Farve | Mørkeblåt glas, en tynd lyseblå kant | Regnbuering, violet glød, 30 lys og en fyldt, lyseblå knap |

**Før #785** var ringen mere ensartet ([billedet](review-karrusel/foer-785.jpg), Ture i dag til højre), men ikke helt:
- Biblioteket er det eneste kort uden en forklaring (`js/skaerme.js:41` har ingen `tekst`).
- Baggrunden ved Kernerne og Kemi er lys nederst. Ved Liv og Elektricitet ses den næsten ikke.
- Kort med to dele har ca. 55 px tom bund, og ikonerne ser ikke lige store ud (Kernernes er en lille klynge).

## Fundene, det vigtigste først
**1. Ture passer ikke ind.** *Set, og smag.* Se tabellen. Det er ikke portalen, der er grim. Den er flot alene, men den råber ved siden af de andre. *Forslag:* A eller B. *Mellem til stor.*

**2. Underteksten løber ind bag kortene for en ny bruger.** *Fejl, set* på Tab A11 på langs (1280×700) og telefonen (360×640). "Byg atomer og molekyler …" ligger bag kortenes overkant (på tabletten 21 px nede), så den ser overstreget ud. Det er det første, man ser. *Forslag:* Fjern den. "Start her" og kortene siger det samme. `index.html` (`.undertitel`), `style.css:113`. *Lille.*

**3. Kortene bagved skinner igennem kortet forrest på tablet og telefon.** *Fejl, set*, værst på telefonen (begge veje): naboernes tekst, atomet og den lyseblå "Start" ses gennem kortet. Uden sløring er glasset for tyndt. *Forslag:* Tæt baggrund på touch. `style.css:3283`. *Lille.*

![Fund 2 og 3: ny bruger på Tab A11 på langs og telefonen, og telefonen på langs](review-karrusel/fejl.jpg)

**4. "Start" på Ture er skærmens kraftigste knap, også når Ture ikke er forrest.** *Set.* Står Biblioteket eller Kernerne forrest, trækker den øjet til siden, og et tryk drejer kun ringen. Man skal trykke igen. *Forslag:* Knapper vises kun på kortet forrest (løst i B). `style.css:3531`. *Lille.*

**5. Baggrunden ved Kernerne er for lys.** *Set.* "atomkernen" over docken har en kontrast på ca. 1,2:1 (4,5:1 er kravet til lille tekst), og docken bliver beige. *Forslag:* Skru Kernerne ned til ca. 40 % og Kemi til 60 % (prøvet i skitserne). `js/menubaggrund.js`, `opdater`. *Lille.*

**6. Et langsomt træk falder tilbage.** *Set og regnet.* Slipper man uden fart, skal man have trukket et halvt kort: 163 px på Tab A11 på langs, 135 på højkant og 93 på telefonen. Et roligt træk på 150 px gør ingenting. Et hurtigt svirp virker fra ca. 60 px (regnet). *Forslag:* En fjerdedel kort er nok, når retningen er tydelig. `js/karrusel.js`, `slip` i `lavTræk`. *Lille.*

**7. Atomet er næsten væk på tabletten på langs og telefonen.** *Set.* Det er 60-86 px og står bag kortet, så ringen kredser om ingenting. *Forslag:* På langs et lille logo i hjørnet, så atomet får pladsen øverst. *Mellem.*

**8. På en stor skærm er kortene små.** *Set.* På 1920×1080 er kortet stadig 290 px (15 % af bredden) med 13,5 px tekst. *Forslag:* 350 px og 15,5 px tekst fra 1600 px bredde (prøvet i skitserne). `style.css:3260`. *Lille.*

**9. Man kommer ikke tilbage til Ture.** *Set.* Starter man en tur på Ture-kortet og går tilbage, står man ved turens verden (fx Rummet). Vil man bladre videre i turene, skal man finde kortet igen. *Forslag:* Husk det kort, man gik fra. `startKarrusel`. *Lille.*

**10. For små trykflader.** *Set.* Dockens ikoner er 38 px (34 på telefonen), "?" og fuld skærm 36×34. Stilguiden A4 siger 44. På 360 px bredde dækker "?" også de sidste 5 px af logoet. På 360 px bredde er der plads til ca. 42 px i bredden til hver af de otte ikoner, og højden kan være 44. `style.css:92` og `3375`. *Lille.*

**11. Mange opfordringer på én gang.** *Smag.* En ny bruger kan trykke på 16 ting ud over nabokortene, og "Overrask mig" findes både i turlinjen og på Ture-kortet. *Forslag:* Kun på Ture-kortet. (Turlinjen var jeres valg 22. december, så det er jeres beslutning.) *Lille.*

**Tekster:** Korte og gode. Kun Biblioteket mangler sin linje. Forslag: "Slå ord op, mød videnskabsfolkene, og se det, ingen ved endnu".
**Tastatur:** Fokus går i den rigtige rækkefølge og ses, og piletasterne virker (set). **"Reducer bevægelse"** er kun læst i koden: Ringen skifter med det samme.
**Ydelse:** 60-78 tegnekald og 32.000-50.000 trekanter (set). Det er let. Billeder i sekundet kan kun måles på Tab A11 (`?maal`).

## Hvad kan fjernes
1. Underteksten (fund 2).
2. "atomkernen … universet" over docken: 11,5 px, næsten ulæselig, og to af de otte ikoner hører ikke til skalaen. (Kom ind efter eftersynet E20.)
3. "Overrask mig" i turlinjen (fund 11).
4. Regnbueringen, den violette glød og de 30 lys på Ture. Tallet "30 ture" og ✓ i listen siger det samme.
5. Teksten på nabokortene. Den er for lille og mørk til at læse (løst i B).

## To forslag
### A. Ture retter ind efter de andre
![Forslag A på pc og Tab A11](review-karrusel/forslag-a.jpg)

Ture bliver et glaskort som de andre: portalen i lille på ikonets plads, navn, én linje og tre rækker (den næste tur, "Overrask mig" og "Alle 30 ture").
- **For:** Billigt og sikkert (*mellem*, én PR). Alle otte kort har samme opbygning.
- **Imod:** Portalen, som I valgte, mister det meste af sin wow. Forsiden bliver ensartet, men ikke flottere end før, og naboernes tekst er stadig ulæselig.

### B. De andre kommer nærmere Ture: runde vinduer på banen (anbefales)
![Forslag B på pc og Tab A11](review-karrusel/forslag-b.jpg)

Alle verdener er et rundt vindue med et billede, som kloder i kredsløb om atomet. Kun verdenen forrest folder sine dele ud. Naboerne viser kun billede og navn.
- **For:** Portalen bliver idéen for hele ringen i stedet for en undtagelse. Mindre tekst og færre kasser. Det passer til elektronbanen, og fund 3 og 4 forsvinder af sig selv. Man ser, hvad der er i verdenen, før man læser.
- **Imod:** *Stor* (1-2 PR'er). Der skal syv gode billeder til (skitsen låner turenes), og de skal have samme lys: Biblioteket er for lyst i skitsen. Verdenernes forklaring falder væk. På tabletten på langs bliver vinduet lille, så fund 7 skal løses samtidig. **Telefonen er ikke tegnet endnu.**

**Gælder begge:** "Overrask mig" mister lyset, der løber rundt på ringen. Ringen snurrer stadig, og billederne skifter i portalen.

## Forslag B, skitse 2 (23. december 2026)
*Lavet af Opus (xhigh). Kan prøves på grenen `claude/forsiden-b-skitse` med `?skitse=b` (merges ikke). Billederne er fra testbrowseren. Om ringen kører glat og føles rigtig, kan kun ses på Tab A11.*

![Alle otte vinduer ved siden af hinanden](review-karrusel/b2-vinduer.jpg)

De syv billeder er taget i programmets egne scener, med samme mørke kant og lys. Ture viser den næste tur, som den plejer.

![Pc 1280×800 og 1920×1080](review-karrusel/b2-pc.jpg)
![Tab A11 på langs og på højkant](review-karrusel/b2-tablet.jpg)
![Telefonen på højkant og på langs, 412×780, 360×640, 892×380 og 740×360](review-karrusel/b2-telefon.jpg)

**Sådan er den lavet**
- **Alle otte følger de samme regler,** også Ture: vindue, navn, en kort linje og to eller tre ens knapper. Ture har "Overrask mig", "Alle ture" og "Din fremgang", og turen startes på turlinjen under docken som i de andre verdener.
- **Kun verdenen forrest har knapper.** Naboerne viser billede og navn.
- **Delene står på én række** på pc og tablet. Det giver plads til atomet og vinduet. På telefonen står de under hinanden, og på langs i en kolonne til højre for ringen.
- **Logoet står i hjørnet på langs** (pc, tablet og telefon), så atomet får pladsen øverst (fund 7). På højkant står det i midten som før.
- **Fjernet:** underteksten, "atomkernen … universet", regnbueringen, den violette glød, de 30 lys og "Overrask mig" i turlinjen.
- **Atomer viser elektronskyen,** for et atom med ringe lignede atomet i midten for meget.

| Målt i skitsen | Vinduet forrest | Pladsen til atomet |
|---|---|---|
| Pc 1280×800 / 1920×1080 | 239 / 340 px | 229 / 382 px |
| Tab A11 på langs / højkant | 192 / 311 px | 182 / 432 px (på langs før: 60-134) |
| Telefon på højkant 412×780 / 360×640 | 160 / 104 px | 177 / 108 px |
| Telefon på langs 892×380 / 740×360 | 139 / 129 px | 129 / 120 px |

Alle knapper er mindst 44 px høje (docken 42 px bred på 360 px), og ingen tekst går ud over skærmen. De syv billeder fylder 85 KB i alt, så forsiden henter ca. 1,1 MB (regnet, budgettet er 1,5).

**Den korte linje under navnet: anbefales.** Den er på 4-7 ord, gør ikke billedet tungt og siger, hvad verdenen er, før man kender den.
![Uden og med den korte linje](review-karrusel/b2-linje.jpg)

**Fem vinduer på en stor skærm: anbefales fra 1600 px bredde.** Så ligner ringen mere en bane. På mindre skærme er tre roligere.
![Tre og fem vinduer på 1920×1080](review-karrusel/b2-fem.jpg)

**Det svære, når det skal bygges**
1. **Turenes 30 billeder** er lavet til den gamle portal med motivet øverst. Skitsen zoomer ind på dem og dæmper seks lyse. De fleste passer, men fx "Land med Huygens" og "Hvor kommer strømmen fra?" er skåret dårligt og skal beskæres igen.
2. **"Overrask mig"** skal virke uden de 30 lys: Ringen snurrer, billederne skifter, og turens navn lander på knappen under docken.
3. **Den mindste telefon (360×640)** har kun plads til et vindue på 104 px.
4. **Testene** `karrusel` og `ordbog` kender de gamle kort og skal rettes. Kontrasten er ikke målt for de nye tekster endnu.
5. **Ydelsen på Tab A11** er ikke målt. Vinduerne har ingen sløring, så de bør være lettere at tegne end glaskortene i dag.

**Størrelsen: to PR'er.** Først ringen, vinduerne, telefonen og testene (*stor*), så Ture med "Overrask mig" og turenes billeder (*mellem*). [Prompten](arkiv/prompt-forsiden-b-byg-2.md) er klar. Den venter på jeres go.

**Spørgsmål til jer**
1. Skal forsiden bygges, som skitsen viser? Anbefaling: ja.
2. Skal den korte linje stå under navnet? Anbefaling: ja.
3. Skal store skærme (fra 1600 px) vise fem vinduer? Anbefaling: ja, og tre på alle andre.

**Jeres svar 23. december 2026: "Bare gå med dine anbefalinger".** Altså ja til alle tre, og go til at bygge.

### Bygget 23. december 2026 (PR 1 af 2, status prøve)
![Den byggede forside: 1920×1080, 360×640, 892×380, 1280×700, 740×360 og 800×1160](review-karrusel/b-bygget.jpg)

Bygget som skitsen med den korte linje og fem vinduer fra 1600 px. Koden står i [menu.md](kode/menu.md). Målt i testbrowseren:
- **Kontrast:** mindst 6,0:1 ved syv af verdenerne, også for naboernes navne. Ved Kernerne var linjen under navnet nede på 2,8. Skyggen nederst går nu op bag feltet, og det laveste dér er 7,2.
- **Hentning:** 1,0 MB i alt (regnet med gzip). Kun billederne til de vinduer, man ser, hentes.
- **Trykflader:** alle er mindst 44 px, undtagen docken på 360 px bredde (42 px bred).
- **Ture** følger reglerne. **PR 2 (24. december 2026):** turenes 32 billeder er taget igen eller beskåret til det runde vindue uden tekst, med samme mørke kant og lys som verdenernes ([arket](review-karrusel/ture-ark.jpg)), og "Overrask mig" glider forbi og bremser i stedet for at blinke ([prompten](arkiv/prompt-forsiden-b-byg-2.md)).
- **Ikke målt:** om ringen kører glat på Tab A11 (nr. 71 i [Ikke afprøvet](arkiv/ikke-afproevet-25-dec-2026.md)).

## Reglerne for et kort i ringen (forslag)
1. Alle kort har samme form, bredde og højde. Ingen undtagelser.
2. Rækkefølgen er altid: motiv, navn, dele. Navnet står samme sted med samme størrelse.
3. Motivet fylder det samme på alle kort og har mørk baggrund og lys fra samme side.
4. To eller tre rækker med ikon, navn og "›". Aldrig andre slags knapper på kortet.
5. Én farve til kanter og glød: lyseblå. Guld kun til ✓. Ingen fyldt knap i ringen.
6. Naboerne har ingen knapper, der ser ud til at virke.
7. Baggrunden er aldrig lysere, end at al tekst har kontrast 4,5:1.
8. Intet på kortet bevæger sig, når det ikke er forrest.

## Tjekliste: forsiden er 100 % i orden, når
- [x] alle kort følger reglerne ovenfor (set på ét samlet billede, også turenes, PR 2)
- [x] ingen tekst ligger bag eller oven i noget, i alle seks størrelser, for en ny bruger og én, der kommer igen (målt i otte størrelser i forslag B, også naboernes navne)
- [x] intet skinner igennem kortet forrest på touch (vinduerne er helt tætte)
- [x] al tekst har kontrast mindst 4,5:1 ved alle otte verdener (også naboernes navne)
- [ ] alle trykflader er mindst 44 px (ja, undtagen docken på 360 px bredde: 42 px bred)
- [x] et roligt træk på en fjerdedel kort skifter verden (PR 1)
- [x] man kommer tilbage til det kort, man gik fra (PR 1)
- [x] atomkernen kan ses i alle størrelser (atomets plads er 108-432 px)
- [x] alle 17 dele nås med højst to tryk
- [x] en ny bruger ser "Start her" uden at rulle
- [x] der hentes højst 1,5 MB, og bjælken er fremme inden for 1 s
- [x] højst 100 tegnekald i menuen
- [x] piletaster, Tab og hjul virker, og fokus kan ses
- [x] ingen fejl i konsollen i de prøvede størrelser

*Uden for listen, for det kan kun I prøve:* ringen kører glat på Tab A11, og jeres søn kan efter 10 sekunder sige, hvad man kan lave her.

## Anbefalet rækkefølge
1. **PR 1, fejlene, lavet 23. december 2026** (Småting, høj, *lille*): fund 2, 3, 5, 6, 9 og 10 og Bibliotekets linje. Gælder, uanset om I vælger A eller B.
2. **PR 2, jeres valg af A eller B** (xhigh) med fund 4, 7, 8 og 11. Ved B først billederne og telefonen som skitse, så I kan se dem, før der bygges.
3. Tjeklisten igen med nye billeder, og så jeres runde på Tab A11.

## Spørgsmål til jer
*Svar 23. december 2026: **"B"**. Punkt 2-4 er I orienteret om uden at sige nej, og de vises i skitsen ([prompten](prompt-forsiden-b-skitse.md)).*
1. **A eller B?** Anbefaling: B.
2. **Må de 30 lys og regnbueringen på Ture forsvinde?** Anbefaling: ja. Det er dem, der bryder roen.
3. **Må underteksten og "atomkernen … universet" fjernes?** Anbefaling: ja til begge.
4. **Skal "Overrask mig" kun stå på Ture-kortet?** Anbefaling: ja.
