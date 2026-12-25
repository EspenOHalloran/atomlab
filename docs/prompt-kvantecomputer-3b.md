# Prompt: Kvantecomputeren K3b (tjek, dokumenter og merge af K3)

*Skrevet 25. december 2026 af K3-sessionen, der stoppede ved grænsen for samtalens størrelse. Spor: Kvantefysik. **Model: Opus. Effort: høj.** Gren: fortsæt på `claude/kvantecomputer-k3` (merge `origin/main` ind først). Én PR for hele K3.*

Navngiv chatten "Kvantefysik · Kvantecomputeren K3b: Tjek og merge".

**Læs:** [prompten til K3](prompt-kvantecomputer-3.md), [lige-nu/kvantefysik.md](lige-nu/kvantefysik.md), [fælderne](erfaringer/fakta-faelder/kvantecomputer.md), tabellen i [fakta](fakta-kvantefysik/kvantecomputeren.md) og `git diff origin/main --stat`. Koden er kommenteret, så læs kun de filer, der skal rettes.

**Bygget og pushet:**
- **Trin 4 `to`:** `js/kvante/par.js`. **Trin 5 `kasser`:** `js/kvante/kasser.js`. Kassen er fra Blender (`billeder/kvante/lav_kasse.py`, `kasse.glb` 163 KB og `kasse-lille.glb` 121 KB). Kuglerne, båndet og bølgerne er i koden, fordi de følger regnestykket.
- **Laboratoriet:** Én qubit, To qubits, Fire kasser og Maskinen (`sætMåde` i `js/kvante-kugle.js`), med "Til kuglen ›" som vej tilbage.
- **Turen er frem:** `id: 'kuglen'`, i `FORLØB`, `?forloeb=kuglen`, 4 ture i `js/main.js`, og `VIS_KUGLEN` og `?kugle` er væk. Opsamling, hjælp, fire spørgsmål i `js/data/hvorfor.js` (`kvanteGodTil`, `kvanteLangt`, `kvanteFejl`, `kvanteUdseende`) og links fra Ordbogen er skrevet.
- **Testet:** `kvante-kugle` er grøn (20 tjek). **Ingen andre tests er kørt.**
- **Set på billeder:** turens trin 4-5 på pc, 844×390 og 800×1340, og laboratoriet på pc.

**Mangler:**
1. **`/faktatjek`** af alle nye tekster: trin 4-5, opsamlingen, `PAR` og `KASSER` i `js/data/kvantecomputer.js`, de fire spørgsmål, "Vil du vide mere?", "Ærligt talt" og hjælpen. Skriv resultatet i faktafilen. Magne ("bliver samlet", "de første forsøg ventes i 2027") er **kun set i søgeresultater** (qunorth.com og quantum.microsoft.com er lukkede i miljøet). Orkestratoren er spurgt om adgang, og svaret mangler.
2. **Tests:** `js/main.js` er ændret, så `--ændret` kører alt (ca. 30 min, i baggrunden). Kig især efter `forloeb`, `forloeb-plads`, `karrusel`, `sti`, `kvante*`, `ordbog` og introturen, og efter det gamle antal ture (3 i Kvantefysik).
3. **Trin 1 på 844×390 og 892×412:** Skiltet og den gule pil deler den lille scene.
4. **Billeder:** `node tests/vaerktoejer/kvante-kasser.mjs pc|tablet|hoejkant|telefon|lille tur|lab`. Tablet (1340×800), laboratoriet på telefon og "Det så du" er ikke set. Beslagenes glans er sat ned til 1,3, efter at billederne blev taget: Se efter, om de stadig er gyldne og ikke brænder ud ved stjernen. `tests/vaerktoejer/kvante-maskine.mjs` bruger stadig `?kugle`, og `kvante-nedtur.mjs` er rettet, men ikke prøvet.
5. **Dokumenter:** `docs/kode/kvante-4.md` ("Skjult til K3" og "K3 skal" er forældet), testadgang, `billeder/kvante/KILDER.md`, `tests/docs/`, drejebogens byggetrin, listen i `docs/plan-fable.md`, "Ikke afprøvet", oversigten `docs/lige-nu.md` og prompten til L1 (låsen, drejebogen afsnit 4).
6. **Farten på Tab A11 er ikke målt** (hverken maskinen eller de nye scener). Tabletten får `kasse-lille.glb` og den lette spejling. Tag brugerens tal med, hvis de er kommet.
7. **Arket (pc, tablet og telefon) og testresultatet til orkestratoren, før der merges.** Lav først PR og merge, når orkestratoren skriver, at main er åben.

**Må ikke røres:** `js/data/opdagelser/`, `js/bog.js` og Opdagelsernes blok i `style.css` (Curies bog). Linket fra Bohrs svarsedler hertil ("Se to sammenfiltrede qubits") er derfor ikke lavet: Giv det til sporet Videnskabsfolkene.
