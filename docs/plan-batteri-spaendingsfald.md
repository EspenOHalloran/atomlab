# Plan: Spændingsfald under belastning i Batteriet ("voltage sag")

*Køreplanen nr. 14. Skrevet 28. november 2026 af Opus (effort high) i sporet Småting, startet af orkestratoren. Kun dokumenter, intet er bygget. **Bygningen venter på jeres go.** Fysikken og teksterne står i [fakta-batteri-spaendingsfald.md](fakta-batteri-spaendingsfald.md). Planen erstatter del 2 i [prompt-batteri-hvorfor.md](prompt-batteri-hvorfor.md) (17. november 2026, aldrig bygget). Del 1 dér ("Hvorfor kan man ikke lade lige så hurtigt?") er stadig sin egen opgave og kan bygges efter SF2.*

## Kernesætning og wow
- **Efter fem minutter kan brugeren sige:** "Når batteriet arbejder hårdt, falder spændingen: lidt med det samme og lidt mere langsomt, fordi ionerne står i kø ved kornene. Når det hviler, kommer spændingen igen af sig selv."
- **Det første wow er:** Man aflader på Hurtig og trykker Pause. Tallet springer op med det samme og kryber så videre op af sig selv, mens farven over cellen bliver jævn igen.
- **Noget, man selv finder (C3):** Tom ved Hurtig betyder ikke helt tom: Efter en hvil kan batteriet give lidt mere på Langsom (trin SF3, kun med jeres go).
- **Pladsen:** Batteriet i verdenen Elektricitet ([plan-verdener.md](plan-verdener.md)). Ingen ny del, intet nyt forløb (Batteriet har stadig den gamle guide).

## Hvad der kommer, og hvor det står
| Hvad | Hvor | Lag |
|---|---|---|
| Spændingen falder i to dele (straks og langsomt) og kommer igen i to dele | Modellen i `js/batteri.js` | Scenen og tallet |
| En lille graf over spændingen de sidste ca. 20 sekunder: hvilespændingen stiplet, spændingen nu fuldt optrukket, og mellemrummet er faldet | Højre panel, lige under tallene, i stedet for tallet "Opladning" (se "Træk fra") | Altid fremme |
| En farvetone tværs over elektrolytten: lys, hvor der er mange ioner, mørk, hvor der er få. Den er usynlig, når ionerne er jævnt fordelt, og toner frem ved stor strøm | 3D-scenen mellem de to elektroder | Scenen |
| "Hvorfor?"-kortet "Hvorfor falder spændingen, når batteriet arbejder?" (gul pille, A5) | En pille ved grafen, som "Hvorfor?" ved Varme. Teksten i `js/data/hvorfor.js` (id `batterisag`) | "Hvorfor?" |
| Opgaven "Se spændingen komme igen" | `js/data/opgaver.js` (`OPGAVER_BATTERI`, id `b-sag`), og "Næste skridt" følger den | Opgaver |
| To nye ord: indre modstand og diffusion | `js/data/ordbog.js` | Ordbogen |

**Farvernes betydning (A7):** Tonen bruger ionernes egen lilla (`#b79bff`, som Li⁺ i farvefeltet), lys og mørk. Ikke rød og orange (de er for fare og varme). Grafens streg er lyseblå, og hvilespændingen er grå og stiplet.

## Træk fra, når I lægger til (DESIGN.md)
Højre panel har i dag tre tal (Spænding, Strøm, Opladning, budgettet siger højst to), ladebjælken, fasen, Varme med "Hvorfor?", forklaringen af det, der sker nu, tre blågrønne bokse med spørgsmål og citatet. Der er fire spørgsmål (Varme, "Hvorfor flytter både ioner og elektroner?", "Hvor meget energi?" og "Hvorfor er et koldt batteri hurtigt tomt?").
1. **Tallet "Opladning" flytter ind i ladebjælken** (procenten står i bjælken). Så er der to tal, og grafen tager pladsen. Panelet vokser ikke.
2. **Kortet om kulde går op i det nye kort** (Opus' anbefaling, spørgsmål 1): Kuldekortet forklarer allerede det øjeblikkelige fald ("Når modstanden er stor, falder spændingen, så snart der trækkes strøm"), og en oplysning skal bo ét sted (Retningen, indhold 8). Kulden bliver et afsnit i det nye korts "Vil du vide mere?", og advarslen om at lade et frostkoldt batteri bliver der. Så er der stadig fire spørgsmål, og der er én gammel blågrøn boks mindre (stilguiden A5).
3. **Intet nyt i venstre panel.** Tonen kommer af sig selv, når der er noget at se, så der kommer ingen ny kontakt.

## Modellen (SF1)
- `MODSTAND` (0,2 V pr. ampere) **beholdes som helhed**, men deles i to (faktagrundlaget afsnit 4): `MODSTAND_STRAKS` = 0,1 og `MODSTAND_LANGSOM` = 0,1 V pr. ampere med tidskonstanten `KØ_TID` ≈ 4 s i spillets tid.
- En ny tilstand `kø` (i volt, med fortegn): `kø += (MODSTAND_LANGSOM · I − kø) · dt / KØ_TID`, hvor I er positiv ved afladning og negativ ved opladning. Den følger `dt` (og `tidsFaktor` ved "Vis mig"), så den står stille, når skærmen er stoppet.
- `klemSpænding()` = hvile − `MODSTAND_STRAKS` · I − `kø` (ved opladning bliver det plus). Grænserne 3,0 V og 4,2 V (4,6 V med snyd) som i dag.
- `beregnStrøm()` skifter til konstant spænding, når hvile + `MODSTAND_STRAKS` · I + `kø` ≥ 4,2 V, og strømmen bliver (4,2 − hvile − `kø`) / `MODSTAND_STRAKS`. Efter nogle sekunder er faldet 0,2 V ved 1 A som i dag, så skiftet sker omtrent ved samme procent (testen siger 80-95 % ved Normal).
- Ved Pause er I = 0: Det øjeblikkelige trin forsvinder straks, og `kø` falder med `KØ_TID` (efter 4 s er ca. 63 % kommet igen, efter 12 s ca. 95 %).
- Grafen gemmer ét punkt pr. 0,2 s (100 punkter = 20 s) og tegnes i en lille 2D-canvas, når panelet opdateres (4 gange i sekundet). Ingen ny løkke.
- `testAdgang().info()` får `hvile`, `kø` og `tæthed` (tonens styrke 0-1).

## Farvetonen i cellen (SF2)
- Én flad flade mellem elektroderne (`PlaneGeometry` med 16 led på tværs, 8 med `LAV_KVALITET`) med farver pr. hjørne (`vertexColors`), gennemsigtig og uden lys. Bag ionerne, så de stadig ses.
- Tætheden går lineært fra den ene side til den anden: `tæthed` = |`kø`| / (`MODSTAND_LANGSOM` · 2 A). Ved afladning er der flest ioner ved grafitten (de er ved at forlade den) og færrest ved metaloxidet (de kan ikke komme ind hurtigt nok), ved opladning omvendt. Uigennemsigtigheden er 0, når `tæthed` er under 0,05, så tonen kun er der, når der er noget at se.
- Et tyndt lys bånd på kornenes forside ved hver elektrode kan vise "køen ved døren". Kun hvis tonen alene ikke er tydelig nok på skærmbillederne (forslag, ikke et krav).
- Farverne skrives kun, når tætheden har ændret sig mere end 0,01 (højst ca. 10 gange i sekundet).

## Teksterne (SF2)
Udkastene står i faktagrundlaget, afsnit 5a: spørgsmål, svar (fire korte sætninger), nørd og "Ærligt talt" (tiden er trykket sammen, én slags kø i stedet for tre, farven er tænkt, modstanden er fast). Kuldeafsnittet flyttes over som det sidste i nørd-teksten. Opgaven `b-sag`: titel "Se spændingen komme igen", tip "Aflad på Hurtig, og tryk så Pause. Se tallet og grafen.", fakta "Spændingen springer lidt op med det samme og kryber så videre op, mens ionerne fordeler sig igen." Den løses, når `kø` er faldet til under halvdelen efter en afladning på mindst 1 A i mindst 5 s. Alt går gennem `/faktatjek` mod faktagrundlaget (op til ca. 15 påstande, hovedsessionen selv).

## Trin (én session hver, Opus høj, et go pr. trin)
- [x] **SF1 Modellen og grafen** (lavet 28. november 2026). `MODSTAND` delt i to, `kø`, `klemSpænding()` og `beregnStrøm()`, procenten ind i ladebjælken og `testAdgang`. **Grafen står ikke i højre panel (jeres svar 2):** Den står i "Næste skridt" i scenen (som Reaktorens graf), kun mens der aflades, og mens spændingen kryber op bagefter, og toner så væk. Nøglen siger "Spænding nu" (blå, fuld) og "Uden strøm" (grå, stiplet) og "Faldet: 0,21 V". **Pillen til kortet i SF2 skal derfor stå ved grafen i "Næste skridt"**, ikke i højre panel. Fundet undervejs: Ladebjælken blev klemt til 0 px på telefon på langs og tablet på højkant (panelet ruller), nu `flex-shrink: 0`.
- [x] **SF2 Tonen, kortet og opgaven** (lavet 28. november 2026). Farvetonen i 3D, "Hvorfor?"-kortet med pillen ved grafen, kuldekortet lagt ind i det, opgaven `b-sag`, de to ord i Ordbogen og faktatjekket. **Undervejs:** Pillen hedder kort "Hvorfor falder spændingen?" (én linje på pc og tablet, kortets titel er hele spørgsmålet). Tonen viser kun elektrolytten (faktatjekket: kornenes overflade går den modsatte vej, så "slår sammen" er rettet). Den mørke side er svag lilla, ikke sort, for ellers forsvinder den mod baggrunden. To små skilte "Mange Li⁺" og "Få Li⁺" følger tonen (B14). Grafen bliver stående, mens kortet er åbent.
- [x] **SF3 (lavet 3. december 2026 i PR 1 af [plan-batteri-tur.md](plan-batteri-tur.md), jeres go samme dag) Tom under belastning.** Beskyttelsen slår fra, når *klemspændingen* når 3,0 V, ikke ved 0 %. Ved Hurtig sker det før 0 %, og efter en hvil kan batteriet give lidt mere på Langsom. Opgaven `b-tom` og testen "tomt og beskyttelse" skal rettes med.

## Tests (tests/batteri.mjs, 5-10 nye tjek, ikke præcise tal)
1. Aflad på Normal: Lige efter skiftet er spændingen ca. 0,1 V under hvilespændingen (mellem 0,05 og 0,15 V), og efter 10 s mere end 0,15 V under.
2. Pause efter Hurtig: Spændingen stiger straks (mindst 0,1 V), stiger så videre i de næste 5 s og er efter 30 s inden for 0,01 V af hvilespændingen.
3. Opladning: Spændingen er over hvilespændingen, og konstant spænding står stadig på 4,20 V med den samme fasetekst (de gamle tjek skal stadig bestå).
4. Grafen har punkter efter 5 s, og ladebjælken viser procenten (SF1).
5. `tæthed` er over 0,3 ved afladning på Hurtig og under 0,05 efter 30 s Pause (SF2).
6. Pillen ved grafen åbner kortet med det rigtige spørgsmål, og kuldekortet er væk fra panelet (SF2).
7. `b-sag` løses af en afladning plus Pause og ikke af en Pause alene (SF2).
- **Opgaverne bliver seks:** Søg efter det gamle antal (5) i testene, fx fremgangen i menuen (tjekliste F).
- Kør `node tests/koer-alle.mjs --ændret` i baggrunden. `js/data/ordbog.js` og `js/data/opgaver.js` er fælles data, så Ordbogens og menuens tests kommer med.

## Ydelse på tablet
- Intet nyt billede og ingen ny shader. Én flade med 16 led (8 på touch) og en canvas på ca. 200 × 48 px, der tegnes 4 gange i sekundet.
- Tonens farver skrives højst ca. 10 gange i sekundet og kun, når de har ændret sig.
- Fladen og canvassens tekstur (hvis grafen ikke er en almindelig `<canvas>` i panelet) frigives i `stopBatteri()` som resten.
- Mål med `?maal#batteri` på tabletten efter SF2, og skriv i [ikke-afproevet.md](ikke-afproevet.md), hvad I skal kigge efter: Ser man tonen og grafen på tablet på højkant, og forstår jeres søn, hvorfor tallet kryber op?

## Regler for de parallelle sessioner
- Batteriet ejes af den session, der bygger trinet. I `index.html` og `style.css` skrives kun i Batteriets blok (`#batteri`, `.batteri-*`). I `js/data/ordbog.js` kun på ordenes plads efter alfabetet, i `js/data/hvorfor.js` lige efter `batterivarme`.
- `js/lag.js` (den fælles klods for "Hvorfor?") røres ikke. Kortet bruger den, som den er.
- Dokumenterne til sidst: `docs/kode/skaerme.md` (linjen om Batteriet), `docs/kode/testadgang.md`, sporets fil og køreplanen nr. 14.

## Prompter (kopiér én ad gangen, ny session, Opus, effort høj)
**SF1:** "Spor Småting: Batteriet SF1, modellen og grafen for spændingsfaldet. Navngiv chatten 'Småting · Batteriet SF1: spændingsfaldet i modellen'. Tjek først i origin/main, at det ikke er lavet. Læs docs/plan-batteri-spaendingsfald.md (hele, den er kort), docs/fakta-batteri-spaendingsfald.md afsnit 0 og 4, docs/stilguide.md (A1-A7), linjen om js/batteri.js i docs/kode/skaerme.md, tjekliste C, E og F og skill'en dataviz, før grafen tegnes. Byg SF1 som i planen: MODSTAND delt i MODSTAND_STRAKS og MODSTAND_LANGSOM, tilstanden kø, klemSpænding() og beregnStrøm(), grafen i højre panel og procenten ind i ladebjælken. Rør kun Batteriets blok i index.html og style.css. Nye tjek i tests/batteri.mjs (planens nr. 1-4), --ændret i baggrunden, skærmbilleder af højre panel på pc og tablet på højkant, /faerdig, PR og merge."

**SF2:** "Spor Småting: Batteriet SF2, tonen, kortet og opgaven. Navngiv chatten 'Småting · Batteriet SF2: tonen og Hvorfor-kortet'. Tjek først i origin/main, at SF1 er merget, og at SF2 ikke er lavet. Læs docs/plan-batteri-spaendingsfald.md, docs/fakta-batteri-spaendingsfald.md afsnit 5 og 8, docs/erfaringer/fakta-faelder.md (afsnittet om Batteriet), docs/stilguide.md (A5, A7, B14), tjekliste B, C, D og E. Byg farvetonen i 3D, 'Hvorfor?'-kortet batterisag med pillen ved grafen (kuldekortet lægges ind i det), opgaven b-sag og ordene 'indre modstand' og 'diffusion' i Ordbogen. Faktatjek teksterne med /faktatjek mod faktagrundlaget. Rør ikke js/lag.js. Nye tjek (planens nr. 5-7), søg efter antallet af opgaver i testene, --ændret i baggrunden, skærmbilleder af scenen ved Hurtig og efter Pause, /faerdig, PR og merge."

**SF3 (kun med jeres go):** "Spor Småting: Batteriet SF3, tom under belastning. Navngiv chatten 'Småting · Batteriet SF3: tom ved 3,0 V under belastning'. Tjek først i origin/main, at SF2 er merget. Læs docs/plan-batteri-spaendingsfald.md (SF3 og jeres svar), docs/fakta-batteri-spaendingsfald.md afsnit 4 (det sidste stykke) og tjekliste C og F. Lad beskyttelsen slå fra, når klemspændingen når 3,0 V, ret opgaven b-tom og testen 'tomt og beskyttelse', og vis, at batteriet kan give lidt mere på Langsom efter en hvil. --ændret i baggrunden, /faerdig, PR og merge."

## Spørgsmål til jer
1. **Kuldekortet:** (A, anbefalet) Det går op i det nye kort, fordi det allerede forklarer det øjeblikkelige fald, og en oplysning skal bo ét sted. Eller (B) det bliver, og "Hvor meget energi?" flytter ned under "Vil du vide mere?", så der stadig er fire spørgsmål.
2. **Grafen:** (A, anbefalet) I højre panel lige under tallet for spænding, hvor man kigger efter tallet. Eller (B) i scenen øverst i midten (stilguiden B12, "det vigtige står midt i scenen"), men så dækker den en del af scenen hele tiden.
3. **Tom under belastning (SF3):** (A, anbefalet) Ja, som et trin for sig efter prøven: Det er ærligere, og det er det, man selv kan finde ("den tomme lommelygte lyser lidt igen"). Eller (B) ikke nu: Spillet stopper fortsat ved 0 %.
4. **Kernesætningen og wow** ovenfor: Passer de til det, I ønskede?

## Jeres svar
Jeres go 28. november 2026 (ordret): "Du har go til alle de sessioner, du lister, og bare kør det med dine anbefalinger." Orkestratorens anbefalinger gælder derfor: **1A** (kuldekortet går op i det nye kort), **2:** grafen ligger ikke fast i højre panel, men følger reglerne i [plan-mindre-paa-skaermen.md](plan-mindre-paa-skaermen.md) (fx i scenen, kun mens man aflader, og trækker sig væk bagefter), **3A** (tom under belastning som et trin for sig efter prøven), **4 ja** (kernesætningen og wow passer). SF1 og SF2 bygges nu, SF3 efter prøven.
