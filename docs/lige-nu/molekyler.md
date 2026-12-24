# Lige nu: Molekyler

*Spor i [oversigten](../lige-nu.md). Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i [arkiv/historik/molekyler.md](../arkiv/historik/molekyler.md). Højst ca. 5 KB. Sidst opdateret: 6. december 2026 (Når atomer mødes, rettelsen efter prøven).*

**I gang (24. december 2026): Ilds bord fra Blender, session 2 af 3 er færdig.** Modellen kan ses med `?ildbord=blender` på grenen `claude/ild-blender` (ingen PR endnu). Den er set igennem i alle størrelser, og et langsomt net er rettet og testet. Næste: tallene, sammenligningen, dommen og PR'en ([prompt-ild-blender-3.md](../prompt-ild-blender-3.md)).

**Senest lavet (6. december 2026): "Når atomer mødes", rettelsen efter prøven på tabletten (Opus, jeres go samme dag via orkestratoren).** (1) Trin 1 siger "de to elektroner" i stedet for "parret", som ikke var forklaret (Så og "Hvorfor skubber kernerne ikke hinanden væk?": "de to elektroner er tit mellem kernerne"), og H₂'s tekst om ladningen i "Del elektroner" siger "de to delte elektroner". (2) Én elektron ved oxygen lå bag kuglen. Nu drejer et atom alene (eller med kun én nabo, om bindingen) sine retninger blødt, så elektronerne uden partner vender mod kameraet (`vendElektroner` i `js/molekyler-byg.js`, se [kode/molekyler.md](../kode/molekyler.md)). Formen ændres ikke. Det gælder også i laboratoriet. Drejningen af det færdige vand drejer nu også de frie par med (før skubbede de vandet lidt tilbage). Ny test: `elektronerForan()` i `molekyler-forloeb`. Skærmbilleder i pc-, tablet- og telefonstørrelse: alle seks elektroner ved oxygen ses. Wow-runden (C1) er overvejet: ingen ny effekt, ændringen holdes lille. Næste: prøven igen (linjen i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)).

**Valgt af orkestratoren 2026-11-18, kan ændres af jer:** tre PR'er (1: Kemi og bordet, 2: turen, 3: knaldgassen flytter til Ild), hele laboratoriet nu, ingen ★-udfordringer før prøven, NASA's billede af rumflammen først i forløb 2. **Valgt af Opus (kan ændres):** Gasbrænderens panel viser luften og soden, ikke temperaturer (kilderne er uenige). Ordbogens `plasma` fik ikke spørgsmålet "Er ild plasma?" (svaret bor ét sted: kortet i Ild).

**Til jer (valgt af Opus, kan ændres):** Begyndelsen har ingen ★-opgave. Anbefaling: Lad det være, til prøven har vist, om laboratoriet bliver brugt. Vil I have én, er forslaget "Prøv kuldioxid og nitrogen uden og med kalk".

**Status "prøve":** "Når atomer mødes", Livs ture 1, 2, 3 ("Kopien") og 4 ("Fejlen, der hjalp", 17. november 2026) delen "Begyndelsen" kortet "Hvor sikkert er et spor?" (18. november 2026) delen Ild med turen "Hvad brænder egentlig?" (18.-19. november 2026, prøvet 28. november og 1. december, rettelserne er lavet) turen "Flammens form og farve" (Ild 2, 2.-3. december 2026) og turen "Sluk den!" (Ild 3, 3. december 2026) venter på prøven med sønnen (drejebogernes "Prøven", linjerne i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)).

**Jeres svar (9. november 2026):** Skærmbilledet af stigen blev godkendt: udseendet som nu, basernes farver A grøn, T rød, G gul og C blå, og resten af L1 blev lavet i samme session.

**Næste (venter på jeres go):**
- **Molekyler (Serie 1 nr. 3) er bygget** (14. november 2026). Det næste er prøven med sønnen. Idéen om et kort forløb "Vand af en gnist" (knaldgassen) og et om vandets form står i drejebogens afsnit 3.
1. **Luk-rettelsen** er lavet 3. december (PR #551, spor Småting, se [smaating.md](smaating.md)).
2. **Begyndelsen: lynet og molekylernes navne** er lavet 3. december. Næste er prøven (linjen i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)).
3. **Ild 3 "Sluk den!"** er bygget (PR 1 og 2, 3. december 2026). Næste: **prøven med sønnen** (planens afsnit 7 og linjen i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)). Til jer: Virkede gryden rolig, eller blev ildkuglen det, han huskede? Kunne han sige rådene bagefter? Derefter rettelserne i en ny session med denne prompt:
   > Spor: Molekyler. Navngiv chatten "Molekyler · Ild 3: rettelser efter prøven". Læs `docs/lige-nu/molekyler.md`, `docs/plan-ild-3.md` (afsnit 3b, 7 og "Lavet") og jeres fund fra prøven (skriv dem i planen under "Jeres svar" først). Læs `docs/kode/ild-ture.md` (Ild 3) og tjekliste D, E og F. Ret det, prøven fandt, ét trin ad gangen med et go. Tekster om gryden faktatjekkes med effort xhigh. Tests: `tests/ild-forloeb3.mjs` og `--ændret`. Model: Opus, effort høj.
4. Idéen "Rumfærgens blanding" (for meget hydrogen) i knaldgassen står i [ideer.md](../ideer.md).

Prøv gerne knaldgassen og "Del elektroner" på tabletten (listen i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)).

Prøv gerne Liv (også L2) på tabletten (listen i [arkivet](../arkiv/ikke-afproevet-dec-2026.md)).
