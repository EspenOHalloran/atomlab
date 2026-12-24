# Måling: Introturen på Iris Xe (24. december 2026 kl. 23.20, brugerens måling)

*Brugerens ord: "boghylden er sindssygt flot i introen - men jeg kan godt mærke det presser min computer." Chrome 160, Intel Iris Xe, 1536 × 864 (devicePixelRatio 1,25), lærred 1920 × 1080, Normal. Hele turen med `?maal#introtur`. Måleren blev ikke nulstillet ved hylden, så gennemsnittene gælder hele turen (172 s), men rykkene har klokkeslæt.*

**Hele turen:** gennemsnit 56 billeder/s, median 17 ms, 95 % under 25 ms, 99 % under 33 ms, 39 ryk over 50 ms. Teksturer højst 390 MB (skøn). Til sidst (Jorden): 60 billeder/s, grafikkortet 12 ms.

## Boghylden (kl. 23.19.36 til ca. 23.19.54)
| Klokken | Hvad | Hvornår |
|---|---|---|
| 23.19.36 | 136 ms (7 nye shadere) og 477 ms: 57 ms shadere og 397 ms kort (`huygens-s48.webp` 255, `trae.webp` 41, `huygens-s16.webp` 29 og 37 små) | Mens der hentes. Klar efter 1.178 ms |
| 23.19.39 | 78 ms: ny shader (diffuse, opacity, transmissionMapTransform) 73 ms | Midt i scenen |
| 23.19.40 | 83 ms: ny shader (MeshStandard) 77 ms | Midt i scenen |
| 23.19.40 | 74 ms: ny shader (uSynlig, uPapir) 69 ms | Midt i scenen |
| 23.19.40 | 73 ms: ny shader (uSynlig, uPapir, uPol) 68 ms | Midt i scenen |
| 23.19.40 og 42 | 55 og 59 ms, ingen kendt årsag | Midt i scenen |
| 23.19.50 | 105 ms: vagten skiftede SMAA → FXAA ved **33 billeder/s** | Sidst i scenen, tæt på siden og Saturn |

**Det, tallene viser:**
1. **Fire hak på 70-80 ms** kort inde i scenen, fordi fire shadere først laves færdige dér, selv om `klar()` i `js/bog/intro-hylde.js` skulle have lavet dem. Hvorfor er ikke undersøgt.
2. **Grafikkortet kan ikke følge med:** ca. 33 billeder/s, da vagten greb ind. Hvad der koster (skygger, spejlinger, de fire billeder pr. materiale, anisotropi 16), er ikke målt.
3. Vagtens skift giver selv et hak på 105 ms.

**Brugerens krav (24. december 2026 kl. ca. 23.22):** "boghylden er klart den flotteste del af introen, så jeg ville også være ked af hvis vi var nødt til at lave meget om i den eller gøre den synligt mindre pæn". Hylden må altså **ikke** blive synligt mindre pæn.

**Forslag (kræver brugerens ja):** Kun det, der ikke kan ses: De fire shadere gøres færdige i `klar()`, og FXAA laves på forhånd til turen. Find så med målinger, hvad grafikkortet bruger tiden på. Skygger, spejlinger og anisotropi røres kun, hvis billeder før og efter ikke kan skelnes. Ellers bliver hylden, som den er, også selv om den så ikke når 60 billeder/s på Iris Xe. Mål igen på Iris Xe med "Nulstil", når hylden kommer.

**Brugerens ja (24. december 2026 kl. ca. 23.34):** "Ret hylden usynligt" og "Ret hakkene". Det gælder kun hakkene (shaderne og FXAA på forhånd), og hylden skal se ud præcis som nu. Skygger, spejlinger og anisotropi røres ikke. Prompten: [prompt-hylden-hak.md](../prompt-hylden-hak.md).
