# Drejebog: "Stå i Danmark" (Årstiderne, B1)

*Skrevet 24. december 2026 af Opus (xhigh). Spor: Solsystemet. **Status: Bygget 24. december 2026, både som turens sidste trin og som knap i laboratoriet (status prøve, nr. 79 i [Ikke afprøvet](arkiv/ikke-afproevet-25-dec-2026.md)).** Koden står i [kode/staa-i-danmark.md](kode/staa-i-danmark.md).*

*Ændret undervejs: To lysende biler ved siden af skyggen viser "næsten så lang som to biler". På telefoner bliver man stående tæt på barnet, for hele kuplen er for lille dér.*

## Se billederne først
| Billede | Hvad |
|---|---|
| [Pc](blender-proeve/danmark-pc.jpg) | Hele haven under glaskuplen, juni og december |
| [Tablet på langs](blender-proeve/danmark-tablet.jpg) | Det samme i tablettens lettere udgave |
| [Tablet på højkant](blender-proeve/danmark-tablet-hoejkant.jpg) | Her bliver haven lille |
| [Tæt på, tablet](blender-proeve/danmark-taet-paa-tablet.jpg) | Det, man ser, når man zoomer ind på barnet |

![Juni og december på pc](blender-proeve/danmark-pc.jpg)

**Sådan er billederne lavet:** De er skærmbilleder fra browseren og ikke en rendering fra Blender. Modellen er den, programmet skal bruge, og den er tegnet i AtomLabs egen motor med den samme glød, tonekurve og stjernehimmel. Lyset og skyggerne er regnet i browseren. Tabletbillederne bruger den lette udgave (færre blade og græstotter og et mindre skyggekort).

**Det, billederne ikke viser:**
- **Knapperne og kortet.** I turen tager kortet, datoen og bjælken en del af pladsen, så haven bliver lidt mindre end her.
- **Om det kører glat på Tab A11.** Det er ikke målt. Billederne er tegnet i en browser uden grafikkort.
- **Barnet er lille,** når hele kuplen er med, især på højkant. Derfor skal man kunne komme tæt på (se nedenfor). Barnet har heller ikke noget ansigt tæt på.

## Efter fem minutter kan brugeren sige
"Om vinteren er min skygge ved middag otte gange så lang, fordi Solen står så lavt."

**Wow'et:** Man trækker i datoen. Solens bue synker, skyggen vokser hen over græsset, bladene bliver gule og falder, og rimen kommer der, hvor huset skygger.

## Billedet
Et rundt stykke Danmark under en glaskuppel på en fod af træ og messing: et rødstenshus med tegltag og dannebrogsvinduer, et æbletræ, en bøgehæk, gynger, en cykel, et bord med bænke og en flagstang. Man ser fra vest, så syd er til højre og nord til venstre. Barnet står midt i Solens bane med ryggen til Solen og ser på sin skygge.

| | 21. juni | 21. december |
|---|---|---|
| Solen kl. middag | 57,8° oppe | 10,9° oppe |
| Skyggen (barn på 1,6 m) | ca. 1,0 m | ca. 8,3 m |
| Årstiden ses på | løv, grønt græs, blomster, flag, T-shirt og shorts | bare grene, brun bøgehæk, rim i skyggen, lys i vinduerne, krans på døren, jakke og hue |
| Prikker på buen (én pr. time) | 17 | 7 |

- **Tallene er kontrolleret på modellen:** Barnet er 1,600 m højt, og skyggens spids er regnet ud af alle barnets punkter: 1,02 m og 8,26 m. Skiltene skriver tallene fra `js/data/solbane.js` (1,01 og 8,32 m).
- **Den gule stråle** går fra Solen over barnets hoved til skyggens spids. Den viser *hvorfor* skyggen bliver lang. Målebåndet ligger i græsset med 1 meter pr. farve.
- **Rimen er ikke pynt:** Kortet over, hvor den ligger, er regnet ud fra, hvor Solen ikke når ned kl. ca. 10-14 den 21. december.
- **Ingen sne.** Rim er valgt, fordi sne ikke er det almindelige vejr 21. december.

## Hvad fingeren gør
1. **Kortet "Stå i Danmark" åbnes:** Kameraet dykker fra kloden ned til haven (juni), 2-3 sekunder. Med "Reducer bevægelse" toner det over.
2. **Man trækker i datoen** fra 21. juni til 21. december (gule ringe på dag 172 og 355). Undervejs:

| Dato | Solen oppe | Skyggen | Haven |
|---|---|---|---|
| 21. juni | 57,8° | 1,0 m | sommer |
| 23. september | 34,1° | 2,4 m | de første gule blade |
| 22. oktober | 23,2° | 3,7 m | gult og brunt løv, der falder |
| 21. november | 14,3° | 6,3 m | næsten bart, barnet får jakke på |
| 21. december | 10,9° | 8,3 m | vinter og rim |

3. **Man kan dreje og zoome.** Et tryk på barnet (eller en knap "Tæt på barnet") flyver ned i øjenhøjde, og et tryk mere flyver ud igen.
4. **"Det så du":** Midt på dagen i juni er skyggen kortere end dig selv. I december er den længere end en bil. *(Skal faktatjekkes sammen med resten af teksten.)* Opgaven bagefter: Gå ud midt på dagen, og mål din egen skygge. **Kig aldrig på Solen.** "Middag" er, når Solen står højest: i København omkring kl. 12.08 den 21. december og kl. 13.11 (sommertid) den 21. juni. *(Regnet af mig, tjekkes i session 2.)*

## Pladsen i turen
**Valgt: som det sidste trin, efter `lige`** (kan ændres af jer). Turen hedder "Sommer til jul" og slutter så hjemme i haven med noget, man selv kan gå ud og måle, og opsamlingen begynder med juleaften. Alternativet er lige efter `vinter`, hvor skyggen følger det smurte lys. Det er mere logisk, men så slutter turen med jævndøgn, som er svagere.

## Teknikken
- **Blender: ja, blandet.** Huset, vinduet, tagstenen, træets skelet, gyngerne, cyklen og barnet formes i Blender. Lys, skygger, himmel, græs, blade og hæk laves i browseren, fordi de følger datoen.
- **Størrelsen:** `have.glb` 213 KB, `trae.bin` 31 KB, murstenene 43 KB og jordkortet 3 KB: **0,29 MB i alt**. Tablet og pc henter det samme.
- **Det, der tegnes:** pc 184.000-209.000 trekanter, tablet 119.000-138.000, og ca. 40 tegnekald. Skyggerne regnes kun, når datoen ændrer sig, så det tungeste er, mens man trækker. Det er det første, der skal måles på Tab A11.
- **Snyd, der skal siges ærligt:** Solen er tegnet stor og tæt på (13 m væk), decemberlyset er skruet op, så det kan ses, og vinduernes lys er pynt.

## Hvor det ligger
**Grenen `claude/aarstider-danmark-1`** (ikke merget, og den må ikke slettes):
- `billeder/aarstider/lav_have.py` laver modellen på ca. 6 sekunder (`python3 lav_have.py alt`, kræver `bpy`), og filerne ligger ved siden af.
- `js/kosmos/staa-i-danmark.js` er haven, himlen og lyset med `sæt(dag)`. `js/kosmos/staa-i-danmark-bane.js` er buerne, Solen, strålen og målebåndet.
- `tests/vaerktoejer/danmark.html` er prøvesiden (`?dag=355&kig=taet`), og `danmark.mjs` tager billederne.

## Jeres svar
**24. december 2026 kl. ca. 06.50: "Ja stillbilleder er flot nok".** Resten bygges altså. De to andre spørgsmål nedenfor følger anbefalingen: rødstenshuset beholdes, scenen er sidste trin i turen, og barnet gøres tydeligere (**valgt af orkestratoren 2026-12-24, kan ændres af jer**).

## Spørgsmål til jer
1. **Er det flot nok til at bygge videre?** Min anbefaling: ja. Det svageste er, at barnet er lille på højkant, og det løses med "Tæt på barnet".
2. **Er huset rigtigt?** Et rødstenshus med tegltag er valgt, fordi det er let at genkende som dansk. Et gult parcelhus fra 1970'erne er mindst lige så almindeligt, men mindre flot. Et skift koster en ny model af huset, ikke af haven.
3. **Sidste trin i turen eller lige efter vinter?** Min anbefaling: sidste trin.
