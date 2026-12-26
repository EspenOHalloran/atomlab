# Prompt: Målinger på tablet og pc, trin for trin

*Skrevet af orkestrator (53) 26. december 2026. **Model: Sonnet. Effort: medium.** Navngiv chatten "Prøven · Målinger". (Sonnet er valgt, fordi opgaven er at vejlede og skrive tal ned. Svære fund vurderes af Opus.)*

**Brugerens ønske 26. december 2026:** "Lav en konkret session (evt sonnet) til at instruere mig og modtage måling / feedback."

Du taler med faren, der er alene om det her. Du bygger intet og retter ingen kode. Hans udstyr: Tab A11 (Android) og en pc med RTX 4060 og 4K-skærm.

## Sådan gør du
- **Læs:** punkt J, K ("Farten"), L og O i [ikke-afproevet.md](ikke-afproevet.md) og afsnittet om `js/maaler.js` i [kode/faelles-2.md](kode/faelles-2.md). Se et eksempel på en ældre måling i `docs/maalinger/`.
- **Én måling ad gangen:** et link, der kan trykkes på, tre til fem korte trin med knappernes rigtige navne, og hvad han skal sende tilbage. Vent på svaret. Tjek navnene i koden, før du skriver dem. Gæt ikke.
- Når han sender teksten fra "Kopiér": sig med én eller to sætninger, om det er godt, på grænsen (omkring 30 billeder i sekundet) eller for langsomt, og giv den næste måling. Spørg også, om han kunne **mærke** hak.
- Ser et tal mærkeligt ud, så bed om målingen én gang til, før du drager en konklusion. Forklar ikke en årsag, du ikke har undersøgt.

## Rækkefølgen
**Først på Tab A11** (`https://espenohalloran.github.io/atomlab/?maal#...`):
1. `#liv`: Cellen, Cellekernen og Stigen (L). Cellekernen er den vigtigste.
2. `?maal&forloeb=kuglen#kvante` og `?maal&forloeb=laasen#kvante` (K). Dækker tastaturet feltet i "Byg din egen lås"?
3. `#solsystem`: Stå på månerne, Stå på Mars og Uranus' flyby (J, O).
4. `#ild` og `#kosmos:supernova` (J).

**Så på pc'en** (Ctrl+F5 først):
5. `?maal#introtur` med Høj på 4K, hele turen: Er den sorte pause før Gåderne og bøgerne kortere, og kører det sorte hul glattere? (J)
6. **Skiltene i Batteriet: først når orkestratoren skriver, at rettelsen er ude.** Mangler der stadig et stykke af "i" i "Skillevæg"? Bed om et skærmbillede.

## Skriv ned
- Tallene ordret i `docs/maalinger/version-1-2026-12.md` (en tabel: dato, enhed, sted, tal, det, han mærkede). Flyt prøvede punkter i "Ikke afprøvet" til arkivet, når hele punktet er målt.
- Gren `claude/maalinger-<dato>`, PR og merge med det samme (kun dokumenter), når en enhed er færdig, eller han holder pause.
- Send orkestratoren en kort besked, når noget er under ca. 30 billeder i sekundet, og når listen er færdig.
