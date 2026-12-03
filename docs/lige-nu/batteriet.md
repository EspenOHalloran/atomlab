# Spor: Batteriet (turen, køen i 3D og mindre på skærmen)

*Startet 3. december 2026 efter jeres fund på pc samme dag: "Der er gang i lidt for meget her. Har batteriet ikke fået en overhaul som de andre forløb?" og "Det, der sker, når spændingen falder og stiger igen, skal også kunne ses i animationen af batteriet." Planen er [plan-batteri-tur.md](../plan-batteri-tur.md). Spændingsfaldet (SF1-SF3) står i [plan-batteri-spaendingsfald.md](../plan-batteri-spaendingsfald.md), koden i [kode/skaerme.md](../kode/skaerme.md) (linjerne om `js/batteri.js`). Højst ca. 5 KB.*

**Kernesætningen (godkendt 3. december 2026):** "Et batteri giver strøm ved at flytte lithium fra den ene side til den anden. Ionerne svømmer gennem midten, og elektronerne må tage omvejen gennem lampen. Arbejder batteriet hårdt, står ionerne i kø ved forsiden, og spændingen falder, til de har bredt sig ind igen." **Det første wow:** Man tænder lampen, hele rækken af elektroner sætter sig i gang på én gang, og ionerne svømmer over. **Noget, man selv finder:** Efter "tom" på Hurtig kan batteriet give lidt mere på Langsom (SF3).

## Senest lavet
- **PR 1: Køen i 3D, tonen ud og SF3** (3. december 2026, Opus, effort høj). Ionerne hober sig op ved forsiden af den elektrode, de skal ind i, lyser lidt op og ryster (trængsel), og forsiden af den anden bliver tømt. Efter "Pause" glider de én ad gangen langs lagene ind, til søjlerne er jævne. Skiltet "Kø ved forsiden" står over køen, når den er stor. Det eneste mål er `kø`, så 3D og grafen følges ad. Tonen og "Mange/Få Li⁺" er væk. SF3: Beskyttelsen slår fra ved 3,0 V under belastning (på Hurtig ved 4 %), og efter en hvil kan Langsom give den sidste ion. `IONER_PR_AMPERE` 0,8. Kortet `batterisag` og `b-tom` er rettet og faktatjekket (planen afsnit 8b, "millioner af korn" i stedet for "tusindvis"). 9 nye tjek i `tests/batteri.mjs`. Skærmbilleder på 1024×768: Køen ses tydeligt, grafen viser faldet (0,36 V mod den stiplede linjes 0,19 V). På 892×412 dækker "Næste skridt" og belønningerne stadig det meste af scenen (PR 3).

## Næste
1. **PR 2: Turen** (ny session, Opus, effort høj, prompten i planen afsnit 7), så **PR 3: Mindre på skærmen i laboratoriet**.

## Valg (valgt af Opus i planen, kan ændres af jer)
- Knapnavnene "Oplad", "Tænd lampen" og "Sluk" (i dag "Aflad (lampe)" og "Pause").
- Turen tæller for opgaverne "Få lampen til at lyse" og "Se spændingen komme igen", belønningen venter til efter turen. Ingen nye ★.
- Grafen bliver i "Næste skridt" i laboratoriet (jeres valg i SF1) og står som trinets `vis` i turen.
- `IONER_PR_AMPERE` 1,2 → 0,8, så køen kan bygges op, før batteriet er tomt.
- Tre PR'er, hver i sin session.

## Jeres svar
3. december 2026, ordret: "Go til dine anbefalinger" (afsnit 9 i planen): kernesætningen og wow som skrevet, 4 trin uden opladning, SF2's tone og skiltene "Mange/Få Li⁺" ud (køen i 3D afløser dem), SF3 med i PR 1 nu. Valgene ovenfor står. Go til PR 1.
