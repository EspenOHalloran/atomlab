# Prompt: Newton N1, forsiden (lavet 22. december 2026)

*Skrevet 22. december 2026 sammen med [drejebog-newton.md](../drejebog-newton.md) (spor Videnskabsfolkene). Første af fem byggetrin (N1-N5, drejebogens afsnit 15). Lille opgave.*

**Model og effort:** Opus, effort høj. **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene eller PR 7 i [plan-faerre-gaet.md](../plan-faerre-gaet.md) (de retter i de samme filer og `tests/opdagelser.mjs`).

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Newton N1: Forsiden". Tjek først i `origin/main`, at N1 ikke er lavet (`git grep -n "newton" origin/main -- js/data/opdagelser.js`), og læs svarene i drejebogens afsnit 16. Gren: `claude/newton-n1`.
>
> Byg N1 fra `docs/drejebog-newton.md`: Newtons bog på hylden og forsiden. Ikke turen, gåden eller siderne.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1-4, 11 og 15, `docs/kode/opdagelser.md` (afsnittene om H1 og CSS), `docs/kode/opdagelser-galilei.md` (kun G1, forbilledet), `docs/stilguide.md` A og tjekliste D og F. Læs `js/bog.js` med `grep` efter `natTegning` og `FORSIDE`, ikke hele filen.
>
> Det, der skal laves:
> 1. **Portrættet:** `lav_portraet.py newton` fra Knellers maleri 1689 (`File:Portrait of Sir Isaac Newton, 1689.jpg`, ikke "(brightened)" og ikke 1702). Hent Commons-thumbnailen på 960 px fra `thumb.wikimedia.org` (`upload.wikimedia.org` svarer 429). Domænet er åbent (22. december 2026). Er det lukket igen, så bed om det med `update_environment`, og sig det til den, der startede dig. Kilden i `KILDER.md`.
> 2. **`js/data/opdagelser.js`:** `newton` med `bygget: true`, `titel: 'Stenen og Månen'`, `spørgsmål: 'Hvorfor falder Månen ikke ned?'`, `portræt`, `stil` (gyldenbrun ryg, afsnit 3) og `tekster`. Ingen `forløb` og `scene` endnu (som Galilei i G1), så "Begynd" står ikke.
> 3. **`js/data/opdagelser/newton.js`** (uden DOM): `FORSIDE` med teksten fra afsnit 4 ordret og `OPSLAG` med kun forsiden.
> 4. **Vignetten** i `js/bog.js` (`FORSIDE.bjerg`, som `natTegning`): den lille skraverede Jord med bjerget V, tre buer og Månen som en prik til højre. Tegnet med blæk direkte på papiret, ingen bevægelse. Kig på originalen først: archive.org `b30538567`, `page/n36_w1200.jpg`.
> 5. **Test** i `tests/opdagelser.mjs`: test 1 (Node: felterne og stilen), 3 (hylden med seks bøger og to grå rygge) og 8 (forsiden på telefon og tablet).
>
> Se efter på skærmbilleder: Newtons ryg ved siden af Huygens' (de to farver ligger tættest), hylden på to rækker på 375 × 667, og at vignetten er skjult under 500 px højde på langs.
>
> Afslut med `/faerdig`: `node tests/koer-alle.mjs --ændret` i baggrunden, ny fil `docs/kode/opdagelser-newton.md` med N1, kryds i drejebogens afsnit 15, status i sporets fil og `docs/prompt-newton-2.md` (N2: turens trin 1-2). Commit, PR og merge.

## Husk
- Skriv **stenen**, ikke kanonkuglen, og skriv ikke "Månen falder" på omslaget (det er turens svar).
- Datoerne er i vores kalender (1643-1727).
