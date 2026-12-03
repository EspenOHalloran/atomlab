# Spor: Batteriet (turen, køen i 3D og mindre på skærmen)

*Startet 3. december 2026 efter jeres fund på pc samme dag: "Der er gang i lidt for meget her. Har batteriet ikke fået en overhaul som de andre forløb?" og "Det, der sker, når spændingen falder og stiger igen, skal også kunne ses i animationen af batteriet." Planen er [plan-batteri-tur.md](../plan-batteri-tur.md). Spændingsfaldet (SF1-SF3) står i [plan-batteri-spaendingsfald.md](../plan-batteri-spaendingsfald.md), koden i [kode/skaerme.md](../kode/skaerme.md) (linjerne om `js/batteri.js`). Højst ca. 5 KB.*

**Kernesætningen (forslag, venter på jeres svar):** "Et batteri giver strøm ved at flytte lithium fra den ene side til den anden. Ionerne svømmer gennem midten, og elektronerne må tage omvejen gennem lampen. Arbejder batteriet hårdt, står ionerne i kø ved forsiden, og spændingen falder, til de har bredt sig ind igen." **Det første wow:** Man tænder lampen, hele rækken af elektroner sætter sig i gang på én gang, og ionerne svømmer over. **Noget, man selv finder:** Efter "tom" på Hurtig kan batteriet give lidt mere på Langsom (SF3).

## Senest lavet
- **Planen** (3. december 2026, Opus xhigh, ingen kode, PR'en med planen): skærmbilleder af Batteriet i dag på pc, tablet og telefon (423-470 ord og 26-30 knapper fremme på pc under en afladning, scenen 349 px bred på telefon), turen "Hvor kommer strømmen fra?" i 4 trin (tænd lampen, følg én ion, Hurtig, sluk), køen vist med ionerne selv (de hober sig op ved metaloxidets forside og glider ind mellem lagene, når strømmen stopper), en tabel over hvert panel og hver knap (lag 1, ned i et lag eller ud), SF3 i PR 1 og tre PR'er med en prompt til hver.

## Næste
1. **Jeres svar** på spørgsmålene i planen (afsnit 9). Orkestratoren stiller dem og skriver svarene under "Jeres svar" i planen.
2. **PR 1: Køen i 3D, tonen ud og SF3** (ny session, Opus, effort høj). Prompten står i planen afsnit 7.
3. **PR 2: Turen** og **PR 3: Mindre på skærmen i laboratoriet**, hver i sin session, i den rækkefølge.

## Valg (valgt af Opus i planen, kan ændres af jer)
- Knapnavnene "Oplad", "Tænd lampen" og "Sluk" (i dag "Aflad (lampe)" og "Pause").
- Turen tæller for opgaverne "Få lampen til at lyse" og "Se spændingen komme igen", belønningen venter til efter turen. Ingen nye ★.
- Grafen bliver i "Næste skridt" i laboratoriet (jeres valg i SF1) og står som trinets `vis` i turen.
- `IONER_PR_AMPERE` 1,2 → 0,8, så køen kan bygges op, før batteriet er tomt.
- Tre PR'er, hver i sin session.

## Spørgsmål til jer
Står i [plan-batteri-tur.md](../plan-batteri-tur.md) afsnit 9 (med min anbefaling først): kernesætningen og wow, turens længde (4 eller 5 trin), tonen i elektrolytten (ud, svag eller som i dag) og SF3 nu eller efter prøven.
