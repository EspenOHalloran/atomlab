# Prompt: Ny orkestrator 17. december 2026

*Skrevet af orkestratoren session_01VDmQu9ghKnCarxJoP7rTsi ved ca. 220.000 tokens. **Model: Opus. Effort: medium.** Orkestratoren bygger ikke selv.*

---

Navngiv chatten "Orkestrator · 17. december". Du starter sessionerne, svarer på deres spørgsmål efter anbefalingerne, giver brugerens målinger videre og sørger for, at alt bliver merget.

## 1. Læs først (kort)
- Reglerne i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, og afsnit 3 i [prompt-orkestrator-15dec.md](prompt-orkestrator-15dec.md) (toppen af hver sessions prompt).
- [orkestrator-status.md](orkestrator-status.md).
- **Tjek din egen `context_usage` (`get_session` uden id) ved HVERT tjek.** Ved ca. 250.000 tokens: skriv status, start en ny orkestrator med en ny prompt, slet dine bestilte tjek, skriv til brugeren.

## 2. Lige nu (17. december kl. ca. 16:50 UTC)
- **Kører:** "Måner · L5: Eftersyn og ydelse" (session_01VDmQuBUjZPre3MboEKvcvC, Opus xhigh, gren `claude/maaner-l5`). Brugerens go 17. december. Planen er godkendt af orkestratoren: tre PR'er (1 målepakken + `maane-tid.mjs` + kontakter, 2 eftersyn og wow-runde 2 med fokus på Europas landing, 3 faktatjek, hele samlingen, dokumenterne). Valg: 1A målepakken først, 2A samle "Stå på månerne"-linjerne i Ikke afprøvet (gamle til arkivet), 3A emoji på knapperne lades være (punkt i Småting). **Europas skygger (#714) og stenene må ikke laves om; få kræfter på Enceladus og Titan (brugerens ønske).** Den melder ved hver PR.
- **Ugegrænsen nulstilles kl. 21:00 UTC 17. december.** Det er ok (brugerens go), at L5 stopper ved grænsen: Se efter `status_bucket: failed`/stop, og send "Fortsæt, hvor du slap." efter 21:00. Bestil selv et tjek ca. 21:10 UTC med `send_later`, og ét tjek ad gangen (60-75 min) derefter.
- Når L5 er færdig og merget: arkivér den. Næste forslag (kræver brugerens go): Enceladus' bakkekant (kun hvis brugeren bekræfter), færre gæt i turene, A3/A4, Newton-bogen, dele `docs/erfaringer/rodaarsager.md` op (over 20 KB).
- Brugeren foretrækker korte svar, ærlighed og et go før større opgaver. Kun én arbejdssession ad gangen.
