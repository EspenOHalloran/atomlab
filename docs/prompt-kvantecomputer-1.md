# Prompt: Kvantecomputeren K1 (kuglen med pilen)

*Skrevet 25. december 2026. **Må først køres, når brugeren har svaret på spørgsmålene i [drejebogen](drejebog-kvantecomputer.md) afsnit 11,** og svarene er skrevet ind under "Jeres svar". Spor: Kvantefysik. **Model: Opus. Effort: høj.** Gren: `claude/kvantecomputer-k1` fra `origin/main`. Én PR.*

Navngiv chatten "Kvantefysik · Kvantecomputeren K1: Kuglen med pilen".

**Læs:** [lige-nu/kvantefysik.md](lige-nu/kvantefysik.md), [drejebogen](drejebog-kvantecomputer.md) afsnit 2, 3, 6 og 10 og "Jeres svar", regnestykkerne i [kvantecomputeren.md](fakta-kvantefysik/kvantecomputeren.md), [fælderne](erfaringer/fakta-faelder/kvantecomputer.md), [stilguiden](stilguide.md) B og C, tjekliste D, E og F, og [kode/kvante-2.md](kode/kvante-2.md) og [kode/kvante-3.md](kode/kvante-3.md) med `grep` (hvordan `bakke` og `toner` er lagt ind som scener).

**Byg:**
1. `js/data/kvantecomputer.js` uden DOM: qubittens tilstand, drejning, måling med et fast frø, to sammenfiltrede qubits og de fire kasser. Test i Node.
2. Scenen `kugle` i Kvantefysik (`SCENER` i `js/kvante.js`), hentet med `import()`: glaskuglen, pilen, ringen, rørene med svar.
3. Trin 2 og 3 i turen og laboratoriet med én qubit (drej op og ned, drej rundt, mål, forfra).
4. **Turen starter ikke af sig selv, og scenen står ikke fremme for brugeren som færdig,** før K3 (stilguiden A9). Brug en adresse (fx `?kugle`), til den er hel.

**Må ikke røres:** de andre scener i Kvantefysik ud over valget af scene, og Opdagelsernes og Livs filer.

**Må ikke påstås:** at en kvantecomputer prøver alle svar på én gang, at en qubit er 0 og 1 på samme tid, at den snart bryder al kryptering, eller at sammenfiltring sender beskeder.

Slut med `/faerdig`, status i sporets fil og prompten til K2 (maskinen i Blender, skitse først).
