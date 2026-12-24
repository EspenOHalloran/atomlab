# Prompt: Ilds bord i Blender (1 og 2)

*Færdig og merget 24. december 2026 ([dommen](../plan-grafisk-loeft.md#ilds-bord-dommen-24-december-2026)).*

*Skrevet 24. december 2026 af orkestrator (29). Jeres go 23. december: "Bare sæt alle blender forslagene i kø hvor du synes det giver mening" (nr. 4 i [køen](../plan-grafisk-loeft.md)). **Model: Opus. Effort: xhigh.** Spor: Molekyler. Én PR, delt i to sessioner fra starten, fordi de tre forrige brugte to eller tre. Nummer på prøvelisten: 80.*

## Prompt til session 1: modellen (kopiér)
> Navngiv chatten "Molekyler · Ilds bord fra Blender (1)". Gren: `claude/ild-blender`, fra `origin/main`. Læs denne fil (`docs/prompt-ild-blender-1.md`), `docs/erfaringer/blender.md`, `docs/kode/ild.md` (kun punkterne om `js/ild/bord.js`, `js/ild.js` og flammen), "Ild 3" i `docs/kode/ild-ture.md` og tjekliste E. Mønsteret er `billeder/lys/lav_lysbord.py` og `js/lys/bord-blender.js` (en flamme og løse ting på et bord). Læs `js/ild/bord.js` og `js/ild/gryde.js` med grep og i afsnit, ikke hele.
>
> 1. **Se først bordet selv**, og tag "før"-billederne og tallene, inden noget ændres: stearinlyset, gasbrænderen med luftringen åben og lukket, hanen, skeen og gryden. Findes der ikke et billedværktøj til Ild i `tests/vaerktoejer/`, så lav et efter `huygens-billeder.mjs` (i dag til venstre, Blender til højre, samme vinkel).
> 2. **Skriv en kort tegning:** hver dels mål, hvad der bages, og hvad der bliver i koden. Den skal stå i prompten til session 2.
> 3. **Byg modellen** i `billeder/ild/lav_ildbord.py` og `js/ild/bord-blender.js`. Se "Hvad der skal bygges" og "Lyset" nedenfor.
> 4. **Kun med `?ildbord=blender`** i adressen. Uden den er alt som i dag, og intet hentes. Kan modellen ikke hentes, kommer det gamle bord frem (`lavHentModel`).
> 5. **Stop her:** Modellen skal kunne ses på pc, og testene `ild` og `ild-forloeb3` skal bestå uden adressen. Push, skriv `docs/prompt-ild-blender-2.md` på grenen (lavet, mangler i rækkefølge, tegningen, tallene fra i dag, erfaringer) og en statuslinje i `docs/lige-nu/molekyler.md`. Lav ingen PR. Stop tidligere, hvis samtalen når ca. 250.000 tokens. Push ofte undervejs.

## Prompt til session 2: måling, test og sammenligning (kopiér)
> Navngiv chatten "Molekyler · Ilds bord fra Blender (2)". Arbejd videre på grenen `claude/ild-blender`, og merge `origin/main` ind først. Læs `docs/prompt-ild-blender-2.md` og kravene i `docs/prompt-ild-blender-1.md`.
>
> 1. Den rigtige bagning (uden `--hurtig`), og se det igennem i pc-, tablet- og telefonstørrelse: laboratoriet med begge flammer og alle værktøjer og de tre ture ("Hvad brænder egentlig?", "Flammens form og farve", "Sluk den!"), også vægtløsheden, vandet i gryden og låget. Prøv også nødløsningen: filen mangler, og et langsomt net, mens man trykker på knapperne.
> 2. Mål hentning, tegnekald, trekanter, hukommelse og tid pr. billede for pc og tablet som i "Bordet i Lys og farver: dommen", og flammens lysstyrke mod baggrunden før og efter.
> 3. Sammenligning i `docs/blender-proeve/`: `ildbord.jpg` (stearinlyset, gasbrænderen, hanen og gryden) og `ildbord-tablet.jpg`. Skriv en ærlig dom i `docs/plan-grafisk-loeft.md`: hvad er bedre, hvad er ikke, hvad koster det, og hvad anbefales. Er gevinsten lille, så sig det.
> 4. 5-10 tjek i `tests/ild-blender.mjs` efter mønstret i `lys-blender`. De gamle tests af Ild skal bestå både uden og med adressen.
> 5. `/faerdig`: `docs/kode/ild.md`, `docs/erfaringer/blender.md`, `tests/README.md`, `billeder/ild/KILDER.md`, sporets fil, køen i `docs/plan-grafisk-loeft.md`, nr. 80 i `docs/ikke-afproevet.md` med de to adresser til Tab A11, og flyt prompterne til `docs/arkiv/`. Commit, PR og merge. `?ildbord=blender` må ikke blive standard. Skriv stien til sammenligningen til orkestratoren.

## Hvad der skal bygges (set i koden 24. december 2026)
| Del | I dag |
|---|---|
| Bordet | en næsten sort plade, 26 × 0,6 × 12, toppen i `BORD_Y` = −3,4, midte (0, −1,5) |
| Stagen | en flad skive af metal (radius 1,25-1,35, 0,14 høj). Den må gerne få en kant og en hank, men stearinen skal stå præcis, hvor den står |
| Stearinlyset | en glat cylinder (radius 0,85, op til `LYS_TOP` = 0,2). Overvej en smeltet kant og et par løbere, hvis de ikke dækker vægen eller skiltene |
| Gasbrænderen | fod, rør (op til `BRÆNDER_TOP` = 0,6), luftringen af messing med to huller, og slangen |
| Hanen | hus, tap og gult håndtag på slangen, skala 1,5 |
| Værktøjerne | skeen, lysslukkeren og tændstikkens pind |
| Gryden | kogepladen, grydens bageste halvdel, bund, kant, to håndtag og låget (radius 1,25, højde 1,35) |

**Bliver i koden:** flammerne, røgen, dampen, skyen af CO₂, ildkuglen, prikkerne, vægen og dens glød, den smeltede sø, duggen og soden på skeen, alt glas og vand, olien, kogezonens glød og grydens gennemsigtige forside.

**Det, der bevæger sig eller skifter, skal stadig gøre det:**
- Luftringen drejer, og hullerne åbner og lukker sig. Man skal kunne se forskel på åben og lukket.
- Hanens håndtag drejer en kvart omgang: langs slangen er åben, på tværs er lukket.
- Skeen skifter farve med dug og sod (`SKE_REN`, `SKE_DUG`, `SKE_SOD`), og duggen ligger 2-3 % uden på skålen. Skålens form må derfor ikke ændres.
- Låget flyttes og skal passe på gryden. Gryden er åben foran, så indersiden af den bageste halvdel ses.
- Stearinlyset, brænderen, gryden og værktøjerne vises og skjules hver for sig. Behold de grupper, koden allerede viser og skjuler, og skift kun formen ud.

**Målene er de samme:** Alle eksporterede konstanter i `js/ild/bord.js` og `js/ild/gryde.js` bliver, som de er, for flammerne, skiltene, kameraet, gættene og testene bruger dem. Tegn almindelige ting, og påstå ikke, at de er bestemte mærker eller historiske. Kommer der ny tekst med fakta, så brug `/faktatjek`.

## Lyset
- **Flammen er lampen, og den flakker, skifter farve og går ud.** Dens lys regnes i browseren (`lavFlamme` med `lys: true`) og må ikke bages. Bag kun udsynet (AO) og en svag tone fra rummet.
- **Når flammen er slukket,** skal bordet stadig kunne ses, som i dag.
- **Genskæret på metal og stearin** er sandsynligvis den største gevinst: Se `GENSKÆR` i `js/lys/bord-blender.js` (0,42 var for meget dér, 0,27 passede). Den gule flamme skal give et varmt skær og den blå næsten intet.
- **Ingen bagte skygger fra det, der kan skjules eller flyttes.** Giv i stedet hver ting en blød, mørk plet, der følger den.
- **Flammen, røgen og duggen er det vigtigste på skærmen.** Den grå røg og den blå flamme skal være mindst lige så lette at se som i dag. Brug mørkt træ, og mål det. Lyst træ virkede ikke på kvantebænken.

## Erfaringer fra Huygens-sonden og lysbordet, der passer her
- Metal i mørke skal have noget at spejle, ellers er det sort. Rummet `billeder/strom/rum.webp` kan genbruges. Laver du selv et billede til `PMREMGenerator`, skal det være mindst 64 bredt.
- Udsynet ligger i farvens alfa. Skal noget være gennemsigtigt eller tegnes sent, så sæt `diffuseColor.a = 1.0`, ellers bliver krogene gennemsigtige.
- Åbne flader, der vender forkert, er usynlige. Tjek udsynet pr. retning med et tal, især for gryden, der ses indefra.
- Er lyset kun udsyn i hvert punkt, tager bagningen sekunder, og `--hurtig` er unødvendig.
- Et loft over lyset, der holder farven, forhindrer gulhvide pletter på fatninger og fødder tæt på flammen (lysbordets svaghed).
- Mørke skafter forsvinder mod mørkt træ. Giv dem en lysere tone.
- Højst fire vinkler ad gangen i billedværktøjet, og spol med små skridt i stedet for at vente.

## Grænser
- Tabletten får sin egen lette udgave og henter højst ca. 0,6 MB. Træet og rummet fra `billeder/strom/` genbruges.
- **Rør ikke de fælles filer** `js/blender/bagt.js`, `js/blender/hent.js`, `billeder/blender_faelles.py`, `js/flamme.js` og `js/scene3d.js`: Stå i Danmark kører samtidig, og flammen bruges også af Lys og farver. Mangler shaderen noget, så læg det i `js/ild/bord-blender.js`.
- Rør heller ikke `js/solsystem/`, `js/kosmos/`, Opdagelserne, `js/lys/`, `js/kvante/` og `js/strom/`.
- Andre sessioner kan køre tests samtidig, så bag ikke, mens dine egne tests kører. Kør aldrig `node tests/koer-alle.mjs --help` (den starter hele samlingen).
