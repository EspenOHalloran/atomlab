# Prompt: Turlinjen pænere, og "Nulstil" tydeligere

*Skrevet af orkestratoren 22. december 2026 efter jeres fund samme dag: "jeg synes ikke det her ser særligt elegant ud" (turlinjen) og "hvis man vælger alle ture og mine fremskridt, at man så kan nulstille fremskridt". **Venter på jeres valg (A, B eller C, og nulstil).** Spor Forløb, Opus høj, én PR. Ikke samtidig med en anden session i Forløb.*

## 1. Turlinjen
Skitser: [turlinje-22dec.jpg](skitser/turlinje-22dec.jpg) (i dag, A og B, lavet med kun CSS i 1280×720).
- **Problemet:** Den fyldte, lyseblå knap er 452 px bred med mest luft, den råber højere end ringen, den sidder tæt på docken og er ikke midt under den, og rækken har tre slags knapper.
- **A (anbefalet):** Én kapsel af glas som docken, midt under den: en rund, lyseblå ▶, turens navn, en tynd streg og så "Overrask mig" og "Alle ture" som stille tekst.
- **B:** En smal knap med lyseblå kant midt under docken, og de to stille under den. Bruger en linje mere i højden.
- **C (jeres spørgsmål samme dag: "skal ture have sit eget menupunkt?", orkestratorens anbefaling, ikke tegnet endnu):** Ja, som et ikon i docken til højre for stregen ved Biblioteket, men ikke som et kort i ringen, for turene hører til i verdenerne. Ikonet åbner "Alle ture" med "Overrask mig" og "Din fremgang" samme sted. Under docken er der så kun én lille knap med den næste tur, i A's stil. Tegn først, og vis brugeren, før den bygges.
- **Pas på:** De stille knapper må ikke flytte sig, når ringen drejes (fast bredde til navnet, den længste titel skal kunne være der). Højden på telefon på langs og tablet. Trykflader på mindst 44 px. "Overrask mig" har en animation (`snurrer`, `landet`), der skal passe til det nye. Kode: `js/turlinje.js`, `style.css` ("Turlinjen"), [menu.md](kode/menu.md).

## 2. Nulstil
Knappen "Nulstil al fremgang" findes allerede (`#fremgangNulstil`, `js/karrusel.js`), men den står svagt helt nederst i en lang liste under "Din fremgang", så den ses ikke. Den rører heller ikke ✓ i Gåderne og bøgernes gåder (`atomlabGaader`, `atomlabOpdagelserGaader`, `atomlabGaaderSkinne`).
- **Forslag:** Knappen "↺ Nulstil …" står fast, så den ses uden at rulle, i begge faner. Et tryk giver to valg: "Kun turene" (turene bliver nye igen, stjerner og grundstoffer beholdes) og "Alt" (også Gåderne og bøgernes gåder). Begge spørger "Er du sikker?" først og siger præcis, hvad der slettes. Indstillinger (lyd, grafik, paneler) røres aldrig.
- Ret [gemte-data.md](kode/gemte-data.md) og hjælpen i `index.html`.

## Tests og afslutning
`karrusel` og nye tjek: rækken er midt under docken og flytter sig ikke mellem verdenerne, kun turene nulstilles ved "Kun turene", og alt ved "Alt". Skærmbilleder i alle størrelser. Følg `/faerdig`, og arkivér denne prompt.
