# Plan: Strøm og magneter (spor Strøm og magneter)

*Skrevet 23. december 2026 efter jeres go 22. december 2026. Drejebogen er [drejebog-strom.md](drejebog-strom.md) (besvaret 14. november 2026), fakta står i [fakta-strom-og-lys.md](fakta-strom-og-lys.md) afsnit 2-5 og 10, og status i [lige-nu/strom.md](lige-nu/strom.md). Delen har status "prøve".*

**Kernesætningen (hele delen, fra PR 2):** "Strøm laver magnetisme, og en magnet, der bevæger sig, laver strøm. Sådan laver en vindmølle strøm."
**I PR 1:** "Strøm laver magnetisme. Det usynlige mønster rundt om ledningen hedder et magnetfelt."
**Det første wow:** Kontakten klikker, elektronerne løber, og den tunge nål svinger ud, uden at noget rører den. Nummer to: Ringene af små nåle breder sig ud langs ledningen.

## PR'erne (én pr. session)
| PR | Indhold |
|---|---|
| **1. Ørsteds bord** (lavet 23. december 2026, status prøve) | Bordet, turens trin 1-3 og et lille laboratorium |
| **2. Spolen og vindmøllen** (lavet 23. december 2026, status prøve) | Trin 4 og 5, den fulde kernesætning, turen hedder "Nålen og spolen", og menuens tekst om Elektricitet |
| **3a. Dynamoen** (lavet 23. december 2026, status prøve) | Bordene "Nålen" og "Dynamoen" (spolen og vindmøllen), kortene og ordene |
| **3b. Elektromagneten og udfordringerne** (lavet 23. december 2026, status prøve) | Det tredje bord, clips og de tre udfordringer |
| **4. Links og eftersyn** (lavet 23. december 2026, status prøve) | Links begge veje (drejebogens afsnit 7), alle størrelser og ydelsen |

## Valgt af orkestratoren 2026-12-23, kan ændres af jer
1. **To gæt i turen:** trin 1 og trin 4. Trin 2 siger bare "Vend batteriet, og hold øje med nålen".
2. **De fire PR'er** ovenfor.
3. **Opsamlingen i PR 1 er foreløbig,** og intet på skærmen lover spolen eller vindmøllen.
4. **Eget spor.**
5. **Menuens tekst om Elektricitet** (`js/skaerme.js`) ændres først i PR 2.

## Valgt af sessionen (kan ændres af jer)
6. **Turen hedder "Nålen og ledningen" i PR 1** (id `naalen`). Med PR 2 bliver den til "Nålen og spolen".
7. **Kompassets skive er mørk,** så den røde og hvide nål er det lyseste på den. En lys skive blev overstrålet af lampen, og nålen druknede.
8. **1 i scenen er 1 cm,** så ledningen hænger 2 cm over nålen, som i regnestykket.
9. **Et tryk på nålen puffer til den.** Det står ingen steder (stilguiden C3).
10. **"Strøm" er kun understreget i turene** (`kunI` i Ordbogen), for ordet står rigtig mange steder.
11. **Trin 3:** Nålen løber på en ring med 12 pladser. Når ringen er hel, breder flere ringe sig ud langs ledningen.
12. **Rækkefølgen af gættene i trin 1** (PR 1b): "Ingenting", "Den drejer til siden", "Den løftes op mod ledningen", så linjen ikke ruller på telefonen på langs.
13. **Rådet om at prøve selv** (PR 1b, faktatjekket): sammen med en voksen, ét almindeligt AA-batteri, aldrig et genopladeligt eller et med litium, og slip efter et par sekunder.

## Valgt i PR 2 (kan ændres af jer)
14. **De korte gæt i trin 4** (valgt af orkestratoren 23. december 2026): "Nej", "Ja, når magneten bevæger sig" og "Ja, når magneten ligger i spolen". De er kortere end drejebogens, så linjen ikke ruller på telefonen på langs.
15. **Lampen står bag spolen** i trin 4 og til højre for møllen i trin 5, så hånden ikke dækker den.
16. **Magnetens felt vises som blå linjer,** når man har taget fat i den, og mens møllen drejer.
17. **Spændingen i trin 4 er størst, når den ene pol er inde i spolen og den anden uden for** (regnet). Drejebogen siger "gennem spolens ende".
18. **Vindmøllen:** Vinden tager over efter halvanden omgang. Den blæser den vej, man selv drejede (vingerne vender sig, det gør rigtige vinger også). Farten er højst 1,4 omgange i sekundet, så lampen blinker højst tre gange i sekundet (W3C's grænse for blink, der kan give anfald ved epilepsi). Et kort tryk puffer til vingerne og står ingen steder.
19. **Spolen og møllen kommer først i laboratoriet i PR 3** (valgt af orkestratoren 23. december 2026). Indtil da prøves de igen ved at vælge trinnet i turen. Det bryder stilguiden B7 så længe.
20. **Jordens flydende jern** er flyttet fra opsamlingen til "Vil du vide mere?", så opsamlingen handler om strøm og magneter begge veje.

## Valgt i PR 3a (valgt af sessionen, kan ændres af jer)
21. **PR 3 er delt** i 3a (Dynamoen) og 3b (Elektromagneten og udfordringerne), som prompten foreslog.
22. **"Strømmen er tændt" og "Vend batteriet" er væk fra panelet** (drejebogens afsnit 4: batteriet vendes i scenen). Man trykker på afbryderen og batteriet, og en gul ring viser afbryderen første gang.
23. **Turen slutter ved vindmøllen,** og laboratoriet åbner med den, mens vinden stadig blæser (stilguiden B7).
24. **Spændingen er den over lampen** (2 V, når den lyser, højst 3,4 V), regnet som om spolen har titusindvis af ringe. Det står i "Ærligt talt". Tallet er det højeste i det sidste træk, så det står stille og kan sammenlignes.
25. **Faraday står i kortet "Hvordan ved vi det?"** ved Dynamoen og ikke i "Vil du vide mere?", fordi Retningen (punkt 7) beder om det kort. "Hvor hurtigt løber elektronerne?" står ved Nålen.
26. **Rystes magneten hurtigt, lyser lampen jævnt** i stedet for at blinke mere end tre gange i sekundet (også i turens trin 4).

### Valg i PR 3b (23. december 2026, valgt af Opus og orkestratoren, kan ændres af jer)
27. **Jernets grænse (mætning) vises ikke i scenen.** Prompten bad om en øvre grænse, men regnet for et kort søm skal der tusinder af ampere gange ringe til, og her er der højst 200. Antallet er strøm gange ringe divideret med 8, og grænsen står kun i "Vil du vide mere?".
28. **Luppen "Inde i jernet"** er lagt til, så man ser, hvad sømmet gør, i stedet for kun at læse det.
29. **Ledningen drejes med et tryk på stativet,** ikke med et træk. Den lægger sig på tværs ligesom batteriet vender sig, og stativerne støder ikke ind i batteriet på vejen.
30. **"Hold nålen mod nord" begynder med 2,5 A,** så nålen først vender helt om, når ledningen ligger på tværs. Man skal så vende batteriet eller skrue ned.
31. **I "Lys i ti sekunder" må man bruge vinden.** Det er pointen med en vindmølle, og kortet siger det.
32. **Navnene siger "tryk" og "træk",** fordi knapperne for batteriet og afbryderen blev fjernet i PR 3a. En række knapper tæller som ét valg i "højst fem valg".

### Valg i PR 4 (23. december 2026, valgt af sessionen, kan ændres af jer)
33. **Et link til et bestemt bord springer turen over,** også første gang. Kun de almindelige links (`strom`, fra Batteriet og kobber) starter turen for den, der ikke har taget den.
34. **Neodym har fået et kort i lag** i Det periodiske system, fordi drejebogen vil have et link dér. Før havde det kun tal.
35. **Faraday har ingen bog i Opdagelserne,** så hans citat i Batteriet fører til spolen i stedet.
36. **Spolens rør er ikke gjort grovere.** De er allerede sat ned på tabletten, og ingen har set det hakke.

**Wow-runden (trin 5):** Første udkast var overstrålet, og vinden var brede bånd. Rettet: mørkere hvidt, større magnet og spoler, rund hat med lys snitkant, tynde vindstriber og elektroner, der svinger frem og tilbage i takt med lampen.
