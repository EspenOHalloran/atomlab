# Prompt: Tjek af kilder, citater og licenser

*✅ Kørt 2. januar 2027, se [eftersynet](../eftersyn-kilder-2027-01.md). Skrevet samme dag af orkestrator (63). Brugerens go samme dag: "ja, start Om AtomLab og tjekket af kilder og licenser". **Model: Opus. Effort: xhigh** (en fejl her er dyr, når AtomLab deles).*

**Spor:** Før vi deler (status kun i [foer-vi-deler.md](../foer-vi-deler.md)). **Gren:** `claude/kilder-licenser` fra `origin/main` (hent kun grene ved navn). Chatten hedder "Før vi deler · Kilder og licenser".

**Mål:** Det sidste tjek, før AtomLab deles bredt. Alt, der ikke er vores eget, skal have en kilde og en licens, som vi overholder.

1. **Lav listen ud fra filerne, ikke ud fra dokumenterne:** alle billeder, kort, 3D-modeller, film, lyde, musik, skrifttyper og biblioteker i repoet (`billeder/`, `lib/` og resten) og alle citater og skannede bogsider i teksterne. Sammenlign med `KILDER.md`-filerne, `LICENSE`, README og "Kilder og licenser" i hjælpen. Find det, der mangler i hver retning.
2. **Tjek licensen hos kilden selv** for alt, der ikke er klart. Skriv, om siden er læst direkte eller kun set som søgeresultat. Vær særligt omhyggelig med: CC BY-SA (HRSC fra ESA/DLR/FU Berlin: hvad kræver det af det, vi har lavet ud fra kortene?), CC BY-NC (Hipparcos), Gaia, museers og bibliotekers skanninger, breve og citater fra folk, der døde for under 70 år siden (fx Einstein 1955 og Bohr 1962), og oversættelser.
3. **Citater:** ordlyd, person og kilde. Et citat uden en god kilde er et fund.
4. **Ret det, der er klart** (en manglende kreditering eller en forkert licens). **Fjern eller udskift ikke noget selv:** Skriv det som et fund med en anbefaling til brugeren. Det er ikke juridisk rådgivning, så skriv, hvor det er usikkert.

**Filer:** Du ejer `KILDER.md`-filerne, `LICENSE`, afsnittet om kilder i README og kun afsnittet "Kilder og licenser" i `#hjælpOm` i `index.html`. Resten af "Om AtomLab" hører til [den anden session](../prompt-om-atomlab.md). Hold afsnittet kort: Er det blevet langt, så læg detaljerne i `KILDER.md`, hvor licensen tillader det.

**Aflevering:** `docs/eftersyn-kilder-2027-01.md` (tabel: hvad, kilde, licens, hvordan tjekket, fund), de sikre rettelser, kryds eller status i [foer-vi-deler.md](../foer-vi-deler.md), denne prompt til `docs/arkiv/`, `/faerdig`, PR og merge. Send orkestratoren en kort liste med de fund, brugeren skal tage stilling til, det vigtigste først.
