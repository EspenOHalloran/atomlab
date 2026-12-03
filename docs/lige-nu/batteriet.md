# Spor: Batteriet (turen, køen i 3D og mindre på skærmen)

*Startet 3. december 2026 efter jeres fund på pc samme dag: "Der er gang i lidt for meget her. Har batteriet ikke fået en overhaul som de andre forløb?" og "Det, der sker, når spændingen falder og stiger igen, skal også kunne ses i animationen af batteriet." Planen er [plan-batteri-tur.md](../plan-batteri-tur.md). Spændingsfaldet (SF1-SF3) står i [plan-batteri-spaendingsfald.md](../plan-batteri-spaendingsfald.md), koden i [kode/skaerme.md](../kode/skaerme.md) (linjerne om `js/batteri.js`). Højst ca. 5 KB.*

**Kernesætningen (godkendt 3. december 2026):** "Et batteri giver strøm ved at flytte lithium fra den ene side til den anden. Ionerne svømmer gennem midten, og elektronerne må tage omvejen gennem lampen. Arbejder batteriet hårdt, står ionerne i kø ved forsiden, og spændingen falder, til de har bredt sig ind igen." **Det første wow:** Man tænder lampen, hele rækken af elektroner sætter sig i gang på én gang, og ionerne svømmer over. **Noget, man selv finder:** Efter "tom" på Hurtig kan batteriet give lidt mere på Langsom (SF3).

## Senest lavet
- **PR 2: Turen "Hvor kommer strømmen fra?"** (3. december 2026, Opus, effort høj, status prøve). Fire trin med Forløb-klodsen (`js/data/forloeb/batteri.js`, `DEL` i `js/batteri.js`): tænd lampen (en gul ring om afbryderen, der også kan trykkes på), følg én ion i slowmotion (ringen følger den, skiltene "Li⁺: den korte vej" og "e⁻: den lange vej →"), tænd på Hurtig (grafen er trinets vis og viser spændingen, kameraet ser på køen) og sluk (tiden står stille med køen fremme, til man gætter). Hvert trin stiller batteriet, og ionerne glider på plads på 0,5 s. Turen starter selv første gang, "↻ Tur" og "Tag turen igen" i hjælpen tager den igen, og guiden er væk. Knapnavnene er "Tænd lampen" og "Sluk" (også i "Næste skridt" og opgaverne). "Spænding" er nyt i Ordbogen. Opsamlingen og alle tekster er faktatjekket (planen afsnit 8c, én fælde rettet: "lithium vil gerne af med sin elektron"). Testen `batteri-forloeb` (14 tjek), turen er med i `forloeb` og `forloeb-plads`. Skærmbilleder af hvert trin i gæt, gør og Så på 892×412, 844×390, 1024×768 og 768×1024: Linjen ruller ikke i nogen fase på telefonen. Koden står nu i [kode/batteri.md](../kode/batteri.md).

## Næste
1. **PR 3: Mindre på skærmen i laboratoriet** (ny session, Opus, effort høj, prompten i planen afsnit 7).
2. **Prøven** af turen med jeres søn ([ikke-afproevet.md](../ikke-afproevet.md)).

## Valg (valgt af Opus i planen, kan ændres af jer)
- Knapnavnene "Oplad", "Tænd lampen" og "Sluk" (i dag "Aflad (lampe)" og "Pause").
- Turen tæller for opgaverne "Få lampen til at lyse" og "Se spændingen komme igen", belønningen venter til efter turen. Ingen nye ★.
- Grafen bliver i "Næste skridt" i laboratoriet (jeres valg i SF1) og står som trinets `vis` i turen.
- `IONER_PR_AMPERE` 1,2 → 0,8, så køen kan bygges op, før batteriet er tomt.
- Tre PR'er, hver i sin session.
- **Valgt i PR 2 (Opus, kan ændres):** Trin 4 starter ved 50 % (planen sagde ca. 40 %), så der er ca. 6 s til beskyttelsen efter gættet. Alle fire gæt står alene i rækken (`alene`), og trinets knap kommer efter gættet, for ellers rullede linjen på telefonen. Gættene er kortet ("Det sker kun i ledningen", "Intet sker indeni", "Den bliver her"). Grafen står øverst i scenen også på telefon på langs (lille, til venstre), så linjen har hele kolonnen. Opsamlingens første sætning siger cellespændingen (3,7 V mod 1,2-2 V) i stedet for "lithium vil gerne af med sin elektron" (en fælde).

## Jeres svar
3. december 2026, ordret: "Go til dine anbefalinger" (afsnit 9 i planen): kernesætningen og wow som skrevet, 4 trin uden opladning, SF2's tone og skiltene "Mange/Få Li⁺" ud (køen i 3D afløser dem), SF3 med i PR 1 nu. Valgene ovenfor står. Go til PR 1.
