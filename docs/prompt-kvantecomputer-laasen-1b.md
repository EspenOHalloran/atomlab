# Prompt: Låsen L1b (de færdige modeller, scenen og turens trin 1-3)

*Skrevet 25. december 2026 af L1-sessionen, der standsede efter skitsen på grund af samtalens størrelse. Spor: Kvantefysik. **Model: Opus. Effort: høj.** Fortsæt på grenen `claude/laasen-l1` (ikke en ny). Én PR for L1 og L1b.*

Navngiv chatten "Kvantefysik · Låsen L1b: scenen og trin 1-3". Opgaven og reglerne er [L1's prompt](prompt-kvantecomputer-laasen-1.md). Merge først `origin/main` ind.

## Lavet på grenen (ikke merget)
- **Skitsen:** `billeder/kvante/lav_laas.py` og arket `docs/blender-proeve/laasen-skitse.jpg` (tre vinkler). **Vent på orkestratorens svar på den, før de færdige filer laves.** `skitse <mappe> --hurtig` tager 25 sekunder, den fulde ca. 160 (kør den i baggrunden).
- **`js/data/laas.js`:** primtal, forsøg, find de to primtal, rytmen (trin 4) og RSA med små tal (L2), og udkast til mærker, skilt og panel. Prøvet i Node i hånden (391 = 17 · 23 i 7 forsøg, rytmerne 6, 4, 12, 60 og 72, 61 · 53 giver 2753, 65 bliver til 2790 og tilbage). **Testen er ikke skrevet, og teksterne er ikke faktatjekket.**

## Mangler
1. **`del_model` i `lav_laas.py`** efter `del_model` i `lav_kasse.py` og `lav_baenk.py`: `laas.glb` og `laas-lille.glb` med tone og udsyn i hvert punkt (`DETALJE` 1 og 0,5). Bordet er tomt i det bagte lys, for alt kan flyttes: `lys` efter `del_lys` i `lav_baenk.py`, og en blød plet, der følger hver ting (ét `InstancedMesh`). Tabletten højst ca. 0,6 MB med træet og rummet (de fylder ca. 0,1).
2. **`js/kvante/laas-blender.js`** efter `baenk-blender.js` (`bagt`, `sætForm`, `rummet`, lampen fra `js/kvante/lampe.js`) og `lavHentModel` med `import()` inde i `hent`. En enkel nødløsning (`?simpel`).
3. **`js/kvante-laas.js` (`lavLåsDel`)** efter `js/kvante-kugle.js`: `start`, `stop`, `opdater`, `kamera`, `aktiv`, `startTur`, `testAdgang`. I `js/kvante.js`: scenen `laas` som `kugle` i K1 (`git show 91e5988c -- js/kvante.js index.html`), men kun med `?laas`: rækken `hidden`, ikke i `SCENER`, `FORLØB` eller `lavTurKnap` uden adressen. CSS-klassen på `#kvante` og `.kv-kun-laas`.
4. **`js/data/forloeb/kvante-laasen.js`** (`id: 'laasen-l1'`), test `tests/kvante-laas.mjs` (5-10 tjek), et billedværktøj, `/faktatjek`, `docs/kode/kvante-5.md`, arket, `/faerdig` og prompten til L2.

## Valgt undervejs (valgt af Claude, kan ændres af jer)
- **Trin 1:** Én knap ad gangen: *Læg tegningen i* (låget lukker, og låsen hænger åben i øskenen), *Smæk låsen* og *Træk i låsen* (den rasler, mærket "Sidder fast"). Så glider kassen gennem mørket forbi et net af lyspunkter, der tændes, når den passerer ("Alle kan se kassen"), til vennens bord (det samme bord sat ind igen). Nøglen drejer, og låget springer op. Først da er trinet færdigt. Låsens felt viser ikke et tal endnu.
- **Trin 2:** De to blokke trækkes sammen og klikker selv det sidste stykke (`FANG`). Låsens felt går fra "?" til 143.
- **Trin 3:** Hjulet har tolv flader (2 til 37). Et træk i hjulet eller *Næste primtal* drejer én flade og prøver den. Skiltet siger fx "391 : 7 = 55, og 6 til rest" og tæller forsøg. Ved 17 springer låsen op, og blokkene 17 og 23 kommer frem.
- **Kun kode:** tallene, tegningen i kassen (et billede fra et lærred), lyspunkterne, gløden og bevægelserne, for de skifter hele tiden.
- **Kernesætningen i L1** er kun den første halvdel ("Alle kan smække låsen, men kun den med nøglen kan åbne den"), for kvantecomputeren kommer først i trin 4-5. Den fulde og `opsamling` kommer i L2.
- **"Mange millioner år"** skrives med "de metoder, der er offentligt kendt" ([fælderne](erfaringer/fakta-faelder/kvantecomputer.md)).

## Mål i modellen
Delenes nulpunkter står øverst i `lav_laas.py`. Bøjlen: gruppen i (-0,29, 0,46, 0) på låsen, løftes 0,20 og drejes 2,2 om y, når låsen er åben. På kassen er låsen skaleret 0,62 og hænger som `på` i `del_skitse`. Kassen står 0,12 oppe (fødderne). Fladen i hjulets vindue peger 22 grader opad (`VIP`), og akslen er i højden 1,06 (`HJUL_Y`). Låget er åbent ved ca. -1,75 om x.
