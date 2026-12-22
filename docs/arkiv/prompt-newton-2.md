# Prompt: Newton N2, turens trin 1-2

*Skrevet 22. december 2026 efter N1 (spor Videnskabsfolkene). Andet af fem byggetrin (N1-N5, [drejebogens](drejebog-newton.md) afsnit 15). Mellemstor opgave.*

**Model og effort:** Opus, effort høj. **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene eller PR 7 i [plan-faerre-gaet.md](plan-faerre-gaet.md).

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Newton N2: Turen, trin 1-2". Tjek først i `origin/main`, at N2 ikke er lavet (`git ls-tree origin/main js/bog/newton.js`), og se i sporets fil, om svaret om de to gæt er ændret. Gren: `claude/newton-n2`.
>
> Byg N2 fra `docs/drejebog-newton.md`: kobberstikket på lærredet, kastet, banerne og wow 1 (stenen, der kommer tilbage til bjerget). Ikke trin 3-4 (N3), gåden eller siderne.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1-3, 5, 14 og 15, `docs/kode/opdagelser-newton.md`, `docs/kode/opdagelser-galilei.md` (kun G2, forbilledet), `docs/stilguide.md` A og B (B4, B5, B13, B14, B17, B21) og tjekliste D, E og F. Se på `js/bog/galilei.js` med `grep` efter `lavFortælling`, `forløbDel` og `fri`, ikke hele filen. Kig på originalen: archive.org `b30538567`, `page/n36_w1200.jpg`.
>
> Det, der skal laves:
> 1. **Banerne** som rene funktioner i `js/data/opdagelser/newton.js`: fra farten (1-11 km/s) og bjerget (510 km, 0,08 jordradier) til banen, landingsstedet, omløbstiden og om den er lukket eller væk. `kasteBue` fra N1 går den anden vej (fra landingsstedet) og bliver til vignetten.
> 2. **`js/bog/newton.js`:** `lavFortælling` med kobberstikket (Jorden som skravering, V, C, D, E, F og G), stenen med den lyseblå ring, der trækkes baglæns, guldsporet, tallet ved landingen og flaget på bjerget. Kun stenen og det, man kan trække i, har farve.
> 3. **`js/data/forloeb/newton.js`** (i `liste.js`): trin 1 og 2 med teksterne fra afsnit 5 og gættet i trin 2, og "Det så du" med kernesætningen og kun de veje, der findes. Opsamlingen må ikke love noget, trin 3-4 først viser.
> 4. **`js/data/opdagelser.js`:** `forløb` og `scene`, og `OPSLAG` får fortællingen. Så kommer "Begynd" af sig selv.
> 5. **Laboratoriet:** kapitlet "Kast" (1-11 km/s, standard).
> 6. **Tests:** Node: landingen ved 4, 5, 6 og 7 km/s (1.580, 2.230, 3.300 og 6.210 km), lukket bane ved 8 (112 minutter), væk ved 11. Browser: kast med musen, stenen passerer bjerget, telefon på langs. Ret antallet af ture og bøger med en tur (`grep -rn "=== 5\|26 ture" tests`, fx `tests/karrusel.mjs`).
>
> Afslut med `/faerdig`, N2 i `docs/kode/opdagelser-newton.md`, kryds i drejebogens afsnit 15, status i sporets fil og `docs/prompt-newton-3.md` (N3, effort xhigh). Commit, PR og merge.

## Husk
- Skriv **stenen**, aldrig kanonen. Fartens grænser: lander under 7,46 km/s, lukket 7,46-10,76, væk derover.
- 11 km/s og de lange ovaler er noget, man selv finder. Ingen tekst nævner det (C3).
- Med ROLIG skal stenen stadig nå frem (kortere eller i ét skridt).
