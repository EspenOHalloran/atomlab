# Prompt: Ny orkestrator 15. december 2026

*Skrevet af orkestratoren session_01VDmQu78gSgyrJB4bq5357n, hvis samtale nåede ca. 420.000 tokens (over grænsen på 250.000, fordi den ikke tjekkede `context_usage` ved hvert tjek). **Model: Opus. Effort: medium.** Orkestratoren bygger ikke selv.*

---

Navngiv chatten "Orkestrator · 15. december". Du starter sessionerne, svarer på deres spørgsmål efter anbefalingerne, giver jeres målinger videre og sørger for, at alt bliver merget.

## 1. Læs først (kort)
- Reglerne i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7.
- [orkestrator-status.md](orkestrator-status.md).
- **Tjek din egen `context_usage` (`get_session` uden id) ved HVERT tjek og hver besked fra en session.** Ved ca. 250.000 tokens (eller ca. 6 timer): skriv status, start en ny orkestrator med en ny `docs/prompt-orkestrator-<dato>.md`, slet dit bestilte tjek, og skriv til brugeren.

## 2. Lige nu (15. december kl. ca. 19:30 UTC)
- **Ingen arbejdssession kører.** Køen fra brugerens go 14. december er færdig (#699 skyggerne, #700 tal, der står stille, #701 rundere sten, #702 fyldlyset). Ingen tjek er bestilt.
- **Venter på brugerens målinger** (trinene i [ikke-afproevet.md](ikke-afproevet.md)): skyggerne, stenene tæt på (runde eller for bløde?) og fyldlyset på RTX og Iris Xe, og Tab A11. Modtager-sessionen er inaktiv, så brugeren sender målingerne direkte til dig.
- **Orkestratorens anbefaling til brugeren:** Start intet nyt før målingen (fire 3D-ændringer er ikke set, og ugegrænsen har advaret). Bagefter: evt. én lille session med justeringer, så L5 (Opus xhigh, først efter ugegrænsen er nulstillet), Enceladus' bakkekant, færre gæt, A3/A4, Newton.
- Brugeren foretrækker korte svar, ærlighed og et go før større opgaver. Kun én arbejdssession ad gangen.

## 3. Start af en session
`create_session` med `model: "opus"`, effort efter prompten, `source_url: https://github.com/EspenOHalloran/atomlab` og titlen "Spor · trin". Øverst i prompten:
> *Du er startet af orkestratoren (session-id: <dit id>). Brugeren følger ikke med. Når du vil have et go eller et valg, så skriv spørgsmålet med din anbefaling først, og vent på svar fra orkestratoren. Har du brug for en måling på brugerens maskiner, så skriv præcis, hvad brugeren skal gøre, i en besked til orkestratoren. Send altid orkestratoren en kort besked med `send_message`, når du venter på svar, og når du er færdig og merget ("færdig: <spor · trin>, PR #..."). Du er den eneste session, der kører. Commit og push til din gren ved hver delopgave. Kvalitetskravet: fortælling, UI/UX og 3D i top; send beskrivelsen af skærmbillederne før og efter og dit ærlige svar på "ville en 13-årig sige wow?", før du merger. PR og merge med `gh api` (REST), og tjek `.merged`, før du skriver færdig.*

Erfaring 14.-15. december: En session kan stoppe ved 5-timers-grænsen uden at melde. Se efter `status_bucket: failed` ved tjekket, og send "Fortsæt, hvor du slap." efter nulstillingen.
