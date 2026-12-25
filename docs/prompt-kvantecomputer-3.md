# Prompt: Kvantecomputeren K3 (trin 4-5, opsamlingen og turen frem)

*Skrevet 25. december 2026 efter K2. Spor: Kvantefysik. **Model: Opus. Effort: høj.** Gren: `claude/kvantecomputer-k3` fra `origin/main`. Én PR.*

Navngiv chatten "Kvantefysik · Kvantecomputeren K3: To qubits og fire kasser".

**Læs:** [lige-nu/kvantefysik.md](lige-nu/kvantefysik.md), [drejebogen](drejebog-kvantecomputer.md) afsnit 3 (trin 4 og 5, "Hvad scenen viser", "Det så du", laboratoriet) og "Jeres svar", [kode/kvante-4.md](kode/kvante-4.md) (hele filen, også "K3 skal"), [fælderne](erfaringer/fakta-faelder/kvantecomputer.md), [fakta](fakta-kvantefysik/kvantecomputeren.md), stilguiden B og C og tjekliste D, E og F.

**Byg:**
1. **Trin 4 `to`:** To kugler. "Bind sammen": Pilene skrumper ind til midten, og et lysende bånd kommer frem. Så måles der 10 gange, og svarene er ens hver gang. Regnestykket er `bindSammen()` og `målAlle()`, og `sætPil` følger allerede pilens længde.
2. **Trin 5 `kasser`:** Man gemmer selv stjernen i en af fire kasser og trykker "Kig". Bølgerne i tre trin over ca. 4 sekunder (`kassetrin`, `kig`). Gættet: Turen har så to gæt, og det er det højeste (stilguiden B4).
3. **Laboratoriet:** Vælg én qubit, to qubits eller fire kasser. **Maskinen skal også kunne ses frit** (stilguiden B7): Brug `lavNedtur` fra `js/kvante/nedtur.js` med en vej tilbage til kuglen. I dag er den kun til turen. Spørgsmålene med dato (Magne og hvor langt man er) skal slås op igen.
4. **Opsamlingen** ("Det så du" med hvorfor og betydning), hjælpen, ord og links (`opdagelser:bohr:sedlerne`).
5. **Turen frem:** `id: 'kuglen'`, turen i `FORLØB` i `liste.js`, `?forloeb=kuglen`, og `VIS_KUGLEN` og `hidden` væk. Så gælder testene `forloeb` og `forloeb-plads` også den: Tjek trin 1 på 844×390 og 892×412, for skiltet og den gule pil deler den lille scene. Prøv også, om introturen rammes.

Vurdér Blender for kasserne (regel i CLAUDE.md), og skriv svaret i PR'en. Alle nye tekster gennem `/faktatjek`.

**Må ikke røres:** de andre scener i Kvantefysik og andre spors filer. **Må ikke påstås:** se fælderne ("prøver alle svar på én gang").

Slut med `/faerdig`, et ark til orkestratoren før merge, status i sporets fil og prompten til L1 (låsen, drejebogen afsnit 4).
