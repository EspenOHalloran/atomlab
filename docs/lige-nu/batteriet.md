# Spor: Batteriet (turen, køen i 3D og mindre på skærmen)

*Startet 3. december 2026 efter jeres fund på pc samme dag: "Der er gang i lidt for meget her. Har batteriet ikke fået en overhaul som de andre forløb?" og "Det, der sker, når spændingen falder og stiger igen, skal også kunne ses i animationen af batteriet." Planen er [plan-batteri-tur.md](../plan-batteri-tur.md). Spændingsfaldet (SF1-SF3) står i [plan-batteri-spaendingsfald.md](../plan-batteri-spaendingsfald.md), koden i [kode/skaerme.md](../kode/skaerme.md) (linjerne om `js/batteri.js`). Højst ca. 5 KB.*

**Kernesætningen (godkendt 3. december 2026):** "Et batteri giver strøm ved at flytte lithium fra den ene side til den anden. Ionerne svømmer gennem midten, og elektronerne må tage omvejen gennem lampen. Arbejder batteriet hårdt, står ionerne i kø ved forsiden, og spændingen falder, til de har bredt sig ind igen." **Det første wow:** Man tænder lampen, hele rækken af elektroner sætter sig i gang på én gang, og ionerne svømmer over. **Noget, man selv finder:** Efter "tom" på Hurtig kan batteriet give lidt mere på Langsom (SF3).

## I gang
- **Batteriet på et bord fra Blender, skitse** (25. december 2026, jeres go samme dag, gren `claude/batteri-blender`, ikke merget): Kun med `?batteri=blender`. Modellen, lyset og koblingerne virker på pc, og dagens kameravinkel er valgt blandt tre. Resten (fejl i aluminiumspladen, "Ærligt talt", tablet, tests og arket) står i [prompt-batteri-blender-2.md](../prompt-batteri-blender-2.md).

## Senest lavet
- **Mere plads på tablet og telefon** (6. december 2026, Opus, effort høj, jeres go via orkestratoren samme dag, fund 5 i planen afsnit 1b). Kameraet passer nu batteriet præcist ind i scenen (`pasBatteri` regner med kameraets projektion), under eller til højre for "Næste skridt" med grafen, så kortet ikke dækker kassen. Skiltene vokser på små skærme (hvert efter sin højde), så skriften er mindst 13 px. På tablet på langs står knapperne i en bjælke under scenen (opgaverne folder sig ud opad, fanen forneden folder bjælken væk), på telefon på langs er "Næste skridt" en kolonne til venstre i scenen, og på højkant er scenen højere. "Vis mig" er væk, mens grafen står. Skiltet over afbryderen, lampen og laderen står til højre for dem. **Målt** (`tests/vaerktoejer/maal-batteri-plads.mjs`, kassens bredde, skriften, hvor meget "Næste skridt" med grafen dækker kassen): tablet på langs 363 → 456 px, 8,8 → 13 px, tablet på højkant 549 → 574 px, 10 % → 0, telefon på langs 337 → 340 px, 8,1 → 13 px, 20 % → 0, telefon på højkant 310 → 318 px, 7,5 → 13 px, 51 % → 0, pc 512 → 556 px, 12,3 → 14,2 px. 7 nye tjek i `tests/batteri.mjs`. Reaktoren og Stjerneovnen er ikke rørt.

## Næste
1. **Prøven** af turen og laboratoriet med jeres søn (punkt D i [Ikke afprøvet](../ikke-afproevet.md)). Sporet er færdigt, når prøven er gået godt.
2. **Bagefter (løst, ikke planlagt):** Reaktoren og Stjerneovnen kan få samme behandling (tur, mindre på skærmen og mere plads på tablet og telefon). Pladsen på tablet og telefon i Batteriet er lavet 6. december 2026.

## Valg (valgt af Opus i planen, kan ændres af jer)
- Knapnavnene "Oplad", "Tænd lampen" og "Sluk" (i dag "Aflad (lampe)" og "Pause").
- Turen tæller for opgaverne "Få lampen til at lyse" og "Se spændingen komme igen", belønningen venter til efter turen. Ingen nye ★.
- Grafen bliver i "Næste skridt" i laboratoriet (jeres valg i SF1) og står som trinets `vis` i turen.
- `IONER_PR_AMPERE` 1,2 → 0,8, så køen kan bygges op, før batteriet er tomt.
- Tre PR'er, hver i sin session.
- **Valgt i PR 2 (Opus, kan ændres):** Trin 4 starter ved 50 % (planen sagde ca. 40 %), så der er ca. 6 s til beskyttelsen efter gættet. Alle fire gæt står alene i rækken (`alene`), og trinets knap kommer efter gættet, for ellers rullede linjen på telefonen. Gættene er kortet ("Det sker kun i ledningen", "Intet sker indeni", "Den bliver her"). Grafen står øverst i scenen også på telefon på langs (lille, til venstre), så linjen har hele kolonnen. Opsamlingens første sætning siger cellespændingen (3,7 V mod 1,2-2 V) i stedet for "lithium vil gerne af med sin elektron" (en fælde).

- **Valgt 6. december 2026 (Opus, kan ændres af jer):** Knapperne i en bjælke under scenen på tablet på langs (som på højkant, hvor de også står under scenen). Skiltene højst 2,2 gange større. Skiltet over afbryderen til højre for den. Scenen på højkant er højere, så panelerne på tabletten skal rulles lidt for at nå "Ærligt talt".
- **Valgt i PR 3 (Opus, kan ændres):** "Vis mig" står kun ved opgaven "Lad batteriet helt op", for den lader op i slowmotion (før stod den også ved lampen og "tom", hvor den viste noget andet end teksten). Fasens tekster er de samme som før, nu som titel. Grafen i "Næste skridt" er lavere på telefon på langs. Hjælpens overskrift er "Batteriet".

## Jeres svar
3. december 2026, ordret: "Go til dine anbefalinger" (afsnit 9 i planen): kernesætningen og wow som skrevet, 4 trin uden opladning, SF2's tone og skiltene "Mange/Få Li⁺" ud (køen i 3D afløser dem), SF3 med i PR 1 nu. Valgene ovenfor står. Go til PR 1.
