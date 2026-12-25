# Prompt: Låsen L1c (test, faktatjek, dokumenter og merge)

*Skrevet 25. december 2026 af L1b-sessionen, der standsede på grund af samtalens størrelse. Spor: Kvantefysik. **Model: Opus. Effort: høj.** Fortsæt på grenen `claude/laasen-l1` (ikke en ny). Én PR for L1, L1b og L1c.*

Navngiv chatten "Kvantefysik · Låsen L1c: test og merge". Merge først `origin/main` ind. Læs kun denne fil, `js/kvante-laas.js`, `js/data/laas.js` og `js/data/forloeb/kvante-laasen.js` (ikke K1-K3's kode, den er brugt som forbillede). `billeder/kvante/lav_laas.py` og `js/kvante/laas.js` læses kun, hvis noget skal rettes i scenen.

## Lavet (på grenen, ikke merget)
- **Modellerne:** `laas.glb` (565 KB), `laas-lille.glb` (372 KB) og `laas-lys.webp` fra `lav_laas.py lys model`. Tabletten henter ca. 0,49 MB med træet og rummet.
- **Scenen** `js/kvante/laas.js` (materialerne i `laas-blender.js`, enkle klodser med `?simpel`), **styringen** `js/kvante-laas.js`, `js/kvante.js` (scenen `laas`, kun med `?laas`), sektionen `.kv-kun-laas` i `index.html` og én linje i `style.css`.
- **Turen** `laasen-l1` med trin 1-3. Set igennem på pc, 1340×800, 375×667 og 667×375 (hjul, lås og blokke er med samtidig, og tallene kan læses) med `node tests/vaerktoejer/kvante-laas.mjs [pc|tablet|hoejkant|telefon|lille] [simpel] [kun disse billeder]` (ca. 1 minut pr. størrelse, kør to ad gangen).

## Mangler
1. **`tests/kvante-laas.mjs`** (5-10 tjek), og testen skrevet ind i `tests/koer-alle.mjs` (listen og de ændrede filer): regnestykkerne i Node, teksterne (korte, ingen fælder), at scenen og filerne ikke hentes uden `?laas`, og at rækken er skjult, trin 1 med rigtige tryk til `åbnet`, et rigtigt træk i en blok (`sted('blokA')`, styringen er slået fra imens) til 143, et rigtigt træk i hjulet og 7 forsøg til 17, mærkerne inden for scenen på telefonen, `?simpel`, og et skærmskift midt i et træk. `?test` starter ikke turen: brug `atomlabTest.kvante.laas.startTur()`. `spol(sek)`, `scene()`, `tal()`, `rammer()` og `mærkeKasser()` findes.
2. **`/faktatjek`** af teksterne i de to datafiler og "Ærligt talt" i `index.html` mod [fakta-kryptering.md](fakta-kryptering.md) og [fælderne](erfaringer/fakta-faelder/kvantecomputer.md) (617 cifre, 270 cifre i september 2026, "mange millioner år").
3. **Ikke prøvet endnu:** højkant (800×1340), laboratoriet efter turen (de tre knapper og Forfra), "Næste ›" uden selv at gøre noget (`visMig`), `reducer bevægelse`, langsomt net, skift til bænken og tilbage (lampen), og om `/faerdig` finder ubrugt kode.
4. **Dokumenter til sidst:** `docs/kode/kvante-5.md` (og oversigten i `docs/kode.md`), `docs/kode/testadgang-2.md`, `billeder/kvante/KILDER.md`, sporets fil, `docs/ikke-afproevet.md`, `docs/blender-proeve/` (arket til orkestratoren), `tests/README.md` og `tests/docs/`, og prompten til L2.
5. **Før merge:** `node tests/koer-alle.mjs --ændret`, arket på grenen, skriv til orkestratoren, og vent på "main er åben for dig".

## Valgt undervejs (valgt af Claude, kan ændres af jer)
- 2 er prøvet fra starten i trin 3, så man ser, hvad et forsøg er. Derfor tæller det første tryk som nr. 2.
- Blokkene med "?" står der hele tiden i trin 3 og får 17 og 23, når låsen springer op. På smalle skærme står de foran hjulet og låsen.
- På rejsen står kassen og kameraet stille, og bordet og lyspunkterne glider forbi.
- Knappen "Gang dem" gør det samme som trækket i trin 2.

## Erfaring til `docs/erfaringer/skaerme-og-ui.md`
En del uden `fokus` får ikke kameraet stillet igen, når Så gør linjen højere på en telefon på højkant (blokkene lå bag linjen). `fokus: () => udsnit()` i delens tur løste det. Lyse flader, der peger op mod lampen (hjulet, papiret), brænder ud: Giv dem en mørkere farve i materialet.
