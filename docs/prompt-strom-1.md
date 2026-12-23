# Prompt: Strøm og magneter PR 1 (Ørsteds bord, turens trin 1-3)

*Skrevet 23. december 2026 af sessionen Lys og farver PR 4c. I gav go til Strøm og magneter 22. december 2026. Orkestratoren starter sessionen: ny session, ny gren `claude/strom-1` fra main, Opus, xhigh (ny del med svær fysik, der skal se rigtig ud).*

## Valg, der ikke er besvaret (svar på dem, før der bygges; anbefalingen står først)
Rækkefølgen, ét forløb på seks trin og kernesætningen er besvaret 14. november 2026 ("Jeres svar" i drejebogen). Det her er nyt eller står åbent:
1. **Hvor mange gæt?** Drejebogen har tre (trin 1, 2 og 4). Reglen om færre gæt (stilguiden B4, december 2026) kom bagefter. *Anbefaling:* gæt i trin 1 og trin 4. Trin 2 siger bare "Vend batteriet, og se, hvad nålen gør".
2. **Hvordan deles delen?** *Anbefaling:* PR 1 er trin 1-3 og et lille laboratorium med Ørsteds bord. PR 2 er trin 4 og 5 (spolen, lampen og vindmøllen) med den fulde kernesætning. PR 3 er resten af laboratoriet (Elektromagneten, Dynamoen, udfordringerne), PR 4 er links og eftersyn.
3. **Opsamlingen i PR 1,** mens trin 4-5 mangler. *Anbefaling:* "Strøm laver magnetisme. Det usynlige mønster rundt om ledningen hedder et magnetfelt." Intet på skærmen lover mere (sådan gjorde Lys det i sin PR 1).
4. **Eget spor?** *Anbefaling:* ja, med `docs/lige-nu/strom.md` og `docs/plan-strom.md`, for Lys og farver er hel og venter på prøven.
5. **Teksten til verdenen i menuen** (`js/skaerme.js`): "Batteriet i din telefon, og lyset, der røber, hvad ting er lavet af". *Anbefaling:* først ændret i PR 2, når delen kan holde det, den lover.

## Prompten
> Spor Strøm og magneter, PR 1 "Ørsteds bord". Navngiv chatten "Strøm og magneter · PR 1: Ørsteds bord". Ny gren `claude/strom-1` fra main. Opus, xhigh. Svarene på valgene øverst i docs/prompt-strom-1.md gives af orkestratoren.
>
> **Læs:** docs/drejebog-strom.md (hele, 9 KB), docs/fakta-strom-og-lys.md afsnit 2-4 og 10, docs/retning.md, docs/stilguide.md, docs/tjeklister/d-ny-del.md, docs/plan-lys.md kun tabellen og valg 1-5 (samme slags del, bygget lige før), og docs/kode/lys.md kun de første fire punkter. Se i `js/lys.js` og `js/lys/bord.js`, hvordan en del i Elektricitet er sat op (turens `DEL`, trækkene med `FANG` og `MÅL`, `sted()` og `pasInd()`), med `grep`. Elektron-kæden og den halvgennemsigtige ledning står i `js/batteri.js` (søg efter `ledningMat` og `elektronHop`): Genbrug udseendet, ret ikke filen.
>
> **Du ejer:** `js/strom.js`, `js/strom/`, `js/data/strom.js`, `js/data/forloeb/strom.js`, `#strom` i `index.html` og `style.css`, `tests/strom.mjs`, `tests/vaerktoejer/strom.mjs`, docs/plan-strom.md, docs/lige-nu/strom.md og docs/kode/strom.md. **I de fælles filer** kun dine egne linjer: `js/skaerme.js` (efter `lys`, `status: 'prøve'`), `js/main.js`, `js/data/ordbog.js`, menukortet og hjælpen. **Rør ikke** `js/lys.js`, `js/lys/`, `js/batteri.js` og de filer, orkestratoren siger, at andre sessioner har.
>
> **Byg (drejebogens afsnit 2, 3 og 5):**
> 1. **Ørsteds bord i 3D:** træbordet i det mørke rum, to messingstativer med kobbertråden, kompasnålen under den, batteriet og afbryderen. Elektron-kæden løber i tråden, når strømmen er tændt, og vender, når batteriet vendes.
> 2. **Fysikken i en fil uden Three.js** (`js/data/strom.js`, testes i Node): trådens felt μ₀I/(2πr) og Jordens vandrette felt på 16,8 µT lagt sammen som vektorer. Nålen svinger og falder til ro som en dæmpet svingning. 1,7 A og 2 cm giver 45°, og vender batteriet, drejer den den anden vej. På tværs af tråden sker der intet ved svag strøm.
> 3. **Turen "Nålen og spolen", trin 1-3:** trin 1 (tænd: nålen drejer), trin 2 (vend batteriet) og trin 3 (træk nålen en tur rundt om ledningen, så den efterlader små nåle i ringe). I trin 3 drejer kameraet, så man ser langs tråden, og de små nåle viser kun trådens eget felt ("Ærligt talt": Jordens træk er slukket). Så opsamlingen (valg 3).
> 4. **Laboratoriet, lille udgave:** bordet "Nålen" med skyderen "Strøm" og kontakten "Magnetfelt", og i højre panel to tal (strømmen og nålens udslag) og to spørgsmål: "Hvordan ved vi det?" (Ørsted 1820) og "Hvorfor drejer nålen ikke helt på tværs?".
> 5. **Ordene:** `magnetfelt` findes allerede i Ordbogen (fra Under isen) og skal bruges, ikke skrives igen. "Strøm" mangler. Teksterne med fakta gennem `/faktatjek`.
>
> **Det første wow i PR 1:** Kontakten klikker, elektronerne løber, og den tunge nål svinger ud, uden at noget rører den. Nummer to: ringene af små nåle, der bliver stående i luften om tråden. Tag billeder før og efter, og forbedr det mindst én gang (stilguiden C1). Skyggen, gløden og svinget skal give nålen vægt.
>
> **Test:** 5-10 tjek i `tests/strom.mjs`: vinklerne (45° ved 1,7 A og 2 cm, fortegnet når batteriet vendes, 0° ved slukket strøm), turens tre trin med mus og finger, ringene i trin 3, og at navnene står inden for scenen på telefonen. Skærmbilleder på pc, tablet begge veje og telefon begge veje. `node tests/koer-alle.mjs --ændret`.
>
> Så dokumenterne, et nyt punkt i docs/ikke-afproevet.md (højst ca. 10 i alt), PR og merge. Skriv prompten til PR 2 i docs/plan-strom.md. Bliver sessionen for stor (ca. 250.000 tokens), så del efter trin 2, og push.
