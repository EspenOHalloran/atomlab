# Prompt: Skyggerne fra isblokkene længere væk på Enceladus og Titan

**Lavet 23. december 2026** (Enceladus i PR #855, Titan i PR'en "Titans sten og skygger").

*Skrevet 23. december 2026 af Småting · Testrettelser (del 2 af punkt 6 "Småt" i [koereplan.md](../koereplan.md), brugerens go 23. december 2026). Spor: Småting. Model: Opus, effort: xhigh. Én PR, gren `claude/smaat-isblokke-2` fra `main`. Prøvelistens nummer: **47**. Intet af det her er bygget endnu, og der er ikke taget før-billeder.*

**Navngiv chatten:** "Småting · Isblokkenes skygger".

## Opgaven
I "Stå på månerne" kaster isblokke længere væk end ca. 10 m på Enceladus og sten længere væk end ca. 4 m på Titan ingen skygge. Det er rettet på Europa (#746). Ret det samme på de to andre, hvor det er fysisk rigtigt. Skyggerne må ikke hoppe eller glide, når tiden går, og ydelsen på Iris Xe og Tab A11 må ikke blive mærkbart dårligere.

## Læs kun
Dette, [lige-nu/smaating.md](../lige-nu/smaating.md), afsnittet "Blokkene og stenene (3D)" i [kode/maaner-jorden.md](../kode/maaner-jorden.md) (punkterne fra "Skyggekortet"), afsnittet "Europas skygger, sidste forsøg" i [erfaringer/staa-paa-maaner-skygger.md](../erfaringer/staa-paa-maaner-skygger.md), tjekliste E (de sidste linjer om skyggekort) og F. I `js/maaner/blokke.js`: linje 214-257 (skyggens vertex-shader), 430-600 (kortet og nettene) og 757-841 (`opdater`).

## Det, der er fundet (læst i koden 23. december 2026, ikke afprøvet)
- **Årsagen:** Kortet har to felter side om side (Enceladus ±58 og ±12 m, Titan ±22 og ±5 m). `renderer.autoClear` tømmer hele kortet, når det nære felt tegnes, så det store er tomt. Kun Europa (`B.halv`) slår det fra (`if (B.halv) renderer.autoClear = false;` i `opdater`).
- **Prisen er sandsynligvis næsten nul:** Det store felt tegnes allerede i dag og slettes bagefter, og landskabets shader læser det allerede uden for det nære felt. Der kommer altså ingen nye opslag og ingen flere tegninger. Skal måles alligevel.
- **Enceladus skal have mere end den ene linje:** Hjørnerne følges langs strålen ned til den ujævne jord (`jordStraale`), og så springer lange skygger med ▶, når et hjørne går fra en bakketop til dalen bagved (Europa: 35.182 pixel vendte på 40 billeder mod 171 bagefter). Brug Europas formel (højden lige under hjørnet, `skyggeVertex(R, true)`). Den gør også arbejdet pr. hjørne mindre (ét opslag i højderne i stedet for tre).
- **Forslag:** Skil de to ting ad i `BLOKKE`: et nyt flag (fx `fast: true` på Europa og Enceladus) til formlen, og `autoClear` slået fra for alle tre. `halv` (den bløde, lysere skygge langt fra blokken) bliver kun på Europa: Enceladus' skygger tæt på er godkendt, som de er, og Solen er kun 0,055° bred dér, så skarpe skygger er rigtige. Landskabets shader på Europa bruger 16 billeder (loftet). Enceladus bruger 15, så `halv` ville lige akkurat kunne være der.
- **Formerne i skyggekortet:** Europa tegner skyggen med den groveste form (80 trekanter), fordi den er blød. På Enceladus er skyggen skarp, så den grove form kan ses som kanter tæt på. Behold de former, stenene har på skærmen (som nu), og se efter flossede kanter med ▶.
- **Titan:** Kortet ses lige oppefra (`L` = op, ikke mod Solen). Det er altså ikke en kastet skygge, men en blød, mørk plet under og om stenen, fordi lyset fra den tætte dis ikke når ind under den. Den har ingen retning og ændrer sig ikke med klokken, så den er fysisk rigtig i spredt lys, og den kan ikke hoppe med ▶. I dag stopper den bare 4 m ude, mens stenene ligger ud til 14 m. Dér er rettelsen kun `autoClear`: `jordStraale` giver med `L` = op det samme som højden lige under hjørnet. **Lav ikke skarpe skygger mod Solen på Titan.** Se på billederne, om pletterne i 4-14 m gør noget godt (stenene er 4-15 cm). Gør de ikke, så lad Titan være, og skriv hvorfor.

## Sådan gøres det
1. `git fetch origin`, og se efter i `origin/main`, om det er lavet. Start en server: `python3 -m http.server 8765`.
2. **Før-billeder** med vagten, før koden ændres (i baggrunden, vent på "klar"): `node tests/vaerktoejer/maane-vagt.mjs 9001 pc enceladus` og `… 9002 pc titan` (én ad gangen, hvis maskinen er presset). Skud: Enceladus kl. 10 (ankomsten, Solen ca. 23° oppe) og i lav sol (fx kl. 6,5 og 17), med Solen i ryggen, på tværs og i modlys, vinkel ca. −10. Solen er aldrig over ca. 26° oppe dér. Titan fra kanten kl. 18 og fra stranden, skråt ned.
3. **Mål før:** `FULD_GRAFIK=1 MAANE=enceladus HVILKE=jord node tests/vaerktoejer/skygge-tidsbillede.mjs 60 40 8` (`vend` og `størst`) og ydelsen: `node tests/vaerktoejer/maane-tid.mjs pc enceladus,titan` og `tablet`. Mål en udgave ad gangen eller skiftevis, aldrig to browsere samtidig. En git worktree af `main` på en anden port (`ADRESSE=…`) gør det let at skifte.
4. Ret koden. `curl -s -X POST http://127.0.0.1:9001/igen` henter den igen.
5. **Facit for længden på Enceladus:** Byt `blokSkygge(vRel, 0.01)` i landskabets shader ud med `blokSkyggeP(vRel, 0.1)` med `js` i vagten (nøjagtigt i 3D, ±30 m; `__isMat` er materialet; `blokSkyggeP` kræver `#define BLOK_STEN` før blokkenes GLSL), og hold billederne op mod hinanden.
6. Mål igen (samme klokker og retninger), og **se på billederne** før og efter. Tablet har ingen blokke i 3D (`BLOKKE_TRIN`), så dér skal intet ændre sig: Tjek det med ét billede.
7. **Testen** (`tests/maaner-staa.mjs` ca. linje 196): Europa tjekker, at begge felter har skygge (`skyggeFelter()`). Den læser farverne, og på Enceladus og Titan skrives der ingen farve (`colorWrite: false`), så dér skal der en anden vej til, fx samme udsnit over 12 m væk med `uBlokke` 1 og 0. Tjekket skal først fejle uden rettelsen.
8. `/faerdig`: `kode/maaner-jorden.md` ("Det store felt var tomt" og "Skyggen på jorden springer ikke"), erfaringen, punktet "Sten langt væk kaster ingen skygge" i [Åbne punkter](../lige-nu/aabne-punkter.md) (til arkivet), "Ærligt talt" kun hvis noget nyt er snyd, punkt 6 i køreplanen og nr. 47 i prøvelisten (hvad brugeren skal kigge efter på Iris Xe og RTX).

## Rør ikke
`js/lys.js`, `js/data/lys.js`, `tests/lys.mjs`, `js/vaerksted.js`, `tests/opdagelser.mjs`, `js/data/sider/overblik.js`, `js/kosmos/rumtid.js` og Opdagelserne, mens Lys 4b og Newton N5 kører. Rør heller ikke Europas skygger (orkestratoren har besluttet: ikke flere rettelser, før brugeren har set dem).

Startet af orkestratoren: Send en kort besked med `send_message` (session_01VDmQu9qGH87rKb47HrmqTa), når du venter på svar, og når den er merget. PR og merge i to adskilte kald med `gh api` (REST).
