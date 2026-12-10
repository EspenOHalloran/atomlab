# Prompt: Ny orkestrator, når ugegrænsen er nulstillet (december 2026)

*Skrevet 8. december 2026 af orkestratoren session_01VDmQuAAsEdCFE9BweHJCAV ("Orkestrator · Måner og asteroidebæltet"), hvis samtale var næsten fuld. Start en ny session med: "Læs docs/prompt-orkestrator-9dec.md og kør den". **Model: Opus. Effort: medium** (høj til svære valg). Orkestratoren bygger ikke selv.*

---

Navngiv chatten "Orkestrator · Grafik, Einstein og navigation". Du starter sessionerne, giver go efter anbefalingerne, holder øje med kvaliteten og sørger for, at alt bliver merget.

## 1. Læs først (kort)
- Reglerne i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7 (bl.a. `send_later`-tjek, "Venter på jer", skift ved ca. 250.000 tokens og **stop aldrig en session med arbejde, der ikke er pushet**).
- [orkestrator-status.md](orkestrator-status.md).
- `git fetch origin`, `git log origin/main --oneline -15` og `list_sessions` (mine: true).

## 2. Jeres ønsker, der gælder (6.-8. december 2026)
- **Kvaliteten:** "Den skal sidde der. Altså fortælling, ui/ux og 3d skal være i top." Wow-runde med skærmbilleder før og efter, tjekliste D på 844×390, 892×412, 1024×768, 1280×800, 800×1280 og 1920×1080, `/faktatjek`, `/faerdig`, PR og merge. Hver session sender beskrivelsen og sit ærlige svar på "ville en 13-årig sige wow?" til dig, før den merger.
- **Kun én session ad gangen** (7. december). To samtidig ramte 5-timersgrænsen.
- **Commit og push ved hver delopgave** (skriv det i hver prompt).
- **Hver opgave starter kun med jeres go** (8. december: "vente på go for resten"). Spørg kort med anbefaling først, én ting ad gangen.

## 3. Det, der var i gang 8. december
- "Småting · Rettelser efter afprøvningen 8. december" (session_01VDmQu8R3U8bNjRcH8qhyp5, [prompt-rettelser-8dec.md](prompt-rettelser-8dec.md) + tvillingen i `tid.js`, lysuret i Einsteins tur og du-form i kernesætningerne). Asteroidebæltet er merget (#653). Alt er merget (#659, #660), og sessionen er arkiveret (8. december). Rest: linket "Se lysuret ›" (`lige-nu/smaating.md`). Hvis den står stille ved en grænse: "Fortsæt, hvor du slap."

## 4. Køen (hver med jeres go, i den rækkefølge medmindre I siger andet)
| # | Opgave | Prompt | Model og effort |
|---|---|---|---|
| 1 | Grafiktrinene (Tablet, Normal, Høj) | [prompt-grafik-hoej.md](prompt-grafik-hoej.md) session 1 | Opus, høj |
| 2 | Jorden tæt på (Europa, Enceladus, Titan) | samme, session 2 | Opus, xhigh |
| 3 | Jorden tæt på Mars (Jezero, Gale) | samme, afsnittet om Mars | Opus, xhigh |
| 4 | Tallene i Einsteins ligninger + bogen fortsætter efter turen | [prompt-ligningerne-med-tal.md](prompt-ligningerne-med-tal.md) | Opus, høj (xhigh hvis animationen er svær) |
| 5 | "Man skal altid kunne se, hvor man er" | [prompt-hvor-er-jeg.md](prompt-hvor-er-jeg.md) | Opus, høj |
| 6 | Asteroidebæltet A3 (Vesta og Ceres) | `docs/drejebog-asteroidebaeltet.md` afsnit 17 | Opus, xhigh |
| 7 | Måner L5 (eftersyn, Opus xhigh i stedet for Fable) | `docs/drejebog-maaner-landing.md` afsnit 17 + punkterne til L5 i `lige-nu/maaner.md` | Opus, xhigh |
| 8 | Asteroidebæltet A4 (turen og eftersynet) | drejebogen afsnit 17 + punktet om bevægelsesstriber og whoosh-lyd | Opus, xhigh |
| 9 | Jupiters måner i flybyen + knapperne til landing i flybyen (Europa, Enceladus, Titan). Jeres go 10. december. Lille, kan rykkes frem, hvis I vil | [prompt-flyby-maaner.md](prompt-flyby-maaner.md) | Opus, høj |

Nr. 4 og 5 rører begge fælles navigation og må ikke køre samtidig (det gør de heller ikke med én ad gangen). Efter nr. 1 og 2: bed jer måle med `?maal` på Tab A11, jeres Iris Xe og jeres søns RTX 4060-laptop (guiden står i `ikke-afproevet.md`).

## 5. Start af en session
`create_session` med `model: "opus"`, effort som i tabellen, `source_url: https://github.com/EspenOHalloran/atomlab` og titlen "Spor · trin". Øverst i prompten:
> *Du er startet af orkestratoren (session-id: <dit id>). Brugeren følger ikke med. Når du vil have et go eller et valg, så skriv spørgsmålet med din anbefaling først, og vent på svar fra orkestratoren. Send altid orkestratoren en kort besked med `send_message`, når du venter på svar, og når du er færdig og merget ("færdig: <spor · trin>, PR #..."). Du er den eneste session, der kører. Commit og push til din gren ved hver delopgave. Kvalitetskravet: fortælling, UI/UX og 3D i top; send beskrivelsen af skærmbillederne før og efter og dit ærlige svar på "ville en 13-årig sige wow?", før du merger. PR og merge med `gh api` (REST), og tjek `.merged`, før du skriver færdig.*

## 6. Når køen er tom, eller I siger stop
Opdatér `docs/orkestrator-status.md` (lille PR, merge), slet dit bestilte tjek, og skriv en kort opsummering: hvad er merget (PR-numre), hvad venter på jer, og hvad der er næste forslag.
