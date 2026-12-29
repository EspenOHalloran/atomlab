# Prompt: Triton ved Neptun, del 2 (koden, teksterne og PR'en)

*Skrevet 29. december 2026 af sessionen, der lavede del 1. Spor: Solsystemet. Gren: `claude/triton` (fortsæt på den, én PR). Model: Opus, effort høj. Brugerens go: 29. december 2026 "Start dem nu" (Triton og Iapetus, selv om der er lukket for nye emner til version 1).*

## Kopiér denne tekst til den nye session
Du er startet af orkestratoren (session_01VDmQu7YTfvpa7t68UPyDTT). Spor: Solsystemet · Triton ved Neptun, del 2. Hent og fortsæt på grenen `claude/triton`, og læs `docs/prompt-triton-del2.md`: Der står alt, der er besluttet, og hvad du skal læse. Byg det, og afslut med `/faktatjek`, `/faerdig`, PR og merge. Skriv kort til orkestratoren, når du er i tvivl, og når det er merget.

## Lavet i del 1 (pushet til grenen, ikke merget)
- **Uranus' ikon** er et rundt, lyseblåt SVG i `js/kosmos/uranus.js` (hjertet er væk). `js/faenomenskaerm.js` og `js/rejseskilt.js` sætter ikoner ind med `innerHTML`. Set på pc, tablet og telefon.
- **Kortet:** `billeder/solsystem/lav_triton.py`, `triton-4k.jpg` (598 KB), `triton-2k.jpg` (213 KB) og `triton-tone.png` (13 KB), og linjen i `KILDER.md`.
- **Tallene:** `js/data/maaner-neptun.js` (`MÅNER` med Triton, `SMÅ` tom, `TONE_SKALA`, `GEJSERE`, `GEJSER_HØJDE`, `GEJSER_SKY`). `pol` virker med `pol(måne, dato)` fra `isgiganter.js` og passer med JPL Horizons inden for 0,02°. To tjek i `tests/isgiganter.mjs`. Filen bruges ikke i programmet endnu.
- **Fakta med kilder:** [del6b-triton.md](../fakta-solsystemet/del6b-triton.md). Teksterne kan skrives ud fra den uden nye opslag.

## Rammer
- **Ikke med:** landing på Triton, nye ture, nyt om Uranus' måner. Uranus skal virke som før.
- **Må ikke rettes:** `js/kosmos/saturn.js`, `js/data/sider/saturn.js`, Saturns datafiler, `js/solsystem/maane.js`, `maane-form.js`, `lav_saturn_former.py` og `lav_maaner.py` (Iapetus-sessionen, gren `claude/iapetus`), og introturen, "Stå på månerne", Mars og `js/liv/`. Andre fælles filer i `js/solsystem/` end `isgigant.js`: spørg orkestratoren først.
- Kun Triton (Neptuns 15 andre måner er ikke med, og siden siger det).

## Læs
`js/solsystem/isgigant.js` (hele, 59 KB), `js/kosmos/neptun.js`, `js/data/sider/neptun.js`, `js/data/sider/uranus.js` fra "UN4: månerne", [kode/isgiganter.md](../kode/isgiganter.md) fra UN4, [del6b-triton.md](../fakta-solsystemet/del6b-triton.md), tjekliste B og E (kameraet) og `erfaringer/fakta-faelder/solsystemet.md`.

## Koden: det, der er fast til Uranus i `isgigant.js`
1. `MÅNEDATA` får `neptun`, og `js/kosmos/neptun.js` får `måner: 'neptun'` og `måneTekster`.
2. **Træet:** "De fem store måner i deres baner" og "Små måner" er skrevet fast. Gør titlen og underteksten til noget, `cfg` giver (Neptun: "Månerne"/"Tritons bane"), og vis kun "Små måner", når `SMÅ` ikke er tom.
3. **Banens plan:** `baneG` ligger i `planetG` med `rotation.x`. Har månen `pol`, skal `baneG.quaternion` i stedet pege y-aksen mod Tritons pol i `planetG`'s retninger. (`fokusPå` og `iSkygge` bruger `baneG.rotation`, som følger med.)
4. **Retningen:** `vinkelVed` bruger `P.retning`. Brug `m.retning ?? P.retning`. `solVinkel` regnes i ækvatorplanet: For Triton skal den regnes i banens plan. `krop.rotation.y = vinkel + π` passer også til Triton (længde 0° mod Neptun, og 90° Ø er forrest i banen).
5. **Kortet:** `hentKort` bruger `<id>-1440.jpg`. Brug `m.kort` (4k kun på pc, ellers 2k) og `sætTone` med `TONE_SKALA` (hentes som `io-tone.jpg` i `jupiter.js`: `{ farve: false }`).
6. **Tests:** `kameraVed().længde` regner i `planetG`. Den skal bruge banens plan.
7. **`planet.js`:** `måner: 1` giver `MAANER = 1` sammen med Neptuns vejr og pletter (ny kombination af defines): se efter en shaderfejl. Tritons skygge rammer kun Neptun omkring 2046, så den må gerne udelades, hvis det sparer.

## Det, man ser
- **"Tritons bane"** (`maaner`): Neptun og hele banen (354.760 km, 14 Neptun-radier) set ca. 30° over ækvator fra Solens side, gerne fra **nord**, så Neptun drejer mod uret og Triton med uret. Solen står 19° mod syd, så dagsiden ses også derfra. Prøv med billeder (15-45°). **To pile i scenen** (stilguiden B14 og B18): en buet pil om Neptun i drejningens retning og en på Tritons bane den anden vej, i to farver, med små skilte ("Neptun drejer" og "Triton kredser"). De ses kun her (tones som `fSmå`), og de regnes af `P.retning` og `m.retning`, så de ikke kan vise forkert. En omgang tager 1.128 s i programmet og 56 s med ⏩.
- **"Triton"** (besøget): Kameraet skal se den halvdel, Voyager 2 så godt (længde ca. 60° V til 80° Ø, bedst 0-30° Ø, bredde ca. 25° S), i sollys. Solen står 28,7° S nu, så det kan lade sig gøre i dag uden at skifte år. Solens længde på Triton afhænger af pladsen i banen, og `længde` i `TUR` duer ikke alene. Derfor: spol månernes ur **frem** (aldrig tilbage, for så ville Triton kredse den rigtige vej), mens kameraet flyver (som `drejTur` ved pletten, `rejse.fremdrift`), til Solens længde på Triton er ca. 35-50° fra den længde, kameraet ser. Formørkelser sker ikke nu (banens plan er 29° fra Solens retning).
- **Gejserne** (kun ved besøget og med kontakten "Neptun i 1989", `f1989`): Mahilani og Hili i **rigtig størrelse**: en tynd, mørk søjle 8 km op og en mørk, halvgennemsigtig sky, der driver 150 km mod vest i 8 km højde og toner ud (150 km er ca. 5 % af skiven, så den ses som en tynd streg). Bevægelsen bruger `dt`. To små navne ("Gejser: Mahilani"), som følger "Navne" og gemmes bag horisonten. Besøget slår kontakten til som `flyvPlet`. Kan de ikke ses ordentligt på en tablet, så gør dem hellere lidt mørkere end større, og sig det i "Ærligt talt". Ikke Blender: en tynd sky, der er styret af data (skriv grunden i PR'en).
- **Flybyen:** fra 4 til 6 stop (meldt til orkestratoren 29. december 2026, som kan sige nej): 5. "Den forkerte vej" (`maaner`) og 6. "Triton" (`triton`). Triton passer til sidst, for den var også den sidste klode, Voyager 2 besøgte. Kontakten "Neptun i 1989" er slået til fra stop 3.

## Udkast til teksterne (tjekket mod del 6b, tjek igen med `/faktatjek`)
- Stop 5, "Den forkerte vej": "Neptun drejer den ene vej, og Triton kredser den anden. Ingen anden stor måne i solsystemet gør det." Lige nu: "Pilene viser, hvilken vej de går. Prøv ⏩. Langt væk er Triton tegnet større, men banen har den rigtige størrelse og hældning."
- Stop 6, "Triton": "Triton var sandsynligvis en dværgplanet som Pluto, til Neptun fangede den. Voyager 2 fløj forbi i 1989 som den eneste." Lige nu: "De to mørke striber er gejsere, som Voyager 2 så i 1989. Ingen ved, om der er gejsere nu. Den grå del mod nord lå i mørke og er aldrig fotograferet."
- Tal på siden: Bredde ca. 2.700 km, En omgang ca. 5,9 døgn (baglæns), Fra Neptun ca. 354.800 km, Opdaget 1846 (William Lassell).
- Emner på Tritons side: "Hvorfor kredser den baglæns?" (indfanget, man ved ikke hvordan, lidt større end Pluto), "Gejsere på en af de koldeste kloder" (ca. −235 °C, 8 km op, forklaringen er omdiskuteret: Solens varme under isen eller varme indefra) og "Hvorfor er noget af den grå?" (nord i mørke i 1989, kun ca. 40 % set tæt på). Nørd: hældningen 157,3°, polen, Solens bredde 45° S i 1989 og 29° S nu, og at Triton langsomt kommer tættere på Neptun.
- "Ærligt talt": farverne er dæmpet, og det grønlige skær er fjernet. Pladsen i banen er tegnet, og gejsernes form er tegnet efter målene.
- **Ret** i `SIDE` i `js/data/sider/neptun.js`: "Triton er ikke med her endnu." skal væk, og `videre` får links til Tritons bane og Triton. Søg efter andre steder, der siger, at Neptun ingen måner har (`grep -rn "ingen måner\|Neptun" js/data`). `docs/ideer.md` linje 42 rettes også (Triton er lavet, Miranda er lavet).
- Nye fagord i `js/data/ordbog.js`, hvis de ikke er der: tjek "gejser", "dværgplanet" og "Kuiperbæltet".

## Tests og slut
5-10 nye tjek i `tests/isgiganter.mjs`: træet ved Neptun (linje 271 har rækkefølgen), 6 stop, at Tritons vinkel i banen går **den modsatte vej** af Neptuns drejning (målt i geometrien), hældningen 157°, at besøget viser længde 0-30° Ø i sollys, at gejserne kun ses med "Neptun i 1989", og at Uranus er uændret. Skærmbilleder: Neptun, Tritons bane og Triton på pc, tablet og telefon (`tests/vaerktoejer/isgiganter.mjs`). `/faerdig`: `kode/isgiganter.md`, `kode/testadgang`, erfaringer, `lige-nu/solsystemet.md` og et kort punkt til Tab A11 i `docs/ikke-afproevet.md`. Kald ikke farten i orden, før den er målt dér.
