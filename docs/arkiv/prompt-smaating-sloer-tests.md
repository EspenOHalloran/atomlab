# Prompt: Småting · Slør og fire tests (fortsættelse)

**Brugt og færdig 24. december 2026.** Mistanken om `aarstider-forloeb` var forkert, se [tests under belastning](../erfaringer/tests-under-belastning.md).

*Skrevet 24. december 2026 af den session, der startede opgaven. Den stoppede, fordi samtalen var over 200.000 tokens og havde stået stille i over en time (orkestratorens besked). Grenen er `claude/smaating-sloer-tests` fra `origin/main` (7b6cf4ae). Der er ingen PR.*

## Opgaven (fra orkestratoren)
Spor: Småting. Kendte fejl fra [aabne-punkter.md](../lige-nu/aabne-punkter.md). Én PR.
1. **Slutkortets slør når ikke helt ud til kanten** (`.færdig-lag` i `style.css`). Ret det ét sted for alle ture, og se det efter på pc, tablet og telefon med lys jord (fx Ceres eller Mars) og én tur uden for Solsystemet.
2. **Fire tests, der fejlede sammen med andre og bestod alene:** `stjerneovn`, `reaktor`, `aarstider-forloeb` og `lys` (tjekkene står nedenfor). Find årsagen til hver, før noget rettes. En rigtig fejl i programmet rettes i programmet. Er det testen, rettes testen, uden at tjekket bliver svagere eller springes over. Findes årsagen ikke efter et rimeligt forsøg, skrives det ærligt under punktet.

Til sidst rettes punkterne i `aabne-punkter.md`.

Fra opgaven: Læs [tests-under-belastning.md](../erfaringer/tests-under-belastning.md) og [tjekliste F](../tjeklister/f-tests.md), før tests rettes. Commit og push efter hvert delresultat. Kør aldrig `node tests/koer-alle.mjs --help` (den starter hele samlingen). Andre sessioner arbejdede samtidig med Curies bog (`js/bog.js`, `js/data/opdagelser*`, Opdagelsernes blok i `style.css`) og Mars (`js/solsystem/landskab.js`, `js/maaner`, `js/kosmos/mars.js`), så de filer røres ikke. PR og merge med `gh api` i to kald, og send orkestratoren besked, når det er merget.

## 1. Sløret: rettet i style.css, ikke set efter
- **Lavet:** Kun `.færdig-lag.tur-slut` (turenes kort) har nu sløret i et `::before` med `position: fixed; inset: 0` og `pointer-events: none`. Toplinjen ligger over sløret (`z-index: 5`), så den stadig er lys.
- **Hvorfor kun turene:** `visFærdig` i det frie spil (fx Lys, "Fire fald, fire farver") har panelerne stående ved siden af scenen. Et slør over hele skærmen ville gøre dem mørke.
- **Set før rettelsen:** Rammen ses tydeligt i Ild på 1280×800 (12 px bordplade i begge sider og forneden).
- **Efter rettelsen:** Billedværktøjet kørte uden fejl i Asteroidebæltet, Ild og det frie spil i fire størrelser. "Menu" i toplinjen ligger øverst, hvor man trykker. **Selve billederne er ikke set.** De lå i sessionens kladdemappe, så de skal tages igen.
- **Mangler:** Se billederne, også med en lys jord (`tilSlutNu` springer til slutkortet fra trin 1, så det er ikke sikkert, at Ceres er i billedet). Prøv en bog i Opdagelserne: `bog` i værktøjet starter ikke turen. `tests/opdagelser.mjs` linje 1200 viser vejen (`&forloebstart`, `åbn('huygens')`, `.bog-begynd`). Intet nyt tjek er skrevet, og `--ændret` er ikke kørt.
- **Værktøjet:** `node tests/vaerktoejer/sloer-billeder.mjs <udmappe> [asteroider,ild,bog,fri]` (server på port 8765).

## 2. De fire tests: kun læst i koden
Ingen af dem er genskabt eller rettet. Det her er mistanker, ikke fundne årsager.

- **`stjerneovn`, "glimt: lampen findes fra start og er slukket"** (`ringe: 1`, linje 74): Testen spoler 3 s og læser så. En tilfældig fusion sender en ring på 1,3 s (`js/fusion.js` linje 1079), den store i øjeblikket en på 2,6 s (linje 1160). Sker den sidst i de 3 s, løber ringen endnu. Det passer med `ringe: 1`. Idé: Spol i små skridt i samme kald, til `energi()` har stået stille længere end den længste ring, og kræv så stadig 0 ringe og styrke 0. Så fanges en lampe, der hænger.
- **`reaktor`, "glimtene i kædereaktionen"** (linje 232): De målte tal fra 24. december er ikke gemt. Før rettelsen 23. december var `mest` 10,4 (grænsen er 8). Målingen skjuler alt andet end brændslet, men ikke lampen (`lysVedSpaltning`, linje 949), som står 1,1 foran en kerne. Et overslag i hånden giver ca. 9-10 på den nærmeste kerne, og lampens farve trækker blå/rød ned mod grænsen 0,2. Prøv det ved at tænde lampen lige før målingen. Idé: Mål med lampen slukket og de gamle grænser, og mål også med den tændt.
- **`aarstider-forloeb`, "danmark: knappen går tæt på barnet, og et tryk på barnet går ud igen"** (linje 128): `vedOp` i `js/kosmos/staa-i-danmark-scene.js` linje 174 afviser et tryk, der varer over 500 ms (`timeStamp`). `page.mouse.click` sender ned og op hver for sig, så med langsomme billeder kan der gå mere end 500 ms. Prøv det med en lytter på `pointerdown`, der optager siden i 600 ms. Er det grunden, kan ned og op sendes samtidig med CDP, så det stadig er et rigtigt tryk. Fejlbeskeden skriver kun `navn`, så lad den skrive alle dele.
- **`lys`, "et valg i venstre panel eller et skærmskift … rydder op"** (linje 491): Testen skifter til `#system` og venter fast 900 ms. `visSkærm` i `js/main.js` lader den gamle skærm stå, mens den nye hentes, og kalder først `stop()` bagefter. Tager hentningen over 900 ms, er `dyk()` ikke null endnu. Prøv det ved at forsinke `js/system.js` med `page.route`. Idé: Vent på `atomlabTest.aktiv() === 'system'`, og læs i samme kald.

## 3. Åbne punkter
`docs/lige-nu/aabne-punkter.md` er ikke rettet. Punkterne om sløret, `stjerneovn`, `aarstider-forloeb`, `lys` og `reaktor` (i linjen "Set én eller to gange under belastning") står der stadig. Sporets fil `docs/lige-nu/smaating.md` er heller ikke rettet.
