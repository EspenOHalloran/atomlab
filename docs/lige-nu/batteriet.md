# Spor: Batteriet (turen, køen i 3D og mindre på skærmen)

*Startet 3. december 2026 efter jeres fund på pc samme dag: "Der er gang i lidt for meget her. Har batteriet ikke fået en overhaul som de andre forløb?" og "Det, der sker, når spændingen falder og stiger igen, skal også kunne ses i animationen af batteriet." Planen er [plan-batteri-tur.md](../plan-batteri-tur.md). Spændingsfaldet (SF1-SF3) står i [plan-batteri-spaendingsfald.md](../plan-batteri-spaendingsfald.md), koden i [kode/skaerme.md](../kode/skaerme.md) (linjerne om `js/batteri.js`). Højst ca. 5 KB.*

**Kernesætningen (godkendt 3. december 2026):** "Et batteri giver strøm ved at flytte lithium fra den ene side til den anden. Ionerne svømmer gennem midten, og elektronerne må tage omvejen gennem lampen. Arbejder batteriet hårdt, står ionerne i kø ved forsiden, og spændingen falder, til de har bredt sig ind igen." **Det første wow:** Man tænder lampen, hele rækken af elektroner sætter sig i gang på én gang, og ionerne svømmer over. **Noget, man selv finder:** Efter "tom" på Hurtig kan batteriet give lidt mere på Langsom (SF3).

## Senest lavet
- **PR 3: Mindre på skærmen i laboratoriet** (3. december 2026, Opus, effort høj). Tabellen i planen afsnit 5: Venstre panel har fem ting, alle mindst 44 px: "Oplad", "Tænd lampen" og "Sluk" med tegnede ikoner (lyn, pære, afbryder, ingen emoji), "Langsom", "Normal" og "Hurtig", "Snyd laderen", "Nyt batteri" og "Opgaver" (foldet). Højre panel efter Ilds skabelon: fasen som titel, én sætning, Spænding og Strøm, ladebjælken, varmen, to gule spørgsmål ("Hvorfor bliver batteriet varmt?" og det nye kort `batteriomvej` med teksten fra den blågrønne boks og hjælpens flod og bro) og så "Vil du vide mere?" (opladning, afladning, hvile, ledningen, energien, LiPo, grafit og metaloxid, "Pas på" og citatet) og "Ærligt talt" (farverne carbon, kobolt og oxygen og køens snyd). Intet folder sig ud af sig selv. Farvefeltet har kun Li⁺ og e⁻. Hjælpen siger kun, hvordan man styrer, og har "Tag turen igen". Batteriet er i `FOLD_LAVT`, og `øvelse` toner højre panel ned, mens der løber strøm. **Målt** med `tests/vaerktoejer/tael-batteri.mjs` på pc 1920×940 under en afladning: 214 → 95 ord og 28 → 24 ting at trykke på (planens tal 423-470 er talt på en anden måde, der ikke kunne genskabes, se planen afsnit 5). Scenen på telefon på langs 349 → 628 px. Alt i Batteriets egne paneler er mindst 44 px (toplinjen, fanerne ‹ › og klokken er fælles og mindre). Stilguidens tabel: Batteriet er ude af A1, A4 og A5. 9 nye tjek i `tests/batteri.mjs`. Skærmbilleder på 1920×940, 1024×768, 768×1024 og 892×412.

## Næste
1. **Prøven** af turen og laboratoriet med jeres søn ([ikke-afproevet.md](../ikke-afproevet.md)). Sporet er færdigt, når prøven er gået godt.
2. **Bagefter (løst, ikke planlagt):** På tablet på langs er batteriet stadig kun ca. 400×220 px (fund 5 i planen afsnit 1b), og på telefon på langs dækker "Næste skridt" med grafen toppen af grafitten. Reaktoren og Stjerneovnen kan få samme behandling (tur og mindre på skærmen).

## Valg (valgt af Opus i planen, kan ændres af jer)
- Knapnavnene "Oplad", "Tænd lampen" og "Sluk" (i dag "Aflad (lampe)" og "Pause").
- Turen tæller for opgaverne "Få lampen til at lyse" og "Se spændingen komme igen", belønningen venter til efter turen. Ingen nye ★.
- Grafen bliver i "Næste skridt" i laboratoriet (jeres valg i SF1) og står som trinets `vis` i turen.
- `IONER_PR_AMPERE` 1,2 → 0,8, så køen kan bygges op, før batteriet er tomt.
- Tre PR'er, hver i sin session.
- **Valgt i PR 2 (Opus, kan ændres):** Trin 4 starter ved 50 % (planen sagde ca. 40 %), så der er ca. 6 s til beskyttelsen efter gættet. Alle fire gæt står alene i rækken (`alene`), og trinets knap kommer efter gættet, for ellers rullede linjen på telefonen. Gættene er kortet ("Det sker kun i ledningen", "Intet sker indeni", "Den bliver her"). Grafen står øverst i scenen også på telefon på langs (lille, til venstre), så linjen har hele kolonnen. Opsamlingens første sætning siger cellespændingen (3,7 V mod 1,2-2 V) i stedet for "lithium vil gerne af med sin elektron" (en fælde).

- **Valgt i PR 3 (Opus, kan ændres):** "Vis mig" står kun ved opgaven "Lad batteriet helt op", for den lader op i slowmotion (før stod den også ved lampen og "tom", hvor den viste noget andet end teksten). Fasens tekster er de samme som før, nu som titel. Grafen i "Næste skridt" er lavere på telefon på langs. Hjælpens overskrift er "Batteriet".

## Jeres svar
3. december 2026, ordret: "Go til dine anbefalinger" (afsnit 9 i planen): kernesætningen og wow som skrevet, 4 trin uden opladning, SF2's tone og skiltene "Mange/Få Li⁺" ud (køen i 3D afløser dem), SF3 med i PR 1 nu. Valgene ovenfor står. Go til PR 1.
