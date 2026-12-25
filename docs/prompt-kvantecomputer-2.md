# Prompt: Kvantecomputeren K2 (maskinen i Blender og trin 1)

*Skrevet 25. december 2026 efter K1. Spor: Kvantefysik. **Model: Opus. Effort: høj.** Gren: `claude/kvantecomputer-k2` fra `origin/main`. Én PR.*

Navngiv chatten "Kvantefysik · Kvantecomputeren K2: Den gyldne lysekrone".

**Læs:** [lige-nu/kvantefysik.md](lige-nu/kvantefysik.md), [drejebogen](drejebog-kvantecomputer.md) afsnit 3 (trin 1 og "Hvad scenen viser"), 6 og "Jeres svar", tallene om kulde i [kvantecomputeren.md](fakta-kvantefysik/kvantecomputeren.md), [fælderne](erfaringer/fakta-faelder/kvantecomputer.md), [erfaringer/blender.md](erfaringer/blender.md), [kode/kvante-4.md](kode/kvante-4.md) (kuglen fra K1), bænken fra Blender i [kode/kvante-3.md](kode/kvante-3.md) (`js/kvante/baenk-blender.js`, `js/blender/hent.js` og `billeder/kvante/lav_baenk.py` som mønster), [stilguiden](stilguide.md) B og C og tjekliste D, E, E3 og F.

**Først en skitse:** to-tre vinkler af den gyldne "lysekrone" fra Blender (hele maskinen, midt i den og chippen nederst) på ét ark til orkestratoren. Vent på svar, før den bygges færdig.

**Byg:**
1. Maskinen i Blender: plader, stænger, snoede rør og ledninger, kobberblok og chip. Stænger og rør ligger én gang i filen og sættes ind mange gange. Guldet skal have store, bløde lys at spejle. Vores egen form uden et firmas mærke. Højst ca. 0,6 MB på tablet, med "Henter …" og en enkel nødløsning.
2. Trin 1 `maskine` først i `js/data/forloeb/kvante-kuglen.js`: Man trækker ned langs den gule pil, kameraet følger fingeren ned gennem pladerne, og et skilt viser temperaturen (levende tal, stilguiden A10) og ét kendt sammenligningspunkt ad gangen. Slå temperaturerne på pladerne op (`/faktatjek`), for faktafilen har kun chippens. Til sidst går kameraet ind i chippen, og en qubit bliver til kuglen. Sig, at maskinen normalt er lukket inde i en stor dåse.
3. Ordene qubit og kvantecomputer i Ordbogen. Trin 2's `spørg` siger nu, at en kvantecomputer regner med qubits: Ret den, så det ikke står to gange.

**Stadig kun med `?kugle`:** Turen er først hel i K3. Behold `id: 'kuglen-k1'`.

**Må ikke røres:** de andre scener i Kvantefysik og Opdagelsernes og Livs filer. **Må ikke påstås:** se fælderne.

Slut med `/faerdig`, et ark med billeder til orkestratoren før merge, status i sporets fil og prompten til K3 (trin 4-5, opsamling, kort med dato, ord og links, og listen "K3 skal" i kode/kvante-4.md).
