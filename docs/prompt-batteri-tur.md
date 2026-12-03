# Prompt: Batteriet som tur, med mindre på skærmen (plan først)

*Skrevet 3. december 2026 af Opus i sporet Molekyler efter jeres fund på pc samme dag ("Der er gang i lidt for meget her. Har batteriet ikke fået en overhaul som de andre forløb?" og "Det, der sker, når spændingen falder og stiger igen, skal også kunne ses i animationen af batteriet"). Jeres valg: en plan for Batteriet som tur, skrevet i en ny session med Opus og effort xhigh, og go til planen, før noget bygges.*

**Brugt 3. december 2026:** Planen er [plan-batteri-tur.md](plan-batteri-tur.md), status i [lige-nu/batteriet.md](lige-nu/batteriet.md).

**Model og effort:** Opus, effort xhigh (jeres valg 3. december 2026).

## Prompt (kopiér)

> Nyt spor: Batteriet. Lav `docs/lige-nu/batteriet.md` (som de andre spors filer) og en linje i tabellen i `docs/lige-nu.md`. Navngiv chatten "Batteriet · plan for turen og mindre på skærmen". Tjek først i `origin/main`, at planen ikke er skrevet (`git grep -i "plan-batteri-tur" origin/main`, åbne PR'er og `git branch -r`). Skriv `docs/plan-batteri-tur.md`. **Ingen kode.**
>
> **Jeres fund (pc, 3. december 2026):** "Der er gang i lidt for meget her. Har batteriet ikke fået en overhaul som de andre forløb?" og "Det, der sker, når spændingen falder og stiger igen, skal også kunne ses i animationen af batteriet." Svaret er nej: Batteriet har ingen tur, har ikke fået "Mindre på skærmen", og stilguiden lister det under brud på A1, A4 og A5. SF1 og SF2 (28. november) lagde grafen, den lilla tone og kortet til uden at trække noget fra.
>
> **Læs først:** `docs/lige-nu.md`, `docs/lige-nu/aabne-punkter.md` (punktet om Batteriet), `docs/retning.md` (kernesætning, forløb først, budgettet for lagene), `docs/stilguide.md` (A1-A10, B1-B20 og tabellen med brud), `docs/plan-mindre-paa-skaermen.md` (det, de andre dele har fået: kolonnen, `fokus`, `øvelse`, foldede paneler og kortet "Det så du"), `docs/plan-batteri-spaendingsfald.md` og `docs/fakta-batteri-spaendingsfald.md` (SF1-SF3, køen ved kornene og den indre modstand), linjerne om `js/batteri.js` i `docs/kode/` (søg med `grep -rn batteri docs/kode`), skabelonen `docs/fable/E3-forloeb.md`, en færdig turplan som forbillede (`docs/plan-ild-2.md`), tjekliste D og E og `docs/erfaringer/forloeb-proever.md`. Store filer med `grep` eller i det afsnit, der skal bruges.
>
> **Se det selv først:** Tag skærmbilleder af Batteriet, som det er i dag, på pc (1920×940, som jeres), tablet (1024×768 og 768×1024) og telefon på langs (892×412): når man lader op, aflader på "Hurtig", og efter "Pause". Skriv en liste over alt, der står fremme, og hvad hvert element siger.
>
> **Planen skal have:** (1) "Efter fem minutter kan brugeren sige: …" og det første wow. (2) Turen i 3-5 trin (gæt, gør, så) med `om`, `opsamling`, skilte i scenen, `fokus` og højst tre veje, efter stilguidens B9-B20. (3) **Spændingsfaldet vist i selve animationen:** under strøm hober lithium-ionerne sig op ved kornenes overflade (køen), og når strømmen stopper, breder de sig ud igen, så spændingen kryber op. Det skal kunne ses i 3D, ikke kun som en farvetone og en graf, og faktatjekkes mod `docs/fakta-batteri-spaendingsfald.md`. (4) **Mindre på skærmen:** en liste over hvert panel og hver knap, der er i dag, og hvad der bliver i lag 1, hvad der flytter ned i et lag, og hvad der går ud ("Træk fra, når I lægger til"). Opgavelisten, "Næste skridt" med grafen, citatet og de tre "Hvorfor?"-bokse skal have en plads. (5) Hvordan SF3 ("tom under belastning", venter på jeres go) passer ind. (6) PR'er og sessioner med en prompt til hver, og spørgsmål til jer med min anbefaling først.
>
> **Til sidst:** Skriv svarene og valgene ind i planen og sporets fil, en linje i `docs/koereplan.md`, commit, PR og merge med `gh api` (tjek `.merged`), og stil spørgsmålene med AskUserQuestion.
