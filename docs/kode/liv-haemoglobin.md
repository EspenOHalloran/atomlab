# Koden: Proteinet i Liv (hæmoglobin)

*Lavet 1. januar 2027 (Liv PR 3a, [reviewet](../review-liv.md) nr. 2). Resten af "Fra opskrift til protein" står i [liv.md](liv.md) og [liv-ribosom.md](liv-ribosom.md).*

- **Data:** `js/data/liv/haemoglobin.js` (14 KB) er lavet af `lav-haemoglobin.mjs` ud fra `2DN2-udsnit.pdb` (74 KB, skåret ned af værktøjet selv fra hele filen). `KÆDER` er de fire kæder (`slags`, `ryg` med Cα i Å og `helix`), `KÆDER[0]` er vores β-kæde. `SIDE` er midten af hver aminosyres egen gruppe i den, og `HÆM` er de fire hæm. Værktøjet stopper, hvis β-kæden ikke er `HBB.protein` uden det første M. Nul er midt i molekylet, z er halvomgangs-aksen, og x peger mod vores β-kæde.
- **`js/liv/haemoglobin.js`** bruges af `ProteinTegning` i `js/liv/protein.js`:
  - `Baand(antal, mat)`: ryggen som et bånd, regnet ud på CPU'en. `sæt(punkter, fladt, grad)`: fladt i spiralerne (`BRED`, `TYK`) og en tråd imellem (`TRÅD`, som pindene på den løse kæde).
  - `Foldning(fra, midt)`: `sæt(t)` regner ryggen `P` og kuglerne `B` ud fra t (0-1), ikke fra `dt`, så pause, ⏩ og spoling giver det samme. Først snor spiralerne sig (`snoet`), så samler de sig som stive stykker (fra t = 0,35), og naboerne holdes ca. 3,8 Å fra hinanden hele vejen. M (nummer 0) falder af ved `KLIP`. `centrum` er β-kædens plads i hele molekylet.
  - `lavKvartet()`: de tre andre kæder (kun bånd) og de fire hæm. `sæt(s, alfa)`: s = 0 er langt ude og usynlige, 1 er samlet.
- **I `protein.js`:** `lavHæm()` laver det hele, første gang man trykker på noget, der bygger en kæde (ca. 11 ms). `'fold'` varer `FOLD_TID` 5 s. I `'færdig'` går `s` fra 0 til 1: `SAML` = 1 s ventetid og 3 s, hvor de andre kommer til (`samlet`). Billedet følger kædens midte (`foldning.højde`). Kun HBB kan foldes: `Foldning` kaster en fejl ved en kæde med en anden længde.
- **Turen** "Hvad står der i opskriften?" trin 3 bruger det samme. Kuglerne har dér én farve.
- **Test:** `atomlabTest.liv.hæm()` giver `{ samlet, klippet, kæderne, bånd, nabo: [mindst, størst], skævt, bredde }` i Å (`bredde` i enheder). Billeder: `liv-billeder.mjs <størrelse> protein fold-45 fold-99 ordene`.

**Farten** (`liv-ab.mjs tablet protein` mod `main`, uden grafikkort, kun forholdet tæller): Hele billedet 123 → 133 ms (+8 %), kun scenen 31 → 39 ms. Foldningen koster 0,3 ms pr. billede på CPU'en, 57.000 trekanter og 18 tegnekald. **Ikke målt på Tab A11** (punkt Y i [ikke-afproevet.md](../ikke-afproevet.md)).
