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
