# Eftersyn: turenes plads, sidepanelerne og UX/UI

*22. december 2026, spor Forløb, lavet af Opus xhigh efter [prompten](prompt-eftersyn-ture-ux.md). Kun et dokument, ingen kode er ændret. Set på `main` efter Ceres (#749) i testbrowseren: pc 1536×730, tablet 1280×700 og 800×1160, telefon 412×780 og 892×380. Det er jeres skærme (Iris Xe og Tab A11) **med browserens linjer trukket fra**, som jeg har skønnet. "Målt" er tal fra skærmene, "læst i koden" er ikke prøvet med et tryk.*

## Kort sagt
1. **Turene er svære at opdage udefra.** AtomLab har 26 ture, og forsiden nævner ikke én af dem. Den første tur i en del kan man ikke overse, for den starter selv. Det er de 18 andre, man går glip af.
2. **Anbefaling: én turlinje på forsiden** (skitse A), et forslag til den næste tur, når en tur slutter, og "Overrask mig" som en lille ekstra knap. Ingen mærker på alle kortene.
3. **Panelerne: behold måden, de foldes på, men lav om på, hvad der er fremme fra start.** På jeres tablet fylder scenen kun 42 % af skærmen efter en tur, og i Værkstedet 23 %. Med højre panel foldet bliver det 66 % og 36 %. Ingen automatisk åbning ved mouse over, men fanen skal sige, hvad der er bag den.
4. **Én rigtig fejl bør rettes først:** I tre af de fem bøger er knappen "Begynd ›", som starter turen, helt eller delvist skjult under kanten i et almindeligt browservindue.

**Orkestratorens bud:** Turene: bekræftet, at forsiden mangler en indgang, og at den tilfældige tur kun er en ekstra knap. Afkræftet, at turen skal gøres tydeligere, når man åbner en del (den starter allerede selv). Panelerne: bekræftet, at mouse over ikke skal åbne, og at fanen er for utydelig. **Delvist afkræftet**, at gevinsten mest ligger i mindre indhold: Den største gevinst er, at højre panel starter foldet.

---
## Del 1: Turene

### Alle 26 ture
Tryk er talt for en ny bruger fra forsiden, hvor Atomer står forrest. Kommer man igen, spares trykket på "Udforsk selv". Ingen af turene kan ses på forsiden.

| Del | Tur | Tryk | Starter selv? |
|---|---|---|---|
| Atomværkstedet | Dit første atom | 1 | Ja |
| Kvantefysik | Prikker bliver til striber | 1 | Ja |
| | Atomets toner · Gennem bakken | 3 | Ja, når man vælger scenen |
| Molekyler | Når atomer mødes | 2 | Ja |
| Ild | Hvad brænder egentlig? | 2 | Ja |
| | Flammens form og farve · Sluk den! | 2 | Ja, de næste gange man åbner Ild |
| | Hvor kommer varmen fra? | 4-5 | Når man vælger knaldgassen |
| Liv | Opskriften i dig | 2 | Ja |
| | Hvad står der i opskriften? · Kopien · Fejlen, der hjalp | 5 | Nej. Kæden fra tur til tur virker godt |
| Begyndelsen | Begyndelsen | 2 | Ja |
| Batteriet | Hvor kommer strømmen fra? | 2 | Ja |
| Solsystemet | Rundt om Solen | 2 | Ja |
| | Under isen · Land med Huygens · Stå på månerne | **5** | Når man finder dem under Saturn |
| Kosmos | Rejsen i tid | 3 | Når man vælger "Tid" |
| | Hvordan kan det ske? | 4 | Når man finder den |
| Opdagelserne | Den nye stjerne · Tre små stjerner · Saturns ører · Himlens ur · Lige hurtigt for alle | 4 | Nej, "Begynd ›" i bogen |

**Sådan finder man en tur igen:** (1) "↻ Tur" i toplinjen, med en lyseblå prik, når der er nye. (2) En linje i træet i Solsystemet og Kosmos. (3) "★ Din fremgang" på forsiden, som er en lang liste, hvor man kun ser ca. en fjerdedel ad gangen (målt på tabletten). De fem ture i bøgerne mangler helt i den (21 af 26 står der). (4) Hjælpen. Beskeden "Du kan tage turen … igen med ↻ øverst" efter "Udforsk selv" er god, men den er væk igen efter 7 sekunder.

### Her overser man en tur
1. **Forsiden** siger "Byg atomer og molekyler …" og viser dele. Ordet "tur" står ingen steder, før man åbner "Din fremgang".
2. **"↻" betyder "igen" eller "hent siden igen".** Det passer dårligt til en tur, man aldrig har taget. På telefonen er ordet "Tur" væk, så der kun står "↻" med en prik på 8 px.
3. **De flotteste ture ligger dybest.** "Stå på månerne" er fem tryk væk og står under Saturn, selv om den begynder på Jupiters måne Europa. På Jupiter siger intet, at turen findes, før man har valgt Europa. (Dér står "Stå på Europa" tydeligt i scenen siden 16. december.)
4. **Bøgerne:** "Begynd ›" er skjult (fund 1 i del 3).
5. **Slutningen.** Liv, Ild og Tid siger "Næste tur: … ›". Cirka halvdelen af turene nævner ingen anden tur (læst i koden), bl.a. "Dit første atom". Koden ved godt, at "Når atomer mødes" kommer efter den, men man får det ikke at vide.

### Jeres tre spørgsmål
**Skal turene have en mere fremtrædende plads? Ja, ét sted: på forsiden.** Ikke inde i delene, for der starter den første tur allerede selv.

**Skal man gøres mere opmærksom på dem undervejs? Ja, men kun to steder:** når en tur slutter (dér har man lige fået lyst), og med en knap, der siger "▶ Tur" i stedet for "↻ Tur". Ikke flere beskeder eller mærker, mens man leger.

**Skal man kunne tage en tilfældig tur? Ja, som en lille knap, ikke som den vigtige.** Den er god for én, der kommer igen og keder sig. Den er dårlig for en ny bruger: "Fejlen, der hjalp" er nr. 4 i en kæde, og fem ture bygger på en anden. Knappen vælger derfor kun mellem ture, man ikke har taget, og som man er klar til. Ringen snurrer hen til verdenen og viser turen, og man trykker selv på ▶.

| Mulighed | For | Imod | Dom |
|---|---|---|---|
| **A. Turlinjen** under ringen | Én linje, som følger verdenen forrest. Alle ture kan findes ved at dreje | Tre knapper, hvor der i dag er én ("Din fremgang" flytter ind bag "Alle ture") | **Anbefales** |
| **B. Turen i kortet forrest** | Står lige dér, hvor man vælger. Ingen ny række | Turen ligner en del mere. Kortet er fuldt på telefon på langs | Næstbedst |
| Et mærke på alle delenes kort | Man ser, hvor der er ture | De gule piller igen, som I fjernede, fordi menuen blev en tjekliste ([plan-menu.md](plan-menu.md)) | Nej |
| Én fast "start her"-tur | Enkel | Findes allerede for en ny bruger. Siger intet til én, der kommer igen | Behold for nye |
| En verden kun til ture | Meget synlig | Ringen er sorteret efter størrelse og har højst syv verdener | Nej |
| Forslag til næste tur ved slutningen | Rammer det rigtige øjeblik | – | **Anbefales** |

### Skitse A: Turlinjen (anbefales)
![Skitse A: én lyseblå knap med turen under ringen, og to stille knapper](eftersyn-ture-ux/skitse-a.jpg)

- Én fyldt, lyseblå knap (stilguiden A3): "▶ Tur i Rummet: Stå på månerne · 6 trin". Drejer man ringen, skifter turen til den næste i den verden, man ikke har taget. Har verdenen ingen (Kernerne), vises den næste tur i det hele taget.
- En ny bruger får "▶ Start her: Dit første atom". Det gule "Start her" går ud, så der kun er én opfordring (A1).
- "Alle ture" åbner listen efter verden, også med bøgerne. "Din fremgang" (opgaver og stjerner) ligger bag en fane samme sted.
- **Ærligt:** Den minder om "Næste eventyr", som I fjernede. Forskellen er, at den følger ringen, ikke viser tal, og også peger på Rummet og bøgerne. *Størrelse: mellem.* Filer: `js/karrusel.js`, `js/data/forloeb/liste.js`, `style.css`, testen `karrusel`.

### Skitse B: Turen i kortet forrest
![Skitse B: turen som sidste linje i kortet forrest](eftersyn-ture-ux/skitse-b.jpg)

Kun kortet forrest viser sin tur. "Din fremgang" bliver, som den er, og en tilfældig tur får ingen plads. *Størrelse: lille til mellem.* Samme filer.

### Det er allerede besluttet
- **Rejsen** (Serie 2 nr. 9 i [køreplanen](koereplan.md)) er en fast rute på tværs af verdenerne. Turlinjen er ikke Rejsen, men den kan vise dens næste station, når den findes.
- **"Leg frit" er den vigtige knap efter en tur** ([E20-noterne](fable/E20-ux-nyt-noter.md) afsnit 3). Det vil jeg ikke ændre: "Næste tur: … ›" bliver en fast, stille knap ved siden af.
- **"↻ Tur" med prik** er jeres valg fra 17. november. Jeg foreslår kun et andet tegn. "▶" bruges allerede ved turene i træet og i "Din fremgang".

---
## Del 2: Sidepanelerne

### Målt (laboratoriet, lige efter "Udforsk selv")
Scenen er 3D-billedets andel af hele skærmen. "Kan trykkes" tæller alt i panelet, også + og −, og "tal" alle tal i teksten, også årstal og navne som uran-235.

| Del | Scenen: pc / tablet på langs | Venstre: kan trykkes (budget: 5 valg) | Højre: ord / tal (budget: 3 sætninger, 2 tal) |
|---|---|---|---|
| Atomværkstedet | 32 % / **23 %** | 9 | 34 / 3 |
| Molekyler | 50 / 42 % | **16** | 57 / 4 |
| Kvantefysik | 50 / 42 % | **16** | 56 / 1 |
| Liv | 50 / 42 % | **14** | 58 / 2 |
| Solsystemet | 50 / 42 % | **14** | 95 / 2 |
| Ild | 50 / 42 % | 12 | 55 / 0 |
| Batteriet, Begyndelsen | 50 / 42 % | 9 | 42-65 / 1-3 |
| Reaktoren | 51 / 43 % | 7 | **112 / 10** |
| Stjerneovnen | 51 / 43 % | 5 | **122 / 12** |
| Kosmos | 50 / 42 % | 7 | 49 / 0 |

- **Panelerne dækker 36-37 % af pc'en og 41-44 % af tabletten.** Kun Stjerneovnen holder budgettet til venstre. Jupiter har mindst otte spørgsmål til højre (budget: fire).
- **Skriften** er for lille i alle dele: Længere tekst er 12-14 px (budget: 15), og de fleste knapper til højre er under 44 px (Batteriet er rettet og er undtagelsen). Det passer med prøven 6. december ("teksten er lidt lille").
- **Telefon på langs:** I de fire dele, jeg målte, hvor højre panel starter foldet (Værkstedet, Ild, Kvantefysik og Stjerneovnen), får scenen 42-61 %. I Liv, Solsystemet og Kosmos er begge paneler fremme, og scenen får 33 %.

### Virker foldningen?
**Teknisk ja, men man opdager den næppe.** Fanen er 22×60 px (under jeres egen regel på 44 px), en grå "‹" på næsten sort. Den ser ens ud, når panelet er åbent og foldet. Navnet ("Vis panelet til højre") kommer kun, når musen holder stille, altså aldrig på tabletten, og det siger ikke, *hvad* der er i panelet. Venstre og højre virker ens i alle 11 dele med paneler, bortset fra at venstre panel er en bjælke med fanen nederst i Batteriet, Reaktoren og Stjerneovnen ved 821-1150 px bredde. På højkant er der ingen faner. Det er fint, for dér står panelerne under scenen.

### Mouse over: nej til at åbne, ja til at vise
**Et panel, der åbner af sig selv, vil genere mere, end det hjælper:**
1. Når et panel åbner eller lukker, får scenen ny størrelse, og kameraet centreres igen. Hele billedet ville hoppe, hver gang musen strejfer kanten.
2. Fanerne sidder midt på kanten, netop dér, hvor musen ender, når man drejer en klode.
3. Tabletten bruges lige så meget og har ingen mus. Så skulle det samme program læres på to måder.

**Mellemvejen er god, men bør ikke kræve en mus:** En foldet fane viser altid navnet på det, der er bag den ("‹ Om Jupiter"). Musen får den bare til at lyse op, og et klik åbner.

### Konklusion: justér, og prøv det største i én del først
![Jupiter nu og med højre panel foldet bag en fane med navn](eftersyn-ture-ux/skitse-fane.jpg)

| | Forslag | Størrelse | Filer |
|---|---|---|---|
| **P1** | Fanen får navn og mindst 44 px, når panelet er foldet. Alle dele | lille | `js/paneler.js`, `style.css` |
| **P2** | Højre panel starter foldet på pc og tablet, som det allerede gør på telefonen. **Prøves kun i Solsystemet først**, hvor billedet er det vigtigste (42 → 66 %) | lille til mellem | `js/paneler.js`, `js/faenomenskaerm.js` |
| **P3** | Mindre i panelerne, og 15 px skrift | stor | Hører til Serie 2 nr. 5, én del ad gangen. Allerede besluttet |

P2 er stilguidens B8 ("det, man læser, åbner man selv"), som i dag kun holdes på telefonen, og svarer til "Billedet først" fra E20, der har ventet på en prøve siden november. **Risikoen er ærligt talt**, at jeres søn aldrig åbner panelet og går glip af teksten. Derfor én del først, og derfor skal P1 med. Landingsknappen forsvandt engang med panelet (jeres fund 15. december), men står nu i scenen. P2 skal tjekke, at intet andet, man kan *gøre*, kun findes i højre panel. I Værkstedet skal panelet ikke foldes helt: Navnet og "Neutralt/Stabil" er svaret på det, man bygger (E20-noterne 3.2).

---
## Del 3: Ti fund, vigtigst først
![Fund 1: "Begynd" er skjult under kanten i Tychos og Einsteins bog](eftersyn-ture-ux/fund-1-bogen.jpg)

**1. "Begynd ›" er skjult i bøgerne (fejl).** Synlig del af knappen på tablet på langs: Tycho 0 %, Einstein 0 %, Rømer 18 %, Huygens 84 %, Galilei 100 %. På pc: Einstein 21 %, Tycho 41 %, Rømer 81 %. I fuld skærm og på højkant ses den helt. Man kan rulle siden, men kun et lille "mere ↓" siger det. *Forslag:* Læg "Begynd ›" i den faste række under bogen. *Lille.* `js/opdagelser.js`, `style.css`.

**2. Der er mindst plads til atomet i Atomværkstedet, hvor man starter.** Scenen er 602×340 px på tabletten og 17 % af telefonen på højkant. Opgavebjælken, to paneler og et periodisk system med 118 bittesmå, grå felter står omkring et tomt hul. *Forslag:* Det lille periodiske system starter som én linje ("Opdaget: 0 af 118 · Vis"), som det allerede gør på telefonen, og folder sig ud ved det første grundstof. Højre panel viser kun navnet og to linjer, til der er et atom. *Mellem.* `js/vaerksted.js`, `style.css`.

**3. "↻ Tur" bliver til "▶ Tur"** (se del 1). *Lille.* `js/forloeb.js`.

**4. Kosmos viser den samme liste to gange.** Grupperne står i venstre panel og igen som fire kort oven på scenen, og højre panel siger "Vælg et kort, eller brug listen". Der er intet flot at se, før man har valgt, selv om det sorte hul er noget af det bedste i AtomLab. *Forslag:* På Kosmos' forside er panelerne væk, kortene står alene, og ét flot billede er bagved. *Mellem.* `js/kosmos.js`, `js/faenomenskaerm.js`.

![Fund 2, 4 og 5: Værkstedet på tablet og telefon, Kosmos på tablet og Solsystemet på telefon](eftersyn-ture-ux/fund-2-3-4.jpg)

**5. Solsystemet har for meget oven på billedet.** På pc og tablet er indstillingerne slået ud fra start, og på telefonen ligger datolinjen midt over planeterne. *Forslag:* Indstillingerne starter lukket, og datolinjen står nederst. *Lille.* `js/faenomenskaerm.js`, `style.css`.

**6. "Alle ture" i stedet for den lange "Din fremgang"** (del 1). De fem bøger skal med. *Lille til mellem,* tages sammen med turlinjen. `js/karrusel.js`.

**7. Månernes ture kan ikke ses fra Jupiter.** *Forslag:* "▶ Tur: Stå på månerne" står også i Jupiters liste. *Lille.* `js/solsystem.js`.

**8. Kernerne har ingen ture.** Verdenen står først i ringen. Stjerneovnen åbner med rejsen ind i Solen, et af de største øjeblikke i AtomLab, men den hedder ikke en tur, står ikke på nogen liste, og paneler med formler er fremme imens. Reaktoren åbner med et guide-kort. *Forslag:* Gør rejsen til en rigtig tur med Forløb-klodsen. *Stor* (egen plan, først når I har valgt resten). `js/fusion.js`.

**9. For lille tekst og små knapper** i panelerne (målt i del 2). *Stor*, hører til P3.

**10. Forsidens atom er gemt bag kortet** på pc og tablet på langs. På højkant er det flot. *Forslag:* Underteksten ("Byg atomer og molekyler …") går ud, når man kommer igen, så atomet kan stå over kortet. *Lille.* `js/karrusel.js`.

### Det virker, og skal ikke røres
- **Ringen og dokken**, og forsiden på højkant med atomet i midten.
- **At den første tur starter selv**, og turens linje: én ting at læse, én ting at gøre.
- **"Turen er færdig ✓"** i to små sider. Den er kort og kan læses.
- **Kæden i Liv** fra tur til tur. Den er mønstret for de andre.
- **Hylden med bøgerne** og bøgernes udseende.
- **Kloderne**, og at højre panel starter foldet på telefonen.

---
## Valg til jer
**Jeres svar 22. december 2026: "ja, følg anbefalingerne i både eftersynet og 3D-reviewet".** Altså ja til 1-7 som anbefalet og nej til 8. Fund 10 var "hvis I kan lide det": Det tages med i sessionen om turlinjen og kan let tages ud igen. Rækkefølgen sammen med 3D står i [køreplanen](koereplan.md).

| | Spørgsmål | Min anbefaling |
|---|---|---|
| 1 | Ret "Begynd ›" i bøgerne nu? (fund 1) | **Ja**, først og alene |
| 2 | Turlinjen på forsiden: skitse A, skitse B eller ingen? | **A**, med "Alle ture" (fund 6) |
| 3 | "Overrask mig" som lille knap? | **Ja**, kun ture, man er klar til |
| 4 | "Næste tur: … ›" til sidst i alle ture, og "▶ Tur" i stedet for "↻ Tur"? | **Ja** |
| 5 | Fanen med navn i alle dele (P1)? | **Ja** |
| 6 | Højre panel foldet fra start, prøvet i Solsystemet (P2)? | **Ja**, og så afgør prøven resten |
| 7 | Fund 2, 4, 5, 7 og 10? | **Ja** til 5 og 7 nu (små). 2 og 4 bagefter. 10, hvis I kan lide det |
| 8 | Åbning ved mouse over? | **Nej** |

**Rækkefølge:** (1) fund 1, 3, 5 og 7 i én lille session, (2) turlinjen og "Næste tur" (valg 2-4), (3) P1 og P2 i Solsystemet, (4) prøven, og så Værkstedet og Kosmos.

## Det, skærmbilleder ikke kan vise
- **Om en 13-årig faktisk ser turlinjen og fanen.** Det er min faglige vurdering, ikke en måling.
- Hvordan det føles med fingre, om ringen kører glat med en linje mere, og hvordan foldningen ser ud i bevægelse. Testbrowseren har intet grafikkort.
- Den rigtige højde i jeres browser. Spiller I altid i fuld skærm, betyder fund 1 mindre for jer, men ikke for andre.
- Jeg har ikke taget alle 26 ture. Tryk og slutninger i de dybeste er delvist læst i koden.

**Prøv med jeres søn (fem minutter, uden hjælp, gerne før der bygges, så I har noget at sammenligne med):**
1. "Find en tur, hvor man lander på en måne." Hvor længe tager det, og hvor leder han først?
2. "Du trykkede på Udforsk selv. Find turen igen."
3. Ved Jupiter: "Få mere plads til planeten, og hent så teksten igen." Finder han fanen?
4. Spørg bagefter: "Hvor mange ture tror du, der er?" Svarer han under ti, har forsiden ikke sagt det godt nok.

## Prompten til den første session (når I har valgt)
> Spor Forløb: Ret de små fund fra [docs/eftersyn-ture-ux.md](eftersyn-ture-ux.md) del 3: fund 1 ("Begynd ›" i den faste række under bogen, synlig i alle fem bøger på 1280×700 og 1536×730), fund 3 ("▶ Tur"), fund 5 (indstillingerne lukket fra start, datolinjen nederst på telefonen) og fund 7 (turen på Jupiter). Læs kun del 3, stilguiden A1-A8 og `docs/kode/` for de filer, du rører. Tilføj et tjek i `tests/opdagelser.mjs`: "Begynd ›" er helt synlig i begge størrelser. Opus, medium. Én PR.
