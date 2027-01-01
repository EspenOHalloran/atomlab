# Prompt: Liv PR 3a, proteinet

***Lavet 1. januar 2027** ([koden](../kode/liv-haemoglobin.md)).*

*Skrevet 1. januar 2027 af sessionen, der lavede ribosomet (PR 3b), fordi den nåede grænsen for samtalens størrelse. **Model: Opus. Effort: xhigh.** Spor: Molekyler. Gren: `claude/liv-3a` fra `main`. Navngiv chatten "Liv · PR 3a: proteinet".*

**Brugerens go:** 1. januar 2027: "Ja, start Liv PR 3 og kør resten af pakken". Opgaven er punkt 1 i [prompt-liv-3.md](prompt-liv-3.md). Punkt 2-4 (ribosomet, budbringerne, lyset) er lavet.

**Læs:** nr. 2 i tabellen i [review-liv.md](../review-liv.md), `docs/lige-nu/molekyler.md`, [kode/liv-ribosom.md](../kode/liv-ribosom.md), afsnittene om `ProteinTegning` og data i [kode/liv.md](../kode/liv.md), [fakta-faelder-liv.md](../erfaringer/fakta-faelder-liv.md) (kun det om hæmoglobin og protein) og tjekliste B og E. `js/liv/protein.js` læses med `grep` om `lavFold`, `foldFra`, `foldTil`, `kørFold`, `læsResten`, `halvMål` og `'færdig'`.

**Domænet `files.rcsb.org` er åbent** (svarede 200 den 1. januar 2027). Gæt aldrig koordinater.

**Opgaven**
1. **Hent strukturen af menneskets hæmoglobin** fra Protein Data Bank. Forslag at vælge imellem: 2DN2 (uden ilt) og 2DN1 (med ilt), begge målt meget skarpt, eller 1A3N. Tjek selv opløsning, år, artikel og licens (CC0) i filens hoved. β-kæden i filen skal passe med `HBB.protein` uden det første M (146 aminosyrer): Tjek det i værktøjet.
2. **Et værktøj** `js/data/liv/lav-haemoglobin.mjs` (som `lav-dna-atomer.mjs`) skærer ned til det, der vises, fx ét punkt pr. aminosyre (Cα), og skriver `js/data/liv/haemoglobin.js` med kilden i toppen. Rå fil i repoet kun, hvis den er lille, ellers skær den ned først.
3. **Foldningen** ender i den rigtige form (`lavFold` giver pladserne). M'et, der klippes af bagefter, skal have en plads uden at blive gættet som målt: Sig det i "Ærligt talt", eller lad det falde af. Vejen dertil er en forenkling og siges også dér. Spiralerne (α-helixerne) skal kunne ses, når den er færdig.
4. Den samme foldning bruges i turen "Hvad står der i opskriften?" (`js/liv-ordene.js`, `læsResten`), trin 3. Turens trin og gæt skal virke som før.
5. Teksten siger, at de gule (skyr vand) gemmer sig inde i midten. Regn efter på den rigtige form, om det passer (gennemsnitlig afstand til midten eller antal naboer), og ret teksten, hvis det kun er "de fleste".
6. Den sidste sætning om foldningen i "Ærligt talt" (`index.html`) skal skrives om.
7. **Kan nemt følge med, hvis det ikke gør opgaven stor:** de tre andre kæder og hæm-grupperne toner frem om β-kæden til sidst, så "Fire kæder sammen bliver til ét hæmoglobin" kan ses. Ellers skriv det i `docs/ideer.md`.

**Grænser:** som i [prompt-liv-3.md](prompt-liv-3.md). Proteinet laves i koden, fordi det bygger på data. Brug `vådtMateriale()` fra `js/liv/ribosom.js`, så lyset passer. Skal køre på Tab A11.

**Billeder:** `node tests/vaerktoejer/liv-billeder.mjs pc protein` (også `tablet`, `tablet-hoej` og `telefon`) med `EFTER=foer` på `main` først.

**Færdig:** `/faktatjek`, tjek i `tests/liv.mjs` (kæden passer, afstanden mellem naboer er ca. 3,8 Å, de gule ligger inderst), `/faerdig`, PR og merge. Skriv måleopgaven ind i det punkt om ribosomet, der står i [ikke-afproevet.md](../ikke-afproevet.md).
