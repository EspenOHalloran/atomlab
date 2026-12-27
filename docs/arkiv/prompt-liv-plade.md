# Prompt: Liv PR 4b, pladen med gelé og bakterier i Blender

*Brugt 27. december 2026 (Liv PR 4b er lavet). Skrevet 26. december 2026 af sessionen "Liv · PR 4". **Model: Opus. Effort: high.** Spor: Molekyler. Gren: `claude/liv-plade`. Brugerens go fra 26. december 2026 ("forbedringer af Liv … hvis det ikke er alt for stort") gælder PR 4, og pladen er den sidste del af den. Kode-delen (bogstaver, gasser, RNA'et og skiltene) er merget.*

Læs `docs/lige-nu/molekyler.md`, nr. 9 i [review-liv.md](../review-liv.md), "Turen Fejlen, der hjalp" i `docs/kode/liv-ture.md`, `js/liv/plade.js`, [blender.md](../erfaringer/blender.md) og [blender-2.md](../erfaringer/blender-2.md), og brug Millers opstilling som mønster (`billeder/miller/lav_opstilling.py`, `js/liv/opstilling-blender.js` og `VIL_HAVE` i `js/begyndelsen.js`).

**Problemet:** Bakterierne er flade farver, og intet ligner en plade. Man ser hverken gelé, skål eller bord.

**Forslag:**
1. **Blender** (`billeder/liv/lav_plade.py`, højst ca. 0,4 MB på tablet): et mørkt laboratoriebord, en lav, firkantet skål af klar plast med tykke kanter og runde hjørner, geleen med en blød kant op ad siden og næsten usynlige samlinger mellem båndene, og en podenål ved siden af. Alt står stille, så lampen bages med.
2. **Bakterierne bliver i koden,** for de er data. I stedet for op til 10.000 små cirkler: én flade med et lille billede på `PLADE_KOL` × `PLADE_KOL` (farve og hvor langt feltet er vokset), og en shader, der gør dem til en våd, let buet måtte, hvor man stadig kan se de enkelte prikker, for dem trykker man på.
3. Pladen vippes lidt, så den ligger på bordet. `feltVed`, `punkt`, ringene, stregen, skiltet og pulsen i trin 4 skal stadig passe, og målene (`SIDE` 20) er de samme.
4. **Kun med `?plade=blender`,** til brugeren har set den. Uden den er alt som nu, og den gamle er reserven, hvis filen ikke kan hentes (`js/blender/hent.js`). Prøv et langsomt net.

**Må ikke ændres:** modellen i `js/data/liv/plade.js`, teksterne, turens trin og farverne efter antal fejl. Pladen i det rigtige forsøg (Baym m.fl. 2016) var sort af blæk med hvide bakterier. Farverne hos os er valgt, og det står allerede i "Ærligt talt". Tjek dér, om teksten stadig passer.

**Færdig:** 5-8 tjek i en ny test, billeder før og efter (`node tests/vaerktoejer/liv-billeder.mjs pc plade`), farten før og efter (`liv-ab.mjs`), `/faerdig`. Rør ikke PR 3 (proteinet og ribosomet).
