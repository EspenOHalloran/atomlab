# Prompt: Supernovaens sky (løft til introturen)

**Lavet 24. december 2026** ([koden](kode/supernova.md), [før og efter](introtur/supernova.jpg)).

*Skrevet 24. december 2026 af orkestrator (30). **Brugerens go samme dag:** "Gå med dine anbefalinger" (til [introturens drejebog](drejebog-introtur.md), løft nr. 1). **Model: Opus. Effort: xhigh** (svær shader). Spor: Solsystemet og Kosmos. Én PR.*

**Hvorfor:** Skyen efter eksplosionen ligner farvet konfetti og er introturens svageste sted, og den er også med i den korte udgave, som familien ser først. Se scene 7 i [introtur-pc.jpg](introtur/introtur-pc.jpg).

## Prompt (kopiér)
> Navngiv chatten "Kosmos · Supernovaens sky". Gren: `claude/supernova-sky`, fra `origin/main`. Læs `docs/prompt-supernova-sky.md`, afsnittet om Supernova i `docs/kode/kosmos.md` og `docs/kode/kosmos-2.md`, `docs/erfaringer/shadere.md`, `docs/erfaringer/blender.md` (hvorfor gas og støv ikke laves i Blender), tjekliste E og F og scene 7 og "Løft" i `docs/drejebog-introtur.md`.
>
> 1. **Se først:** Tag billeder af eksplosionen i dag på 6-8 tidspunkter (pc og tablet), og sammenlign med rigtige rester som Cassiopeia A og Krabbetågen (NASA/ESA). Skriv kort, hvad der mangler: tråde, skaller, dybde, lys indefra.
> 2. **Lav skyen om i en shader:** en sky, der vokser, med tynde tråde og en lysende skal, så den ser ud som gas og ikke som prikker. Behold betydningen af farverne (hvilke grundstoffer der kastes ud), og de tal og tekster, der hører til. Navne i shaderkode kun med ASCII-tegn.
> 3. **Tablet:** en billigere udgave ved `LAV_KVALITET`, og ingen ny shader midt i eksplosionen (`lavShadereFørst`). Mål tegnekald og tid pr. billede før og efter.
> 4. **Rør ikke** stjernen før eksplosionen, resterne (neutronstjerne og sort hul), Betelgeuse eller introturens filer. Introturens motor får en lille dør i `js/kosmos/supernova.js`: Behold den ved en merge.
> 5. **Ærligt:** Skriv i nørd-teksten, hvad animationen snyder med (tiden, farverne og størrelsen). `/faktatjek` på nye tekster.
> 6. Før og efter side om side i `docs/introtur/supernova.jpg`, tests (`kosmos`, `kosmos-nye`, `grafik`, `pause`), `/faerdig`, et punkt på prøvelisten, PR og merge. Send stien til billedet til orkestratoren.
