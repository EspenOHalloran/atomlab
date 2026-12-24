# Plan og prompt: Hylden med bøger i Blender

*Skrevet 24. december 2026 (opgave 2 i [prompt-ti-minutter.md](prompt-ti-minutter.md), Opus xhigh). Spor: Videnskabsfolkene. Der er kun læst i koden og regnet på filerne: ingen server, ingen tests og ingen nye skærmbilleder.*

**Gennemgået:** hele opgaven (afsnit 1-5). **Mangler:** intet er bygget eller set på et billede. Størrelserne i afsnit 3 er skøn, til første bagning er målt.

## 1. Sådan er den i dag
**Hylden er HTML og CSS, ikke 3D.** Bag den ligger kun stjernehimlen. `lavHylde()` i `js/opdagelser.js` laver én `.opd-plads` pr. bog ud fra `påHylden()` (`js/data/opdagelser.js`): i dag ni byggede bøger og én grå ryg (Lehmann).

| Del | Sådan laves den | Det ser man |
|---|---|---|
| Hylden | `border-bottom: 18px solid #5a3b22` på hver plads | Et ensfarvet brunt bånd uden træ og uden dybde |
| En bog | `button.opd-omslag`: én farve (`stil.ryg`), en kant (`stil.rygKant`), en mørk stribe i venstre side og en svag glød | Et fladt kort. Bogen har ingen tykkelse, ingen sider og intet læder |
| Portrættet | `<img>` på 600 × 750, vist helt, også det hvide papir uden om ovalen | Et lyst rektangel, der fylder omkring halvdelen af omslaget |
| Titel og navn | HTML-tekst i bogens skrift (`--bog-skrift`) og farve (`--ryg-tekst`) | Skarp tekst i alle størrelser |
| Årstal | `.opd-år`, 13 px, oven på båndet | Tidslinjen |
| Lehmann | `button.opd-ryg`, lodret navn | En grå ryg. Et tryk skriver bogens spørgsmål i `#opdLinje` |

**Trykfladen** er hele omslaget. Der er én lytter på `#opdHylde` (`closest('button[data-bog]')`), og `aria-label` siger "Åbn Niels Bohr: Det umulige atom". Når en bog åbnes, bliver hylden bare skjult (`hidden`). Bogen åbner sig altså ikke, og skiftet er et klip (stilguiden A10 vil have en bevægelse).

**Størrelsen er det største problem.** Regnet ud fra reglerne i `style.css`, ikke målt på skærmen:

| Skærm (CSS-pixel) | Omslag | Andel af skærmens højde | Rækker |
|---|---|---|---|
| 4K-tv uden skalering, 3840 × 2160 | 140 × 206 | 10 % | 1 |
| Pc, 1920 × 1080 | 140 × 206 | 19 % | 1 |
| Pc, 1280 × 800 | 113 × 206 | 26 % | 1 |
| Tab A11 på langs, 1340 × 800 | 120 × 206 | 26 % | 1 |
| Tab A11 på højkant, 800 × 1340 | 134 × 206 | 15 % | 2 |
| Telefon på højkant, 390 × 844 | 80 × 142 | 17 % | 3 |
| Lille telefon, 375 × 667 | 77 × 127 | 19 % | 3 |
| Telefon på langs, 844 × 390 | 73 × 150 | 38 % | 1 |
| Lille telefon på langs, 667 × 375 | 56 × 150 | 40 % | 1 |

Et omslag bliver aldrig bredere end 140 px, og hylden aldrig bredere end 1480 px. På et stort tv uden skalering fylder den derfor under 40 % af bredden. Det er en del af forklaringen på, at introturens gennemgang kaldte den "flad og lille".

**De smalle bredder er skruet sammen af mange små regler.** Omslagets bredde og skriftens størrelse er regnet ud, så ti bøger står på én række på pc, tablet på langs og telefon på langs, og så HUYGENS, EINSTEIN og "Stenen, der strålede for meget" står helt. Kendt fejl: Mellem ca. 821 og 915 px bredde går "Himlens ur" og "Det umulige atom" op til 7 px ud over omslaget. Den er ikke rettet, netop fordi hylden måske bygges om ([åbne punkter](lige-nu/aabne-punkter.md)).

**Hylden henter meget mere, end den bruger.** De ni portrætter fylder tilsammen **1,57 MB** og hentes, så snart hylden åbnes. De vises højst ca. 120 px brede. Planen for bøgerne sagde under ca. 0,3 MB for hylden. Regnet med Pillow (WebP, kvalitet 72): De samme ni i 300 × 375 fylder **0,22 MB**.

**Tests, der rammer hylden:**
- `tests/opdagelser.mjs`: listen, rækkefølgen og højst to grå rygge. Titel, navn og portræt inden for omslaget. Alle på **én række** på 1920, 1280, 1024, 844, 740, 667 og 568 px, navnene hele og portrættet mindst 50 px højt. Farven `--ryg` for flere af bøgerne. På telefon og tablet: knapperne mindst 44 px brede, alt inden for skærmen, og navnet over årstallet.
- `tests/sti.mjs`: stien fører tilbage til `#opdHyldeSide`.
- `tests/karrusel.mjs` og `tests/skaermliste.mjs`: delen i menuen og på listen.
- `tests/vaerktoejer/verden-billeder.mjs` tager menuens billede af Biblioteket (`billeder/verdener/biblioteket.webp`) af `#opdHylde`. Klasserne og id'et skal blive, ellers skal værktøjet rettes, og billedet laves om bagefter.

## 2. Vurderingen: Bliver den tydeligt bedre i Blender?
**Kort svar:** Ja på pc, tv og tablet, og mest i introturen. På telefonen kun lidt. Og de to ting, der hjælper mest i Opdagelserne, er slet ikke Blender: større bøger og mindre hvidt papir på omslagene.

| Sted | Tydeligt bedre? | Hvorfor |
|---|---|---|
| **Introturen** (pc på 4K-tv) | **Ja, meget** | Kameraet er tæt på i 16 sekunder. Dér ses læderets korn, guldets glans, bøgernes tykkelse og træet, og en rigtig bog kan åbne sig |
| **Pc og tv** | **Ja** | Træ, læder og skygger kan ses, når bøgerne samtidig bliver større |
| **Tablet på langs** | **Ja**, af samme grund | Bøgerne går fra ca. 120 × 206 til ca. 198 × 290 px, over dobbelt så stort et areal |
| **Tablet på højkant** | **Noget** | De er stadig ca. 134 px brede. Materialerne ses, men størrelsen er den samme |
| **Telefonen** | **Nej, ikke tydeligt** | Et omslag er 56-80 px bredt, og læderet er mest en ramme på 4-8 px. Man ser en rundere kant, lidt guld og en rigtig hylde. Korn og prægning kan ikke ses |

**Tre ærlige forbehold:**
1. **Kun omkring halvdelen af omslaget ville blive læder i dag.** Det hvide felt om portrættet fylder ca. 48-57 % af omslaget på pc (regnet). Læder fra Blender uden om det samme felt ville give en lille gevinst. Klippes portrættet til ovalen med en guldring (forsiden i bogen gør det allerede med en `mask-image`), fylder det kun 27-38 %, og resten er læder. Det ligner også mere et rigtigt bogbind.
2. **Større bøger kræver to rækker.** Ti bøger på én række kan højst blive ca. 113-120 px brede på 1280-1340 px. Med to rækker à fem bliver de ca. 198 px, og på 1920 × 1080 ca. 293 px. Tidslinjen deler sig af sig selv: **1572, 1610, 1656, 1676 og 1687** øverst og **1820, 1898, 1905, 1913 og 1936** nederst, altså fem fra før 1700 og fem fra efter 1800.
3. **Intet af dette er prøvet på et billede.** Tallene er regnet, og dommen bygger på koden, de gamle skærmbilleder og de andre borde. Derfor begynder prompten med ét prøveark, før resten laves.

### Billeder fra Blender på hylden, en 3D-model i introturen
**Anbefaling: Lav bogen og hylden én gang i Blender, og brug dem på to måder.**

| | Hylden i Opdagelserne | Introturens scene 13 |
|---|---|---|
| Hvad | **Færdige billeder** af hvert omslag og af planken, lagt i den HTML, der findes | **En `.glb`-model** af bogen og hylden i Three.js |
| Hvorfor | Hylden står stille og ses lige forfra. Så er et billede, som Blender har regnet færdigt, flottere end lys regnet i browseren | Kameraet kører langs bøgerne, og én åbner sig. Det kan et billede ikke |
| Teksten | Bliver HTML og er skarp i alle størrelser | Tegnes på et lærred, som bliver til en tekstur |
| Telefonen | Virker også dér og koster intet i grafikkortet | Samme model i en let udgave |
| Trykflader, tastatur, skærmlæser og tests | Uændrede | Ikke relevant |

**Hvorfor ikke 3D på selve hylden?** Knapper og tekst skulle ligge usynligt oven på bøger i 3D og følge dem i ti skærmstørrelser. Himlen drejer, fordi kameraet kører rundt, så hylden skulle hænge fast i kameraet. Teksten ville blive mere uskarp på tabletten, og der kom ventetid og "Henter …" på en skærm, der i dag er der med det samme. Gevinsten ville kun være genskin, der flytter sig, og det kan ikke betale for det.

**Blender-reglen** ([blender.md](erfaringer/blender.md)): Ja, for det er faste ting af træ, læder og guld, der står stille og er midtpunktet. Bogen, der åbner sig, laves i koden af dele fra modellen.

## 3. Planen
**Efter byggeriet kan man sige:** "Det er en rigtig hylde med gamle bøger, og jeg har lyst til at tage en."

### To PR'er, hver sin session
| PR | Hvad | Kan starte, når |
|---|---|---|
| **1. Hylden i Opdagelserne** | Modellen i Blender, billederne af omslag og planke, større bøger, ovalen med guldring, små portrætter, og bogen, der åbner sig | Curie C5 er merget |
| **2. Bogen i introturen** | `.glb` af den samme model, sat ind i stedet for kasserne i scene 13 | PR 1 og introturens del 2 (`claude/introtur-3`) er merget |

**Genvej til introturen:** Omslagsbillederne fra PR 1 kan bruges direkte som forside på kasserne i scene 13. Er PR 2 ikke nået, før familien ser turen, er det et billigt løft.

### Modellen (`billeder/biblioteket/lav_hylde.py`, med `billeder/blender_faelles.py`)
- **Bogen i dele:** forsiden (for sig, så den kan dreje om ryggen), bagsiden, ryggen, blokken af sider og guldet. Omslaget går lidt ud over siderne som på en rigtig bog.
- **To slags bind,** så hylden også fortæller tiden: **før 1700** med hævede bånd på ryggen, runde, slidte hjørner og en dobbelt guldramme (Tycho, Galilei, Huygens, Rømer og Newton), og **efter 1800** med glat ryg, skarpere hjørner og én tynd ramme (Ørsted, Curie, Einstein og Bohr). Det er vores eget udseende og ikke en kopi af de rigtige bøgers bind. Hverken tekst eller navne må påstå andet.
- **Farverne** er dem, bøgerne har: `stil.ryg` til læderet og `stil.rygKant` til metallet (guld, kobber hos Ørsted, sølv hos Einstein og Curie). Curies ryg er næsten sort, så den skal have et svagt skær i kanten, ellers forsvinder den mod himlen.
- **Læderet** har korn i to størrelser og er lidt lysere og blankere, hvor hænder har slidt på det (kanter og hjørner).
- **Planken** er mørkt, varmt træ med en rund forkant. Årstallet står på forkanten som i dag.
- **Lyset:** en varm lampe oppe fra venstre og et stort, blødt lys, som guldet kan spejle. Ellers ligner guld brun bronze ([blender.md](erfaringer/blender.md)).
- **Vinklen:** næsten lige forfra, men lidt oppefra og fra højre, så man ser en smal stribe af siderne. Prøv tre vinkler på ét ark, før detaljerne laves.

### PR 1: Billederne og siden
| Fil | Pc | Tablet og telefon (`-lille`) |
|---|---|---|
| `billeder/biblioteket/hylde/<id>.webp`, ni omslag uden portræt og tekst | 480 × 706, skøn 25-50 KB hver | 240 × 353, skøn 8-13 KB hver |
| `ryg.webp`, den grå ryg (Lehmann) | skøn 10 KB | skøn 4 KB |
| `planke.webp`, en stribe, der kan gentages | skøn 25 KB | skøn 10 KB |
| `<id>-300.webp`, portrætterne i 300 × 375 | 0,22 MB i alt (regnet) | de samme |

**Loft: 0,6 MB på pc og 0,35 MB på tablet og telefon, portrætterne på 300 px talt med.** Hylden henter 1,57 MB i dag, så den bliver lettere og flottere på samme tid. Undtagelsen er meget skarpe skærme (4K-tv med Windows på 300 %): Dér vælger `srcset` selv portrættet på 600 px, og så hentes de 1,57 MB, der også hentes i dag. Er omslagene for store, så gør kornet svagere, før kvaliteten sænkes.

- **Omslaget** lægges på med `border-image` (ni felter, `fill`). Så beholder hjørnerne og guldrammen deres form, selv om omslaget er 56 × 150 px på en lille telefon og 293 × 430 px på en pc. Portrætterne og teksten ligger ovenpå i HTML.
- **Portrættet:** `mask-image` som på forsiden i bogen (ellipsen i `#opdagelser .bog-portræt img`), en ring i `--ryg-kant` og en lille skygge indad, så det ligner et felt, der er lagt ned i læderet. `<img>` får `srcset` med 300 og 600 px og `sizes`.
- **Teksten** er stadig HTML i `--bog-skrift` og `--ryg-tekst`. En mørk kant forneden og en lys kant foroven på 1 px giver en prægning, men læsbarheden går forud.
- **To rækker à fem** på skærme over 820 px bredde og 500 px højde. Listen deles efter år (før og efter 1800), ikke efter antal, så Lehmann passer ind, når hendes bog kommer. Omslagets bredde er det mindste af: højden, der er plads til, gange 0,68, `(100vw - 130px) / 5` og 300 px. Regnet: 293 px på 1920 × 1080, 198 px på 1280 × 800 og på Tab A11 på langs og 179 px på 1024 × 768. Den kendte fejl ved 821-915 px bør forsvinde, fordi bøgerne bliver bredere. Tjek det.
- **Tablet på højkant og telefonerne** beholder deres rækker og mål. De får kun de nye billeder og ovalen.
- **Bogen åbner sig:** Et tryk løfter omslaget, det drejer om venstre kant (`rotateY`, `element.animate`, 0,35-0,45 s, som `vend()` i `js/bog.js`), man ser papiret bag, og den åbne bog toner frem. Teksterne hentes imens, så bevægelsen dækker ventetiden. Er de ikke klar, bliver papiret stående. Med `ROLIG` skifter den med det samme. Den vej, der kommer fra et link (`data-gaa="opdagelser:…"`) eller "▶ Tur", springer animationen over.

**Reserven:** Kan et billede ikke hentes, vises omslaget som i dag (farven, kanten og gløden bliver i CSS under billedet), og planken er brun. Der er ingen ventetid, intet "Henter …" og intet ur. Hylden kan bruges fra første øjeblik, og intet skifter plads, når billederne kommer.

### PR 2: Modellen til introturen
- `billeder/biblioteket/hylde.glb` og `hylde-lille.glb`: begge slags bind og planken. **Loft: 0,6 MB på pc i alt**, også med træet og rummet, som genbruges fra `billeder/strom/` (`trae`, `trae-flade` og `rum`: 0,37 MB på pc, 0,10 MB på tablet, og de er allerede hentet, hvis stearinlysets bord fra Blender har vist sig). Så er der ca. 0,23 MB til formerne og læderets korn på pc.
- `js/bog/hylde-blender.js` med `hentHylde()` (alt hentes samlet, som i de andre `*-blender.js`) og bogens dele. Læderet er `lak` og guldet `metal` i `js/blender/bagt.js`. Kun udsynet bages i punkterne, så bagningen er kort. Bøgernes skygge på planken er bløde pletter, der følger bøgerne.
- `js/bog/intro-hylde.js` (fra introturens session) bruger modellen, hvis den er klar. **Reserven er sessionens egne kasser.** Turen må aldrig vente længere eller vise "Henter …", fordi modellen mangler.
- Portræt, titel og navn tegnes på et lærred. Huygens' bog er den, der åbner sig, og Saturn tegnes med `tegnSaturn` i `js/bog/huygens.js`. Den bog bruger portrættet på 600 px.

### Filerne
| Hvem | Filer |
|---|---|
| **PR 1 ejer** | `billeder/biblioteket/lav_hylde.py`, `billeder/biblioteket/hylde/`, `lavHylde()`, `rygHTML()`, `visHylde()` og åbningen i `åbnBog()` i `js/opdagelser.js`, `.opd-*`-reglerne i `style.css`, den nye `tests/hylden.mjs` |
| **PR 2 ejer** | `hylde*.glb`, `js/bog/hylde-blender.js` og efter aftale `js/bog/intro-hylde.js` |
| **Curies bog (bygges stadig)** | `js/bog/curie*.js`, `js/data/opdagelser/curie*.js`, blokkene `.cg` og `.cs` i `style.css`, sine tjek i `tests/opdagelser.mjs`, og én linje i `lavScene` i `js/opdagelser.js` pr. trin (C5 har allerede en på grenen) |
| **Introturen (del 2 er i gang)** | `js/introtur.js`, `js/data/introtur.js`, `introtur.css`, `js/bog/intro-hylde.js`, døren `tilIntro` i `js/opdagelser.js` og `tests/introtur.mjs` |

**`js/opdagelser.js` er den fil, alle tre rører.** Skriv kun i de funktioner, der står ovenfor, og merge `main` ind, før de rettes. **Sporets regel** er én session ad gangen: PR 1 hører til Videnskabsfolkene ligesom Curie. Anbefaling til orkestratoren: Kør PR 1 mellem C5 og C6. Skal de køre samtidig, så skriver PR 1 ikke i `docs/lige-nu/videnskabsfolkene.md`, men sender teksten til Curies session.

### Tests
**Ny `tests/hylden.mjs`** (sættes ind i listen og kortet i `tests/koer-alle.mjs`), højst otte tjek:
1. Alle billeder findes, og summen på disken er under loftet (0,6 og 0,35 MB, uden portrætterne på 600 px).
2. To rækker à fem med de rigtige årstal på 1920 × 1080, 1340 × 800 og 1024 × 768.
3. Navne, titler og portrætter er hele, også på 821, 868 og 915 px bredde (den kendte fejl).
4. Med alle hyldens billeder afvist (`page.route`) kan bøgerne stadig læses og åbnes.
5. Et almindeligt skærmbillede på 1280 × 800 henter portrætterne på 300 px og ikke 600.
6. To hurtige tryk åbner kun én bog, og Esc midt i åbningen giver hylden tilbage.
7. Med reduceret bevægelse og fra et link åbnes bogen uden animation.

**Rettes i `tests/opdagelser.mjs`:** kun tjekket "de ti bøger står på én række" (to rækker på 1920, 1280 og 1024 px, stadig én på telefon på langs). Farven `--ryg`, knapperne på 44 px og `#opdHylde` skal bestå uændret.

### Før- og efter-billeder
- **Værktøj:** `node tests/vaerktoejer/skaermbilleder.mjs opdagelser` på `main` og på grenen. Læg dem to og to på ét ark i `docs/hylden/`.
- **Størrelser:** 1920 × 1080, 1280 × 800 med `deviceScaleFactor: 3` (som et 4K-tv på 300 %), 1340 × 800 og 800 × 1340 som tablet, 390 × 844 og 844 × 390 som telefon. Værktøjet har kun fem faste størrelser, så de andre tages for sig.
- **Tæt på:** ét udsnit af to bøger ved siden af hinanden i 4K. Dér ses det, om læderet ligner læder.
- **Menuens billede** af Biblioteket tages om med `verden-billeder.mjs` og `lav_vinduer.py`, højst 30 KB, og ses sammen med de andre seks vinduer.

## 4. Prompten til byggesessionen (kopiér)
**Model: Opus. Effort: xhigh** (udseende, der er svært at ramme første gang). Ny session pr. PR. Titel: "Videnskabsfolkene · Hylden i Blender 1: billederne". Gren: `claude/hylden-1`.

> Navngiv chatten "Videnskabsfolkene · Hylden i Blender 1: billederne". Kør `git fetch origin`, og tjek, at Curie C5 er merget (`git log origin/main --oneline -20`), og at ingen anden har bygget hylden (`git branch -r | grep hylde`). Gren: `claude/hylden-1` fra `origin/main`.
>
> Læs `docs/prompt-hylden-blender.md` (hele), `docs/erfaringer/blender.md`, `docs/stilguide.md` afsnit A, tjekliste D og E i `docs/tjeklister/` og af koden kun `js/opdagelser.js`, `BØGER` i `js/data/opdagelser.js`, `billeder/blender_faelles.py` og `.opd-`-reglerne i `style.css` (`grep`).
>
> Byg PR 1 i denne rækkefølge, og push efter hvert punkt:
> 1. **Før-billeder** i størrelserne i afsnit 3.
> 2. **Prøvearket:** Lav modellen, og gengiv Galileis og Bohrs omslag i tre vinkler med `--hurtig`. Sæt den bedste ind på siden sammen med ovalen og de to rækker, og læg før og efter ved siden af hinanden på pc og telefon. **Send arket til orkestratoren, og vent på svar.** Er det ikke tydeligt bedre på pc, så stop, og sig det. Så laves kun ovalen, de små portrætter og de to rækker, som ikke kræver Blender.
> 3. **Alle omslag, den grå ryg og planken.** Mål størrelsen mod loftet, før resten bygges.
> 4. **Siden:** `border-image`, ovalen, `srcset`, to rækker over 820 × 500 px og reserven uden billeder. Trykfladerne, `aria-label`, `#opdHylde`, `data-bog` og klasserne `opd-*` beholder deres navne.
> 5. **Bogen, der åbner sig,** i koden. Straks med `ROLIG` og fra links.
> 6. **Tests, efter-billeder og menuens billede** som i afsnit 3. Kør `--ændret` én gang til sidst.
>
> Rør ikke `js/bog/curie*.js`, `js/data/opdagelser/curie*.js`, `js/introtur.js`, `js/data/introtur.js`, `js/bog/intro-hylde.js` eller døren `tilIntro`. I `js/opdagelser.js` rettes kun `lavHylde`, `rygHTML`, `visHylde` og åbningen i `åbnBog`. Bindene er vores egne, så skriv i "Ærligt talt" eller hjælpen, at bøgerne på hylden er tegnet og ikke er kopier af de rigtige. Ret `docs/kode/opdagelser.md`, `billeder/biblioteket/KILDER.md`, `billeder/verdener/KILDER.md`, linje 3 i løftetabellen i `docs/drejebog-introtur.md` og punktet om titlerne på 821-915 px i `docs/lige-nu/aabne-punkter.md`. Kør `/faerdig`, lav PR'en, merge den, og skriv prompten til PR 2 ud fra afsnit 3.

## 5. Valg (kan svares af orkestratoren, kan ændres af jer)
1. **Billeder på hylden og 3D i introturen?** Anbefaling: **ja, begge fra den samme model.** Ellers 3D begge steder, som er dyrere og giver mindre skarp tekst, eller kun introturen.
2. **To rækker på pc, tv og tablet på langs?** Anbefaling: **ja, før 1700 øverst og efter 1800 nederst.** Det giver det største løft. Ulempen er, at tidslinjen ikke længere er én lige linje. Ellers én række, hvor bøgerne på 1280-1340 px bliver ved med at være ca. 113-120 px brede.
3. **Portrættet klippet til ovalen med en guldring?** Anbefaling: **ja.** Ellers bliver det hvide felt, og læderet ses kun som en ramme.
4. **Rækkefølgen:** Anbefaling: **PR 1 efter Curie C5, og PR 2 efter introturens del 2.** Skal introturen vises for familien først, så byt om på dem, og tag scenens kasser som reserve.
