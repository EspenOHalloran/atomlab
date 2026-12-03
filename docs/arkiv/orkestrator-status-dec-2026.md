# Orkestratoren: status, december 2026 (arkiv)

*Flyttet fra [../orkestrator-status.md](../orkestrator-status.md) 2. december 2026.*

## Fra prøven 1. december 2026 (lavet samme aften)
Svarene står i [proeven-svar-2026-12.md](proeven-svar-2026-12.md). Alle tre rettelser er lavet og merget 1. december 2026:
1. **Kvantefysik trin 5 ("Måleren"):** PR #535. Så-teksten siger nu hvorfor (én bred bunke, ikke to, som E7 siger).
2. **Ild trin 3:** PR #536. Fire bytter, ét ad gangen, med gul ring og "Se det igen". Knaldgassen efterset uden ændringer.
3. **Rømer:** PR #537. Status fra "prøve" til færdig.
- **Venter på jeres go:** Et link i knaldgassen "Tag 'Hvad brænder egentlig?' først" (kræver en lille ændring i `js/gaa.js` eller `js/forloeb.js`, se `docs/lige-nu/molekyler.md`). Kvantefysik forløb 2-3 og Ild 2 må planlægges, når I siger go.
- **Nyt rødt:** `venus` fejler ét tjek (3,08° pr. døgn), også alene (under Åbne punkter, sporet Solsystemet).
- Beskeder fra arbejdssessioner kan blive afvist af tilladelserne: tjek altid PR'en med `gh api .../pulls/<n> --jq .merged`.



## Flyttet fra status 3. december 2026 (overdragelse fra den anden konto)
### Hvad kører, og hvad venter
- **Lavet 2.-3. december (alt merget):** venus-testen (#540), linket i knaldgassen (#542), planerne for Kvantefysik 2-3 (#541) og Ild 2 (#543), begge med jeres go til alle anbefalinger. Kvantefysik forløb 3 "Gennem bakken": B1 (#546) og B2 (#548), forløbet er færdigt (status prøve). Ild 2 "Flammens form og farve": PR 1 (#547) og PR 2 (#549), forløbet er færdigt (status prøve). Tallene i bakken: turen siger kun "i spillet", "Ærligt talt" har de nøjagtige (se faktatjek-bakken.md).
- **Jeres ønske 2. december kl. 18:10: start ikke flere byggesessioner.** Kvantefysik T1-T3 (forløb 2, [plan-kvante-forloeb-2-3.md](plan-kvante-forloeb-2-3.md) afsnit 8) venter derfor. Effort: I gav lov til xhigh, hvor det gavner (UI/UX, fakta, 3D), men xhigh koster ca. 15-27 $ pr. PR.
- **Jeres tre valg 3. december er lavet og merget:** (1) "Luk" i hjælpen virker nu i alle dele (#551, lytteren i `main.js`), (2) planen for Begyndelsen med jeres go til alle anbefalinger og byggeprompten ([plan-begyndelsen-lyn.md](plan-begyndelsen-lyn.md), #552), (3) prompten til Batteriet som tur ([prompt-batteri-tur.md](prompt-batteri-tur.md), nyt spor Batteriet, Opus xhigh, #552). **Venter på en ny session (start ikke uden jer):** Begyndelsen bygges (prompten i planen), Batteriet-planen (xhigh), Ild 3 "Sluk den!" plan først ([prompt-ild-3.md](prompt-ild-3.md)), Kvantefysik T1-T3.
- **Prøven med sønnen** (session_01VDmQu8a8upUS24RrRQtc4o, Sonnet, taler med jer direkte): tre punkter ét ad gangen, første er Batteriet. Den skriver svarene i `proeven-svar-2026-12.md` og melder til orkestratoren.
- **Åbne fund fra B20:** `docs/kode/tid.md` (ca. 20,4 KB) og `docs/kode/forloeb.md` (20,7 KB) er over 20 KB og skal deles op efter emne (Småting). "Massen bliver til energi" står stadig i Ordbogen og i Einsteins opslag (under Åbne punkter). Tjek `git log origin/main` og `list_events` (kinds result) ved hvert tjek, for en "færdig"-besked kan blive afvist af tilladelserne, og tjek fra `send_later` kan komme timer for sent.
- **Ved tvivl vælger orkestratoren selv** (jeres go 29. november): følg sessionens anbefaling, medmindre den bryder CLAUDE.md, DESIGN.md, stilguiden eller fakta, og skriv "valgt af orkestratoren <dato>, kan ændres af jer". Ingen nye dele, spor eller regler uden jer. Kvalitet er det vigtigste.
- Ved 5-timers-grænsen: "Fortsæt, hvor du slap." efter nulstillingen. `send_later` virker (ét tjek ad gangen, 60 min), `create_trigger` med cron gør ikke.
- **Køen (jeres go 28. november, "bare kør det med dine anbefalinger"):** Er tom. Kun SF3 (Batteriets spændingsfald, [plan-batteri-spaendingsfald.md](plan-batteri-spaendingsfald.md)) og Mørkt stof MS1-MS4 venter, og de venter på prøven med sønnen. Hver session får ønsket "Fra rettelse til regel" og "Mindre på skærmen" (DESIGN.md) med.
- Tjek BepiColombo efter 10. december (Småting). Ydelse (#502, #503) venter på jeres måling på Tab A11.

### Fra prøven 1. december 2026
De tre rettelser er merget (#535-#538). Detaljerne står i [arkiv/orkestrator-status-dec-2026.md](arkiv/orkestrator-status-dec-2026.md). Beskeder fra arbejdssessioner kan blive afvist af tilladelserne: tjek altid PR'en med `gh api .../pulls/<n> --jq .merged`.

