# Lige nu: Molekyler

*Spor i [oversigten](../lige-nu.md). Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i [arkiv/historik/molekyler.md](../arkiv/historik/molekyler.md). Højst ca. 5 KB. Sidst opdateret: 25. december 2026 (den nye celle i Liv).*

**Senest lavet (25. december 2026): Den nye celle i Liv (PR 1)**. **Godkendt til alle** (jeres svar 25. december 2026: "Ja, det var Tab A11, og den føltes lige så glat"). Alle får cellen fra Blender, og den gamle er nødløsning (`?celle=gammel`). Tryk på tingene giver navne, og fire nye ord er i Ordbogen. Tablet-udgaven er gjort lettere: 72.000 trekanter mod skitsens 107.000, og 17 % tungere end den gamle i testbrowseren mod skitsens 30 % (pc: 21 %). Kode og tal: [liv-cellen.md](../kode/liv-cellen.md). Fakta: [cellen.md](../fakta-liv/cellen.md).

**Jeres målinger af cellen (25. december 2026, begge med tablet-udgaven):**

| Enhed | I dag | Den nye |
|---|---|---|
| Telefon, 666 × 1240 punkter | 120 billeder/s, ca. 3,0 ms pr. billede, længste ventetid 9 ms | 120 billeder/s, ca. 4,0 ms, 9 ms |
| Tab A11, 2258 × 1020 punkter | 74 billeder/s, ca. 7,4 ms, 33 ms | 67 billeder/s, ca. 9,7 ms, 67 ms |

Begge er over kravet på 50 billeder/s. Målesiden tegner lige så mange punkter i alt som hele skærmen (1920 × 1200 på Tab A11), men i rammens form, så lærredet kan være bredere end skærmen.

**Mangler før merge (slettes, når den er merget):** (1) Samlingen `--ændret` kørte 25. december kl. 21.31 UTC: 55 bestået, ca. 45 manglede. (2) Hent main (8decad01) ind. Konflikterne er kun i testlisterne: tag mains side, og sæt `liv-celle` og cellens filer ind igen. (3) Kør alene: `liv-celle` (testen er rettet, ikke kørt), `kosmos` (kendt ustabil, 17 → 20), `opdagelser` og `opdagelser-2`. (4) Billeder af cellen, PR og merge, når alt er grønt.

**Næste i Liv:** Væsken og cellekernen, PR 2 ([prompt](../prompt-liv-vaeske.md), jeres ja 25. december). PR 3 (proteinet og ribosomet) og PR 4 i [reviewet](../review-liv.md) venter på jeres ja.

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
