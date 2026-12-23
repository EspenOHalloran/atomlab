# Prompt: Newton N3, turens trin 3-4

*Skrevet 22. december 2026 efter N2 (spor Videnskabsfolkene). Tredje af fem byggetrin (N1-N5, [drejebogens](../drejebog-newton.md) afsnit 15). Mellemstor til stor opgave.*

**Model og effort:** Opus, effort xhigh (zoomet ud til Månen skal sidde første gang). **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene eller PR 7 i [plan-faerre-gaet.md](../plan-faerre-gaet.md).

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Newton N3: Turen, trin 3-4". Tjek først i `origin/main`, at N3 ikke er lavet (`git show origin/main:js/data/forloeb/newton.js | grep "id: '"`), og se i sporets fil, om svaret om de to gæt er ændret. Gren: `claude/newton-n3`.
>
> Byg N3 fra `docs/drejebog-newton.md`: trin 3 "Ud til Månen" (wow 2: stenens ring trækkes ud, billedet zoomer 60 gange, og stenen glider ind i Månen), trin 4 "To ure", de to kapitler i laboratoriet, hele opsamlingen og ordet *Tyngdekraft* i Ordbogen. Ikke gåden (N4) eller siderne (N5).
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1, 5, 12, 14 og 15, `docs/kode/opdagelser-newton.md` (N2), `docs/stilguide.md` A og B (A10, B5, B13, B14, B17, C1) og tjekliste D, E og F. Læs `js/bog/newton.js` og `js/data/forloeb/newton.js` hele (korte), og find Newtons blokke i `tests/opdagelser.mjs` med `grep -n "Newton"`.
>
> Det, der skal laves:
> 1. **Trin 3:** nye rene funktioner i `js/data/opdagelser/newton.js` (cirkelfart og omløbstid i afstanden r). Ringen trækkes logaritmisk, så hver fordobling tager lige lang tid. Billedet bor i `s.vis` (`{ x, y, R }`) og `målVis()`, så zoomet er kun et nyt mål. To levende tal (A10). Månen i rigtig afstand og størrelse.
> 2. **Trin 4:** to billeder, "Slip begge" og de to guldstreger på 4,9 m. Gættet er udgave A og står som ren tekst for sig (som `GÆT_8`).
> 3. **Turen:** `om` bliver "en sten, et bjerg og Månen", og svaret i trin 2 og opsamlingen læses igen, nu hvor Månen er med. `STENEN_OG_MÅNEN.trin` får fire trin: ret testene, der siger to.
> 4. **Laboratoriet:** `FRI.kapitler` får "Ud til Månen" (med kontakten "Tyngde") og "To ure", og rækken med kapitler vises (`.hs-kapitler`, som i `js/bog/galilei.js`). "Kast" bliver standard.
> 5. **`js/data/ordbog.js`:** *Tyngdekraft* (teksten i afsnit 12, én linje på sin plads i alfabetet).
> 6. **Tests:** Node: 27 døgn ved 60 jordradier, 4,9 m begge steder. Browser: træk ud og ind, ROLIG, de to streger lige lange, telefonen begge veje. Billeder før og efter af wow 2.
>
> Afslut med `/faerdig`, N3 i `docs/kode/opdagelser-newton.md`, kryds i drejebogens afsnit 15, status i sporets fil og `docs/prompt-newton-4.md`. Commit, PR og merge.

## Husk
- Skriv **stenen**, aldrig kanonen. Ingen tekst nævner, hvad der sker ved 9-11 km/s (C3).
- Stikket tegnes én gang til et lærred for sig (`lavStik`) og skaleres. Bliver Jorden til en prik, er det billigt, men zoomes der ind igen, skal det være skarpt.
- `normalVis()` bruger trinets navn (`bjerg` er tæt på, resten viser hele Jorden).
