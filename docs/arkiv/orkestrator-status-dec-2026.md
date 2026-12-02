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

