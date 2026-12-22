# Prompt: Ture som eget kort i karrusellen, og "Nulstil"

*Skrevet af orkestratoren 22. december 2026. **Jeres go samme dag.** Jeres ord: "jeg synes ikke det her ser særligt elegant ud" (turlinjen), "skal ture have sit eget menupunkt?", "altså eget menupunkt i karrusselen? Brug alle dine mad skills og lav noget fedt" og "hvis man vælger alle ture og mine fremskridt, at man så kan nulstille fremskridt". Spor Forløb, Opus **xhigh** (udseendet er opgaven), én PR.*

## 1. "Ture" får sit eget kort i ringen
Et kort i ringen og et ikon i docken på linje med verdenerne. Det skal være det flotteste kort i menuen og give lyst til at tage på tur.
- **Indhold:** Den næste tur stort og fristende (navn, verden, antal trin, "Start"), "Overrask mig" og vejen til "Alle ture" (26) og "Din fremgang". Kun få ting på kortet, resten i dialogen.
- **Motivet er dit:** fx en lysende rute, der binder verdenerne sammen fra atomkernen til universet, hvor de ture, man har taget, lyser. "Overrask mig" snurrer i dag ringen: find ud af, hvad den gør nu, så den stadig er sjov.
- **Pladsen:** Ringen går fra det mindste til det største, og Biblioteket står for sig selv efter stregen i docken. Ture er heller ikke en størrelse, så den hører til på den side af stregen. Sig det, hvis du finder noget bedre.
- **En ny bruger** skal stadig lande godt og se "Dit første atom" som det første.
- Turene bliver ved med at stå i deres egne dele. Kortet er en genvej, ikke en flytning.

## 2. Turlinjen under docken
Problemet i dag: En 452 px bred, fyldt knap med mest luft, tæt på docken og ikke midt under den, og tre slags knapper ([skitser](../skitser/turlinje-22dec.jpg): i dag, A og B). **Jeres valg 22. december 2026: "jeg kan bedst lide skitse B - den nederste."** Byg den: en smal knap med lyseblå kant midt under docken med den næste tur i verdenen forrest, og "Overrask mig" og "Alle ture" som stille tekst under den. Den må ikke hoppe i højden, når ringen drejes, og bredden må gerne følge navnet, så længe knappen bliver i midten. Tjek pladsen på telefon på langs (B bruger en linje mere). Når Ture-kortet står forrest, må de to ikke vise det samme: foreslå, hvad rækken gør dér.

## 3. Nulstil
"Nulstil al fremgang" findes (`#fremgangNulstil`, `js/karrusel.js`), men står svagt helt nederst i en lang liste, og den rører ikke ✓ i Gåderne og bøgernes gåder (`atomlabGaader`, `atomlabOpdagelserGaader`, `atomlabGaaderSkinne`).
- "↺ Nulstil …" ses uden at rulle i begge faner. Den giver to valg: **Kun turene** (stjerner og grundstoffer beholdes) og **Alt** (også Gåderne og bøgernes gåder). Begge spørger først og siger præcis, hvad der slettes. Lyd, grafik og paneler røres aldrig. (Delingen i to er orkestratorens valg, kan ændres af jer.)
- Ret [gemte-data.md](../kode/gemte-data.md) og hjælpen i `index.html`.

## Sådan
1. Læs [menu.md](../kode/menu.md), [stilguide.md](../stilguide.md), `js/karrusel.js`, `js/turlinje.js` og `js/skaerme.js` (`VERDENER`: tjek alle steder, der tæller verdener).
2. Lav 2-3 rigtige udkast til kortet i browseren, vælg det bedste, og send orkestratoren billedernes sti og din begrundelse. **Vent på svar, før du bygger færdigt.**
3. Pas på: telefon på langs og højkant, tablet, trykflader på 44 px, `ROLIG`, `LAV_KVALITET` og at intet hopper, når ringen drejes. Menuen må ikke blive langsommere.
4. Skærmbilleder i alle størrelser. Tjek i `karrusel`: kortet findes og kan nås med swipe, piletaster og docken, Start åbner den rigtige tur, "Kun turene" sletter kun turene, og "Alt" sletter alt undtagen indstillinger.
5. `/faerdig`, og arkivér denne prompt. Status "prøve".
