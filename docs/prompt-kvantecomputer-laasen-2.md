# Prompt: Låsen L2 (trin 4-5, laboratoriet, opsamlingen, og turen kommer frem for alle)

*Skrevet 25. december 2026 efter L1c. Spor: Kvantefysik. **Model: Opus. Effort: høj** (xhigh til faktatjekket af nyheden). Ny gren `claude/laasen-l2` fra `origin/main`. Skal det deles, så L2a (trin 4-5) og L2b (laboratoriet, opsamlingen og frem for alle).*

Navngiv chatten "Kvantefysik · Låsen L2: rytmen og de nye låse".

**Læs:** [lige-nu/kvantefysik.md](lige-nu/kvantefysik.md), [drejebogen](drejebog-kvantecomputer.md) afsnit 4 og "Jeres svar", [fakta-kryptering.md](fakta-kryptering.md), [fælderne](erfaringer/fakta-faelder/kvantecomputer.md), [kode/kvante-5.md](kode/kvante-5.md), `js/kvante-laas.js`, `js/data/laas.js` og `js/data/forloeb/kvante-laasen.js`, stilguiden og tjekliste B, D, E og F.

**Først:** Bed om `www.nsa.gov` med `update_environment` ("Jeres svar" nr. 5). Nyheden fra december 2026 kommer kun med, hvis NSA's egen side og en uafhængig kilde støtter den. Ellers udelades den. Slå tallene i afsnit 8 i faktagrundlaget op igen.

**Byg:**
1. **Trin 4 `rytme`:** Låsen 21. *Næste tal* giver 2, 4, 8, 16, 11, 1 som seks lamper i en ring, der lukker sig, når rækken begynder forfra. Rytmen 6 åbner låsen (3 · 7). `række`, `rytme` og `åbnMedRytme` er lavet og testet. Mærket om rekorden (21, 2012, "med hjælp").
2. **Trin 5 `skift`:** Gættet først, så hylden med gemte kasser, årene, der går, og den nye lås.
3. **Laboratoriet "Byg din egen lås":** to primtal, en besked, Lås, Åbn med nøglen og Find rytmen. `lavLås`, `lås` og `åbn` er lavet. Kun til leg, og det står der. De tre knapper fra L1 (Kassen, Blokkene, Hjulet) skal passe ind i højst fem ting i venstre panel.
4. **Opsamlingen, de fire spørgsmål, ordene og links** (drejebogen afsnit 4). "Ærligt talt" mangler, at den slags lås som regel kun låser en lille nøgle, og at en stor nok kvantecomputer også kunne åbne de andre gamle slags.
5. **Frem for alle:** id `laasen`, den fulde kernesætning, `FORLØB` i `liste.js`, og væk med `VIS_LÅSEN` og `hidden`. Testene, der tæller ture, og forsidens ring (se, hvad K3 gjorde i PR #1140).

**Blender:** hylden, de gemte kasser (den samme kasse igen med `InstancedMesh`) og den nye lås (den gamle med en anden form eller farve). Skitse til orkestratoren først. Højst ca. 0,2 MB mere på tablet.

**Må ikke påstås:** se fælderne ("RSA er brudt", "kun en kvantecomputer", "de nye låse kan ikke brydes", "delt med 21, så metoden virker allerede"). Et tal for antal forsøg skal passe, også når man gør det i en anden rækkefølge.

Slut med `/faktatjek`, `/faerdig` og et ark til orkestratoren før merge. Prøven med jeres søn er punkt K i [Ikke afprøvet](ikke-afproevet.md).
