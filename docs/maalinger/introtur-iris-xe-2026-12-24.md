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

## Årsagen til hakkene, og rettelsen (natten til 25. december 2026)
*Målt i testbrowseren (uden grafikkort) ved at skrive `renderer.info.programs` og alle hentninger til grafikkortet ned i hvert billede. **Hakkene i millisekunder kan ikke måles rigtigt her**, kun at det, der gav dem, er væk. Det mangler en ny måling på Iris Xe.*

- **De fire shadere:** `klar()` kaldte `renderer.compile(gruppe, kamera, scene)`, mens gruppen stod i scenen. Three.js finder lamperne både i scenen og i det, den får, så hyldens to egne lamper blev talt to gange. I nøglen stod 2 punktlamper, 2 spotlamper og 2 skyggekort, men scenen tegnes med 1 af hver. Alle syv shadere fra `klar()` var spildt. Tre rigtige blev lavet lige før scenen (57 ms i målingen), og de sidste fire (det løse stykke papir, skyggen, ringen og kuglen) først, da Huygens' bog kom ind i billedet efter ca. 3-4 sekunder. Nu tælles lamperne én gang.
- **De to hak "uden kendt årsag" (55 og 59 ms):** 14 billeder kom først i grafikkortet midt i scenen, bl.a. to omslag på 1024 × 1489 med hver to billeder efter ca. 3,5 og 5 sekunder. Det passer med klokkeslættene, men er ikke bevist. Nu lægges alle billeder op i `klar()`.
- **SMAA → FXAA:** Skiftet lavede én ny shader. Nu laves den bag startkortet, kun i turen og kun på pc. Resten af AtomLab laver den ikke.
- **Efter rettelsen:** 0 nye shadere og 0 nye billeder i hele scenen (før 4 og 14), og 0 ved skiftet til FXAA (før 1).
- **Ventetiden** (fire gange hver, skiftevis, testbrowseren): 4,94 s før og 5,03 s efter i gennemsnit, mindre end udsvingene (4,70-5,25 s). Tiden til at gøre shaderne færdige faldt fra ca. 245 til 45 ms.
- **Udseendet:** Otte billeder (2,5, 8, 11,4 og 16 s på pc i 1920 × 1080 og tablet i 2010 × 1200) er ens pixel for pixel før og efter.

## Hvad det koster at tegne hylden
*Målt, før reolen blev flyttet bagest. Testbrowseren tegner med processoren, i 1280 × 720. Tallene viser, hvad der er tungest, ikke tiden på et Iris Xe, og teksturopslag er nok dyrere her end på et grafikkort. Udsving ca. ±5 %.*

| Slået fra | Åben bog (16 s) | Hylden (2,5 s) |
|---|---|---|
| Bump (læderets buler) | −28 % | −25 % |
| Anisotropi 16/8 → 1 (→ 4) | −33 % (−21 %) | −30 % |
| De gamle bøger bagved | −18 % | −33 % |
| Spejlinger | −13 % | −11 % |
| Ruhed og metal | −12 % | −19 % |
| Skygger (tegning og opslag) | −7 % | −9 % |
| Glød | −6 % | ikke målt |
| Kantudglatning (FXAA i stedet: 0 %) | −9 % | ikke målt |
| Støvet, Saturn og rummets lys | 0-2 % | støvet 0 % |
| **Reolen tegnes efter bøgerne** | **−32 %, helt ens billede** | **−34 %, helt ens billede** |

**Lavet 25. december 2026 (valgt af orkestratoren, kan ændres af jer): Reolen tegnes efter bøgerne.** Three.js tegner i den rækkefølge, materialerne er lavet, så væggen og de gamle bøger blev tegnet først og malet over af de nye bøger og siderne. Med `renderOrder = 1` på reolens gruppe i `lavReol` (én linje) springes det skjulte over. Alle otte billeder er stadig ens pixel for pixel med den gamle udgave. Tiden i testbrowseren faldt fra ca. 1.640 til 1.030 ms ved den åbne bog og fra 990 til 705 ms langs hylden. Hvor meget det giver på Iris Xe, vides ikke. Skygger, spejlinger og anisotropi er ikke rørt.
