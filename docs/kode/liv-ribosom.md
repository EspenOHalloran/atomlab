# Koden: Ribosomet og budbringerne i Liv

*Lavet 1. januar 2027 (Liv PR 3b, [reviewet](../review-liv.md) nr. 3). Resten af "Fra opskrift til protein" står i [liv.md](liv.md).*

- **`js/liv/ribosom.js`** bruges af `ProteinTegning` i `js/liv/protein.js`:
  - `lavRibosom()` giver `{ gruppe, hent(aktiv), opdater(dt, fremme, åben), sæt(alfa, fra), slags(), test() }`. Modellen hentes, når man trykker "Se genet blive læst" eller "Læs selv" (`hent`). Er den ikke kommet 3 sekunder efter, at ribosomet skulle ses (`VENT`), kommer de to glatte æg i stedet. De bliver stående, til ribosomet er væk igen (`ventende`).
  - `lavBudbringer(D, rBase, rPerle)`: en budbringer som et L af snoet RNA, bygget i koden (én form, delt af alle tre). `drej(vinkel)` vrider armen om stilken i shaderen, mens de tre baser bliver stående over ordet.
  - `vådtMateriale()`: lyset fra cellen (`GLSL_LYS`) på kugler, pinde og RNA. Bruges af kæden, RNA'et og budbringerne. Det er altid `transparent` og tones med `uOpacitet` (`sætAlpha` i protein.js kender begge slags). DNA'et er stadig `MeshStandardMaterial`.
- **Formen fra Blender:** `billeder/liv/lav_ribosom.py` laver `ribosom.glb` (358 KB) og `ribosom-lille.glb` (166 KB, tablet og telefon) på et halvt minut. Den er modelleret efter kendemærkerne (hoved, næb, skulder, platform og fødder på den lille del, midterknold, L1- og P-stilk og tunnel på den store), ikke efter målte atomer. Punkternes farve: r = kroge (AO), g = protein.
- **Retningerne passer til hinanden:** x går fra E over P til A (RNA'et læses mod højre), y fra den lille til den store del, og z ud mod den, der ser. Hovedet, midterknolden og budbringernes knæ vender frem.
- **Snittet** er et plan for hver del (`SNIT`: den lille ved z = -0,75, den store ved -1,0). Det åbner sig på `ÅBN` 1,3 s, når ribosomet begynder at læse. Snitfladen er formens bagside, og dens farve slås op der, hvor synslinjen rammer planet, så mønsteret ligger stille, når man drejer.
- **Hænger sammen:** `TUNNEL` og budbringernes plads i `lav_ribosom.py` følger `STI_START`, `A_TOP`, `P_TOP` og `BUD_DREJ` i `protein.js` og `KNÆ` og `TOP` i `ribosom.js`. Ændres den ene, skal modellen laves igen. `A_TOP` og `P_TOP` står én byggesten fra hinanden (testen `liv` tjekker det).

**Farten** (`FOER=<main på en anden port> node tests/vaerktoejer/liv-ab.mjs tablet ribosom ret`, uden grafikkort, kun forholdet tæller): Hele billedet med glød 140 → 152 ms (+9 %), kun scenen 37 → 59 ms. Cellen er tungere (171-175 ms). "Skift et bogstav" er uændret. **Ikke målt på Tab A11** (punkt i [ikke-afproevet.md](../ikke-afproevet.md)).
