# Prompt: Strøm og magneter PR 2, Spolen og vindmøllen

**Brugt og færdig 23. december 2026.** Næste er [PR 3](prompt-strom-3.md).

*Skrevet 23. december 2026 af sessionen PR 1b. Kræver et go fra jer eller orkestratoren.*

> Spor Strøm og magneter, PR 2 "Spolen og vindmøllen". Navngiv chatten "Strøm og magneter · PR 2: Spolen og vindmøllen". Ny gren fra `main`. Opus, xhigh (trin 4 er delens wow, og drejebogen siger selv, at den er en lærebogstegning, hvis følelsen ikke lykkes).
>
> **Læs:** docs/plan-strom.md, docs/kode/strom.md, docs/drejebog-strom.md afsnit 3 (trin 4-5), 5 og 6, docs/fakta-strom-og-lys.md afsnit 4 og 5, fælderne i docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md, `js/data/strom.js`, `js/data/forloeb/strom.js` og `js/strom.js`. `js/strom/bord.js` med `grep`.
>
> **Byg:**
> 1. **Trin 4 "spolen":** Bordet ryddes for batteriet, og en spole, en magnet og en lampe kommer frem. Magneten ligger halvt inde, og lampen er slukket (gættet: *Ja, når magneten ligger i spolen* / *Kun når magneten bevæger sig* / *Nej, ikke uden batteri*). Man trækker magneten ud og ind med fingeren. Spændingen følger magnetens fart uden forsinkelse, er størst, når en pol går gennem spolens ende, og nul midt i. Lampen er to lysdioder vendt hver sin vej (rød ind, grøn ud), men hedder bare "lampen". Elektronerne i ledningen skubbes frem og tilbage.
> 2. **Trin 5 "møllen":** En lille vindmølle med åben hat, hvor magneten drejer mellem spoler. Man stryger hen over vingerne. Drejer den langsomt, blinker lampen i takt.
> 3. **Turen** hedder nu "Nålen og spolen" (id `naalen` beholdes, så fremgangen huskes), får den fulde kernesætning og opsamlingen fra planen. Menuens tekst om Elektricitet i `js/skaerme.js` rettes.
> 4. **Ordene** spole og generator i Ordbogen. `/faktatjek` på alle nye tekster.
> 5. **`tests/strom.mjs`:** Tjekket "intet lover spolen eller vindmøllen" fjernes, og der kommer 4-6 nye: spændingen er nul, når magneten står stille, modsat fortegn ind og ud, hurtigere giver mere, trin 4 og 5 med en finger, og et skærmskift midt i et træk. Antallet af trin og titlen rettes.
> 6. Ny fil til scenen (fx `js/strom/spole.js` og `js/strom/moelle.js`), så `bord.js` ikke vokser. Skærmbilleder i alle fem størrelser.
>
> **Pas på:** Linjen må ikke rulle på 844×390 (gættene på højst to rækker). Alt, der kan ses i et trin, skal med i punkterne i `STEDER`, i begge ender (ringene var skåret af på tabletten på højkant). Skriv ikke "de fleste møller har faste magneter", før det er slået op.
