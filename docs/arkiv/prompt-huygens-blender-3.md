# Prompt: Huygens-sonden fra Blender til alle (3)

**Lavet 24. december 2026.**

*Skrevet 24. december 2026 af session 2. **Jeres svar 24. december kl. ca. 08.30: "Det kører glat på Tab A11, giv Huygens til alle"** ([dommen](../plan-grafisk-loeft.md#huygens-sonden-dommen-24-december-2026)). Lille opgave, én PR. **Model: Opus. Effort: høj.** Spor: Måner.*

## Prompt (kopiér)
> Navngiv chatten "Måner · Huygens-sonden til alle". Brugeren har sagt ja til Huygens-sonden fra Blender. Læs `docs/prompt-huygens-blender-3.md`, afsnittet "Sonden fra Blender" i `docs/kode/maaner-huygens.md` og "Når den nye bliver den, alle får" i `docs/erfaringer/blender.md`. Følg listen, og kør `/faerdig`.

## Listen
1. `VIL_HAVE` i `js/maaner/landhuygens.js`: Alle får den nye, og `?huygens=gammel` viser den gamle (som `?baenk=gammel`). Den gamle bliver som nødløsning.
2. Cassinis parabol og stang gløder hvidt ved siden af den nye sonde (`lavCassini` i samme fil). Dæmp dem, så de holder sig under gløden (0,82), og vis før og efter. Se også `lavCassini` i `js/maaner/underisen.js`.
3. "Ærligt talt" i `js/data/maaner/landhuygens.js`: Antallet af fliser og skjoldets og dækslets farver er tegnet, fordi de ikke er fundet (`billeder/huygens/KILDER.md`). Kør `/faktatjek` på teksten, også hvis folien, der brænder væk, nævnes i trin 1.
4. Testene: Vend adresserne i `tests/huygens-blender.mjs` og `HUYGENS` i `tests/maaner-huygens.mjs`, og kør `maaner-huygens` begge veje.
5. Nr. 78 på prøvelisten er færdig: Brugeren har prøvet farten på Tab A11 24. december 2026, og den er glat. Status i `docs/lige-nu/maaner.md` og i køen i `docs/plan-grafisk-loeft.md`.
