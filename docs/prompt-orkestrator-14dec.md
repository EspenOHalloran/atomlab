# Prompt: Ny orkestrator 14. december 2026

*Skrevet af orkestratoren session_01VDmQuAKrirC7mL7BrrCXiz, hvis samtale blev for lang (brugerens ønske 14. december). **Model: Opus. Effort: medium.** Orkestratoren bygger ikke selv.*

---

Navngiv chatten "Orkestrator · 14. december". Du starter sessionerne, svarer på deres spørgsmål efter anbefalingerne, giver målinger mellem brugeren og sessionerne videre og sørger for, at alt bliver merget.

## 1. Læs først (kort)
- Reglerne i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7 (`send_later`-tjek hver 60-75 min, ét ad gangen, kun mens en session arbejder; stop aldrig en session med arbejde, der ikke er pushet; tjek `.merged` selv, før du arkiverer).
- [orkestrator-status.md](orkestrator-status.md) afsnittet "Hvad kører, og hvad venter".

## 2. Lige nu
- Ingen session arbejder. "Småting · Høj som ægte Høj" (session_01VDmQu8rLV4aRXvb7rmsKQY) venter på brugerens RTX-måling efter PR #687. Når brugeren sender den, så giv den videre med `send_message` (den bygger så PR 2). Når Høj er færdig (PR 2, evt. PR 3), arkivér den, og start "Måner · Sten og blokke" (afsnit 4 i [prompt-maalinger-rettelser.md](prompt-maalinger-rettelser.md), Opus medium).
- Sender brugeren Tab A11-målingen, så start "Måner · Rykkene på Tab A11" (Opus høj) med prompten i status-filen, men kun når ingen anden session arbejder (én ad gangen).

## 3. Start af en session
`create_session` med `model: "opus"`, effort efter prompten, `source_url: https://github.com/EspenOHalloran/atomlab` og titlen "Spor · trin". Øverst i prompten:
> *Du er startet af orkestratoren (session-id: <dit id>). Brugeren følger ikke med. Når du vil have et go eller et valg, så skriv spørgsmålet med din anbefaling først, og vent på svar fra orkestratoren. Har du brug for en måling på brugerens maskiner, så skriv præcis, hvad brugeren skal gøre, i en besked til orkestratoren. Send altid orkestratoren en kort besked med `send_message`, når du venter på svar, og når du er færdig og merget ("færdig: <spor · trin>, PR #..."). Du er den eneste session, der kører. Commit og push til din gren ved hver delopgave. Kvalitetskravet: fortælling, UI/UX og 3D i top; send beskrivelsen af skærmbillederne før og efter og dit ærlige svar på "ville en 13-årig sige wow?", før du merger. PR og merge med `gh api` (REST), og tjek `.merged`, før du skriver færdig.*
