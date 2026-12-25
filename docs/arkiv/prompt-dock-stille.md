# Prompt: Stillere ikonrække i menuen, med navne ved musen

*Skrevet 25. december 2026 af orkestrator (38). **Model: Opus. Effort: high.** Spor: Menuen. Gren: `claude/dock-stille` fra `origin/main`.*

*Færdig 25. december 2026: grad 1 (dæmpede farver) er valgt og merget, se [sporets fil](../lige-nu/menuen.md). Stierne nedenfor er skrevet ud fra roden af repoet.*

**Brugerens ord:** "forvirrer / roder denne mere end den gavner?" (om docken), og derefter "Vis stillere ikoner" og "også mouse over skal med". Det ophæver "Vent med det" om tekst ved musen (24. december).

## Trin 1: Vis den (stop bagefter)
1. **Stillere dock** (`.menu-under`, `.menu-ikon`): kassen omkring ikonerne væk, ikonerne mindre og dæmpede, og kun verdenen forrest lyser. Trykfladen er stadig mindst 44 px, ✓ på klarede verdener kan stadig ses, og kontrasten holder kravene i `docs/review-karrusel.md` på alle baggrunde. Fokus med Tab skal være tydeligt.
2. **Navne ved musen** (idéen "Tekst ved musen i menuen" i `docs/ideer.md`): en boble i programmets stil, der kommer med det samme, med verdenens navn over ikonet og den korte linje, der allerede står skjult i `.verden-knap .kort-tekst small`, ved delenes knapper. Også ved Tab. Ikke på touch, og den må ikke hænge fast. Ingen nye tekster. Fjern `title`, så der ikke kommer to, og behold navnet til skærmlæsere.
3. **Før og efter:** billeder på pc (ved Ture, Kernerne og Rummet, og med boblen fremme), tablet og telefon. Prøv gerne to grader af "stille", og sig, hvilken du anbefaler. Push grenen, læg billederne på en privat side, og send orkestratoren linket. **Stop, og vent. Merg intet, før brugeren har valgt.**

## Trin 2: efter brugerens ja
Tests i `tests/karrusel.mjs` (få), `--ændret`, `docs/kode/menu.md`, sporets fil, `/faerdig`, PR og merge.
