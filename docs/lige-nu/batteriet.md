# Spor: Batteriet (turen, køen i 3D og mindre på skærmen)

*Startet 3. december 2026 efter jeres fund på pc samme dag: "Der er gang i lidt for meget her. Har batteriet ikke fået en overhaul som de andre forløb?" og "Det, der sker, når spændingen falder og stiger igen, skal også kunne ses i animationen af batteriet." Planen er [plan-batteri-tur.md](../plan-batteri-tur.md). Spændingsfaldet (SF1-SF3) står i [plan-batteri-spaendingsfald.md](../plan-batteri-spaendingsfald.md), koden i [kode/skaerme.md](../kode/skaerme.md) (linjerne om `js/batteri.js`). Højst ca. 5 KB.*

**Kernesætningen (godkendt 3. december 2026):** "Et batteri giver strøm ved at flytte lithium fra den ene side til den anden. Ionerne svømmer gennem midten, og elektronerne må tage omvejen gennem lampen. Arbejder batteriet hårdt, står ionerne i kø ved forsiden, og spændingen falder, til de har bredt sig ind igen." **Det første wow:** Man tænder lampen, hele rækken af elektroner sætter sig i gang på én gang, og ionerne svømmer over. **Noget, man selv finder:** Efter "tom" på Hurtig kan batteriet give lidt mere på Langsom (SF3).

## Senest lavet
- **Skiltene: forsøg, ikke bekræftet på brugerens pc** (25. december 2026, Opus, effort høj, gren `claude/batteri-skilte`; jeres billeder 26. december viser, at hullet sidder i skiltets eget billede). Jeres fund: "der mangler noget af bogstaverne" ("− Grafit", "Elektrolyt", "Metaloxid +" på pc'en). **Kunne ikke genskabes** i testbrowseren, som tegner uden grafikkort: intet i scenen dækker skiltene. Skiltene tegnes nu på processoren i et tre gange så stort lærred (`SKILT_SKARP`). Størrelsen på skærmen er den samme. I normal størrelse ses næsten ingen forskel, og tæt på er de lidt skarpere ([før og efter](../blender-proeve/batteri-skilte.jpg)). Målingerne står i [Åbne punkter](aabne-punkter.md).
- **Skæret om "Skillevæg" er dæmpet** (26. december 2026, jeres svar "Dæmp skæret"): Teksten er lysegrå (`#ccd4ea`) i stedet for næsten hvid ([før og efter](../blender-proeve/batteri-skaer.jpg)).
- **Spørgsmål til jer:** Er alle bogstaver hele på pc'en nu, også efter et par genindlæsninger (Ctrl+F5)? Ellers er skrifttypen den næste mistanke.

## Næste
1. **Prøven** af turen og laboratoriet med jeres søn (punkt D i [Ikke afprøvet](../ikke-afproevet.md)). Sporet er færdigt, når prøven er gået godt.
2. **Bagefter (løst, ikke planlagt):** Reaktoren og Stjerneovnen kan få samme behandling (tur, mindre på skærmen og mere plads på tablet og telefon). Pladsen på tablet og telefon i Batteriet er lavet 6. december 2026.

## Valg (valgt af Opus i planen, kan ændres af jer)
- **Bordet (25. december 2026):** Pæren og afbryderen sidder i kredsen hele tiden (godkendt af orkestratoren). Afbryderen er til højre, så skiltet "Afbryder: slukket" står ved siden af den. Pæren er dæmpet, når den er slukket, så ionerne har blikket.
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
