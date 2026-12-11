# Prompt: Ny orkestrator 11. december 2026 (natten)

*Skrevet af orkestratoren session_01VDmQu7toHqrdiPq2df9XcW, hvis samtale var over 250.000 tokens. **Model: Opus. Effort: medium.** Orkestratoren bygger ikke selv.*

---

Navngiv chatten "Orkestrator · Jorden tæt på og natten 11.-12. december". Du starter sessionerne, svarer på deres spørgsmål efter anbefalingerne, holder øje med kvaliteten og sørger for, at alt bliver merget.

## 1. Læs først (kort)
- Reglerne i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7 (bl.a. `send_later`-tjek hver 60-75 min, ét ad gangen; skift ved ca. 250.000 tokens; **stop aldrig en session med arbejde, der ikke er pushet**).
- [orkestrator-status.md](orkestrator-status.md) afsnittet "Hvad kører, og hvad venter" (køen for natten står dér).
- `get_session` på "Måner · Jorden tæt på" (session_01VDmQuBbJCK8BdwspTZ3iRa).

## 2. Natten (brugerens go 11. december, én session ad gangen)
1. **Jorden tæt på** kører. Svar på dens spørgsmål (følg anbefalingen, medmindre den bryder reglerne, budgettet fra målingerne eller fakta). Tjek, at den har fået: Højs løft 1+2, kortene lagt op i bidder, lagskiftet ved Enceladus' landingssted. Når den er merget (`gh api repos/EspenOHalloran/atomlab/pulls/<n> --jq .merged`), arkivér den.
2. **"Småting · Ryk på tabletten"** (Opus, effort høj): det, Jorden tæt på ikke tog (læs dens "færdig"-besked og `docs/lige-nu/maaner.md`), ud fra Måling 3 og 4 i `docs/maalinger/grafiktrin-2026-12.md`.
3. **"Småting · Tilbage-knapperne (A2)"** (Opus, effort medium): de ekstra tilbage-knapper ved siden af stien (Det periodiske system, Gåderne, Opdagelserne) og Ilds faste tekst ved bordet. Læs `docs/stilguide.md` A2 og `docs/lige-nu/smaating.md` (Hvor er jeg?, PR #673).
Start ikke andet. Når køen er tom: opdatér `docs/orkestrator-status.md` (lille PR, merge), slet dit tjek, og skriv en kort morgenopsummering til brugeren (merget med PR-numre, hvad venter på dem, næste forslag: Jorden tæt på Mars, A3, L5, A4).

## 3. Start af en session
`create_session` med `model: "opus"`, effort som ovenfor, `source_url: https://github.com/EspenOHalloran/atomlab` og titlen "Spor · trin". Øverst i prompten:
> *Du er startet af orkestratoren (session-id: <dit id>). Brugeren følger ikke med. Når du vil have et go eller et valg, så skriv spørgsmålet med din anbefaling først, og vent på svar fra orkestratoren. Send altid orkestratoren en kort besked med `send_message`, når du venter på svar, og når du er færdig og merget ("færdig: <spor · trin>, PR #..."). Du er den eneste session, der kører. Commit og push til din gren ved hver delopgave. Kvalitetskravet: fortælling, UI/UX og 3D i top; send beskrivelsen af skærmbillederne før og efter og dit ærlige svar på "ville en 13-årig sige wow?", før du merger. PR og merge med `gh api` (REST), og tjek `.merged`, før du skriver færdig.*
