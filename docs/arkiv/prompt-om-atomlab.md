# Prompt: "Om AtomLab" gjort færdig

*✅ Kørt 2. januar 2027 (status i [smaating.md](../lige-nu/smaating.md)). Skrevet samme dag af orkestrator (63). Brugerens go samme dag: "ja, start Om AtomLab og tjekket af kilder og licenser". **Model: Opus. Effort: high.***

**Spor:** Småting. **Gren:** `claude/om-atomlab` fra `origin/main` (hent kun grene ved navn). Chatten hedder "Småting · Om AtomLab".

**Læs først:** [foer-vi-deler.md](../foer-vi-deler.md), sporets fil [lige-nu/smaating.md](../lige-nu/smaating.md), [stilguiden](../stilguide.md) og "Om AtomLab" i menuens hjælp (`#hjælpOm` i `index.html`, E20, `js/karrusel.js`).

**Der mangler fire ting** (ophavsret, kilder og introen er der allerede):
1. **Hvem og hvorfor:** lavet af en far til hans 13-årige søn. Sønnens navn nævnes ikke. Find ikke på noget om familien, og lad teksten være kort.
2. **Data:** Skriv kun, hvad der passer. Gå koden igennem for alle kald ud af huset (`fetch`, eksterne scripts, skrifttyper, billeder, links) og for `localStorage` ([gemte-data.md](../kode/gemte-data.md)). AtomLab ligger på GitHub Pages, og GitHub kan se besøgendes IP-adresser. Tjek GitHubs egen side, og sig det ærligt, så der ikke bare står "ingen data indsamles".
3. **Hjælp fra AI:** ærligt og enkelt (idéerne, valgene og prøverne er familiens, og kode og tekster er lavet med hjælp fra AI, Claude fra Anthropic).
4. **Meld en fejl:** Vælg ikke selv en kontaktvej, og skriv ingen e-mailadresse. Giv orkestratoren mulighederne (fx GitHub Issues, som kræver en konto) med en anbefaling, så brugeren kan vælge.

**Brugeren skal se teksten, før den kommer med.** Skriv den på en gren, og send den ordret til orkestratoren med skærmbilleder (pc og telefon) og spørgsmålet om punkt 4. Merge først, når orkestratoren melder brugerens ja. Orkestratoren må ikke selv sige ja til teksten.

**Filer:** Du ejer `#hjælpOm` i `index.html` undtagen afsnittet "Kilder og licenser", som hører til [den anden session](prompt-kilder-licenser.md). Rør ikke `LICENSE`, README og `KILDER.md`.

**Afslut:** `/faerdig`, et par tjek i en test, sæt kryds i [foer-vi-deler.md](../foer-vi-deler.md), status i `smaating.md`, denne prompt til `docs/arkiv/`, PR og merge.
