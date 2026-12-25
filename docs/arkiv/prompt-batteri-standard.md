# Prompt: Batteriet fra Blender bliver standard

*Skrevet 25. december 2026 af orkestrator (47). Spor: Batteriet. **Model: Opus. Effort: medium.** Én lille PR. Ny gren `claude/batteri-standard` fra `origin/main`.*

Navngiv chatten "Batteriet · Bordet fra Blender til alle".

**Brugerens ja (25. december 2026):** "Ja, det nye er pænere og lige så glat", efter at have prøvet begge på Tab A11.

**Læs:** `docs/lige-nu/batteriet.md`, linjerne om bordet fra Blender i `docs/kode/batteri*.md`, [shadere.md](../erfaringer/shadere.md) og tjekliste E og F.

**Gør:**
1. Alle får bordet fra Blender. `?batteri=gammel` giver det gamle, som også er nødløsningen, hvis modellen mangler eller tager over 6 sekunder (gør som `?lysbord=gammel` i Lys).
2. **Opholdet ved åbning:** Det nye havde ét ophold på 409 ms, da scenen kom frem (9 nye shadere, 322 ms), og det gamle 179 ms (9 nye shadere, 125 ms). Det nye blev åbnet først, og browseren gemmer shaderne, så forskellen kan være mindre. Prøv at lave shaderne på forhånd, mens scenen er skjult og hentes (`lavShadereFørst`, se `docs/kode/grafiktrin.md`). Lykkes det ikke enkelt, så skriv det under Åbne punkter, og lad det ikke holde opgaven op.
3. Ret testene og billedværktøjerne, så de bruger det nye, og behold et par tjek af det gamle. Se batteriet på pc, tablet, højkant og telefon, også hele turen og "Udforsk selv".
4. Dokumenterne: sporets fil med målingen, `docs/kode/batteri*.md`, `docs/ikke-afproevet.md` (punkt J, linjen om batteriet), [køen](../plan-grafisk-loeft.md) og `billeder/batteri/KILDER.md`, hvis den nævner skitsen. Slut med `/faerdig`.

**Målt på Tab A11 (25. december 2026, 1280 × 800, skarphed 1,5, Mali-G615):**

| | Det nye | Det gamle |
|---|---|---|
| Billeder i sekundet ved kopieringen | 86 | 74 |
| Gennemsnit siden start | 71 (33 s) | 75 (21 s) |
| Median, 95 %, 99 % | 12, 18, 22 ms | 11, 23, 33 ms |
| Ryk over 50 ms | 5 (største 409 ms) | 4 (største 179 ms) |

Måleren skriver ikke, hvilken udgave der er målt. Den første er det nye (den hentede `trae-lille.webp`), og den anden er efter brugerens rækkefølge det gamle.
