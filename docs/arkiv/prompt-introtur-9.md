# Prompt: Introens rester, det sidste før merge (spor Forløb)

*Skrevet 25. december 2026 af sessionen, der lavede [prompt-introtur-8.md](prompt-introtur-8.md) og nåede grænsen på 350.000 tokens. **Model: Opus. Effort: medium.** Titel: "Forløb · Introens rester, merge". Gren: `claude/introtur-rester` (findes, fortsæt på den).*

**Alt er bygget og pushet.** Læs `docs/lige-nu/forloeb.md` (hvad der er lavet, og tallene). Læs ikke koden igen, medmindre en test fejler.

**Testet:** `introtur` 28 OK, 0 fejl i tre kørsler i træk (ca. 136 s hver). De to nye tjek fejler uden rettelserne. Billeder før og efter af det sorte hul (Normal, og 4K-udsnit i Høj 1 s inde i scenen) og af bøgerne er ens.

**Mangler:**
1. `git fetch origin`, merge `main` ind, og kør `node tests/koer-alle.mjs --ændret` i baggrunden (25 tests).
2. `/faerdig`.
3. Når orkestratoren har skrevet, at `main` er åben: PR og merge med `gh api`, og tjek `.merged`.
4. Ret "Ikke merget" i `docs/lige-nu/forloeb.md` før PR'en.
5. Skriv til orkestratoren med linket til målingen: https://espenohalloran.github.io/atomlab/?maal#introtur (vælg Høj på startkortet). **Farten på brugerens pc er først kendt, når brugeren har målt igen.** Det, der skal ses efter: ryk ved Gåderne (før 1.680 ms) og bøgerne (før 548 ms), og billeder/s og opløsningen ved det sorte hul (før 42 og 0,85).

**Uden for opgaven, ikke rettet:** Scenen Sort hul i Gåderne (`VENT_SHADERE`, 1 s i `js/gaader/scene.js`) kan stadig fryse, hvis shaderen tager over 1 s på Windows. Nu er udgaven på forhånd den rigtige, så fryset er kortere end før.
