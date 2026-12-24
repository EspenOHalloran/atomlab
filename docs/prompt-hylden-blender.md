# Plan og prompt: Hylden med bøger i Blender

*Skrevet 24. december 2026 (opgave 2 i [prompt-ti-minutter.md](prompt-ti-minutter.md), Opus xhigh). Spor: Videnskabsfolkene. Der er kun læst i koden og regnet på filerne: ingen server, ingen tests og ingen nye skærmbilleder.*

**Gennemgået:** afsnit 1 og 2 (sådan er den i dag, og vurderingen). **Mangler:** afsnit 3-5 (skrives nu).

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
1. **Under halvdelen af omslaget er læder i dag.** Det hvide felt om portrættet fylder ca. 48-57 % af omslaget på pc (regnet). Læder fra Blender uden om det samme felt ville give en lille gevinst. Klippes portrættet til ovalen med en guldring (forsiden i bogen gør det allerede med en `mask-image`), fylder det kun 27-38 %, og resten er læder. Det ligner også mere et rigtigt bogbind.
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
