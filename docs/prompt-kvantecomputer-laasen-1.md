# Prompt: Låsen L1 (modellerne, regnestykkerne og trin 1-3)

*Skrevet 25. december 2026 efter K3. Spor: Kvantefysik. **Model: Opus. Effort: høj.** Ny gren `claude/laasen-l1` fra `origin/main`. Én PR.*

Navngiv chatten "Kvantefysik · Låsen L1: Lås og primtal".

**Læs:** [lige-nu/kvantefysik.md](lige-nu/kvantefysik.md), [drejebogen](drejebog-kvantecomputer.md) afsnit 4, 6, 10 og "Jeres svar", [fakta-kryptering.md](fakta-kryptering.md), [fælderne](erfaringer/fakta-faelder/kvantecomputer.md), [kode/kvante-4.md](kode/kvante-4.md) ("To qubits og fire kasser"), [blender.md](erfaringer/blender.md), stilguiden og tjekliste D, E og F.

**Byg:**
1. **Blender:** hængelåsen i to dele (bøjlen flyttes i koden), kassen, nøglen, primtalshjulet og bordet. Genbrug træet og rummets lys fra `billeder/strom/`. Vis en skitse med to-tre vinkler til orkestratoren, før de færdige filer laves. Højst ca. 0,6 MB på tablet.
2. **`js/data/laas.js`** uden DOM: primtal, gange, find de to primtal, rytmen (til trin 4) og låsen med små tal. Test i Node.
3. **Scenen `laas`** i Kvantefysik, hentet med `import()`, og turens trin 1-3 (`smaek`, `gange`, `tilbage`).

**Turen er ikke hel før L2.** Vis den kun med `?laas`, som K1 og K2 gjorde med `?kugle` (stilguiden A9): `id: 'laasen-l1'`, ikke i `FORLØB`, rækken `hidden`.

**Må ikke røres:** kuglen, kasserne og de andre scener i Kvantefysik og andre spors filer. **Må ikke påstås:** se fælderne ("RSA er brudt", "al kryptering bruger primtal").

**Før L2:** `www.nsa.gov` skal åbnes i miljøet (`update_environment`, "Jeres svar" nr. 5). Alle nye tekster gennem `/faktatjek`. Slut med `/faerdig`, et ark til orkestratoren før merge og prompten til L2.
