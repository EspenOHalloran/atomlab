# Prompt: Volt og ampere PR 1 (bordet, volt og ampere)

*Skrevet 30. december 2026 af sessionen, der skrev [drejebogen](drejebog-volt.md). **Jeres go: "Ja, byg første del" (30. december 2026), efter 31. december kl. 22. Alle fem svar står i drejebogens "Jeres svar".** Ny session, ny gren `claude/volt-1` fra main, Opus, xhigh (ny del, hvor udseendet er halvdelen af opgaven).*

> Spor Strøm og magneter, "Volt og ampere" PR 1. Navngiv chatten "Volt · PR 1: Bordet, volt og ampere". Ny gren `claude/volt-1` fra main. Opus, xhigh. Tjek først `git log origin/main`, `git branch -r` og åbne PR'er, om nogen er i gang.
>
> **Læs:** docs/drejebog-volt.md (hele, også "Jeres svar"), docs/fakta-volt-og-ampere.md afsnit 1-2, docs/lige-nu/strom.md, docs/stilguide.md A-C, docs/tjeklister/d-ny-del.md og docs/erfaringer/blender.md. I docs/kode/strom.md kun punkterne om `faelles.js`, `kilde.js`, `hent-bord.js` og `bord-blender.js`. Se med `grep` i `js/strom.js`, hvordan delen er sat op (`DEL`, `ting`, `navneNu`, `sted`, `FANG`). Læs ikke andre lange filer hele.
>
> **Du ejer:** `js/volt.js`, `js/volt/`, `js/data/volt.js`, `js/data/forloeb/volt.js`, `billeder/volt/`, `#volt` i `index.html` og `style.css`, `tests/volt.mjs`, docs/plan-volt.md og docs/kode/volt.md. **I fælles filer** kun dine egne linjer: `js/skaerme.js` (først i Elektricitet, `status: 'prøve'`), `js/main.js`, `js/data/ordbog.js`, menukortet og hjælpen. **Rør ikke** `js/strom.js`, `js/strom/`, `js/batteri.js` og `js/lys/`: Genbrug ved at importere, og flyt kun noget til et fælles modul, hvis det er nødvendigt.
>
> **Byg (drejebogens afsnit 4, 5 og 8):**
> 1. **Fysikken uden Three.js** (`js/data/volt.js`): `volt(antal)`, lampens ampere, watt og temperatur (tabellen i faktafilens afsnit 2), kugler i sekundet (6,2 pr. ampere) og Ohms lov til PR 2.
> 2. **Bordet fra Blender** (`billeder/volt/lav_bord.py` med `billeder/blender_faelles.py`): batterirøret med plads til fire AA, tre løse batterier, pærens fatning og stativ, de to messingringe og bordet. Højst 0,6 MB på tabletten, med "Henter …" og en enkel nødløsning efter 6 sekunder. Hent modulet inde i `lavHentModel`.
> 3. **I koden:** ledningen med elektronerne, den hvide pil, der vokser et stykke pr. batteri, og glødetråden, hvis farve og lys følger temperaturen (1.500 til 2.700 K).
> 4. **Turen, trin 1 og 2** med teksterne fra drejebogen, `om`, gættet i trin 2 og ringen, der viser "?", til man har trykket. Slutningen er foreløbig: "Volt er, hvor hårdt der skubbes. Ampere er, hvor mange elektroner der kommer forbi hvert sekund." Intet på skærmen lover mere.
> 5. **Et lille laboratorium:** batterierne og ringene kan bruges frit, og panelet viser ampere.
> 6. **Billedet til Ture-kortet** (`billeder/ture/volt.jpg`), og `ANTAL_TURE` i `tests/karrusel.mjs`.
>
> **Det første wow:** Rummet er næsten sort, og for hvert batteri vokser lyset frem over messing, glas og træ. Tag billeder før og efter, og forbedr det mindst én gang. Se på det i 1280×800 og 844×390.
>
> **Pas på:** Lampen følger ikke Ohms lov, så skriv ikke ohm i PR 1. Tallene står stille (`sætLevende`). Kuglerne i ringen skal kunne tælles: ca. tre i sekundet ved 0,5 ampere. Linjen må ikke rulle på 844×390. Gættene er korte ("Mindre", "Det samme", "Nul"), så de står på én række.
>
> **Test:** 5-10 tjek i `tests/volt.mjs`: tallene for 1-4 batterier, trin 1 og 2 med mus og finger, at gættets svar ikke kan ses, før man har gættet, bordet med filen holdt tilbage, og at ringe og skilte står inden for scenen på telefonen. `node tests/koer-alle.mjs --ændret`.
>
> **Til sidst:** `/faktatjek` på teksterne, docs/plan-volt.md (tabellen fra drejebogens afsnit 9 og valgene), docs/kode/volt.md, docs/kode.md, docs/lige-nu/strom.md, et punkt i docs/ikke-afproevet.md om, hvad brugeren skal se efter på Tab A11 (lyset, om det kører glat, og om kuglerne kan tælles), og prompten til PR 2. `/faerdig`, PR og merge. **PR 2 bygges først, når brugeren har set PR 1.**
