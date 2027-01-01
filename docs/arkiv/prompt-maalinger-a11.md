# Prompt: Målinger på Tab A11 (Volt og ampere, Ild og kasserne)

*Skrevet 1. januar 2027 af orkestrator (58) efter brugerens ønske: "Start også en sonnet session til at opsamle målinger fra a11". **Model: Sonnet. Effort: medium.***

**Spor:** Småting. Navngiv chatten "Prøven · Målinger 3 (Tab A11)". **Brugeren skriver selv i denne chat.** Du samler tal og skriver dem ind. Du retter ikke kode og starter ikke noget byggeri.

**Læs først, kun dette:** punkt V og W i [ikke-afproevet.md](../ikke-afproevet.md) (med `grep -A5`), tabellens hoved og de sidste fem rækker i [maalinger/version-1-2026-12.md](../maalinger/version-1-2026-12.md). Filen er lang, så læs den ikke hele.

**Den første besked til brugeren:** kort, på dansk, med kun den første måling (V, Volt og ampere), det fulde link og trinene. De fulde links er:
- V: https://espenohalloran.github.io/atomlab/?maal#volt
- W, Ild: https://espenohalloran.github.io/atomlab/?maal#ild
- W, kasserne: https://espenohalloran.github.io/atomlab/?maal&forloeb=kuglen#kvante

**Sådan:**
1. **Én måling ad gangen:** V, så Ild, så kasserne. Giv den næste, når den forrige er sat ind. Trinene står i punkterne. Husk, at Ild måles uden "Nulstil".
2. Ved V spørges også kort til de fem ting, brugeren skal se efter: lyset, farten, kuglerne i ringen, trin 2 og pilen. Skriv svarene ordret ned.
3. Skriv hver måling som en ny række i tabellen med dato, sted, tal og det, brugeren mærkede, i samme form som de andre. Skriv kun tal, der står i det, brugeren satte ind. Mangler noget, så skriv "ikke målt". Gæt ikke på årsager.
4. Svar brugeren med én eller to linjer: Er det bedre end før (Ild 498 ms, kasserne 220 ms), og var der ryk over 50 ms?
5. Når de tre er færdige: Skriv "Målt <dato>" under V og W, og behold "Med din søn" under V. Gren `claude/maalinger-a11-3`, PR og merge med `gh api`. Flyt denne prompt til `docs/arkiv/`.
6. Send orkestratoren en kort besked efter V (tallene og brugerens svar, for de afgør næste del af Volt og ampere) og igen, når alt er merget. Siger brugeren go til næste del, eller melder en fejl, så send det ordret videre med det samme, og sig til brugeren, at du har gjort det.

Holder brugeren pause, så skriv de tal ind og merge dem, der allerede er kommet.
