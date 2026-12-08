# Prompt: Grafikindstillingen "Høj" på pc'er, der kan klare det

*Skrevet af orkestratoren 7. december 2026. Jeres go samme dag ("ja til alle dine anbefalinger") efter målingen på jeres laptop (Iris Xe: 60 billeder/s, grafikkortet 10 ms pr. billede i Stå på Enceladus). Startes efter L4 (Titan). Model: Opus. Effort: høj (xhigh, hvis en ny shader er svær). Spor: Småting (fælles grafik i `js/scene3d.js`), med Måner og Solsystemet som de første brugere.*

---

Navngiv chatten "Småting · Grafikindstillingen Høj". Læs CLAUDE.md-læsekortet, `docs/retning.md` (budget for lagene og ydelse), tjekliste E, `docs/kode/` om `scene3d.js` (`LAV_KVALITET`, `TEST_HURTIG`) og `docs/kode/maaner-staa.md`.

**Mål:** Ét ekstra niveau, "Høj" (ikke to), som kun slås til, når programmet selv måler luft (fx de første ca. 3 sekunder på en skærm: grafikkortets tid pr. billede klart under budgettet), og som kan slås til og fra med en kontakt (gemmes i localStorage, skrives i `docs/kode/gemte-data.md`). Tablet og `LAV_KVALITET` er uændrede. Falder billedraten, skal den selv gå ned igen.

**Først (i denne rækkefølge):**
1. **Skarpere og blødere skygger** i Stå på månerne (og Stå på Mars, hvis det er billigt): højere opløsning i skyggekortet, tættere udsnit om kameraet, blød kant (PCF). Retter også de pixelerede skygger på skrænten ved Enceladus.
2. **Mere detalje tæt på jorden:** finere højder og is-detaljer, der hvor man står (Europa, Enceladus, Titan), så isen ikke ligner sand.
3. **Titan (L4, orkestratoren 8. december 2026):** Kanten ved Vid Flumina må gerne få mere dybde og detalje med "Høj": kløftens vægge, den nære skråning og stenene på plateauet. Knapperne til at skrue op står i `docs/kode/maaner-titan.md` under "Til grafikindstillingen Høj" (spejlingen af kysten, nettet, regnens dråber, dislagene og AO).

**Bagefter, hvis der er luft:** højere pixelRatio på pc-skærme, flere partikler i fontænerne og sneen og skygger i kroge og revner (SSAO).

**Krav:** Mål med `?maal` før og efter på "Normal" og "Høj" (testbrowseren), wow-runde med skærmbilleder før og efter, 5-10 tjek (kontakten, at tablet er uændret, at den går ned igen), en linje i `docs/ikke-afproevet.md` om målingen på jeres Iris Xe og Tab A11, `/faerdig`, PR og merge.

## Jeres målinger på Iris Xe (laptop, 1536×864, devicePixelRatio 1,25, lærred 1920×1080)
- **Stå på Enceladus, 7. december 2026:** 60 billeder/s, grafikkortet 10 ms pr. billede, værst 28 ms, teksturer højst 190 MB, 10 ryk over 50 ms (alle ved indlæsning: enceladus-8k.jpg 604 ms, nye shadere).
- **Titan med "Ned til søen" og regn, 8. december 2026:** 60 billeder/s, grafikkortet 12 ms pr. billede, værst 31 ms, 99 % under 22 ms, teksturer 70 MB nu og højst 232 MB, 3 ryk over 50 ms (alle ved indlæsning: nye shadere 28 og 25 ms).
- **Det betyder:** Iris Xe har ca. 4-6 ms luft pr. billede (af 16,7). Den er tæt på sit loft på "Normal", så den bør blive trinet "Normal" (jeres ønske 8. december: tre trin, Tablet til Tab A11, Normal til Iris Xe og Høj til en RTX 4060-laptop). Rykkene ved indlæsning kan gøres mindre ved at lave shaderne på forhånd (fx under toningen).
