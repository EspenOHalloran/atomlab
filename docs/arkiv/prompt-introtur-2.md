# Prompt: Introturen (2), motoren og den korte udgave

*Startet 24. december 2026. Fortsættes med [prompt-introtur-2b.md](prompt-introtur-2b.md).*

*Skrevet 24. december 2026. **Må først startes, når brugeren har set [drejebogen](../drejebog-introtur.md) og billederne og sagt go.** Brugerens svar på de fem spørgsmål skrives ind i drejebogen først. **Model: Opus. Effort: xhigh** (motoren bærer alle de næste scener). Spor: Forløb. Én PR.*

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: motoren og den korte udgave". Gren: `claude/introtur-motor`, fra `origin/main`. Læs `docs/drejebog-introtur.md` (hele), `docs/stilguide.md` (A og C), `docs/kode/faelles.md` om `main.js`, `skaerme.js` og `scene3d.js`, og tjekliste C, D, E og F.
>
> Byg byggetrin 1:
> 1. `js/introtur.js` (motoren) og `js/data/introtur.js` (scenerne: sted, kameraets vej, sekunder, tekst). Hentes kun, når turen startes, på `#introtur` og `#introtur:kort`.
> 2. Overgangen med det frosne billede: `komponist.render(0)` og `drawImage` i samme tur (ellers er kopien sort), CSS på kopien, og den næste scene vises først, når den er klar. Skift skærm med `location.replace`.
> 3. Hentning på forhånd: skærmene med `hentSkærm`, og billederne til Enceladus og Jorden med `fetch`, uden at lægge dem i grafikkortet. Tjek, at GitHub Pages lader browseren gemme dem længe nok (det er ikke målt).
> 4. En lille dør i hver del, som stiller scenen op (fx `tilIntro(scene)`). Brug ikke `testAdgang` i programmet.
> 5. Et fælles flag, så delenes egne ture (`starterSelv`), guider, ✓ og "set" holdes væk. `holdBasis(true)` efter hvert skærmskift på touch.
> 6. De syv scener i den korte udgave, navnet til sidst, og pause, næste og stop.
>
> Rør ikke modellerne eller fysikken i delene. Kører en anden session i Ild eller Solsystemet, så tag kun døren i de filer. Tag billeder af hver scene og hver overgang på pc og tablet. Afslut med `/faerdig`, et punkt i "Ikke afprøvet" (ser overgangene glatte ud på Tab A11?) og linket til brugeren. Skriv prompten til byggetrin 2.
