# Prompt: Introens rester (spor Forløb)

*Skrevet af orkestrator (46) 25. december 2026 efter demoen ("Demo overstået. Gik super."). **Model: Opus. Effort: xhigh** (punkt 2 er en svær fejl i en shader). Titel: "Forløb · Introens rester".*

Læs `docs/lige-nu/forloeb.md`, `docs/kode/introtur.md`, tjekliste E og F og emnerne om introturen, shadere og tests i `docs/erfaringer/`.

**Du ejer:** `js/introtur.js`, `js/data/introtur.js`, `js/introlyd.js`, `js/gaader/skinne.js`, `js/kosmos/linse.js`, `tests/introtur.mjs` og `docs/lige-nu/forloeb.md`. **Rør ikke** `js/kvante*`, `js/opdagelser*`, `js/batteri*` og `js/liv*`, som andre sessioner arbejder i.

1. **Hent det, der ikke er merget:** `claude/introtur-rettelser` (testrettelsen b5a14bf0, arkene og 4K-værktøjet) og de to commits d845b469 og 8b567724 på `claude/introtur-4`. Koden er allerede på `main` (#1128 og #1129), så tag kun dokumenter, billeder, test og værktøj, og tjek, at `git diff origin/main -- js` er tom bagefter. Der er en konflikt i `docs/prompt-introtur-7.md`. `claude/introtur-4b-billeder` skal ikke med.
2. **Den lange sorte pause før Gåderne** (1.680 ms hos brugeren, shaderen med `uKameraVerden` i `js/kosmos/linse.js`) og bøgerne (548 ms). Find årsagen, og flyt arbejdet hen, hvor det ikke ses, fx ved at gøre shaderen klar under en tidligere scene. Se også på det sorte huls fart i 4K (42 billeder/s, opløsningen gik selv fra 1,00 til 0,85). Billedet må ikke blive synligt dårligere. Koster det kvalitet, så stop, og spørg orkestratoren.
3. **Flammen springes over**, hvis fanen er skjult i over 30 s, mens den bygges (`VENT_MAKS` i `js/introtur.js`). Tæl kun tid, mens fanen er synlig. Lav et tjek af det i testen.
4. **Testen `introtur` er ustabil:** Den kører sine fem dele samtidig (ca. ni 3D-sider på én gang). K1's session fik 26 af 26 i tre ud af tre kørsler på `main` med én del ad gangen, og det tog ca. 130-145 s, altså ikke længere end nu. Erstat `Promise.all` nederst i `tests/introtur.mjs` med delene efter hinanden, og kør den tre gange.
5. **Dokumenter:** Ret `docs/lige-nu/forloeb.md` (scenerne er merget, demoen gik super, og det forrige "Senest lavet" flyttes til historikken), og skriv målingen ind: RTX 4060 Laptop på batteri, Edge, 3840 × 2160, Høj, 25. december kl. 14.22: median 17 ms, gennemsnit 58 billeder/s, 95 % under 17 ms, 25 ryk over 50 ms, de store ved sceneskiftene. Brugerens ord: "Flammen kom, og musikken passede fint."

**Færdig:** `/faerdig`. Skriv ærligt, at farten på brugerens pc først er kendt, når brugeren har målt igen, og giv orkestratoren linket til målingen. Vent på orkestratorens besked om, at `main` er åben, før du laver PR og merger.
